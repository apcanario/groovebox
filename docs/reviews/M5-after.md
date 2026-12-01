Replaced on 1 Dec 2026 by `docs/reviews/melody-table.md` (row W1 slice c), generated from the code and pinned by `src/music/melodyTable.test.ts`; this file is the record as it stood and is no longer kept true by any test.

# M5 after: version 4 profiles for Deep techno, Melodic techno, Minimal techno, Deep house, 2-step

30 Nov 2026, builder, on `6302444`. Each style file gains a `melody` block (MELODY-SPEC 5's row, 7's starting bands); no other field changed. Measured with `melodyAudit4` (`src/music/melodyAudit.ts`): the audit's lead (auditLead: its seed, then New idea), first phrase ("L0") and the phrase after four change points at the style file's Lock ("L4"), unit = the profile's `motifBars`. Tested in `src/music/m5Profiles.test.ts`. Mean (min..max) over the seeds; `fb` is the count of phrases that fell back to version 3's planner. `cadencePair` and `endClosed` are counts of seeds; in `bands4` their band is the share of seeds (6 of 8 = 0.75 .. 1). `nctResolved` and `nctStrong` are null on seeds with no non-chord tone (n = that count) and not judged there. Bar reuse is not banded at version 4 (6.1).

**No band was moved.** Every band is section 7's starting value; `nctStrong` 0 .. 0.34 and `endLong` 1 .. 4 for all five. Figure chances are 1 for the figures section 5 names (the chance at Tension 1; the leads' Tension is the default 0.35), 0 for the others.

## Measured, version 4

| Vibe | Run | fb | motifRhythm | motifShape | distinct | nctShare | nctResolved | nctStrong | density | syncopation | endLong | peakAt | peakCount | endClosed | cadencePair |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Deep techno | 8 L0 = L4 | 0 | 0.89 (0.83..1) | **0.33 (0..0.83)** | 3 (3..3) | **0.02 (0..0.08)** | 1 (n6) | 0 (n6) | **2.31 (1.75..3)** | 0.56 (0.36..0.67) | **1.63 (0.75..2)** | 0.07 | 3.3 | 8/8 | 8/8 |
| Deep techno | 64 L0 | **1** | 0.88 | 0.33 (0..0.83) | 3.1 (3..4) | 0.05 (0..0.33) | 0.74 (n44) | 0.03 | 2.45 (1.75..3.5) | 0.41 (0..0.67) | 1.69 (0.75..2) | 0.11 | 2.6 | 64/64 | 63/64 |
| Melodic techno | 8 L0 = L4 | 0 | 0.88 (0.85..0.93) | 0.77 (0.61..0.87) | 8.9 (6..10) | **0.03 (0..0.08)** | 1 (n5) | 0 (n5) | 4.45 (3.63..4.88) | 0.17 (0.08..**0.45**) | 2.31 | **0.17 (0.05..0.44)** | 1.3 (1..2) | 8/8 | 8/8 |
| Melodic techno | 64 L0 | 0 | 0.89 | 0.75 (0.27..0.95) | 9.0 (6..10) | 0.04 (0..0.12) | 1 (n35) | 0 | 4.48 | 0.15 (0..0.45) | 2.29 | 0.25 (0.02..0.90) | 1.3 (1..4) | 64/64 | 64/64 |
| Minimal techno | 8 L0 | **8** | 0.90 (0.78..1) | **0.25 (0..0.5)** | 2 (2..2) | 0.09 (0..0.15) | **0 (n1)** | **0.36** | 2.66 (1.75..3.25) | 0.41 (0..0.69) | 1.88 | 0.11 | 4.1 | **0/8** | 0/8 |
| Minimal techno | 64 L0 | **64** | 0.92 | 0.24 (0..0.67) | 2.1 (2..3) | 0.09 (0..0.25) | 0 (n13) | 0.24 | 2.49 | 0.43 | 1.69 | 0.13 | 3.8 | 0/64 | 0/64 |
| Deep house | 8 L0 | 0 | 0.85 (0.78..1) | **0.61 (0.38..0.86)** | 4.5 (4..6) | **0.01 (0..0.06)** | 1 (n7) | 0 (n7) | 4.16 (4..4.5) | 0.47 (**0.25**..0.76) | 2 | 0.48 | 4.0 | 8/8 | 8/8 |
| Deep house | 8 L4 | 0 | 0.82 (0.70..1) | 0.62 | 4.5 | 0.01 | 1 | 0 | 4.16 | 0.47 | 2 | 0.48 | 4.0 | 8/8 | 8/8 |
| Deep house | 64 L0 | 0 | 0.85 | 0.62 (0.25..0.89) | 4.4 (3..6) | 0.02 (0..0.13) | 0.80 (n49) | 0 | 4.28 | 0.52 (0.25..0.81) | 2.02 | 0.38 | 4.7 | 64/64 | 64/64 |
| 2-step | 8 L0 = L4 | 0 | 0.66 (**0.57**..0.71) | **0.49 (0.33..0.67)** | 3.4 (3..4) | **0.01 (0..0.12)** | 0.5 (n7) | 0 (n7) | 3.53 (**2.75**..4.25) | 0.83 (0.67..**0.94**) | 2 | 0.08 | 5.9 | 8/8 | 8/8 |
| 2-step | 64 L0 | 0 | 0.64 (0.57..0.75) | 0.47 (0..0.83) | 3.3 (3..4) | 0.01 (0..0.13) | 0.67 (n52) | 0 | 3.57 | 0.81 (0.6..1) | 2 | 0.08 | 6.0 | 64/64 | 64/64 |

Bold: outside its band on at least one seed. 64-seed L4 equals L0 to two decimals everywhere but Deep house and 2-step's `endClosed` (61/64); L4 equals L0 for 8 seeds in four of the five: the audit's Lock changes are mostly on the ending or a note the measures do not see.

## Misses (seeds outside, per band)

| Vibe | 8 L0 (and L4, the same) | 64 L0 |
|---|---|---|
| Deep techno | motifShape 6, nctShare 6, density 4, endLong 1 | motifShape 51, nctShare 47, density 27, syncopation 11, nctResolved 7, endLong 2, nctStrong 1; fallback 1 |
| Melodic techno | nctShare 8, peakAt 7, syncopation 1; kept steps 8 | nctShare 64, peakAt 51, syncopation 10, motifShape 6, peakCount 5; kept steps 64 |
| Minimal techno | motifShape 8, nctResolved 7, nctStrong 3, syncopation 2, motifRhythm 1, endClosed (0 of 8 closed) | motifShape 64, nctResolved 51, nctStrong 14, syncopation 8, motifRhythm 3, nctShare 2, endLong 1, endClosed; fallback 64 |
| Deep house | nctShare 8, motifShape 4, syncopation 3; kept steps 6 | nctShare 62, motifShape 30, syncopation 26, nctResolved 4, distinct 3; kept steps 35 |
| 2-step | motifShape 7, nctShare 7, motifRhythm 2, density 2, syncopation 2, nctResolved 1; kept steps 8 | nctShare 62, motifShape 55, motifRhythm 27, density 17, syncopation 10, nctResolved 5; kept steps 63, kept rest 3 |

Row N1 slice a (Minimal techno planned by version 4 since, 0 fallbacks): its misses at 8 seeds gain `distinct` (seed 223234617: 4 pitches against 2 .. 3) and kept `range` (seeds 850980202 and 223234617: 5 and 7 against 1 .. 4); `nctStrong` and `syncopation` no longer miss there. `MISSED.minimalTechno` in `m5Profiles.test.ts` carries both (`docs/reviews/N1.md`, slice a). The rows above are M5's.

Causes, as far as read:

1. **nctShare** sits under its floor on every vibe that has one. Figures fall only on a weak onset just before a strong one with a passing or neighbour relation (`src/music/leadMotif.ts` 228-241, 4.2 step 4), and the chance is scaled by the leads' Tension 0.35, so a chance of 1 gives 0.01 to 0.05. The data raises it, but not to the floor. Figure chances of 3 (saturated at Tension 0.35; reviewer's numbers, 8 seeds): Deep techno 0.021 to 0.089 (4 of 8 still under), Melodic techno 0.028 to 0.091 (6 of 8), Deep house 0.008 to 0.053 (6 of 8), 2-step 0.015 to 0.069 (6 of 8). It also costs `motifShape` (Deep techno 0.33 to 0.21, Deep house 0.61 to 0.52) and adds `nctResolved` misses. A chance above 1 stretches section 5's "chance at Tension 1", so 1 is kept. A planner limit.
2. **motifShape** under 0.7/0.65 on the Hooks (Deep techno, Minimal techno, Deep house, 2-step): on a 3- to 5-rung ladder a reach-2 motif clamps and the tonal restatement on the other chord changes its moves (C49a's cause). Tried, not kept:
   - Deep techno `reach: 1`: fallbacks 3 of 8, `motifShape` not lifted.
   - Deep house `reach: 1, net: [0]` (reviewer): `motifShape` 0.73 (min 0.67) at 8 seeds, inside its band, but the row still fails there (`nctShare` 8, syncopation 3, kept Steps 6 to 8), and at 64 seeds it trades one miss for wider ones: `motifShape` misses 30 to 8, kept Steps 35 to 57, `nctResolved` 4 to 8, `distinct` 3 to 5. Kept Steps is a kept band 6.1 does not let move, so the profile stays.
   - Melodic techno `reach: 1` (reviewer): `motifShape` 0.95, but `peakCount` breaks on 6 of 8 seeds.
   - `stride` 1 or 3 changes nothing on any of the five (reviewer).
3. **Minimal techno** falls back to version 3 on every seed at default knobs, so its v4 numbers are version 3's. Cause (reviewer, `buildPhrase` instrumented, 8 audit seeds, 128 attempts): `endings(...)` returns null on 96 attempts (`src/music/leadMotif.ts` 1093); on the other 32 a unit still breaks after its redos (`src/music/leadMotif.ts` 1077). No melody-block value changes this: moves `repeat`, `tail` or `displace`; `pitches` [3, 3]; `reach` 1 or 3; wide `net`; `stride` 3; `motifBars` 2. The likely cause is pool [0, 3, 7] with Range 0.4: the closed root and the open ending find no pitch. For a planner row (closed and open endings on a three-note pool), not a profile.
4. **Kept Steps** (spec 10.3's floor 0.5 or 0.6) is under its floor on Melodic techno, Deep house and 2-step: version 4 moves by chord-tone rungs, which leadMeasure counts as leaps (C49e is the related `back` count).
5. **Melodic techno's peak** sits in bars 1 to 3 on 7 of 8 seeds (peakAt 0.05..0.44): the arch's top unit and the one-peak rule do not put it after bar 4. `reach` 1 and 3, `pitches` [6, 8], `net` [1] and `stride` move nothing into bar 4 (reviewer).

Each vibe's `bands` line is one `it.fails`; a plain `it` per vibe checks that the bands missed at L0 and L4 are a subset of the table above, so a new miss turns red.

## Kept spec 10.3 bands beside version 4 (8 seeds, L0)

| Vibe | Steps band / v4 | Chord tones band / v4 | Range band / v4 | Rest band / v4 |
|---|---|---|---|---|
| Deep techno | 0 .. 0.75 / 0.13 (0..0.5) | 0.75 .. 1 / 1.00 | 2 .. 7 / 3 | 0.3 .. 0.9 / 0.65 |
| Melodic techno | 0.6 .. 1 / **0.12 (0.03..0.25)** | 0.6 .. 1 / 1.00 | 4 .. 12 / 8.8 (5..10) | 0.15 .. 0.5 / 0.33 |
| Minimal techno | 0 .. 0.5 / 0 | 0.75 .. 1 / 0.94 | 1 .. 4 / 2 | 0.6 .. 0.95 / 0.80 |
| Deep house | 0.5 .. 1 / **0.43 (0.27..0.67)** | 0.8 .. 1 / 1.00 | 2 .. 9 / 4.9 | 0.4 .. 0.85 / 0.65 |
| 2-step | 0.5 .. 1 / **0.06 (0..0.25)** | 0.6 .. 1 / 1.00 | 2 .. 9 / 4 | 0.5 .. 0.9 / 0.60 |

The kept Steps band is not moved (6.1): carried with these numbers.

## Done-when, line by line

- Bands, 8 seeds, L0 and L4: **unmet for all five** (above). `it.fails` per vibe in `m5Profiles.test.ts`.
- Version 3 outside at least one `bands4` band: met for all five (tested).
- Floors on the style files: met (tested).
- Fallback 0 of 64: met for Melodic techno, Deep house, 2-step; **unmet** Deep techno 1 of 64, Minimal techno 64 of 64 (`it.fails`).
- Every knob audible under each profile, planned by version 4 at both ends (audit lead, seeds own, 1, 77, 1234, 32 bars; the test now fails a pair whose minimum or maximum falls back to version 3). Notes the same at both ends: **Deep techno Lock, Shape, Tension; Melodic techno Variation; Deep house Shape; 2-step Shape, Tension**. An end falls back (seeds of 4 at the minimum / maximum):
  - **Minimal techno:** all twelve knobs, 4 / 4 (its "audible" knobs were version 3's).
  - **Range:** 4 / 0 on Melodic techno, Deep house, 2-step; 4 / 4 on Minimal techno; 4 / 3 on Deep techno (C49d).
  - **Deep techno:** Phrase 1 / 4; Shape 1 / 1 on two different seeds; one seed of 4 at both ends of Lock, Note length, Variation, Repeats, Slide, Accent, and at Tension 0. Met: Busy, Register.
  - **Deep house:** Register 3 / 3. **2-step:** Phrase 4 / 0.
  - Met on version 4: Melodic techno all but Range and Variation; Deep house Busy, Lock, Tension, Note length, Phrase, Variation, Repeats, Slide, Accent; 2-step Busy, Lock, Register, Note length, Variation, Repeats, Slide, Accent. Every case above is `it.fails`.
- Deep techno's Lock notes only: met on version 4 (8 change points, 8 seeds, 0 fallbacks; tested). Minimal techno's never an onset: **not tested on version 4**: the 8 audit seeds fall back on 8 of 8, so version 3's `lockChange` runs, not `lockChangeMotif` (`it.fails`).
- Melodic techno's highest note first sounds in bars 4 to 8 and in one unit: **unmet** (7 of 8 seeds peak earlier; `it.fails`).
- 2-step Range 0.05 and Note length 0.65: met (tested).
- Fixtures of versions 1 to 3 replay (`m4fixtures.test.ts`, unedited): met. `git diff` of the five style files: only the `melody` block and its comment.

## Carried items read

- C49 (d): Range-0 fallbacks per profile (knob test, 4 seeds): 4 of 4 on all five; Range 1 also on Deep techno 3 of 4 and Minimal techno 4 of 4. (e): read through the kept Steps miss above. (g) `bigLeapBars` and (h) Roll's sequence: no profile here uses them (no Drum and bass, no Roll); untouched.
- C51: the generic profiles are unchanged, so `leadV4.test.ts`'s `it.fails` marks (Hook and Roll Tension, Drift Busy and Tension, Roll's unresolved figure) stay; none became true. Per-vibe figure values are set, but Tension is still not audible on Deep techno and 2-step, and Minimal techno's knobs are version 3's (above).
- C48 (b): plain restatements were not recounted per profile. (c): Busy 0 on the profiles is covered by the knob test (Busy audible on version 4 on all but Minimal techno, which falls back).
