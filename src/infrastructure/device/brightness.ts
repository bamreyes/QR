import {
  getBrightnessAsync,
  isAvailableAsync,
  restoreSystemBrightnessAsync,
  setBrightnessAsync,
} from "expo-brightness";
import { Platform } from "react-native";

/**
 * Boosts screen brightness to maximum for reliable QR scanning.
 *
 * @returns The previous brightness level (0 to 1), or `null` if unavailable.
 */
export async function boostBrightness(): Promise<number | null> {
  try {
    const isAvailable = await isAvailableAsync();
    if (!isAvailable) return null;

    const currentBrightness = await getBrightnessAsync();
    await setBrightnessAsync(1);

    return currentBrightness;
  } catch {
    return null;
  }
}

/**
 * Restores screen brightness back to the user's original setting.
 * On Android, removes the app-window override so the system/auto brightness resumes immediately.
 *
 * @param previousBrightness The brightness level (0 to 1) returned by `boostBrightness`, or `null`.
 */
export async function restoreBrightness(
  previousBrightness: number | null,
): Promise<void> {
  try {
    const isAvailable = await isAvailableAsync();
    if (!isAvailable) return;

    if (Platform.OS === "android") {
      await restoreSystemBrightnessAsync();
      return;
    }

    if (
      previousBrightness === null ||
      previousBrightness < 0 ||
      previousBrightness > 1
    ) {
      return;
    }

    await setBrightnessAsync(previousBrightness);
  } catch {}
}
