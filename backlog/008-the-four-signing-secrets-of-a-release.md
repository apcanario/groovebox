---
id: 008-the-four-signing-secrets-of-a-release
type: code
size: S
state: waiting
blocked_by: []
touches:
needs_pedro: Do you want grv on Google Play? Then save the four signing secrets.
place: laptop
model:
done_when: release.py open --dry-run no longer says that secrets are missing
claim:
---

# The four signing secrets of a release

`release.yml` makes the signed Play bundle only when the repo has them (toolkit `release/README.md`). Without them a release still builds, tags and publishes, and says `no signed bundle: secrets missing`. The key `android/app/debug.keystore` is public and must never sign it (D11).

## For Pedro
Device: laptop
App: GitHub, in the browser
Button: Open https://github.com/apcanario/groovebox/settings/secrets/actions and press New repository secret, four times. First make the upload key once with keytool (docs/INSTALL.md does not cover it: ask a chat for the command).
Paste: the names, one for each secret: ANDROID_KEYSTORE_B64, ANDROID_KEYSTORE_PASSWORD, ANDROID_KEY_ALIAS, ANDROID_KEY_PASSWORD
You see: The four names in the list of repository secrets.
Minutes: 15
