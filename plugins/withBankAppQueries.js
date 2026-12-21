const { withAndroidManifest } = require('expo/config-plugins');
const bankAndroidPackages = require('../src/infrastructure/device/bankAndroidPackages.json');

const BANK_PACKAGE_NAMES = Array.from(
  new Set(Object.values(bankAndroidPackages).flat()),
);

/**
 * Declares supported Philippine bank and e-wallet package names in AndroidManifest `<queries>`
 * so Android 11+ package visibility allows `expo-intent-launcher` to open them.
 *
 * @param config Expo config object.
 * @returns Updated Expo config with `<queries><package ... /></queries>` entries.
 */
module.exports = function withBankAppQueries(config) {
  return withAndroidManifest(config, (modConfig) => {
    const manifest = modConfig.modResults.manifest;
    if (!Array.isArray(manifest.queries) || manifest.queries.length === 0) {
      manifest.queries = [{}];
    }

    const queriesEntry = manifest.queries[0];
    if (!Array.isArray(queriesEntry.package)) {
      queriesEntry.package = [];
    }

    const existingNames = new Set(
      queriesEntry.package
        .map((pkg) => pkg?.$?.['android:name'])
        .filter(Boolean),
    );

    for (const packageName of BANK_PACKAGE_NAMES) {
      if (!existingNames.has(packageName)) {
        queriesEntry.package.push({
          $: { 'android:name': packageName },
        });
      }
    }

    return modConfig;
  });
};
