---
id: 007-the-play-listing-moves-to-fastlane
type: code
size: S
state: done
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model: sonnet
done_when: python3 scripts/release/release.py listing passes and the text is equal word for word (the gate line is item 172)
claim:
closed: 2026-12-26
---

# The Play listing moves to fastlane/

`release.py` and its gate part read the store text and pictures only in `fastlane/metadata/android/en-US/` (toolkit `release/README.md`). They stand in `store/README.md`, `store/icon-512.png`, `store/feature-graphic-1024x500.png` and `store/phone/`. `media.toml`, `media.lock` and `tools/make_icon.py` write to `store/`, so their paths move too. The words do not change. Not done in step P12: the store text was not part of it.

Done by PL-11, 26 Dec 2026, without the gate: `.agent/gate.toml` stays as it was, and its line is item 172.
