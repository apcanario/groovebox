---
id: 006-the-play-listing-moves-to-fastlane
type: code
size: S
state: ready
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model: sonnet
done_when: python3 scripts/release/release.py listing passes, the text is equal word for word, and .agent/gate.toml starts the part release for fastlane/**
claim:
---

# The Play listing moves to fastlane/

`release.py` and its gate part read the store text and pictures only in `fastlane/metadata/android/en-US/` (toolkit `release/README.md`). They stand in `store/README.md`, `store/icon-512.png`, `store/feature-graphic-1024x500.png` and `store/phone/`. `media.toml`, `media.lock` and `tools/make_icon.py` write to `store/`, so their paths move too. The words do not change. Not done in step P12: the store text was not part of it.
