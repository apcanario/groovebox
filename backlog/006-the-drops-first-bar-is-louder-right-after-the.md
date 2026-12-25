---
id: 006-the-drops-first-bar-is-louder-right-after-the
type: code
size: S
state: done
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model: opus
done_when: the setting or the read that makes the difference is named in docs/reviews/, and check_peak passes in both places
claim:
closed: 2026-12-24
---

# The drop's first bar is louder right after the Drop walk

Found in step P12, twice on the same build: `check_peak` (Deep house, Pump at full, Punch 1, Click 1) read `a bar of the drop is +2.96 dB from the section`, then `+2.83 dB`, the first bar only, when it ran straight after `walk_drop` in one browser. After the five drops of drop group 1, where it has always run, it passed in the night of 22 Dec 2026. So something that the walk leaves behind changes the next song's drop: a setting that a new song does not reset, or the check's own order. Not looked into.

Done: docs/reviews/006-first-bar.md. The check read the bar of the impact, because its settings went to the old song. The app is right.
