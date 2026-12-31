import { memo, useCallback, useState } from "react";
import { View, type LayoutChangeEvent } from "react-native";
import { Path, Svg } from "react-native-svg";

import { COLORS } from "@/shared/theme/tokens";

const FRAME_SIZE = 248;
const ARM_LENGTH = 36;
const BRACKET_STROKE = 2.5;

/**
 * Builds an SVG `evenodd` path for a full-bleed dark scrim with a crisp
 * square aperture cut out in the center.
 */
function buildScrimPath(
  width: number,
  height: number,
  cutX: number,
  cutY: number,
  size: number,
): string {
  const outer = `M0 0 H${width} V${height} H0 Z`;
  const inner = `M${cutX} ${cutY} H${cutX + size} V${cutY + size} H${cutX} Z`;
  return `${outer} ${inner}`;
}

/**
 * Builds the 4 slim 90-degree Bauhaus corner brackets around the square aperture.
 */
function buildCornerBracketsPath(size: number, arm: number): string {
  const inset = BRACKET_STROKE / 2;
  const min = inset;
  const max = size - inset;

  const tl = `M${min} ${min + arm} V${min} H${min + arm}`;
  const tr = `M${max - arm} ${min} H${max} V${min + arm}`;
  const br = `M${max} ${max - arm} V${max} H${max - arm}`;
  const bl = `M${min + arm} ${max} H${min} V${max - arm}`;

  return `${tl} ${tr} ${br} ${bl}`;
}

const BRACKETS_PATH = buildCornerBracketsPath(FRAME_SIZE, ARM_LENGTH);

/**
 * Minimal optical camera viewfinder overlay with an `evenodd` dimmed scrim cutout
 * and slim 90-degree Volt corner brackets.
 */
export const ScannerViewfinder = memo(function ScannerViewfinder() {
  const [layout, setLayout] = useState({ width: 0, height: 0 });

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setLayout((prev) =>
      prev.width === width && prev.height === height ? prev : { width, height },
    );
  }, []);

  const hasLayout = layout.width > 0 && layout.height > 0;
  const cutX = Math.max(0, (layout.width - FRAME_SIZE) / 2);
  const cutY = Math.max(24, (layout.height - FRAME_SIZE) / 2);

  return (
    <View
      pointerEvents="none"
      onLayout={handleLayout}
      className="absolute inset-0"
    >
      {hasLayout ? (
        <Svg
          width={layout.width}
          height={layout.height}
          style={{ position: "absolute", left: 0, top: 0 }}
        >
          <Path
            d={buildScrimPath(
              layout.width,
              layout.height,
              cutX,
              cutY,
              FRAME_SIZE,
            )}
            fill="rgba(10, 10, 10, 0.56)"
            fillRule="evenodd"
          />
        </Svg>
      ) : null}

      {hasLayout ? (
        <View
          style={{
            position: "absolute",
            left: cutX,
            top: cutY,
            width: FRAME_SIZE,
            height: FRAME_SIZE,
          }}
        >
          <Svg width={FRAME_SIZE} height={FRAME_SIZE}>
            <Path
              d={BRACKETS_PATH}
              fill="none"
              stroke={COLORS.primary[500]}
              strokeWidth={BRACKET_STROKE}
              strokeLinecap="square"
              strokeLinejoin="miter"
            />
          </Svg>
        </View>
      ) : null}
    </View>
  );
});
