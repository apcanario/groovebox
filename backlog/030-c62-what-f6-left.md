---
id: 030-c62-what-f6-left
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

# C62. What F6 left

**C62. What F6 left** (6 Dec 2026, F6 fixer; `docs/reviews/F6.md` "Fixer", `docs/reviews/F6-review.md`). For G7 or the bundle 12 player pass. (a) Review S5: a chord with two or more tones off the scale gives more than 17 lane units, and `deskLanes` returns `reach: false` (lanes kept at 10 mm, 136 px wide; the top wide lane out of the right arc). No vibe's progressions do it (tested); a user's chord edit can. Fix: shrink the lanes' width to the arc and accept narrower lanes, with a test, or a decision. (b) The grid's pads are outside the left arc at 1280 x 800 (15 of 20 in both modes, 464 to 798 px from the corner against 439 px): printed by `PERFORM_MM`, not failed (D17). (c) H5's numbers are still assumed (1280 x 800, 65 mm).

Section: Carried

**Closed by GR-12, 27 Dec 2026.** (a) Cannot occur: the app stores a chord as a degree of the song's key and mood, so no tone is off the scale; every chord in every key and mood gives lanes in reach (test in `src/ui/f6desk.test.ts`). (b) Left: accepted in spec 10.6 and D17. (c) Waits for the reach test: H5, item 015.
