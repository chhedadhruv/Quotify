# Quotify: Apple App Store content (iOS 1.1.0)

Paste-ready text for App Store Connect. Separate from `listing-en-US.md`, which is the Google Play copy.
Items marked CONFIRM need your decision or a check in App Store Connect before you submit.

App Store ID: 6752856211. Bundle ID: com.dhruvchheda.quotify. Apple team: 3NA8RA9452.
Live listing: https://apps.apple.com/us/app/quotify-daily-inspiration/id6752856211 (currently the old app, named "Quotify - Daily Inspiration").

## App information

| Field | Value |
| --- | --- |
| Name (30) | Quotify: Daily Quotes |
| Subtitle (30) | Quotes, Widgets & Share Cards |
| Primary category | Lifestyle |
| Secondary category | Reference |
| Content rights | Contains third-party content (Wikiquote, CC BY-SA 3.0). Answer "Yes, and I have the necessary rights": the licence permits reuse with credit |
| Age rating | CONFIRM by completing the questionnaire (see below) |
| Price | Free, no in-app purchases |
| Copyright | 2026 Dhruv Chheda |
| Support URL | https://quotify.dhruvchheda.com/contact |
| Marketing URL | https://quotify.dhruvchheda.com |
| Privacy Policy URL | https://quotify.dhruvchheda.com/privacy |
| Terms (optional) | https://quotify.dhruvchheda.com/terms |

The old listing is named "Quotify - Daily Inspiration". Renaming keeps the same App Store ID, so existing users keep their install and the update path. CONFIRM you want the new name, otherwise keep the old one.

## Promotional text (170 max, can be changed without a new build)

```
Start each day with a quote worth keeping. Search 50,000 quotes, save favourites, share them as pictures, and add the widget to your home screen.
```

## Description (4000 max)

```
Quotify gives you a good line to start the day with, and a library of 50,000 quotes to explore when you want more.

Open the app and today's quote is waiting. Tap New quote for another, or narrow it down to the topics you care about, like courage, friendship, work or hope. Save the ones you love, group them into collections, and share any quote as a beautiful picture.

QUOTE OF THE DAY
A fresh quote every day on the Today screen. Tap New quote any time for another, and choose topics so new quotes match your mood. Add the home-screen widget to see the day's quote without opening the app.

SEARCH 50,000 QUOTES
Search by word, author or topic, with results as you type. Browse 67 topics and thousands of authors, from philosophers to scientists to poets. Everything is stored in the app, so it works without a connection.

SAVE AND ORGANISE
Tap the heart to save a quote. Group your favourites into collections, such as Morning or Motivation, and export your saved quotes whenever you like.

SHARE AS A PICTURE
Turn any quote into an image with one tap. Choose from six card styles, from deep Dusk to soft Paper. Or copy the text, or share it as plain text.

A DAILY REMINDER
Pick a time and get that day's quote as a notification. Tap it to open the quote. It is optional, and you can choose which topics it draws from.

CALM AND PRIVATE
No account and no sign-in. Your favourites and settings stay on your iPhone. Light and dark themes follow your phone, or you can choose your own. Haptic feedback is optional.

ABOUT THE QUOTES
Most quotes come from Wikiquote and are available under the CC BY-SA 3.0 licence, credited to the author whose page they appear on. Quotes marked as disputed or misattributed there are left out, but quotation history is hard and mistakes can still happen. Topics are assigned automatically. Sources and licences are in the app under Settings.

Built by Dhruv Chheda.
```

## Keywords (100 max, no spaces after commas)

```
quote of the day,daily,inspiration,motivation,wisdom,affirmations,sayings,proverbs,philosophy
```

93 of 100 characters. Apple indexes the name and subtitle already, so words in them ("quotes", "widget", "share") are left out to leave room for others. Keep the commas without spaces.

## What's New in this version (4000 max)

```
A new Quotify, rebuilt from the ground up.

• 50,000 quotes from thousands of authors, searchable by word, author or topic
• A quote of the day on the Today screen, with New quote whenever you want another
• Collections: group your favourites, and export your saved quotes
• Share cards: turn any quote into a picture in six styles
• A daily reminder at the time you choose
• A home-screen widget with the quote of the day
• Light and dark themes
• A new look, with a serif quote card and a cleaner layout
• Favourites you saved in earlier versions are brought across automatically
```

## Screenshots (iPhone)

- Slot: iPhone 6.3". Accepted sizes (from the TrackaExpense App Store Connect error): 1206 x 2622, 2622 x 1206, 1179 x 2556, 2556 x 1179. The Android set (1080 x 1920) is rejected.
- **Not generated yet.** Apple requires screenshots taken on an iPhone, so the Android captures cannot be used, and the Xcode on this Mac has no Simulator app to tap through the screens with.
- Shot list, in order, with the caption each gets: 1 Today (A quote for every day), 2 Browse with a search for "kindness" (Search 50,000 quotes), 3 Browse topics (Browse by topic), 4 Today in dark mode (Light and dark), 5 the daily notification (A daily reminder). Optional: Saved with collections, and the widget on the home screen.
- Capture them on an iPhone 17 simulator or a real iPhone (set the clock to 9:41 and full battery), save them as `ios-1-today.png`, `ios-2-search.png`, `ios-3-browse.png`, `ios-4-dark.png`, `ios-5-notification.png` in one folder, then compose them with `tools/README.md`. That produces 1206 x 2622 images with the same captions and brand background as the Android set.
- Do not use any screenshot with an Android status bar.

## Product page creative assets

- App Store icon: `app-store/app-store-icon-1024.png` (1024 x 1024, no alpha, no rounded corners; Apple applies the mask).
- Search results asset: CONFIRM the required size in App Store Connect; not generated.

## App Review information

| Field | Value |
| --- | --- |
| Sign-in required | No |
| Contact | CONFIRM: your name, phone and email for the reviewer |

Notes for the reviewer (paste):

```
Quotify is a quote app. It needs no account or sign-in and works without a connection: all quotes are stored in the app.
Notification permission is requested only when the user switches on the optional daily reminder in Settings. The reminder is scheduled on the device; there is no server or push service.
The home-screen widget shows the quote of the day and is added from the iOS widget gallery. It shares data with the app through an App Group (group.com.dhruvchheda.quotify.widgets).
Quotes come from Wikiquote under CC BY-SA 3.0; attribution is in Settings, Quote sources and licences.
```

## Permission purpose strings

The app asks for no camera, photos, location, contacts or microphone access. The only runtime permission is notifications, which has no usage string. `NSLocalNetworkUsageDescription` appears in the generated Info.plist from the development tooling; CONFIRM it is absent from the release build (a release build should not contain it) before you submit.

Other declared capabilities: App Groups (`group.com.dhruvchheda.quotify.widgets`, for the widget). Export compliance: no non-exempt encryption (`ITSAppUsesNonExemptEncryption` is false).

## App Privacy answers (draft)

**Data Not Collected.** CONFIRM against the release build before you submit.

The app has no accounts, no analytics, no crash-reporting SDK and no advertising. Favourites, collections and settings stay on the device. The widget and notifications use only on-device data. Tracking: No.

## Age rating

CONFIRM by completing the questionnaire. The quotes are unmoderated third-party text: strong language is filtered out, but the library discusses war, religion, politics and death, as quotes naturally do. Answer the violence, profanity and mature-theme questions honestly (for example "infrequent") rather than assuming "none". Expect a result around 12+.

## Before you submit (checklist)

1. Build 1.1.0 (build 9) uploaded and processed. Check the widget extension and App Group entitlement are included.
2. Screenshots uploaded in the 6.3" slot (see above).
3. App Privacy answers saved and published.
4. Age rating questionnaire done.
5. Release option: manual, or automatic with phased release.
6. Submit for review.
