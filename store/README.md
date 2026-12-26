# grv on Google Play

Everything the Play Console asks for in the store listing, ready to paste or upload. The graphics are drawn by the shared media kit from `media.toml` and `tmpl/` (`npm run media:cards`), the icon by `npm run icon`. Play, Vibes, Knobs and Desk show `portfolio/shots/`; Chords, Punch and Dock show `store/shots/`; all are of the app as of 22 Dec 2026 (L4). Compared with the app of 26 Dec 2026: the same look; only the words on the chosen vibe are darker now.

## Graphics

| Play Console field | File | Spec |
|---|---|---|
| App icon | `icon-512.png` | 512 x 512 PNG, no alpha; Play rounds the corners |
| Feature graphic | `feature-graphic-1024x500.png` | 1024 x 500 PNG, no alpha |
| Phone screenshots | `phone/01-play.png` to `phone/05-punch.png` | 5 of 1080 x 1920 (9:16) |
| 7-inch and 10-inch tablet screenshots | `tablet/01-desk.png` (1920 x 1080), `tablet/02-dock.png` (1080 x 1920) | 16:9 and 9:16, sides 1080 or more |

The launcher icon in the APK is the same art (take 2c, "Roll", from the icon canvas, 7 Dec 2026): adaptive foreground, monochrome for themed icons, legacy square and round, every density, under `android/app/src/main/res/mipmap-*`.

## Store listing

**App name** (30 max): `grv`

**Short description** (80 max, 66 used):

```
A phone groovebox: pick a vibe, it plays, turn the knobs and jam.
```

**Full description** (4,000 max):

```
grv is a groovebox for your phone. Pick a vibe and it starts playing: drums, bass, chords and two synth layers, all in one key and tempo. Then you jam.

Turn the knobs to shape each synth. Bring layers in and out. Switch between four sections of the song: switches and layer changes land on the next bar, so it always stays in time. Hit DROP for a build-up, a cliffhanger and a bigger chorus, then take it back down.

WHAT IT PLAYS
Deep techno, melodic techno, minimal techno, dub techno, deep house, progressive, drum and bass, 2-step, breakbeat, lo-fi, downtempo, synthwave, ambient and drone, and more under the fold.

SIMPLE OR ADVANCED
Simple mode is zero-thinking: chords picked by mood, not music theory, big controls, no scrolling. Advanced opens every parameter: scales and chord progressions, step patterns, envelopes, effects and sends.

PERFORM
Punch pads for cut, sweep, stutter, echo, wash and riser. Morph lets the jam slowly drift on its own. A harmony pad moves the melodies of the whole piece as you slide.

RECORD
Record a take and save it as an MP3, ready to share.

ON A TABLET
In landscape it becomes a desk, with every layer and control within reach.

NO SAMPLES, NO ACCOUNTS
Every sound is synthesized live on the phone. No samples, no sign-in, no ads, no server. Your songs stay on your device.

Best on headphones.
```

**Category:** Music & Audio. **Tags:** music creation, synthesizer, drum machine.

**Contact email:** pedro.canario.92@gmail.com (public, the address of the other apps)

## Policy answers

The answers for each form, with the proof from the code, are in `forms.md`: data safety, content rating, target age, ads, app access, category.

**Privacy policy URL:** https://apcanario.github.io/groovebox/privacy.html (`public/privacy.html`).

## What is missing

- **A signed bundle.** Play takes an Android App Bundle (`.aab`) with an upload key, not the debug APK of `apk.yml`. `release.yml` makes it as soon as the four secrets are there. The package name stays `com.apcanario.groovebox`: another one would be a different app on the phone, and the saved songs would be lost.
- **A way to the privacy page inside the app.** Google asks for it from every app. A line in the settings that opens the page is enough. Not built: this kit changes nothing in the app.

## Pedro's steps

1. **Secrets.** https://github.com/apcanario/groovebox/settings/secrets/actions: `ANDROID_KEYSTORE_B64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`, the upload key that the other apps have. `release.yml` reads these four names.
2. **Release.** A session opens the release pull request with `release.py`; his merge builds the signed bundle. It is `release-aab` at the bottom of the last run of `release`: https://github.com/apcanario/groovebox/actions
3. **Create the app.** https://play.google.com/console, *Create app*: the name, **App**, **Free**, accept the declarations. The package name `com.apcanario.groovebox` can never change after the first upload.
4. **Listing.** *Grow users > Store presence > Store listings*: the text and the pictures. *Store settings*: category, tags, contact e-mail.
5. **Forms.** *Monitor and improve > Policy and programs > App content*: copy `forms.md`.
6. **Closed test.** *Test and release > Testing > Closed testing > Create new release > Upload* the bundle, and accept Play App Signing. At least 12 testers, in for 14 days without a break (https://support.google.com/googleplay/android-developer/answer/14151465).
7. **Production.** *Dashboard > Apply for production*.
