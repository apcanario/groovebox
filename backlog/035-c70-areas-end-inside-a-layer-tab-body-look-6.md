---
id: 035-c70-areas-end-inside-a-layer-tab-body-look-6
type: code
size: S
state: done
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model:
done_when: each point is repaired, gone with its proof, or left with its reason (GR-12)
claim:
closed: 2026-12-27
---

# C70. Areas end inside a Layer tab body, look 6

**C70. Areas end inside a Layer tab body, look 6** (20 Dec 2026, L1 fixer; L1 review E3, case 12 of `docs/reviews/L1.md`). 8.13: groups sit 12 px apart on the body. Inside the Layer tabs the blocks (head, mode row, style row, lane, dials or page, XY pad, sends) stay 6 px apart. Measured at 412 x 915, playing: Simple Layer 1 has 7 block gaps (42 px more at 12 px), Advanced Layer 1 has 6 (36 px more); tried on Simple with the lane and XY pad at their floors, the pad ran into the strip's gap. Neither fits without a control shrinking. `look6.test.ts` keeps the `it.todo` with these numbers. Also, at 360 x 640 (not a phone target, D6) in look 6: the Simple Layer tabs overflow by 8 px (Arp, Pad, Drone) and 36 px (Lead), from 8.13's spacing; `shots.py --look 6` sets aside only the Advanced Layer overflows at that size, so these still fail it. Owner: L2, or Pedro's call at H13 (accept 6 px inside a tab body, or let a window give more; widen the 360 x 640 allowance to Simple Layer). **Widened by the L2 review S5 (21 Dec 2026):** the same 6 px block gaps stand inside every tab body L2 reskinned (Chords, Drums, Bass, Synth, Mix: the lane, the sub-tab row, the page, the XY pad, the sends), 106 lines of `areasBody` at 390 x 844 (94 after the L2 fixer: Mix's meter now stands 12 px above its sub-tabs). **From the L3 review M2 (21 Dec 2026, L3 fixer):** `tools/look6use.py --tablet` walks only 1280 x 800 and 800 x 1280; the four smaller tablets (1024 x 768, 880 x 620, 768 x 1024, 600 x 960; W2) get `shots.py`'s checks and no use test. For the bundle 24 player pass: add them to the walk with `--no-room`, or look at their pictures.

Section: Carried

**After L4 (22 Dec 2026).** Pedro approved the look as built (H14), so the 6 px between blocks inside a tab body is accepted. The overflows at 360 x 640 are gone: a phone under 384 px wide keeps the old look's spacing (`design/tokens.json`). Open: the four smaller tablets in the use test (`tools/lookuse.py --tablet`), and the `it.todo` of `src/ui/lookStyle.test.ts`. In this text look 6 is now the app's look, `src/look6.css` is `src/style.css`, `look6use.py` is `lookuse.py` and spec 8.13 is 8.12.

**Closed by GR-12, 27 Dec 2026.** The 6 px are accepted (H14), so the `it.todo` is gone. The use test (`tools/lookuse.py --tablet`) ran once, by hand, with `TABLET_USE` changed to 1024 x 768, 880 x 620, 768 x 1024 and 600 x 960: both modes, each panel: pressable 0, chosen 0, held 0. Its rule for gaps does not hold there: these sizes keep the closer spacing on purpose (W2, accepted at H14).
