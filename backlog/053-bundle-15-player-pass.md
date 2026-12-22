---
id: 053-bundle-15-player-pass
type: code
size:
state: done
blocked_by: []
touches:
needs_pedro:
place:
model:
done_when:
claim:
---

# Bundle 15 player pass

**Bundle 15 player pass** (7 Dec 2026, `docs/reviews/bundle-15.md`). U1, U2 and U3 rechecked on the final build at 390 x 844, 412 x 915, 1280 x 800 and 800 x 1280, small type read at real size (none under 11 px in Newsreader); every tested Done-when line held. Verdict pass with fixes: 0 errors, 7 should-fix, 5 minor. Applied by its fixer: S1 and S2 (Newsreader under 14 px at 500, the page chips and text-fit), S3 (the weight check in `tools/shots.py`, shown failing first), S6 (the frame walk at 390 x 844), S7 (the after set retaken on the final build), M1 (headings inset 12 px), M2 (DROP's word centred), M5 (README Status). Carried in C68: S4 and S5 (sizing, for Pedro), M3 and M4 (for his eye), and what the new 390 x 844 walk found (C68 p: Advanced instrument pages overflowing by 6 to 26 px, there before the fixer). Full smoke 13 of 13. Bundle 15 is done.

Section: Done

Built as the pick says. No answer is needed: Pedro can veto it in a `Notes:` line, and G7 works that.
