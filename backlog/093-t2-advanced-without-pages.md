---
id: 093-t2-advanced-without-pages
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

# T2. Advanced without pages

**T2. Advanced without pages** (27 Nov 2026). Built in three slices, reviewed (fix: 2 errors, 3 should-fix, 5 minor, all applied), pushed. Report in `docs/reviews/T2.md`. Every instrument panel shows all its controls at once where it measurably fits (`useFull` in `src/ui/tabs/full.ts`, by screen size only), with pages kept elsewhere; Mix as faders with meters from the one motion loop, Chords as editor and library side by side, Drums with a lane and grouped voice rows. The walk checks whole panels at 1024 x 768 and 8 px of slack, and that every phone control is in the whole panel; a unit test fails if the decision follows the jam's content. Spec 9.1 and 9.2 edited. Full smoke 12 of 12. Carried and choices in C32.

Section: Done
