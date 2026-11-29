# F3 after: the new lead planner, measured

Row F3, slice f. The same five measures, seeds and definitions as `F3-before.md` (`src/music/leadAudit.ts`), taken from the new planner (lead version 2) over the fourteen top vibes' style files as they stand after slice d. `npm run lead-audit` prints this table under F3-before's; `leadAudit.test.ts` fails if it stops matching what the new planner plays. Whether a line is good is Pedro's ear, through the lab at `#lab`, not these numbers.

**How it was taken:** as in F3-before.md. The lead is the vibe's Groove section, its first layer in Lead mode, or Layer 1's lead settings where no layer plays a lead there ("not in Lead"). The seeds are that layer's own seed, then New idea seven times, and each seed's first phrase is measured. Each cell gives the mean (min..max) over the 8 seeds; "none (n)" means the measure is undefined for n seeds.

| Vibe | Lead | Phrase | Notes | Steps | Chord tones | Bar reuse | Range | Rest |
|---|---|---|---|---|---|---|---|---|
| Deep techno | hook, Layer 1 | 4 bars | 12.3 (7..15) | 0.33 (0.00..0.50) | 0.95 (0.83..1.00) | 0.67 (0.67..0.67) | 3.6 (3..6) | 0.69 (0.58..0.81) |
| Melodic techno | roll, Layer 2 | 2 bars | 21.1 (19..25) | 0.93 (0.82..1.00) | 0.81 (0.67..1.00) | 0.00 (0.00..0.00) | 3.1 (2..5) | 0.35 (0.26..0.42) |
| Minimal techno | pulse, Layer 1 | 4 bars | 16.1 (11..20) | 0.16 (0.00..0.47) | 0.69 (0.33..1.00) | 0.79 (0.00..1.00) | 7.8 (5..9) | 0.88 (0.86..0.92) |
| Dub techno | drift, Layer 1 (not in Lead) | 4 bars | 2.6 (2..4) | 1.00 (1.00..1.00), none 1 | 0.89 (0.67..1.00) | 0.33 (0.00..0.67) | 1.0 (0..2) | 0.10 (0.06..0.19) |
| Deep house | hook, Layer 1 | 4 bars | 18.4 (16..21) | 0.73 (0.53..1.00) | 0.99 (0.91..1.00) | 0.33 (0.33..0.33) | 6.4 (2..8) | 0.66 (0.58..0.76) |
| Progressive | phrase, Layer 1 (not in Lead) | 4 bars | 19.4 (18..21) | 0.73 (0.60..0.88) | 0.82 (0.71..1.00) | 0.42 (0.33..0.67) | 7.5 (4..10) | 0.36 (0.30..0.45) |
| Drum and bass | phrase, Layer 2 | 8 bars | 19.5 (15..26) | 0.57 (0.43..0.69) | 0.78 (0.63..0.94) | 0.43 (0.43..0.43) | 8.8 (7..11) | 0.08 (0.04..0.19) |
| 2-step | hook, Layer 1 | 1 bar | 5.0 (2..7) | 0.96 (0.75..1.00), none 1 | 1.00 (1.00..1.00) | none (8) | 1.1 (0..2) | 0.57 (0.32..0.73) |
| Breakbeat | hook, Layer 1 | 2 bars | 11.9 (7..14) | 0.75 (0.38..1.00) | 0.82 (0.75..1.00) | 0.13 (0.00..1.00) | 2.6 (2..6) | 0.58 (0.51..0.64) |
| Lo-fi | phrase, Layer 1 | 4 bars | 16.9 (16..19) | 0.78 (0.53..0.93) | 0.97 (0.85..1.00) | 0.67 (0.33..1.00) | 5.0 (3..8) | 0.21 (0.13..0.29) |
| Ambient | drift, Layer 1 (not in Lead) | 8 bars | 9.1 (8..10) | 0.71 (0.50..1.00) | 0.74 (0.56..0.89) | 0.05 (0.00..0.14) | 3.0 (2..5) | 0.31 (0.27..0.34) |
| Drone | drift, Layer 1 (not in Lead) | 4 bars | 2.1 (2..3) | 0.00 (0.00..0.00), none 3 | 0.94 (0.50..1.00) | 0.29 (0.00..0.33) | 1.4 (0..3) | 0.06 (0.02..0.19) |
| Downtempo | phrase, Layer 1 | 4 bars | 16.3 (15..18) | 0.78 (0.60..0.93) | 0.97 (0.83..1.00) | 0.67 (0.33..1.00) | 6.1 (3..10) | 0.18 (0.10..0.24) |
| Synthwave | phrase, Layer 1 | 4 bars | 17.3 (16..19) | 0.72 (0.58..0.85) | 0.89 (0.67..1.00) | 0.67 (0.33..1.00) | 6.8 (3..10) | 0.24 (0.14..0.31) |

## The four profiled vibes, beside their bands

The bands come from each vibe's style file (`lead.bands`); `F3-bands.md` says why each one sits where it does. Each cell gives the 8 seeds' min..max, then the band. "In" means every seed is inside the band. `leadProfiles.test.ts` asserts the 8 seeds. The 64-seed column runs the same audit over the audit's seed and then New idea 63 times. It is not tested.

| Vibe | Steps | Chord tones | Bar reuse | Range | Rest | 64 seeds |
|---|---|---|---|---|---|---|
| Deep techno | 0.00..0.50 in 0 .. 0.75 | 0.83..1.00 in 0.75 .. 1 | 0.67 in 0.66 .. 1 | 3..6 in 2 .. 7 | 0.58..0.81 in 0.3 .. 0.9 | all inside |
| Deep house | 0.53..1.00 in 0.5 .. 1 | 0.91..1.00 in 0.8 .. 1 | 0.33 in 0.3 .. 0.7 | 2..8 in 2 .. 9 | 0.58..0.76 in 0.4 .. 0.85 | all inside |
| Ambient | 0.50..1.00 in 0.4 .. 1 | 0.56..0.89 in 0.4 .. 1 | no band | 2..5 in 1 .. 6 | 0.27..0.34 in 0.1 .. 0.5 | steps: 2 of 64 below (0.33, 0.33) |
| Drum and bass | 0.43..0.69 in 0.4 .. 0.9 | 0.63..0.94 in 0.6 .. 1 | 0.43 in 0.4 .. 0.6 | 7..11 in 6 .. 12 | 0.04..0.19 in 0 .. 0.3 | steps: 3 of 64 below (0.38, 0.36, 0.13); bar reuse: 2 of 64 below (0.29, 0.29) |

**Against F3-before.md, in means (before → after):**
- **Deep techno** (Pulse → Hook): steps 0.23 → 0.33, chord tones 0.87 → 0.95, bar reuse 0.33 → 0.67, range 5.0 → 3.6, rest 0.94 → 0.69, notes 7.4 → 12.3. All five measures moved. Bar reuse and range were outside their bands in 5 and 6 of the 8 seeds before and are inside now. Rest fell from 0.90..0.96 to 0.58..0.81.
- **Deep house** (Hook, 2 → 4 bars): steps 0.23 → 0.73, chord tones 0.66 → 0.99, bar reuse 0.75 → 0.33, range 8.5 → 6.4, rest 0.27 → 0.66. Notes per bar are about the same (4.4 → 4.6). All five moved toward the middle of their bands. Steps and rest were the old planner's misses (8 and 7 of 8 seeds).
- **Ambient** (Drift, 4 → 8 bars): notes 1.0 → 9.1, steps none (8) → 0.71, chord tones 0.63 → 0.74, range 0.0 → 3.0, rest 0.38 → 0.31. Steps and range are defined now: the old planner played one note per phrase, so they read nothing.
- **Drum and bass** (Phrase, 4 → 8 bars): steps 0.08 → 0.57, bar reuse 1.00 → 0.43, rest 0.19 → 0.08, range 9.9 → 8.8. Chord tones did not move (0.79 → 0.78).

**The measures still outside a band** are only on seeds the test does not draw (64 seeds against the spec's 8). I left all three unchanged, and narrowed or widened no band:
- **Ambient steps, 2 of 64 at 0.33.** Seed 828111876 plays 9 notes, six moves, two of them steps. Two pitches repeat, and a repeat is not a move. Most onsets are strong because the notes are long, so they take chord tones a third apart. This is the cause F3-bands.md measured and settled with Tension 0.5 and Busy 0.75. Raising the share further would change the notes (more weak onsets, or a higher Tension). That is a sound change, and this slice makes none.
- **Drum and bass steps, 3 of 64 below 0.4 (0.13 lowest).** Seed 1836981879 plays 15 notes over 8 bars, but only 8 moves, because one pitch repeats seven times. Every onset is strong (two per bar, the first and the last), so every one takes a chord tone. The moves in semitones are +7, -5, +5, -4, +12 (the planned octave), -1, -5 and +3, and only one of them is a scale step. The profile's tested rules hold for this seed: one octave in the phrase, the move after it going back the other way, and no other move wider than a fifth. `leadKit.ts` lets the move back after a leap be a fourth when it must land on a chord tone. The share is low because Busy left no weak onsets between the strong ones, not because a rule broke.
- **Drum and bass bar reuse, 2 of 64 at 0.29.** Busy split a note inside one of the reused bars (bars 3, 5 and 7), so that bar's onsets differ from bar 1's. This is the case F3-bands.md names.
- None of these says the band is wrong. Each band follows the spec's wording for its vibe, and each 64-seed miss comes from Busy thinning or splitting a cell. Whether a cell should keep its weak onsets under Busy is a planner question for G7, where the lab's kills are reworked. It is for Carried at the row's close.

## The ten other vibes

These vibes have no lead profile until F4, so they play the generic profile of their style (`GENERIC_PROFILES` in `leadPlanned.ts`). **The generic profiles carry no bands**, so no band exists to compare these rows against, and none was made up here. Only the move against F3-before.md can be stated:
- **What moved everywhere:** in Hook, Phrase and Roll, the mean steps went from 0.04..0.17 to 0.72..0.96. Range narrowed: Melodic techno 15.3 → 3.1, 2-step 6.9 → 1.1, Breakbeat 8.6 → 2.6, Progressive 10.3 → 7.5, Lo-fi 9.5 → 5.0, Downtempo 9.6 → 6.1, Synthwave 10.9 → 6.8. Chord tones rose (Melodic techno 0.60 → 0.81, 2-step 0.64 → 1.00, Breakbeat 0.64 → 0.82, Lo-fi 0.78 → 0.97, Downtempo 0.86 → 0.97, Synthwave 0.80 → 0.89, Progressive 0.76 → 0.82). Phrase's bar reuse fell from 1.00 in every seed to 0.42..0.67 in the mean (Progressive, Lo-fi, Downtempo, Synthwave).
- **Minimal techno** plays Pulse, which F3 leaves alone, so its row is identical to F3-before.md.
- **Against spec 10.3's directions** (for F4, which sets their profiles and bands; these are not band misses): Dub techno's Drift is meant to be "nearly absent" but rests only 0.10 of its phrase (2.6 long notes per 4 bars). Drone's Drift is meant to move "a step every several bars", yet 3 of 8 seeds hold one pitch and the other 5 move by more than a step (steps 0.00, range up to 3). Downtempo is meant to have "long gaps" but rests 0.18. Melodic techno still plays Roll at 2 bars, Synthwave plays Phrase and Minimal techno Pulse, where the spec gives Phrase 8 bars, Hook 4 bars and Hook. Their style files move in F4.

## Drift's sparseness (C11)

Ambient's Drift used to play one note per 4-bar phrase, and C11 counted 4 notes in 8 bars. It now plays **8 to 10 notes per 8 bars** on the 8 audit seeds (mean 9.1) and 8 to 12 over 64 seeds (mean 9.8). The phrase rests 0.27..0.34 of the time (0.13..0.42 over 64 seeds), inside the rest band of 0.1 .. 0.5. In the browser, `tools/driftjump.py` counted 9 notes in 30 s at 64 bpm, which is 8 bars. That count includes a phrase boundary, so it cannot be compared one to one with a phrase. The generic Drift, which Dub techno and Drone play until F4, plays 2 to 4 notes per 4 bars, resting 0.02..0.32 over 64 seeds. Whether this is too busy or still too sparse is Pedro's ear (H8).

## C13: the 0.43 jump on a Drift sine

**Tool:** `tools/driftjump.py`, new in this slice. It reads the layer's own output on a sine, as C13 did, and reports the largest sample-to-sample jump over the largest sample in each quarter second. It also checks that figure against the sine's own slope, 2 pi f / rate for the highest note sounding, and it logs every note the layer is asked to play, so each large jump can be placed against a note's start, its end or the end of its release. `--c13` takes the figure exactly as P6's smoke took it (`walk_p6`: the opening song, Layer 1 in Lead, a sine, Drift, Note length 1, Busy 0.9, the continuity watch read every quarter second, the largest read). It runs on any build from P6 on.

**Under the new planner** (this build, 30 s each, 44.1 kHz):

| Case | Notes | Largest jump / peak | Over the sine's own slope |
|---|---|---|---|
| Ambient profile, as its style file sets it | 9 | 0.141 | 1.01 |
| Ambient profile, Note length 1, Busy 0.9 | 12 | 0.141 | 1.00 |
| Generic Drift (Dub techno), Note length 1, Busy 0.9 | 15 | 0.128 | 1.45 |
| Generic Drift, the same, old planner (lead version 1), same build | 3 | 0.089 | 1.07 |
| `--c13` as P6 took it, 3 runs (generic Drift) | | 0.091 .. 0.097 | about 1.05 |

- **Ambient:** 0.141 is the sine's own slope at B5 (2 pi x 988 / 44100 = 0.1407). No read in 240 went past it.
- **Generic Drift:** 0.128, which is 1.45 times the slope of its highest note (E flat 5, 0.089). The largest reads fall where notes 74 and 75, a semitone apart, are logged with 2 voices sounding. My reading is that the two sines beat: the sum moves faster against its own peak than one sine does. That is the wave, not a step, and it is under the smoke's click threshold (2.5 times the steady sound).
- No glide was dropped and no fresh voice set was made in any case. The most voices sounding at a trigger was 5, against a cap of 10. **Voice stealing does not happen here.** Tone's PolySynth drops a note at the cap rather than stealing one, and the cap was never reached.

**What 0.43 was:** a measuring artifact, not a sound. P6's continuity watch (`src/engine/continuity.ts` at 5030f95) started its `last` sample at 0. So the first sample after the watch was made counted as a jump from 0 to that sample, which can be any share of the peak up to 1. Layer 1's watch was first made inside `walk_p6`'s steady read, and that read kept the largest window. P9's review found the same race on Layer 2 (P9.md, E3: 0.19 against a settled 0.027), and 3819402 fixed it: the watch now starts from the first sample it sees. Reproduced with `--c13 --fresh` (a new watch for each run, made while Drift plays), 8 runs on each build:
- At 5030f95 (P6's build), the first read gave 0.113, 0.605, 0.416, 0.380 and 0.988 in 5 of 8 runs. Every later read was at most 0.084, the sine's own slope at D5 (2 pi x 587 / 44100 = 0.084).
- At this build, the first read was never above the later reads. The largest read was 0.094, against a slope of 0.089.
- The builds just before and after P8's oscillator fix (3d9787c and 10e7d6f, C19's 0 Hz cut) both read 0.084 .. 0.085 with `--c13`, so the 0 Hz cut did not cause it either.

So the cause is in the old measuring code, which P9 already fixed. No engine code changed, and no note or sound changed. Only `npm run check` was run, and no smoke part. Whether Drift clicks to the ear stays in H8.
