---
id: 005-android-the-version-name-holds-the-run-number
type: code
size: S
state: done
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model: sonnet
done_when: release.py open --bump minor --dry-run prints its plan with no refusal, and tools/release_check.py passes
claim:
closed: 2026-12-25
---

# Android: the version name holds the run number

`scripts/release/release.py open` refuses it: `android/app/build.gradle` makes `versionName` from `GITHUB_RUN_NUMBER` (`0.0.1+27`), so the store would show that number. The repair is one line: `versionName webVersion`. It was not made in step P12, because it changes what ships. `versionCode` still rises with each build.
