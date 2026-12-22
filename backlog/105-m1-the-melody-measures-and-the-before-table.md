---
id: 105-m1-the-melody-measures-and-the-before-table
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

# M1. The melody measures and the before table

**M1. The melody measures and the before table** (29 Nov 2026). Built in one slice, reviewed (fix: 0 errors, 2 should-fix, 3 minor, all applied except M1, kept with its reason: the audit pins the first phrase at two decimals, as MELODY-SPEC 1.2 says). Report in `docs/reviews/M1.md`. `src/music/melodyMeasure.ts` holds the fourteen measures of MELODY-SPEC 6; `npm run melody-audit` prints versions 1 and 3 for the fourteen top vibes on 8 seeds into `docs/reviews/M1-before.md`, and a test fails when a planner's notes change that table. Nothing the app plays changed. Choices: one onset per sixteenth (the higher note kept); direction needs 3 or more notes; syncopation wraps the beat after the phrase's end to its top; cadencePair is 0 when the first half has no onset; a shorter last unit is compared only at positions it can hold; Ambient's unit is the first cell of its chain (so its motifRhythm 0.10 and motifShape 1.00 over one seed differ from the spec 1.2 scratch table).

Section: Done
