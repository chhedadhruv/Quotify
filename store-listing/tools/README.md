# Making the store graphics

The Play and App Store graphics (headline plus a phone with an app screenshot, on the brand gradient)
are composed by `store-gen-route.tsx`. It is a Next.js route handler, so it runs inside the website
project (`Quotify-Web`), which already has the fonts and the image renderer. It is not kept in the
website permanently, because it would be published with the site.

## Steps

1. Put the raw captures in one folder. The file names are listed in `PLAY` and `IOS` at the top of the
   route:
   - Android (1280 x 2856): `1-today.png`, `2-search.png`, `3-styles.png`, `4-saved.png`,
     `card-export.png` (the 1080 x 1080 image the app's "Share as image" makes), `6-widget-home.png`,
     `7-dark-today.png`
   - iPhone (1206 x 2622): `ios-1-today.png`, `ios-2-search.png`, `ios-3-browse.png`,
     `ios-4-dark.png`, `ios-5-notification.png`
2. Copy the route into the website:
   `mkdir -p "Quotify-Web/src/app/store-gen/[spec]" && cp store-gen-route.tsx "Quotify-Web/src/app/store-gen/[spec]/route.tsx"`
3. Start the website with the folder path:
   `cd Quotify-Web && STORE_RAW=/path/to/raw npm run dev`
4. Download each image: `curl -o phone-1.png http://localhost:3000/store-gen/play-1`
   (`play-1` to `play-7`, `ios-1` to `ios-5`, `feature` for the 1024 x 500 Google Play feature graphic).
5. Play wants JPEG or 24-bit PNG without alpha, so convert: `sips -s format jpeg -s formatOptions 92 in.png --out out.jpg`.
6. Delete `Quotify-Web/src/app/store-gen` again. Do not commit it to the website.

The route needs `output: 'export'` pages to declare `force-static`, which it does, and the fonts in
`Quotify-Web/public/fonts`.

## Capturing the raw screens

Android emulator (Pixel, 1280 x 2856):

- Clean status bar: `adb shell settings put global sysui_demo_allowed 1`, then
  `adb shell am broadcast -a com.android.systemui.demo -e command enter` and the `clock`, `battery`,
  `network` and `notifications` commands (clock `-e hhmm 0941`).
- Open a particular quote on the Today screen: `adb shell am start -a android.intent.action.VIEW -d "quotify://?quote=<id>"`.
  Quote ids are in `data/library/library.json` (the first value of each quote) or `assets/quotes.db`
  (column `uid`).
- The share image: tap "Share as image", then pull the newest `ReactNative-snapshot-image*.png` from the
  debug build's cache: `adb exec-out run-as com.dhruvchheda.quotify cat cache/<file> > card-export.png`.

iPhone: use the iPhone 17 simulator or a real device. Set the status bar with
`xcrun simctl status_bar booted override --time 9:41 --batteryState charged --batteryLevel 100`.
Light and dark: `xcrun simctl ui booted appearance light` or `dark`.
`xcrun simctl push booted com.dhruvchheda.quotify payload.json` shows a notification that looks like
the daily reminder.

## Quotes used in the screenshots

Choose pleasant, uncontroversial quotes: any quote can come up as the quote of the day, so check each
one. The ones used here: Eric Hoffer ("The search for happiness..."), Miguel de Cervantes ("The brave
man carves out his fortune..."), Aldous Huxley (widget), Paulo Coelho ("Lovers need to know..."),
Simone Weil, and a search for "kindness" (Laozi, Albert Schweitzer, Jack Kerouac).
