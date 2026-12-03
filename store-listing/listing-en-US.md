# Quotify: Play Store listing (English, US default)

Positioning: a daily quote habit. A quote of the day, a large searchable library, share cards, a reminder and a widget.
Limits are Play Console limits. Facts below were checked against the app (v1.2.0) on 2026-11-29.

## App name (max 30)

Quotify: Daily Quotes

## Short description (max 80)

A quote of the day, plus 50,000 quotes to search, save and share as pictures.

## Full description (max 4000)

Quotify gives you a good line to start the day with, and a library of 50,000 quotes to explore when you want more.

Open the app and today's quote is waiting. Tap New quote for another, or narrow it down to the topics you care about, like courage, friendship, work or hope. Save the ones you love, group them into collections, and share any quote as a beautiful picture.

QUOTE OF THE DAY
- A fresh quote every day on the Today screen
- Tap New quote any time for another
- Choose topics so new quotes match your mood
- Add the home-screen widget to see the day's quote without opening the app

SEARCH 50,000 QUOTES
- Search by word, author or topic, with results as you type
- Browse 67 topics and thousands of authors, from philosophers to scientists to poets
- Everything is stored in the app, so it works without a connection

SAVE AND ORGANISE
- Tap the heart to save a quote
- Group favourites into collections, such as Morning or Motivation
- Export your saved quotes whenever you like

SHARE AS A PICTURE
- Turn any quote into an image with one tap
- Six card styles, from deep Dusk to soft Paper
- Or copy the text, or share it as plain text

A DAILY REMINDER
- Pick a time and get that day's quote as a notification
- Tap it to open the quote
- Optional, and you can choose which topics it draws from

MADE TO BE CALM AND PRIVATE
- No account and no sign-in
- Your favourites and settings stay on your phone
- Light and dark themes that follow your phone, or choose your own
- Optional haptic feedback

ABOUT THE QUOTES
Most quotes come from Wikiquote and are available under the CC BY-SA 3.0 licence, credited to the author whose page they appear on. Quotes marked as disputed or misattributed there are left out, but quotation history is hard and mistakes can still happen. Topics are assigned automatically. You can read the sources and licences in the app under Settings.

Download Quotify and start your day with a line worth keeping.

## Notes for you (not part of the listing)

- Not claimed, because the app does not do them: accounts or sync, translations or other languages, quotes of your own, audio, themes beyond the six card styles, iPad support, widgets with more than one size.
- "50,000" is exact for this build (`src/data/libraryBuild.json`). "67 topics" and "thousands of authors" (3,090) also match the library. Update all three if the library changes.
- "Works without a connection": true. The app makes no network requests for content; the only links that open the web are Privacy policy and Quote sources, which open in the browser.
- Ads: the Play Console ads declaration must stay "No ads". Do not write "No ads", "free", "best", "top" or "offer" in the listing text: Play rejected TrackaExpense's short description on 2026-11-12 for promotional wording.
- Keywords are not a field on Google Play; the words that matter for search are in the title, short description and full description above.
- Wikiquote attribution (CC BY-SA 3.0) is required. It is in the "About the quotes" paragraph, in the app (Settings, Quote sources and licences) and on https://quotify.dhruvchheda.com/credits.
- The "Dusk" and "Paper" style names are as in the app. The six styles are Dusk, Sunrise, Forest, Ocean, Paper and Ink.

## Store settings

| Field | Value |
| --- | --- |
| Category | Lifestyle |
| Tags | Lifestyle, Quotes (CONFIRM what Play offers for your category) |
| Contact email | me@dhruvchheda.com |
| Website | https://quotify.dhruvchheda.com |
| Privacy policy URL | https://quotify.dhruvchheda.com/privacy |
| Ads | No |
| In-app purchases | No |
| Price | Free |

## Data safety form (draft)

CONFIRM against the release build before you submit. The form must match what the app does.

- Does the app collect or share any of the required user data types? **No.**
- Is all of the user data collected by your app encrypted in transit? Not applicable (no data collected).
- Data deletion: not applicable, because nothing leaves the device; uninstalling removes everything.
- The app has no accounts, no analytics or crash-reporting SDK, no advertising SDK, and does not read contacts, location or files.
- Permissions in the release build (checked on 2026-11-29 with `./gradlew :app:processReleaseMainManifest`):
  - Used by the app: `POST_NOTIFICATIONS` (optional daily reminder), `VIBRATE` (optional haptics), `RECEIVE_BOOT_COMPLETED` (so scheduled reminders survive a restart), `WAKE_LOCK` (delivers the reminder).
  - Declared but not used for content: `INTERNET` and `ACCESS_NETWORK_STATE` (added by the Expo template; the app makes no network requests for quotes), and `com.google.android.c2dm.permission.RECEIVE` and `BIND_GET_INSTALL_REFERRER_SERVICE` (added by the notifications library; the app has no push service).
  - Removed in `app.json` (`android.blockedPermissions`): `SYSTEM_ALERT_WINDOW` and twenty launcher-badge permissions that the notifications library adds and this app never uses.
  - Declaring INTERNET does not change the Data safety answers, but if a reviewer asks: the app has no analytics, ads or accounts and sends nothing off the device.

## Content rating (IARC)

CONFIRM by completing the questionnaire. The quotes are unmoderated third-party text. Strong language is filtered out, but the library discusses war, religion, politics and death as quotes naturally do, so answer the violence and sensitive-content questions honestly rather than assuming "none".

## Graphics

| Asset | File | Size |
| --- | --- | --- |
| App icon | `play/play-icon-512.png` | 512 x 512 |
| Feature graphic | `play/feature-graphic.jpg` | 1024 x 500 |
| Phone screenshots (7) | `play/phone-1.jpg` to `phone-7.jpg` | 1080 x 1920 |

Screenshot order and captions: 1 A quote for every day, 2 Search 50,000 quotes, 3 Six card styles, 4 Keep what moves you, 5 Share it beautifully, 6 On your home screen, 7 Light and dark.

## Before you submit (checklist)

1. Release build uploaded to the right track, version 1.2.0 (versionCode in the yymmddhh format, from `npm run version:bump`).
2. Graphics uploaded: icon, feature graphic, at least 2 phone screenshots (7 prepared).
3. Data safety form and content rating saved.
4. Ads declaration: No ads. Target audience: confirm it is not directed at children under 13.
5. Short description and title pasted exactly as above; if Play rejects wording, change only that field.
