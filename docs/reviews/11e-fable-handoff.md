# Bundle 11e: handoff to the Fable session

Pedro, 30 Nov 2026: record every problem N1 to N3 leave, so that the chat right after this bundle is a Fable session (`docs/RUN.md` 6) that fixes what is wrong and adjusts the backlog before any further row runs on faulty code. Bundle 12 does not start until row V1 is Done.

Every builder, reviewer, fixer and player of N2, N3 and the bundle pass appends here, under its row's heading, each problem it could not fix in its budget or found in the spec, a test or a band: what, where (file, test name), the numbers, and what it blocks. The main chat adds the rows it thinks must change. No agent edits this file's other sections.

## From N1 (carried as C56, `docs/reviews/N1.md`, `N1-review.md`)

Spec questions (need a decision, not more building):
- `nctShare` floors: 4.2 allows figures only on weak onsets just before a strong one, at Tension times the profile's chance; the planned vibes' motifs have few such onsets. No vibe with a floor above 0 reaches it on every phrase.
- Drift: 10 of 16 different motifs over 16 seeds (C48a); Tension gives the same notes at both ends on 48 of 64 (Drift), 43 (Hook), 24 (Roll). More onsets need new cells; a smaller claim is a spec change.
- Range 0 leaves a 6-semitone window where 4.7's ending rules cannot be met (Deep techno, 2-step, Deep house): 38 of 1248 knob-end runs fall back.
- C49a: Phrase's "units one and three the same", 7 of 132; the redo's direction.
- `back` breaks: wider fixes broke M3 and M5/M6 tests; Hook 56, Phrase 59, Roll 33, Drift 39 per 192 phrases.
- Drum and bass: the leap sits at a unit start on 25 of 64 seeds (4.3 says a unit boundary); its step back is a scale step on 22 of 64.
- Recorded measured misses, no band moved: Minimal techno distinct pitches and kept range; Ambient `endLong` (0.875, seed 1975980065; version 3 gives the same).

Process problems:
- The P9 ring Follow click check is a flake at or over its line on the old build too (2 of 3 runs): undiagnosed, K2.
- Processes the main chat starts detached die a few minutes after its reply ends (the first two full smokes were lost); a smoke at close must be run in the foreground with polling, or by an agent. Add to `docs/RUN.md` 4.
- A smoke at close takes about 80 minutes of polling; a restart kills it.

## From N2

(appended by N2's agents)

## From N3

(appended by N3's agents)

## From the bundle player pass

(appended by the player)

## Rows the main chat thinks must change

- Bundle 12 (F5 to F7) waits for V1.
- N3's Done-when ("the first six lines of M5's Done-when hold for every vibe the planner can now meet") is mostly unreachable until the spec questions above are decided; V1 decides them, and a new bundle (11g) then builds and retunes on the settled spec.
