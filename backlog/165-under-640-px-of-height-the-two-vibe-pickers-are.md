---
id: 165-under-640-px-of-height-the-two-vibe-pickers-are
type: code
size: S
state: done
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model:
done_when: at 700 x 600 and at 360 x 600 no tile of the vibe picker and of the borrow picker stands over another part or past the foot of the screen; tools/textroom.py reads it and is red on the build before
claim:
closed: 2026-12-26
---

# Under 640 px of height the two vibe pickers are taller than their place

Found by the reader of item 161 on 25 Dec 2026; the same in the build before it. At 700 x 600 the bottom row of the vibe picker (508 to 556 px) stands 16 px under the line with the More switch (from 540 px). In the borrow picker the last row ends at 636 px, below a screen of 600 or 620 px; not checked: if it scrolls. `tools/textroom.py` does not see either.
