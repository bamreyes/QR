import { getBankMetadata } from "@/domain/banks/bankRegistry";
import { BANK_CODES, type BankCode } from "@/domain/contracts/bank";
import bankAndroidPackages from "@/infrastructure/device/bankAndroidPackages.json";
import { requireOptionalNativeModule } from "expo";
import { openApplication } from "expo-intent-launcher";
import { Platform } from "react-native";

export const BANK_ANDROID_PACKAGES: Record<BankCode, readonly string[]> =
  bankAndroidPackages;

export interface InstalledBankApp {
  code: BankCode;
  appName: string;
  icon: string | null;
}

interface NativeInstalledAppInfo {
  appName: string;
  icon: string | null;
}

interface InstalledAppInfoNativeModule {
  getInstalledAppInfo(
    packageName: string,
  ): Promise<NativeInstalledAppInfo | null>;
}

const installedAppInfo =
  requireOptionalNativeModule<InstalledAppInfoNativeModule>("InstalledAppInfo");

let installedAppsCache: InstalledBankApp[] | null = null;

/**
 * Attempts to launch the installed banking or e-wallet app for a given bank code.
 *
 * @param bankCode Domain bank identifier to launch.
 * @returns `true` if a matching app was opened, or `false` if unavailable or not installed.
 */
export async function launchBankApp(bankCode: BankCode): Promise<boolean> {
  if (Platform.OS !== "android") return false;

  const packageNames = BANK_ANDROID_PACKAGES[bankCode];
  if (!packageNames || packageNames.length === 0) return false;

  for (const packageName of packageNames) {
    try {
      openApplication(packageName);
      return true;
    } catch {
      // Try the next fallback package (e.g., BDO Pay -> BDO Online).
    }
  }

  return false;
}

/**
 * Detects installed supported banking/e-wallet apps on Android and returns their app names and icons.
 *
 * @param forceRefresh When `true`, bypasses the in-memory cache and re-queries installed apps.
 * @returns List of installed bank apps with names and base64 PNG data URIs (empty on non-Android).
 */
export async function getInstalledBankApps(
  forceRefresh = false,
): Promise<InstalledBankApp[]> {
  if (Platform.OS !== "android" || !installedAppInfo) return [];
  if (!forceRefresh && installedAppsCache) return installedAppsCache;

  const candidates = BANK_CODES.filter((code) => code !== "UNKNOWN");
  const results = await Promise.all(
    candidates.map(async (code): Promise<InstalledBankApp | null> => {
      const packageNames = BANK_ANDROID_PACKAGES[code];
      for (const packageName of packageNames) {
        const info = await installedAppInfo.getInstalledAppInfo(packageName);
        if (info !== null) {
          return {
            code,
            appName: info.appName || getBankMetadata(code).displayName,
            icon: info.icon || null,
          };
        }
      }
      return null;
    }),
  );

  installedAppsCache = results.filter(
    (app): app is InstalledBankApp => app !== null,
  );
  return installedAppsCache;
}
