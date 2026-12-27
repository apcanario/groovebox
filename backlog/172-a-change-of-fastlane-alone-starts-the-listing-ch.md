---
id: 172-a-change-of-fastlane-alone-starts-the-listing-ch
type: code
size: S
state: done
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model: sonnet
done_when: gate.py plan for a change of fastlane/ only shows the step check, as it does for design/tokens.json, and paths-ignore of apk.yml and pages.yml names fastlane/**
claim:
closed: 2026-12-27
---

# A change of fastlane/ alone starts the listing check

Left over from item 007 (PL-11, whose worker could not change `.agent/`). `npm run check` reads the Play listing in `tools/test_release_check.py`, but the gate calls `fastlane/**` docs, so a pull request that changes only the listing runs nothing. The repair is one line in `.agent/gate.toml` under `[unit.map]`, tried on a copy: `"fastlane/**" = ["tools/test_release_check.py"]`. It takes the place of the part `release` that item 007 named: `check` runs the same listing check, and a part of its own would build the app first.

A second line, in `.github/workflows/apk.yml` and `.github/workflows/pages.yml`: `- 'fastlane/**'` under `paths-ignore`. The words of the listing were in a `.md` file, which the lists name; as `.txt` files they start a deploy and an APK build when a merge changes only them.

**Closed by GR-21, 27 Dec 2026.** The three lines are in, exactly as written here (guarded; authorization reported by Conductor 16). `gate.py plan` for a commit that changes only `full_description.txt`: before, `"kind": "nothing"`, no step; after, `npm run check` and no smoke part. No store text changed. That a merge of the store text alone starts no page and no app shows only at the first such merge.
