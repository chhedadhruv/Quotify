const {withAppBuildGradle} = require('expo/config-plugins');

// Signs release builds with the upload key from the MYAPP_UPLOAD_* Gradle properties
// (kept in ~/.gradle/gradle.properties, never in the repo). android/ is regenerated on
// every prebuild, so the signing config is re-added here. Without the properties the
// release build keeps the debug key, which Google Play rejects.
const RELEASE_SIGNING = `        release {
            if (project.hasProperty('MYAPP_UPLOAD_STORE_FILE')) {
                storeFile file(MYAPP_UPLOAD_STORE_FILE)
                storePassword MYAPP_UPLOAD_STORE_PASSWORD
                keyAlias MYAPP_UPLOAD_KEY_ALIAS
                keyPassword MYAPP_UPLOAD_KEY_PASSWORD
            }
        }
`;

module.exports = config =>
  withAppBuildGradle(config, cfg => {
    let gradle = cfg.modResults.contents;
    if (gradle.includes('MYAPP_UPLOAD_STORE_FILE')) {
      return cfg;
    }
    gradle = gradle.replace(
      /(signingConfigs \{\n\s+debug \{[\s\S]*?\n\s+\}\n)/,
      `$1${RELEASE_SIGNING}`,
    );
    gradle = gradle.replace(
      /(release \{\n\s+\/\/ Caution![\s\S]*?\n\s+)signingConfig signingConfigs\.debug/,
      "$1signingConfig project.hasProperty('MYAPP_UPLOAD_STORE_FILE') ? signingConfigs.release : signingConfigs.debug",
    );
    cfg.modResults.contents = gradle;
    return cfg;
  });
