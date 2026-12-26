# grv on Google Play

The store listing, texts and pictures, is in `fastlane/metadata/android/en-US/`, ready to paste or upload. This folder keeps the rest: the policy answers, what is missing and the steps. `npm run store` makes every picture again from the app as it is (`tools/store.py`; the icon by `tools/make_icon.py`), all of 26 Dec 2026 now.

## Graphics

In `fastlane/metadata/android/en-US/images/`:

| Play Console field | File | Spec |
|---|---|---|
| App icon | `icon.png` | 512 x 512 PNG, 32 bit, nothing see-through; Play rounds the corners |
| Feature graphic | `featureGraphic.png` | 1024 x 500 PNG, no alpha |
| Phone screenshots | `phoneScreenshots/01-drop.png` to `phoneScreenshots/05-punch.png` | 5 of 1080 x 1920 (9:16) |
| 7-inch and 10-inch tablet screenshots | `01-layers.png` and `02-controls.png` in `sevenInchScreenshots/` (1350 x 2400) and in `tenInchScreenshots/` (1620 x 2880) | 9:16, sides 1080 or more |

The launcher icon in the APK is the same drawing (`tools/icon.svg`, chosen by Pedro on 26 Dec 2026): adaptive foreground, monochrome for themed icons, legacy square and round, every density, under `android/app/src/main/res/mipmap-*`. `npm run icon` makes them all from that one file; the feature graphic has the same letters, so run `npm run store` after a change.

The captions of the screenshots stand word for word in `full_description.txt`; `tools/test_store.py` holds them to it, and the pictures to the limits of Google.

## Store listing

The texts are in `fastlane/metadata/android/en-US/`, one file for each field. `python3 scripts/release/release.py listing` checks their length and the size of the icon and the feature graphic.

| Play Console field | File | Limit |
|---|---|---|
| App name | `title.txt` | 30 characters |
| Short description | `short_description.txt` | 80 characters |
| Full description | `full_description.txt` | 4,000 characters |

**Category:** Music & Audio. **Tags:** music creation, synthesizer, drum machine.

**Contact email:** pedro.canario.92@gmail.com (public, the address of the other apps)

## Policy answers

The answers for each form, with the proof from the code, are in `forms.md`: data safety, content rating, target age, ads, app access, category.

**Privacy policy URL:** https://apcanario.github.io/groovebox/privacy.html (`public/privacy.html`). In the app: tab Mix, page Audio, *Privacy policy* (Advanced on a tablet: tab Mix, beside Morph's dials).

## What is missing

- **A signed bundle.** Play takes an Android App Bundle (`.aab`) with an upload key, not the debug APK of `apk.yml`. `release.yml` makes it as soon as the four secrets are there. The package name stays `com.apcanario.groovebox`: another one would be a different app on the phone, and the saved songs would be lost.

## Pedro's steps

1. **Secrets.** https://github.com/apcanario/groovebox/settings/secrets/actions: `ANDROID_KEYSTORE_B64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`, the upload key that the other apps have. `release.yml` reads these four names.
2. **Release.** A session opens the release pull request with `release.py`; his merge builds the signed bundle. It is `release-aab` at the bottom of the last run of `release`: https://github.com/apcanario/groovebox/actions
3. **Create the app.** https://play.google.com/console, *Create app*: the name, **App**, **Free**, accept the declarations. The package name `com.apcanario.groovebox` can never change after the first upload.
4. **Listing.** *Grow users > Store presence > Store listings*: the text and the pictures, from `fastlane/metadata/android/en-US/`. *Store settings*: category, tags, contact e-mail.
5. **Forms.** *Monitor and improve > Policy and programs > App content*: copy `forms.md`.
6. **Closed test.** *Test and release > Testing > Closed testing > Create new release > Upload* the bundle, and accept Play App Signing. At least 12 testers, in for 14 days without a break (https://support.google.com/googleplay/android-developer/answer/14151465).
7. **Production.** *Dashboard > Apply for production*.
