import { setStringAsync } from "expo-clipboard";

/**
 * Copies a plain string to the system clipboard.
 */
export async function copyTextToClipboard(value: string): Promise<boolean> {
  const trimmed = value.trim();
  if (!trimmed) return false;

  try {
    return await setStringAsync(trimmed);
  } catch {
    return false;
  }
}
