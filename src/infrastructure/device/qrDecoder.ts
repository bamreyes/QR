import { normalizeRawQr } from "@/domain/normalize/normalizeRawQr";
import { scanFromURLAsync } from "expo-camera";

/**
 * Decodes and normalizes the first QR payload found in a local image URI.
 *
 * @param imageUri Local URI of the image to scan.
 * @returns The normalized QR payload string, or `null` if no valid QR code is found.
 */
export async function decodeQrFromUri(
  imageUri: string,
): Promise<string | null> {
  try {
    if (!imageUri) return null;
    const scanResult = await scanFromURLAsync(imageUri, ["qr"]);

    if (!scanResult[0]) return null;

    const normalized = normalizeRawQr(scanResult[0].data);
    if (!normalized) return null;
    return normalized;
  } catch {
    return null;
  }
}
