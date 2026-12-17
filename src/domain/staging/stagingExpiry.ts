import type { ExpiryState, StagedAsset } from "@/domain/contracts/staging";

const MS_PER_SECOND = 1000;
const DEFAULT_WARNING_THRESHOLD_SECONDS = 60;

/**
 * Checks whether a staged gallery asset has reached or passed its expiry timestamp.
 *
 * @param asset - Staged asset record.
 * @param nowMs - Current Unix timestamp in milliseconds.
 * @returns `true` if expired (`nowMs >= asset.expiresAt`).
 */
export function isStageExpired(asset: StagedAsset, nowMs: number): boolean {
  return nowMs >= asset.expiresAt;
}

/**
 * Computes remaining lifetime of a staged asset in whole seconds, clamped to `0`.
 *
 * @param asset - Staged asset record.
 * @param nowMs - Current Unix timestamp in milliseconds.
 * @returns Remaining seconds (`>= 0`).
 */
export function getRemainingSeconds(asset: StagedAsset, nowMs: number): number {
  const remainingMs = asset.expiresAt - nowMs;
  if (remainingMs <= 0) return 0;

  return Math.ceil(remainingMs / MS_PER_SECOND);
}

/**
 * Maps a staged asset's remaining time to a UI countdown state.
 *
 * @param asset - Staged asset record.
 * @param nowMs - Current Unix timestamp in milliseconds.
 * @param warningThresholdSeconds - Seconds at or below which state becomes `"warning"` (default `60`).
 * @returns `"expired"`, `"warning"`, or `"normal"`.
 */
export function getExpiryState(
  asset: StagedAsset,
  nowMs: number,
  warningThresholdSeconds = DEFAULT_WARNING_THRESHOLD_SECONDS,
): ExpiryState {
  if (isStageExpired(asset, nowMs)) return "expired";
  if (getRemainingSeconds(asset, nowMs) <= warningThresholdSeconds) {
    return "warning";
  }

  return "normal";
}
