---
id: 027-lean-report-rows-lr45
type: code
size: S
state: waiting
blocked_by: []
touches:
needs_pedro:
waits_for: toolkit: a media kit that draws the app icons from code with the same pixels
place:
model:
done_when: the kit draws the same icons, and tools/make_icon.py and its test are gone
claim:
---

# Lean report rows, LR45

**Lean report rows, LR45** (22 Dec 2026, `docs/lean-report.md`). LR1 to LR44 are done (see Done).
- **LR45. Duplicates of the toolkit** (lane 2). `tools/make_icon.py` and its test stay: the media kit cannot draw the icons. `tools/shots.py` stays: it is the app's screen check, not an image script. Revisit when the kit can do either.

Section: Later

Waits for the media kit of `apcanario/toolkit`.
