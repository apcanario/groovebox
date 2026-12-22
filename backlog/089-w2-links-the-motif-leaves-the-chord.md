---
id: 089-w2-links-the-motif-leaves-the-chord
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

# W2. Links: the motif leaves the chord

**W2. Links: the motif leaves the chord** (1 Dec 2026). Built in three slices (a pillars, links and the count, `melody.tension`; b enough pitches, Drift's held tone as a count, Tension 0 on the chord, the rewritten tests of 4.2; c `tension` in `checkMelodyBlock`, the four `tension` values, the table and the stop rule), reviewed (fix: `docs/reviews/W2-review.md`, 1 error, 5 should-fix, 5 minor, all applied; `MELODY_TABLE=write npm run table` now writes the table). `melody.tension`: Synthwave 2.5, Drum and bass 2.5, 2-step 2, Breakbeat 1.5. Done-when lines true but one: Tension is not audible on generic Drift (31 of 64, W3), Deep techno (31), Dub techno (24), Ambient (31) (W4), and no `melody` value moves them (C59b). Fixed shape 0 of 64 on all but Synthwave (1); fallbacks 0 of 64. **Stopped by its own stop rule: 2 of 10** (Minimal techno, Synthwave), so V2 opens at the top of bundle 11g and W3, W4 wait; the counts and every line for V2 are C59. `LEAD_VERSION` 3; only `#lab` plays version 4. Close: `check`, `knobs`, `table` passed; full smoke 13 of 13 on its third invocation (`core`'s level floor, a new K2 entry not diagnosed, and `kick`, K2, each failed the first and passed rerun). Docs `docs/reviews/W2.md`.

Section: Done
