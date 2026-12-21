const { withSettingsGradle } = require('expo/config-plugins');

const MARKER = '// [withShortCxxPath]';

const GRADLE_SNIPPET = `
${MARKER}
if (org.gradle.internal.os.OperatingSystem.current().isWindows()) {
  gradle.beforeProject { proj ->
    def shortId = Integer.toHexString(proj.path.hashCode())
    def stagingDir = new File(System.getProperty("java.io.tmpdir"), "q/\${shortId}")

    proj.plugins.withId("com.android.application") {
      def androidExt = proj.extensions.findByName("android")
      if (androidExt != null) {
        androidExt.externalNativeBuild.cmake.buildStagingDirectory = stagingDir
        def args = androidExt.defaultConfig.externalNativeBuild.cmake.arguments
        if (!args.contains("-DCMAKE_OBJECT_PATH_MAX=240")) {
          args.add("-DCMAKE_OBJECT_PATH_MAX=240")
        }
      }
    }

    proj.afterEvaluate {
      def androidExt = proj.extensions.findByName("android")
      if (androidExt != null && androidExt.hasProperty("externalNativeBuild")) {
        def cmake = androidExt.externalNativeBuild?.cmake
        if (cmake != null && cmake.path != null) {
          cmake.buildStagingDirectory = stagingDir
          def args = androidExt.defaultConfig.externalNativeBuild.cmake.arguments
          if (!args.contains("-DCMAKE_OBJECT_PATH_MAX=240")) {
            args.add("-DCMAKE_OBJECT_PATH_MAX=240")
          }
        }
      }
    }
  }
}
`;

/**
 * Keeps Android CMake staging and object paths under Windows' 260-char MAX_PATH limit.
 *
 * @param config Expo config object.
 * @returns Updated Expo config with the Windows-only Gradle hook in android/settings.gradle.
 */
module.exports = function withShortCxxPath(config) {
  return withSettingsGradle(config, (modConfig) => {
    if (modConfig.modResults.language !== 'groovy') {
      return modConfig;
    }

    if (!modConfig.modResults.contents.includes(MARKER)) {
      modConfig.modResults.contents = `${modConfig.modResults.contents.trimEnd()}\n${GRADLE_SNIPPET}`;
    }

    return modConfig;
  });
};
