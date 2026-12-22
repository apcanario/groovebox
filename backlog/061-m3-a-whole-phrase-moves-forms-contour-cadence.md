---
id: 061-m3-a-whole-phrase-moves-forms-contour-cadence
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

# M3. A whole phrase: moves, forms, contour, cadence

**M3. A whole phrase: moves, forms, contour, cadence** (30 Nov 2026). Built in one slice, reviewed (fix: `docs/reviews/M3.md`, 3 errors, 6 should-fix, 4 minor), applied except M2 (Roll's sequence on chord changes, carried) and the choices named in C49. "At Variation 1 every slot not a or A is developed" is met as drawn; as played, 11.5 to 22.9% of developed slots revert to `repeat` under 4.4's guard (C49c). Two Done-when lines were unmet and carried as C49a, both marked `it.fails` with their numbers: Hook's "only the last unit differs" (8 of 192 same-chord comparisons; released by M4, 482c8e3) and Phrase at U = 4 "units one and three the same" (7 of 132). `src/music/leadMotif.ts` has the ten moves with `guardMove`, the forms for U = 1, 2, 4 and 8 in the four styles, the anchor path with `stride` and the one-peak rule, the endings and `planMotifPhrase` with its fallback ladder to version 3 (counter 0 at default knobs over 64 seeds, 3 moods, 4 styles). Nothing calls it; nothing the app plays changed.

Section: Done
