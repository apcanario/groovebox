---
id: 013-h4-install-the-apk-and-play-it
type: code
size: S
state: done
blocked_by: []
touches:
needs_pedro: Install the test app on the phone and play it. What breaks?
place: phone
model:
done_when: Pedro's answer is in docs/NEXT.md or in new items
claim:
closed: 2026-12-25
---

# H4. Install the APK and play it

**H4. Install the APK and play it** (27 Nov 2026): once the `apk.yml` run on `main` is green, download `groovebox-debug.apk` from https://github.com/apcanario/groovebox/releases/tag/latest and follow `docs/INSTALL.md` (uninstall any earlier APK once). Check: first tap starts the sound, the screen stays on while playing, backing out of the app stops the jam, a take saves to Downloads and shares, a phone stays portrait, a tablet rotates. Say in the next `Notes:` what breaks. Open until Pedro says done.

Section: By hand (Pedro)

## For Pedro
Device: phone
App: Chrome
Button: Open https://github.com/apcanario/groovebox/releases/tag/latest and press groovebox-debug.apk. Open the file and press Install. Remove an older grv first if the phone says so.
Paste: Notes: APK. Sound at the first tap: <yes/no>. Screen stays on: <yes/no>. Back button stops the jam: <yes/no>. A take saves and shares: <yes/no>. What breaks: <text> (send it in a chat on apcanario/groovebox)
You see: The app grv opens, and the first tap on play starts the sound.
Minutes: 10

**Answer, 25 Dec 2026.** Pedro: "Installed, all works".
