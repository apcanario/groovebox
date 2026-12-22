---
id: 139-f0-the-rubber-bass-fix-c24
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

# F0. The rubber-bass fix (C24)

**F0. The rubber-bass fix (C24)** (28 Nov 2026). Built in two slices (a the oscillators run for the life of their voice set, started together once, `src/engine/bassRun.ts`; b the sub's pitch follows the wave's frequency signal, `tools/basscheck.py` with stall, levels and probe), reviewed (fix: 1 error, 3 should-fix, 5 minor, all applied; the error was a wave change in mid-note freeing the wave's set while its sub still sounded, a DC click), pushed. Report in `docs/reviews/F0.md`. Stall test: 0.83 or more on the new build, down to -0.80 on 059fc3b. All nine bass patches within 0.29 dB of the old build. Probe: 0 of 24 runs failed a level line (8 of 24 before). drop-5 and drop-6 three times in a row each. Full smoke 12 of 12. Carried in C36.

Section: Done
