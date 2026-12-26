---
id: 164-at-384-px-wide-the-words-of-the-page-tabs-touch
type: code
size: S
state: done
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model:
done_when: tools/textroom.py reads 384 x 740 with no fault
claim:
closed: 2026-12-26
---

# At 384 px wide the words of the page tabs touch the edge of their tab

Found on 25 Dec 2026 with item 161, in the build before it and at any height: at 384 px wide the words of the page tabs stand 1 px or less from the edge of their tab, not 2 px: `Rhythm` 1.1 px, `Drone · B` 0.2 px past it. The rule that stacks the icon over the word ends at 383.98 px, and textroom.py reads 360, 390 and 412 px. A page opened at 412 x 600 shows the same (`Drone · B` 0.4 px past it), before and after item 161; at 412 x 915 there is no fault.
