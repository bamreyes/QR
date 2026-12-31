import QRCode, { type QRCodeErrorCorrectionLevel } from "qrcode";

export interface QrMatrix {
  size: number;
  grid: boolean[][];
}

export interface BauhausFinderEyeGeometry {
  outerPath: string;
  innerRect: {
    x: number;
    y: number;
    size: number;
    rx: number;
  };
  coreCircle: {
    cx: number;
    cy: number;
    r: number;
  };
}

export interface BauhausQrSvgGeometry {
  viewSize: number;
  liquidDataPath: string;
  finderEyes: BauhausFinderEyeGeometry[];
  cropMarksPath: string;
}

const DEFAULT_VIEW_SIZE = 240;
const CROP_MARK_PADDING = 12;

function roundCoord(value: number): string {
  return Number(value.toFixed(2)).toString();
}

/**
 * Generates the boolean QR module matrix for a given payload string.
 *
 * @param payload - Raw string payload to encode (e.g. EMVCo QR Ph string).
 * @param errorCorrectionLevel - QR error correction level (defaults to `"M"`).
 * @returns Matrix dimensions and 2D boolean grid (`true` = dark module).
 */
export function buildQrMatrix(
  payload: string,
  errorCorrectionLevel: QRCodeErrorCorrectionLevel = "M",
): QrMatrix {
  const safePayload = payload.length > 0 ? payload : " ";
  const qr = QRCode.create(safePayload, { errorCorrectionLevel });
  const size = qr.modules.size;
  const grid: boolean[][] = [];

  for (let row = 0; row < size; row++) {
    const line: boolean[] = [];
    for (let col = 0; col < size; col++) {
      line.push(Boolean(qr.modules.get(row, col)));
    }
    grid.push(line);
  }

  return { size, grid };
}

/**
 * Checks whether a `(row, col)` cell belongs to one of the three 7×7 QR finder eyes.
 *
 * @param row - 0-indexed matrix row.
 * @param col - 0-indexed matrix column.
 * @param size - Matrix width/height in modules.
 * @returns `true` if the cell is inside top-left, top-right, or bottom-left finder pattern.
 */
export function isFinderCell(row: number, col: number, size: number): boolean {
  const inTopLeft = row < 7 && col < 7;
  const inTopRight = row < 7 && col >= size - 7;
  const inBottomLeft = row >= size - 7 && col < 7;
  return inTopLeft || inTopRight || inBottomLeft;
}

/**
 * Builds a single combined SVG path string for all non-finder QR data modules
 * using liquid-connected rounded outer corners that seamlessly merge adjacent modules.
 *
 * @param matrix - Boolean QR matrix from `buildQrMatrix`.
 * @param pad - Quiet inset padding in viewBox units.
 * @param cell - Module cell size in viewBox units.
 * @returns Combined SVG `d` path string.
 */
export function buildLiquidModulePath(
  matrix: QrMatrix,
  pad: number,
  cell: number,
): string {
  const { size, grid } = matrix;
  const segments: string[] = [];
  const rad = cell * 0.44;
  const eps = 0.25;
  const w = cell + eps;
  const h = cell + eps;

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!grid[r][c] || isFinderCell(r, c, size)) continue;

      const up = r > 0 && grid[r - 1][c] && !isFinderCell(r - 1, c, size);
      const down =
        r < size - 1 && grid[r + 1][c] && !isFinderCell(r + 1, c, size);
      const left = c > 0 && grid[r][c - 1] && !isFinderCell(r, c - 1, size);
      const right =
        c < size - 1 && grid[r][c + 1] && !isFinderCell(r, c + 1, size);

      const tl = !up && !left ? rad : 0;
      const tr = !up && !right ? rad : 0;
      const br = !down && !right ? rad : 0;
      const bl = !down && !left ? rad : 0;

      const x = pad + c * cell;
      const y = pad + r * cell;

      segments.push(
        `M${roundCoord(x + tl)} ${roundCoord(y)}` +
          `H${roundCoord(x + w - tr)}` +
          `Q${roundCoord(x + w)} ${roundCoord(y)} ${roundCoord(x + w)} ${roundCoord(y + tr)}` +
          `V${roundCoord(y + h - br)}` +
          `Q${roundCoord(x + w)} ${roundCoord(y + h)} ${roundCoord(x + w - br)} ${roundCoord(y + h)}` +
          `H${roundCoord(x + bl)}` +
          `Q${roundCoord(x)} ${roundCoord(y + h)} ${roundCoord(x)} ${roundCoord(y + h - bl)}` +
          `V${roundCoord(y + tl)}` +
          `Q${roundCoord(x)} ${roundCoord(y)} ${roundCoord(x + tl)} ${roundCoord(y)}Z`,
      );
    }
  }

  return segments.join(" ");
}

/**
 * Builds the Bauhaus quarter-circle leaf outer frame, rounded inner quiet ring,
 * and circular core for a single 7×7 finder eye.
 *
 * @param x - Top-left X coordinate in viewBox units.
 * @param y - Top-left Y coordinate in viewBox units.
 * @param cell - Module cell size in viewBox units.
 * @returns Structured SVG geometry for the finder eye.
 */
export function buildBauhausFinderEye(
  x: number,
  y: number,
  cell: number,
): BauhausFinderEyeGeometry {
  const s7 = cell * 7;
  const s5 = cell * 5;
  const s3 = cell * 3;
  const r = cell * 2.1;
  const k = cell * 0.6;

  const outerPath =
    `M${roundCoord(x + r)} ${roundCoord(y)}` +
    `H${roundCoord(x + s7 - k)}` +
    `Q${roundCoord(x + s7)} ${roundCoord(y)} ${roundCoord(x + s7)} ${roundCoord(y + k)}` +
    `V${roundCoord(y + s7 - r)}` +
    `A${roundCoord(r)} ${roundCoord(r)} 0 0 1 ${roundCoord(x + s7 - r)} ${roundCoord(y + s7)}` +
    `H${roundCoord(x + k)}` +
    `Q${roundCoord(x)} ${roundCoord(y + s7)} ${roundCoord(x)} ${roundCoord(y + s7 - k)}` +
    `V${roundCoord(y + r)}` +
    `A${roundCoord(r)} ${roundCoord(r)} 0 0 1 ${roundCoord(x + r)} ${roundCoord(y)}Z`;

  return {
    outerPath,
    innerRect: {
      x: x + cell,
      y: y + cell,
      size: s5,
      rx: cell * 1.15,
    },
    coreCircle: {
      cx: x + s7 / 2,
      cy: y + s7 / 2,
      r: s3 / 2,
    },
  };
}

/**
 * Builds the 4 Swiss poster registration corner crop marks around the QR frame.
 *
 * @param viewSize - Square SVG viewBox size.
 * @returns Combined SVG path string for all 4 corner crop brackets.
 */
export function buildCropMarksPath(viewSize: number): string {
  const max = viewSize - 3;
  const inner = viewSize - 9;
  return [
    "M3 9V3H9",
    `M${inner} 3H${max}V9`,
    `M3 ${inner}V${max}H9`,
    `M${inner} ${max}H${max}V${inner}`,
  ].join(" ");
}

const MAX_GEOMETRY_CACHE_SIZE = 24;
const geometryCache = new Map<string, BauhausQrSvgGeometry>();

/**
 * Builds all vector geometry required to render the Bauhaus QR
 * (liquid-connected data modules, 3 quarter-circle finder eyes, and corner crop marks).
 * Results are cached in a small bounded LRU map so switching between accounts is instant.
 */
export function buildBauhausQrGeometry(
  payload: string,
  errorCorrectionLevel: QRCodeErrorCorrectionLevel = "M",
  viewSize = DEFAULT_VIEW_SIZE,
): BauhausQrSvgGeometry {
  const cacheKey = `${errorCorrectionLevel}:${viewSize}:${payload}`;
  const cached = geometryCache.get(cacheKey);
  if (cached) {
    // Refresh entry order for LRU eviction
    geometryCache.delete(cacheKey);
    geometryCache.set(cacheKey, cached);
    return cached;
  }

  const matrix = buildQrMatrix(payload, errorCorrectionLevel);
  const pad = CROP_MARK_PADDING;
  const innerSize = viewSize - pad * 2;
  const cell = innerSize / matrix.size;

  const finderCoords = [
    { x: pad, y: pad },
    { x: pad + (matrix.size - 7) * cell, y: pad },
    { x: pad, y: pad + (matrix.size - 7) * cell },
  ];

  const geometry: BauhausQrSvgGeometry = {
    viewSize,
    liquidDataPath: buildLiquidModulePath(matrix, pad, cell),
    finderEyes: finderCoords.map((pt) =>
      buildBauhausFinderEye(pt.x, pt.y, cell),
    ),
    cropMarksPath: buildCropMarksPath(viewSize),
  };

  if (geometryCache.size >= MAX_GEOMETRY_CACHE_SIZE) {
    const oldestKey = geometryCache.keys().next().value;
    if (oldestKey !== undefined) {
      geometryCache.delete(oldestKey);
    }
  }
  geometryCache.set(cacheKey, geometry);

  return geometry;
}
