---
id: 084-f6-perform-on-the-y700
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

# F6. Perform on the Y700

**F6. Perform on the Y700** (6 Dec 2026). Built in three slices (a the sizing model in `src/ui/size.ts`: `pxPerMm` from the stored 1280 x 800 viewport over the 189.5 mm long side, about 6.75 px/mm, `performMinPx` 68 px, the 65 mm reach arcs from the bottom corners, `inOwnReach`, and `openingPanel`, tablet landscape on Harmony, tablet portrait on Chords; b per-control sizing at 1280 x 800: section columns from the desk's left edge with the row labels at their right, the harmony lanes, chord strip and chips in the bottom-right corner sized by `deskLanes` from the song's most lane units; c from 1280 px wide the six punch pads a 68 px column at the desk's left edge from the bottom up, Advanced DROP with Morph over the transport bar, `PERFORM_MM` in `tools/shots.py` and core with its self-test in `check`; spec 9.2 and 10.6 edited), reviewed (fix: `docs/reviews/F6-review.md`, 0 errors, 5 should-fix, 6 minor) and fixed in one pass (`docs/reviews/F6.md` "Fixer": every finding applied but M1 and M5, which ask for no change; Morph first in DROP's row, Play and the six follow chips brought inside the arcs and measured by `PERFORM_MM` (43 controls a mode), the opening panel checked on a fresh page, `PERFORM_KINDS` counting every section pad, the lanes memoised, D17 and C62 written). Done-when (`docs/reviews/F6.md` "Done when"): every performing control at least 10 mm on its short side at 1280 x 800 by the stored px/mm (`PERFORM_MM`, both modes); the seven panels whole at 1280 x 800; rotation with no audio gap; `check` and `smoke` pass; tablet landscape opens on Harmony; phone and tablet portrait unchanged. **Not fully true:** "each control's centre inside the reach arc of its side" holds for the wide lanes, punch pads, section pads, DROP, Morph, Play and the chips, but the grid's pads are out of reach, 15 of 20 in both modes (464 to 798 px from the corner against 439 px), printed by `PERFORM_MM` and not failed (C62 b, D17). H5's numbers are assumed (1280 x 800, 65 mm; H5 stays open). Choices for Pedro's veto: D17. Carried: C62.

Section: Done
