# Bundle 11d player pass: M5, M6, M7, M8

Head `7ae5bfe` (main). Player: Opus 5.5, fresh. Read: `CLAUDE.md`, `docs/RUN.md` 4b, `docs/MELODY-SPEC.md` sections 5 to 8, the rows M5 to M8 as written (`git show 6302444:docs/BACKLOG.md`), their Done entries, Carried C48 to C54 and bundle 11e. No source file changed.

## Runs

- `npm run check`: passed. 69 test files, 1868 passed, 92 expected fail (1960). Build and offline check passed.
- `npm run smoke`: `SMOKE PASSED: all 13 parts green on their fingerprints`; every part skipped as green in the ledger on the head's fingerprints (core `5159133e6b52`, ...). No flake seen, no rerun.
- `python3 tools/shots.py`: `845 screens saved to shots/`, `SHOTS PASSED`. Not left running. It does not visit `#lab` (see m3), so the lab was shot separately (Playwright on `dist/`, round 1, round 2 and Drone at 360 x 640, 412 x 915, 800 x 1280, 1280 x 800): no control under 48 px, no button label overflowing, no page wider than the viewport. Looked at: round 2 at 360 x 640 and 1280 x 800 (each side on its own row on the phone, Best A to C and Same on one row), Drone's round 1 note at 360 x 640.
- Bundle diff `daa3aa5^..HEAD` on `src/styles/`: 14 files, 231 insertions, 0 deletions, each hunk one `melody` block and its comment. The `bands4` values of all thirteen banded vibes equal MELODY-SPEC 7's table (plus `nctStrong` 0 .. 0.34 and `endLong` 1 .. 4 from 7's footnote); no band moved.
- The `it.fails` count adds up: 8 before M5, +45 (M5), +32 (M6), +8 (M7), -1 (M8, C50 released) = 92.

## Done-when, line by line

### M5

| Line | Now |
|---|---|
| Bands at the first phrase and after four change points, all five | Unmet, recorded (C52a): `:bands` and `:bands-lock` are `it.fails` on all five; `MISSED` catches a new miss. |
| Version 3 outside at least one `bands4` band | True, tested (`:v3`, not in `UNMET`). |
| Floors: `motifShape` from 0.6, `distinct` from 3 (Minimal 2) | True, tested on the style files. |
| 0 of 64 fallbacks | True for Melodic techno, Deep house, 2-step; unmet and recorded for Deep techno (1) and Minimal techno (64) (C52b). |
| Every knob's ends give different notes | Unmet and recorded on the cases C52b and C52c name; the rest true, tested. |
| Deep techno's Lock changes notes only; Minimal techno's never an onset | Deep techno true, tested; Minimal techno unmet, recorded (falls back, C52b). |
| Melodic techno's peak between bar 4 and 8, in one unit | Unmet, recorded (C52d). |
| 2-step's Range 0.05 and Note length 0.65 | True, tested. |
| M4 fixtures replay; only the `melody` block added | True (fixture test in `check`; diff above). |
| `M5-after.md` lists every 64-seed miss | True (64 L0 rows and the Misses table). |
| `check` passes | True. |

### M6

| Line | Now |
|---|---|
| M5's first six lines | Bands unmet on all five (C53a); version 3 outside true; floors true; fallback true on four, Breakbeat 2 of 64 recorded (C53b); knob cases recorded (C53b, c); only the `melody` block added true. |
| Progressive's last quarter higher and peak after the middle, 8 of 8 | True, tested. |
| Drum and bass: one leap of a sixth or an octave, then a step back | Unmet, recorded (C53d, `bigLeapBars` not placed). |
| Lo-fi's `direction` negative on 8 of 8 | Unmet, recorded (C53e). |
| Synthwave bars 1 to 3 the same in rhythm | Onsets true, tested; played lengths unmet, recorded (C53f). |
| `M6-after.md` lists every 64-seed miss; `check` passes | True. |

### M7

| Line | Now |
|---|---|
| Dub techno and Downtempo meet M5's first six lines | Bands unmet (C54a); Tension unmet (C54b); version 3 outside, floors, 0 of 64 fallbacks, the other eleven knobs, only the `melody` block: true, tested. |
| Ambient inside its bands; its onsets version 3's step for step | Both unmet, recorded (C54a, C54c). |
| Drone at version 4 plays version 3 note for note, no `bands4` | True, tested (8 seeds, four phrases, seven knob settings). |
| Downtempo's Lock never changes an onset | True, tested. |
| All fourteen style files validate; a broken block is caught | True, tested (field by field, unknown keys, no `lead`). |
| The ten other vibes' style files unchanged; `otherVibes.test.ts`, `kickVibes.test.ts` unedited | True (M7's commits touch four style files; neither test file changed in the bundle). |
| `M7-after.md` table of fourteen kept true by a test; `check` passes | True. |

### M8

Every line true on the final build: the `labSeeds` and round 1 fixtures (`labM8.test.ts`, fixture from `b2d8fc6`; `labSeeds` code unchanged in the diff); round 1 pinned to 3 with `LEAD_VERSION` mocked to 4 (`labPin.test.ts`); round 2's order fixed, all six used, sides differ only in `leadVersion`; Best, Same, reload, tally unmasking, `parseStore` both shapes; Lead forward changes only the two `on` flags (whole-song comparison, fourteen vibes, three versions); `copyText`; the browser lines in `walk_lab` (green in the ledger on the head's core fingerprint); no Tone.js import under `src/lab/`.

### README, BACKLOG, CHANGELOG

README's "What it does today" (M8 line), "Where it is going" (bundle 11e next) and Status rows M5 to M8 and N1 to N3 describe the build. BACKLOG and CHANGELOG agree with the code except S1 and m2.

## Findings

### Errors

None.

### Should-fix

- **S1. Decision D2 says M7 kept Ambient's version 3 chain; it did not.** `docs/BACKLOG.md` 75: "M7 keeps version 3's chain anyway." Version 4 ignores the chain: Ambient's onsets differ from version 3's on 8 of 8 seeds (73 onsets against 59, 19 shared), `ambient:chain` is `it.fails` in `src/music/m7Profiles.test.ts` and C54c records it. Pedro vetoes from this list, so the reason given for D2's Pick is false as written. Fix: "M7 meant to keep version 3's chain; version 4 does not lay it yet (C54c, N1)."

### Minor

- **m1. Drum and bass's `melody` comment says the big leap is done.** `src/styles/drumAndBass.ts` 37 to 40: "the one big leap of a sixth or an octave opens B, then steps back (bigLeapBars, in `lead`)". Version 4 counts big leaps but places none (`src/music/leadMotif.ts` 874, 897: `bigAt: undefined`); no seed of 8 or 64 has a leap of 8 semitones or more (C49g, C53d, `drumAndBass:bigLeap` is `it.fails`). Fix with N1, or reword to "wants ... (not placed yet, C53d)".
- **m2. M5's knob cases are counted as six; they are seven.** `docs/BACKLOG.md` 254 (M5 Done) and `docs/CHANGELOG.md` 12 say "six knob cases give the same notes"; C52c and `UNMET` in `src/music/m5Profiles.test.ts` 72 to 75 list seven (Deep techno Lock, Shape, Tension; Melodic techno Variation; Deep house Shape; 2-step Shape, Tension).
- **m3. `tools/shots.py` does not visit `#lab`.** The lab is the only screen bundle 11d changed and the one Pedro uses for H9, but the screenshot walk RUN.md 4b points the player at never opens it; M8's reviewer and this pass shot it by hand. `walk_lab` now checks sizes and label fit at 360 x 640 (M8 S2), but there are no saved screens to look at. Fix: one lab walk in `shots.py` (both rounds and the fallback box at the four sizes).
- **m4. `walk_lab`'s "each version sounds" check hears the whole mix.** `tools/smoke.py` 3377 to 3391: `lab_level` reads the master level and `attacks()` counts every instrument, so a version whose lead made no note would still pass on drums and bass. The Done-when line holds as written; the check is weaker than the line reads. Fix: count the lead layer's attacks, or require Lead forward on for that step and compare with the layer muted.

## Verdict

**pass with fixes.** 0 errors, 1 should-fix, 4 minor. Every Done-when line of M5 to M8 is true on the final build except the ones recorded as C48 to C54, each held as an `it.fails` with its numbers. Whether any version 4 line sounds like a melody is for Pedro's ears, in `#lab` (H9).
