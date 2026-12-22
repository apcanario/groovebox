---
id: 094-t3-punch-pads-movement-and-many-fingers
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

# T3. Punch pads, movement and many fingers

**T3. Punch pads, movement and many fingers** (27 Nov 2026). Built in three slices (engine, pads, motion and many fingers), reviewed (fix: 2 errors, 3 should-fix, 9 minor, 14 findings applied except parts of M2, M6 and M8), pushed. Report in `docs/reviews/T3.md`. Six punch pads (`src/music/punch.ts`, `src/engine/punch.ts`, `src/ui/punch.tsx`) on the phone's Punch page of Mix and in the tablet band beside DROP, each starting and ending on the beat, bar or sixteenth its rule names, tested on a fake audio clock and in the browser; pads pulse from their instrument's meter and a ghost pointer shows the Filter sweep and the filter LFO, all in the one motion loop (`src/ui/motion.ts`, a test fails on a second loop), all off under Still; `walk_fingers` moves two dials, the XY pad with a pad and three pads with real touch points and fails when only the first finger is handled. Full smoke 12 of 12. Carried and choices in C33.

Section: Done
