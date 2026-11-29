const fs = require('fs');
const path = require('path');
const {
  withAndroidManifest,
  withDangerousMod,
  withStringsXml,
  AndroidConfig,
} = require('expo/config-plugins');

// Re-applies the home-screen widget after every prebuild. android/ is generated, so the real
// sources live in widgets/android/ (Kotlin provider plus layout, drawables and widget info).
// The provider reads the quotes the app shares through modules/quotify-widget-sync.
const PROVIDER = '.QuoteWidgetProvider';
const REFRESH_ACTION = 'com.dhruvchheda.quotify.REFRESH_WIDGET';

function copyDir(from, to) {
  fs.mkdirSync(to, {recursive: true});
  for (const entry of fs.readdirSync(from, {withFileTypes: true})) {
    const src = path.join(from, entry.name);
    const dest = path.join(to, entry.name);
    if (entry.isDirectory()) {
      copyDir(src, dest);
    } else {
      fs.copyFileSync(src, dest);
    }
  }
}

const withWidgetFiles = config =>
  withDangerousMod(config, [
    'android',
    async cfg => {
      const root = cfg.modRequest.projectRoot;
      const main = path.join(cfg.modRequest.platformProjectRoot, 'app/src/main');
      const javaDir = path.join(main, 'java/com/dhruvchheda/quotify');
      fs.mkdirSync(javaDir, {recursive: true});
      fs.copyFileSync(
        path.join(root, 'widgets/android/QuoteWidgetProvider.kt'),
        path.join(javaDir, 'QuoteWidgetProvider.kt'),
      );
      copyDir(path.join(root, 'widgets/android/res'), path.join(main, 'res'));
      return cfg;
    },
  ]);

const withWidgetString = config =>
  withStringsXml(config, cfg => {
    cfg.modResults = AndroidConfig.Strings.setStringItem(
      [
        {
          $: {name: 'widget_description'},
          _: 'Your quote of the day, right on your home screen',
        },
      ],
      cfg.modResults,
    );
    return cfg;
  });

const withWidgetReceiver = config =>
  withAndroidManifest(config, cfg => {
    const app = cfg.modResults.manifest.application[0];
    const receivers = app.receiver ?? [];
    if (!receivers.some(item => item.$['android:name'] === PROVIDER)) {
      receivers.push({
        $: {'android:name': PROVIDER, 'android:exported': 'true'},
        'intent-filter': [
          {
            action: [
              {$: {'android:name': 'android.appwidget.action.APPWIDGET_UPDATE'}},
              {$: {'android:name': REFRESH_ACTION}},
            ],
          },
        ],
        'meta-data': [
          {
            $: {
              'android:name': 'android.appwidget.provider',
              'android:resource': '@xml/quote_widget_info',
            },
          },
        ],
      });
    }
    app.receiver = receivers;
    return cfg;
  });

module.exports = config =>
  withWidgetReceiver(withWidgetString(withWidgetFiles(config)));
