# F4 after: lead profiles for the ten other top vibes (slices a and b), their drums

Row F4, slice a. Melodic techno, Minimal techno, Dub techno, Progressive and 2-step get a lead profile in their style file and six cells each in `src/data/cells/` (checked by `checkCell`). The measures, seeds and lead are F3's (`src/music/leadAudit.ts`, F3-after.md "How it was taken"). The new planner is now lead version 3 (`LEAD_VERSION`). Whether a line is good is Pedro's ear, through `#lab`, not these numbers.

**Lead versions.** Version 3 is F3's planner reading every style file's profile and every cell. Version 2, what a jam saved under F3 stores, reads only F3's four profiles (`F3_PROFILED`); every other vibe plans from the generic profiles, as it did at 9cfa2da. `f4v2.test.ts` replays 8 seeds x 16 bars of each of the five vibes' F3 leads, taken at 9cfa2da before any F4 change, at version 2, note for note. Version 1 is unchanged (`f3old.test.ts` passes unchanged). F3-before.md and F3-after.md still match: their tests now read the five style files as they stood at 9cfa2da (`fixtures/f3-after-styles-9cfa2da.json`). The lab's new side and new jams store 3; the smoke's core lab check now expects versions 1 and 3 (not run in this slice).

## The fourteen top vibes, new planner (version 3)

`leadAudit.test.ts` fails if this table stops matching what the planner plays. All fourteen are profiled (F3's four, slice a's five, slice b's five); every vibe beside its bands, 8 seeds and a 64-seed rerun, is in "All fourteen beside their bands" (slice b).

| Vibe | Lead | Phrase | Notes | Steps | Chord tones | Bar reuse | Range | Rest |
|---|---|---|---|---|---|---|---|---|
| Deep techno | hook, Layer 1 | 4 bars | 12.3 (7..15) | 0.33 (0.00..0.50) | 0.95 (0.83..1.00) | 0.67 (0.67..0.67) | 3.6 (3..6) | 0.69 (0.58..0.81) |
| Melodic techno | phrase, Layer 2 | 8 bars | 38.3 (34..41) | 0.84 (0.73..0.97) | 0.78 (0.73..0.83) | 0.43 (0.43..0.43) | 7.6 (6..10) | 0.33 (0.24..0.43) |
| Minimal techno | hook, Layer 1 | 4 bars | 10.6 (7..13) | 0.00 (0.00..0.00) | 0.94 (0.86..1.00) | 0.75 (0.67..1.00) | 2.0 (2..2) | 0.80 (0.69..0.89) |
| Dub techno | drift, Layer 1 (not in Lead) | 8 bars | 7.6 (7..9) | 0.84 (0.67..1.00) | 0.92 (0.78..1.00) | 0.59 (0.43..0.86) | 2.5 (1..4) | 0.53 (0.49..0.55) |
| Deep house | hook, Layer 1 | 4 bars | 18.4 (16..21) | 0.73 (0.53..1.00) | 0.99 (0.91..1.00) | 0.33 (0.33..0.33) | 6.4 (2..8) | 0.66 (0.58..0.76) |
| Progressive | phrase, Layer 1 (not in Lead) | 8 bars | 25.8 (23..30) | 0.70 (0.50..0.84) | 0.81 (0.70..1.00) | 0.43 (0.43..0.43) | 7.9 (5..10) | 0.30 (0.21..0.38) |
| Drum and bass | phrase, Layer 2 | 8 bars | 19.5 (15..26) | 0.57 (0.43..0.69) | 0.78 (0.63..0.94) | 0.43 (0.43..0.43) | 8.8 (7..11) | 0.08 (0.04..0.19) |
| 2-step | hook, Layer 1 | 4 bars | 15.1 (15..16) | 0.70 (0.58..1.00) | 0.89 (0.75..1.00) | 0.33 (0.33..0.33) | 3.8 (2..4) | 0.59 (0.52..0.65) |
| Breakbeat | hook, Layer 1 | 4 bars | 16.9 (15..18) | 0.44 (0.33..0.64) | 0.86 (0.63..1.00) | 0.33 (0.33..0.33) | 4.0 (4..4) | 0.63 (0.55..0.67) |
| Lo-fi | phrase, Layer 1 | 4 bars | 12.4 (10..14) | 0.69 (0.50..0.90) | 0.99 (0.89..1.00) | 0.33 (0.33..0.33) | 5.4 (4..8) | 0.28 (0.20..0.45) |
| Ambient | drift, Layer 1 (not in Lead) | 8 bars | 9.1 (8..10) | 0.71 (0.50..1.00) | 0.74 (0.56..0.89) | 0.05 (0.00..0.14) | 3.0 (2..5) | 0.31 (0.27..0.34) |
| Drone | drift, Layer 1 (not in Lead) | 8 bars | 3.3 (3..4) | 1.00 (1.00..1.00) | 0.66 (0.50..0.75) | 0.29 (0.14..0.43) | 1.3 (1..2) | 0.02 (0.00..0.07) |
| Downtempo | phrase, Layer 1 | 4 bars | 8.4 (7..10) | 0.78 (0.50..1.00) | 0.98 (0.88..1.00) | 0.33 (0.33..0.33) | 5.6 (2..8) | 0.62 (0.50..0.66) |
| Synthwave | hook, Layer 1 | 4 bars | 22.6 (21..26) | 0.85 (0.76..0.92) | 0.82 (0.67..1.00) | 0.67 (0.67..0.67) | 5.9 (4..10) | 0.21 (0.11..0.27) |

## The five profiled in this slice, beside their bands

8 seeds' min..max, then the band. "In" means every seed is inside. `leadProfiles.test.ts` asserts the 8 seeds (first phrase, and the phrase after four change points at the style file's Lock) and that the old planner (version 1) on the same style files and seeds breaks at least one band for each vibe. The 64-seed column is the audit's seed and New idea 63 times, not tested.

| Vibe | Steps | Chord tones | Bar reuse | Range | Rest | 64 seeds |
|---|---|---|---|---|---|---|
| Melodic techno | 0.73..0.97 in 0.6 .. 1 | 0.73..0.83 in 0.6 .. 1 | 0.43 in 0.4 .. 0.6 | 6..10 in 4 .. 12 | 0.24..0.43 in 0.15 .. 0.5 | range: 1 of 64 below (3) |
| Minimal techno | 0.00 in 0 .. 0.5 | 0.86..1.00 in 0.75 .. 1 | 0.67..1.00 in 0.66 .. 1 | 2 in 1 .. 4 | 0.69..0.89 in 0.6 .. 0.95 | all inside |
| Dub techno | 0.67..1.00 in 0.4 .. 1 | 0.78..1.00 in 0.6 .. 1 | 0.43..0.86 in 0.4 .. 1 | 1..4 in 1 .. 5 | 0.49..0.55 in 0.4 .. 0.7 | range: 1 of 64 above (6); chord tones: 1 of 64 below (0.57) |
| Progressive | 0.50..0.84 in 0.45 .. 0.95 | 0.70..1.00 in 0.6 .. 1 | 0.43 in 0.4 .. 0.6 | 5..10 in 4 .. 12 | 0.21..0.38 in 0.15 .. 0.5 | steps: 2 of 64 below (0.43, 0.42); bar reuse: 1 of 64 below (0.29) |
| 2-step | 0.58..1.00 in 0.5 .. 1 | 0.75..1.00 in 0.6 .. 1 | 0.33 in 0.3 .. 0.7 | 2..4 in 2 .. 9 | 0.52..0.65 in 0.5 .. 0.9 | steps: 2 of 64 below (0.45, 0.45); rest: 5 of 64 below (0.43, 0.49, 0.49, 0.46, 0.50) |

**Old planner (version 1) on the same style files and seeds**, the bands it breaks: Melodic techno steps 8 of 8 (0.00..0.39), chord tones 1, rest 1; Minimal techno range 8 of 8 (7..8), chord tones 6, rest 6, bar reuse 6; Dub techno bar reuse 8 of 8 (0.00..0.14), chord tones 2; Progressive steps 7 of 8, chord tones 1; 2-step steps 8 of 8, rest 8, bar reuse 6, chord tones 3 (range 0, since its Range 0.05 at the F4 close).

No band was widened or narrowed to take in a 64-seed miss; they are listed for the carried list.

## Each profile

- **Melodic techno.** Spec: Phrase, 8 bars, minor, climbing to one peak. A minor. Layer 2 (the Groove's lead): Roll at 2 bars becomes Phrase at 8, Shape Arch (was Zigzag); the Groove's Busy 0.8 becomes 0.55 so the cells play near as written (0.8 split them to 49..59 notes in 8 bars). Six two-bar cells of eighths and quarters (`mt*`), the whole scale. Bands: steps 0.6 .. 1 (mostly steps; the old Roll read 0.00..0.39); chord tones 0.6 .. 1; bar reuse 0.4 .. 0.6 (two-bar cells over 8 bars: bars 3, 5, 7 keep bar 1's rhythm, 3/7); range 4 .. 12 (an 8-bar climb needs room, inside an octave and a half); rest 0.15 .. 0.5. Tested apart: the phrase's highest note first sounds between bar 3 and bar 7 on all 8 seeds.
- **Minimal techno.** Spec: Hook, two or three notes, mostly rest. G dark (phrygian). Layer 1: Pulse becomes Hook, Phrase 4, Busy 0.8 becomes 0.5, Range 0.3 becomes 0.4 (at 0.3 Shape's Rise and Free gave the same notes on one of the four knob seeds, spec 8.5); Pulse's Hits and Length stay for when it is switched back. Six one-bar cells of two or three short notes (`mn*`), pool root, flat third, fifth. Lock may change a note or the ending, never an onset (with onsets changing, bar reuse fell to 0.33 after eight change points on seed 1005478665: the hook's rhythm is the hook). Bands: steps 0 .. 0.5 (an upper bound, as Deep techno's: the pool's tones are two or more scale steps apart, so every move is a skip; a line that walked the scale fails it); chord tones 0.75 .. 1; bar reuse 0.66 .. 1; range 1 .. 4; rest 0.6 .. 0.95 (mostly rest). Tested apart: every note in the pool, 2 or 3 notes in each bar but the ending's.
- **Dub techno.** Spec: Drift, nearly absent: the echoing chord is the melody. C house (minor). No section plays a lead in Lead mode, so the vibe plays none; the profile is what Layer 1 plays when switched to Lead (as the lab does). Layer 1: Phrase 8, Note length 0.9 becomes 0.5 (at 0.9 every note ran 2.4 times its cell length), Slide 0 (a slide held each note to the next and filled the rests), Range 0.5 (unset, 0.35; at 0.35 Range's ends gave the same notes on one knob seed). Six two-bar cells of two half-bar notes (`db*`), the whole scale, ending rest 4 sixteenths. Bands: steps 0.4 .. 1; chord tones 0.6 .. 1; bar reuse 0.4 .. 1 (the cells repeat every two bars; the old planner read 0.00..0.14); range 1 .. 5; rest 0.4 .. 0.7. Tested apart: not in Lead mode in any section, two notes of 8 sixteenths per cell, no slide.
- **Progressive.** Spec: Phrase, 8 bars, slow rise. A minor. Layer 1: Phrase 4 becomes 8 (Shape Rise already). No section plays it in Lead mode (the Groove's Layer 1 is the arp), as F3-after.md found. Six two-bar cells of long notes (`pg*`), the whole scale. Bands: steps 0.45 .. 0.95; chord tones 0.6 .. 1; bar reuse 0.4 .. 0.6; range 4 .. 12; rest 0.15 .. 0.5. Tested apart: the last two bars' mean pitch is above the first two's on all 8 seeds.
- **2-step.** Spec: Hook, short syncopated, bright (major or dorian). G house (minor). Layer 1: Phrase 1 becomes 4 (a 1-bar phrase has no bar reuse, so its band could not be read), Range 0.35 becomes 0.45 (at 0.35 Tension's ends gave the same notes on one knob seed), then at the F4 close Range 0.05 and Note length 0.35 becomes 0.65, so the drop is wider (smoke drop-3, `WIDER`; F4.md "drop-3 twoStep fix"): the line sits in C5..F5 (C, D, F), whose octave-up double the drop's 14 ms delay spreads, not on G and B flat, which it leaves near mono; the knob test still hears Range and Tension at their ends. Six two-bar cells of one- and two-sixteenth notes, most off the beat (`ts*`); pool 0, 2, 3, 5, 7, flat 7: the minor scale without its minor sixth (below). Bands: steps 0.5 .. 1; chord tones 0.6 .. 1; bar reuse 0.3 .. 0.7 (call and response: bar 3 repeats bar 1, 1/3); range 2 .. 9; rest 0.5 .. 0.9. Tested apart: at least half the onsets off the beat, no note on the key's minor sixth, every cell note at most two sixteenths.

## Mismatches

For the carried list. Each is where the spec's words and what the planner (or the vibe) can do part.

- **Dub techno, "nearly absent".** The lead rests about half its phrase (0.49..0.55), not "nearly absent". One half-bar note per two bars (rest 0.74 on every seed) was tried first and is nearer the words, but then Range, Tension and Shape each gave the same notes at their two ends on one of the four seeds the knob test plays (two bars: one or two notes), which breaks spec 8.5's "every knob must be audible". Two notes per two bars is the sparsest Drift (notes of half a bar or more) that keeps every knob audible. The vibe still plays no lead: no section has a layer in Lead mode, so the echoing chord is the melody as built. Whether to put a lead into a section is a sound choice for Pedro.
- **2-step, "bright (major or dorian)".** The vibe's mood is House (the minor scale), so its chords are minor. The pool leaves out the minor sixth, so the lead plays only notes minor and dorian share; it cannot be major or dorian without changing the vibe's mood (Deep is dorian), which changes the chords and bass too and is outside a lead profile. A choice for Pedro.
- **Minimal techno, "two or three notes".** Read as two or three notes a bar (the cells) on a pool of three pitch classes; the line uses 2 to 3 pitches (range 2 scale steps on all 8 seeds, up to 4 over 64). If the words meant two or three pitches in the whole hook, the pool already holds it to three pitch classes, though octaves of them can sound.
- **Progressive, Dub techno, Ambient and Drone: no lead in the vibe.** All four profiles are measured on Layer 1 switched to Lead (the lab switches them); none of the four vibes plays a layer in Lead mode in any section, so four of the fourteen profiles are heard only in `#lab` (F4 review S2). Spec 10.3's table gives each a lead; putting one in a section is a sound change outside this row.
- **Melodic techno, "climbing to one peak".** Tested as: the highest note first sounds in bars 3 to 7. Inside that, the line often turns between two neighbouring notes for a bar or more (an arch over 8 bars with mostly steps), so the peak is a plateau more than a point. The ear judges it.

## Not in slice a

The drum direction, and profiles for Breakbeat, Lo-fi, Drone, Downtempo and Synthwave: slice b, below. The lab already lists every top vibe (`TOP_ORDER`); its new side now plays version 3, and it shows "Own profile" for the nine profiled. No smoke part was run (pure data, pure functions and tests); the core part's lab check was edited to expect versions 1 and 3 and has not run.

# Slice b: Breakbeat, Lo-fi, Drone, Downtempo, Synthwave; the drums of the ten

Row F4, slice b, on 003e196. Six cells each in `src/data/cells/` (`bb*`, `lf*`, `dr*`, `dw*`, `sw*`, checked by `checkCell`) and a lead profile with bands in the five style files. Lead version 3 now covers them (it had not been pushed); versions 1 and 2 play as before: `f3old.test.ts` and `f4v2.test.ts` unchanged and passing, and `f4bv2.test.ts` replays 8 seeds x 16 bars of each of the five vibes' F3 leads at version 2, note for note, from a fixture taken at 003e196 before any slice b change (`fixtures/f4-v2-leads-b-003e196.json`; these five style files are the same at 003e196 as at 9cfa2da). F3-before.md and F3-after.md still match: their tests read these five style files as they stood at 003e196 (`fixtures/f3-after-styles-b-003e196.json`).

## All fourteen beside their bands

8 seeds' min..max, then the band ("no band": not banded). `leadProfiles.test.ts` asserts every band on the 8 seeds (first phrase, and the phrase after four change points at the style file's Lock) for all fourteen, and that the old planner breaks at least one band for each. The last column is the 64-seed rerun (the audit's seed and New idea 63 times), not tested; its misses are listed for the carried list. No band was widened or narrowed to take in a 64-seed miss.

| Vibe | Steps | Chord tones | Bar reuse | Range | Rest | 64 seeds |
|---|---|---|---|---|---|---|
| Deep techno | 0.00..0.50 in 0 .. 0.75 | 0.83..1.00 in 0.75 .. 1 | 0.67 in 0.66 .. 1 | 3..6 in 2 .. 7 | 0.58..0.81 in 0.3 .. 0.9 | all inside |
| Melodic techno | 0.73..0.97 in 0.6 .. 1 | 0.73..0.83 in 0.6 .. 1 | 0.43 in 0.4 .. 0.6 | 6..10 in 4 .. 12 | 0.24..0.43 in 0.15 .. 0.5 | range: 1 of 64 below (3) |
| Minimal techno | 0.00 in 0 .. 0.5 | 0.86..1.00 in 0.75 .. 1 | 0.67..1.00 in 0.66 .. 1 | 2 in 1 .. 4 | 0.69..0.89 in 0.6 .. 0.95 | all inside |
| Dub techno | 0.67..1.00 in 0.4 .. 1 | 0.78..1.00 in 0.6 .. 1 | 0.43..0.86 in 0.4 .. 1 | 1..4 in 1 .. 5 | 0.49..0.55 in 0.4 .. 0.7 | chordTones: 1 of 64 below (0.57); range: 1 of 64 above (6) |
| Deep house | 0.53..1.00 in 0.5 .. 1 | 0.91..1.00 in 0.8 .. 1 | 0.33 in 0.3 .. 0.7 | 2..8 in 2 .. 9 | 0.58..0.76 in 0.4 .. 0.85 | all inside |
| Progressive | 0.50..0.84 in 0.45 .. 0.95 | 0.70..1.00 in 0.6 .. 1 | 0.43 in 0.4 .. 0.6 | 5..10 in 4 .. 12 | 0.21..0.38 in 0.15 .. 0.5 | steps: 2 of 64 below (0.43, 0.42); barReuse: 1 of 64 below (0.29) |
| Drum and bass | 0.43..0.69 in 0.4 .. 0.9 | 0.63..0.94 in 0.6 .. 1 | 0.43 in 0.4 .. 0.6 | 7..11 in 6 .. 12 | 0.04..0.19 in 0 .. 0.3 | steps: 3 of 64 below (0.38, 0.36, 0.13); barReuse: 2 of 64 below (0.29, 0.29) |
| 2-step | 0.58..1.00 in 0.5 .. 1 | 0.75..1.00 in 0.6 .. 1 | 0.33 in 0.3 .. 0.7 | 2..4 in 2 .. 9 | 0.52..0.65 in 0.5 .. 0.9 | steps: 2 of 64 below (0.45, 0.45); rest: 5 of 64 below (0.43, 0.49, 0.49, 0.46, 0.50) |
| Breakbeat | 0.33..0.64 in 0.25 .. 0.8 | 0.63..1.00 in 0.6 .. 1 | 0.33 in 0.3 .. 0.7 | 4 in 2 .. 9 | 0.55..0.67 in 0.4 .. 0.85 | steps: 10 of 64 below (0.20, 0.20, 0.21, 0.08, 0.20, 0.17, 0.20, 0.20, 0.17) above (0.82); chordTones: 1 of 64 below (0.50) |
| Lo-fi | 0.50..0.90 in 0.45 .. 1 | 0.89..1.00 in 0.6 .. 1 | 0.33 in 0.3 .. 0.7 | 4..8 in 2 .. 10 | 0.20..0.45 in 0.15 .. 0.5 | steps: 1 of 64 below (0.40); range: 2 of 64 below (1, 1) |
| Ambient | 0.50..1.00 in 0.4 .. 1 | 0.56..0.89 in 0.4 .. 1 | 0.00..0.14 (no band) | 2..5 in 1 .. 6 | 0.27..0.34 in 0.1 .. 0.5 | steps: 2 of 64 below (0.33, 0.33) |
| Drone | 1.00 in 0.9 .. 1 | 0.50..0.75 in 0.5 .. 1 | 0.14..0.43 (no band) | 1..2 in 1 .. 2 | 0.00..0.07 in 0 .. 0.2 | steps: 6 of 64 below (0.67, 0.50, 0.00, 0.50, 0.33, 0.50), 5 with no move; range: 5 of 64 below (0, 0, 0, 0, 0) |
| Downtempo | 0.50..1.00 in 0.45 .. 1 | 0.88..1.00 in 0.6 .. 1 | 0.33 in 0.3 .. 0.7 | 2..8 in 1 .. 9 | 0.50..0.66 in 0.45 .. 0.85 | steps: 6 of 64 below (0.33, 0.43, 0.25, 0.29, 0.43, 0.33); rest: 7 of 64 below (0.40, 0.34, 0.40, 0.29, 0.42, 0.34, 0.33) |
| Synthwave | 0.76..0.92 in 0.5 .. 1 | 0.67..1.00 in 0.6 .. 1 | 0.67 in 0.66 .. 1 | 4..10 in 2 .. 12 | 0.11..0.27 in 0.05 .. 0.4 | all inside |

**Old planner (version 1) on the same style files and seeds**, the bands it breaks for slice b's five: Breakbeat steps 6 of 8 (0.00..0.37), chord tones 4, bar reuse 3, range 4, rest 4; Lo-fi steps 8 of 8 (0.00..0.27), bar reuse 8 (1.00), chord tones 1; Drone steps 5 of 8 (none on 4: no move), chord tones 5 (0.00..0.50), range 4, rest 5; Downtempo steps 8 of 8 (0.09..0.25), bar reuse 8 (1.00), range 5; Synthwave steps 8 of 8 (0.00..0.33), chord tones 5, bar reuse 3, rest 4.

## Each profile (slice b)

- **Breakbeat.** Spec: Hook, pentatonic riff, call and response. E minor. Layer 1: Phrase 2 becomes 4 (a two-bar cell over two bars gave bar reuse 0 or 1 only; over four the call comes round again, 1/3), Busy 0.6 becomes 0.5 and the Groove's 0.65 becomes 0.5 (above 0.5 Busy split the cells' notes: 18..24 notes in 4 bars). Six two-bar cells (`bb*`), the call in the first bar, an answer of another rhythm in the second. Pool the minor pentatonic 0, 3, 5, 7, 10. Bands: steps 0.25 .. 0.8 (see Mismatches); chord tones 0.6 .. 1; bar reuse 0.3 .. 0.7; range 2 .. 9; rest 0.4 .. 0.85. Tested apart: every note on the pentatonic; every cell's second bar differs in rhythm from its first.
- **Lo-fi.** Spec: Phrase, lazy, behind the beat, pentatonic. D deep (dorian). Layer 1 as it was (Phrase 4). Six two-bar cells (`lf*`) whose onsets fall a sixteenth or two after the beat, none on a bar's first beat. Pool the minor pentatonic. Bands: steps 0.45 .. 1; chord tones 0.6 .. 1; bar reuse 0.3 .. 0.7; range 2 .. 10; rest 0.15 .. 0.5. Tested apart: at least half of each cell's onsets a sixteenth or two after a beat, at least half of each phrase's onsets off the beat, every note on the pentatonic.
- **Drone.** Spec: Drift, one or two held tones moving a step every several bars. D dark (phrygian); the Groove holds D minor 8 bars, then B flat 8. Layer 1 (not in Lead mode in any section, as before; the lab switches it): Phrase 8, Register 0.4 becomes 0.6, Range 0.4 becomes 0.3, Tension 0.85 (unset, 0.35). Six two-bar cells of one held tone each (`dr*`), so a tone can change no sooner than two bars after the last. Pool F, G, A, B flat (3, 5, 7, 8). Tension 0.85 lets a strong onset take the pool note a step away instead of a chord tone: at 0.35 the line went from chord tone to chord tone, a third (two scale steps), which is why F3 found Drone's moves never read as steps. Bands, its own measures: steps 0.9 .. 1; chord tones 0.5 .. 1; range 1 .. 2; rest 0 .. 0.2 (the tones are held into each other); no bar-reuse band. Tested apart: every cell one tone of at least a bar; over four loops of each of 8 seeds, at least one move and consecutive moves at least 32 sixteenths (two bars, one cell) apart; every move of the first phrase one scale step; every note in the pool. Register, Range, Tension and the pool were found by a sweep (register 0.3 to 0.6, range 0.2 to 0.5, tension 0.6 to 0.85, pools of two to four tones) against the bands, the Lock tests and spec 8.5's knob test: at most settings Shape or Range gave the same notes at both ends on one of the four knob seeds.
- **Downtempo.** Spec: Phrase, 4 bars, long gaps. A house (minor). Layer 1: Note length 0.65 becomes 0.3 (at 0.65 a four-sixteenth cell note sounded eleven and filled the gaps: rest 0.21..0.49). Six two-bar cells (`dw*`): a short phrase and a bar or more of rest, or two short pairs a bar apart. Lock changes a note or the ending, never an onset (with onsets changing, one seed's phrase after four change points read bar reuse 0.00 and rest 0.38: the gaps are the phrase). Bands: steps 0.45 .. 1; chord tones 0.6 .. 1; bar reuse 0.3 .. 0.7; range 1 .. 9; rest 0.45 .. 0.85. Tested apart: the rest band starts at 0.45 or more; every phrase of 8 seeds has a gap of at least half a bar (8 sixteenths) between two notes.
- **Synthwave.** Spec: Hook, 4 bars, eighth notes, heavy repetition. A minor. Layer 1: Phrase style becomes Hook (Phrase 4 as before), Busy 0.55 becomes 0.5 (above 0.5 the eighths split into sixteenths). Six one-bar cells of straight eighths (`sw*`), tiled through the four bars. Bands: steps 0.5 .. 1; chord tones 0.6 .. 1; bar reuse 0.66 .. 1 (bars 2 and 3 repeat bar 1, the ending's bar differs); range 2 .. 12; rest 0.05 .. 0.4. Tested apart: every cell note an eighth on the eighth grid; every onset before the last bar on the eighth grid (Variation may split a note of the last bar in two).

## Ambient: the chain against the bar line

The row asks that Ambient's unequal cells never realign within 64 bars. That line is **unmet** (F4 review E1). What is tested (`leadProfiles.test.ts`, "Ambient: no chain start falls on a bar line inside a phrase; over 64 bars its rhythm repeats only at the 8-bar loop points", the 8 audit seeds and 24 more): inside the 8-bar phrase the chain's cycle (18 or 31 beats) never brings its start back onto a bar line, and over 64 bars at Lock 1 no 8-bar stretch repeats the first phrase's rhythm except at the phrase's own loop points (bars 8, 16, ...). The chain is laid over one phrase and the phrase loops unchanged (spec 10.3, "a phrase loops unchanged"), so every 8 bars it starts again from the top: the lead's rhythm repeats every 8 bars. Carrying the chain across loops would not fix it: the chain's start would still come back onto the same point of the bar after lcm(cycle, 4 beats), 9 bars for a 7 + 11 chain and 31 bars for 7 + 11 + 13, both inside 64. Only the 7, 11 and 13-beat cells played as separate loops at the same time stay apart past 64 bars (they meet again after 1001 beats, about 250 bars), which breaks "a phrase loops unchanged" for Ambient and is a planner change outside this row.

## Drum direction for the ten

Spec 10.3's Drums column against each style file as F2 left it, beat choice and kick settings only; changed only where the table differs.

| Vibe | Table | Before | Change |
|---|---|---|---|
| Melodic techno | Thump or Techno, offbeat hat | Intro Thump, Groove and Break Progressive, Outro Techno | Groove and Break: Progressive becomes Techno (open hat on every offbeat). Kick unchanged. |
| Dub techno | Dub, soft round kick | Intro Four floor, the rest Dub; Punch 0.3, no click | Intro: Four floor becomes Dub. Kick unchanged. |
| Drone | None | Intro, Break, Outro None; Groove Slow pulse; soft kick | None made: the Groove keeps Slow pulse (Mismatches). |
| Minimal techno | Minimal, short dry kick | Minimal throughout; Machine's short tail, click 0.45 | None. |
| Progressive | Progressive | Progressive throughout | None. |
| 2-step | 2-step | 2-step throughout | None. |
| Breakbeat | Breakbeat | Breakbeat throughout | None. |
| Lo-fi | Boom bap, soft kick | Boom bap throughout; Punch 0.25, no click | None. |
| Downtempo | Downtempo | Downtempo throughout | None. |
| Synthwave | Synthwave | Synthwave throughout | None. |

The ten non-top vibes' style files are untouched (`git diff 003e196 -- src/styles/` lists only top vibes; `kickVibes.test.ts` hashes the ten against F2's fixture). 
## The lab

`#lab` lists all fourteen (`TOP_ORDER`, `lab.test.ts`) and now shows "Own profile" for every one; a lab test asserts each has a profile and that the lab's new side plays a lead in its profile's style. Dub techno, Ambient and Drone are switched to Lead mode there, as before.

## Mismatches (slice b)

- **Breakbeat, pentatonic against "mostly steps".** The measure counts steps of the song's seven-note scale; a pentatonic riff moves by thirds between its notes, which the measure counts as two steps, so steps read 0.33..0.64 on 8 seeds and 10 of 64 fall outside 0.25 .. 0.8 (0.08 the lowest). Spec 10.3's "mostly steps" and the table's "pentatonic riff" part here; the band follows the table.
- **Drone, "one or two held tones".** The pool is four tones (F, G, A, B flat) and a phrase holds two or three of them (one of 8 seeds walks F, G, A). A two-tone pool (A, B flat) moved only by step but left Shape unheard on one knob seed and gave Lock nothing to change at Phrase 1 over the F A C chord the Lock test plays; a three-tone pool (G, A, B flat) left Shape unheard. Four tones is the smallest pool found that keeps spec 8.5 and the Lock tests as written.
- **Drone, steps over the second chord (F4 review E2).** Drone moves by step over the Groove's first chord only. Over the first 8 bars (D minor, what the audit measures) every move is a step on all 8 seeds. Over B flat, measured over 64 bars on the 8 audit seeds, 6 of 8 seeds leap 2 to 4 scale steps (4 to 8 moves per seed of 15 to 24); on 4 seeds the leap is B flat to F, a fifth (4 scale steps); only seeds 761855022 and 1202253881 move by step throughout. Spacing holds: every move at least 32 sixteenths after the last on all 8 seeds. Over 64 seeds of the first phrase, 6 read below 0.9 and 5 have no move. The fixer swept for a data fix (F4 fix): pools of three to five tones (with Register 0.3 to 0.7, Range 0.2 to 0.4, Tension 0.35 to 1) never kept every move a step over both chords on the 8 seeds; only two-tone pools did, and every two-tone pool tried (each pair of neighbouring scale tones; A, B flat and F, G across Register 0.3 to 0.75, Range 0.2 to 0.6, Tension 0.35 and 0.85) failed at least two of Drone's band, Lock or knob tests. Drone stays as it is; the step test covers the first phrase only. F3's "Drone's moves never read as steps" is fixed for the first chord, not for every chord.
- **Downtempo, "long gaps".** In band on 8 seeds (rest 0.50..0.66); 7 of 64 below 0.45 (0.29 the lowest), and 6 of 64 below the steps band.
- **Drone's Groove beat, "None".** Changing the Groove's Slow pulse to None fails `styles.test.ts` "each plays every instrument in its groove section" (under "the 24 launch styles (spec 8.2)": every launch style sounds every instrument in its Groove over two bars), a test this row may not change; taking drums out of the Groove's On list fails it the same way. The Groove keeps Slow pulse; Intro, Break and Outro are None already. A choice for Pedro: the table's None, or every vibe's Groove sounding every instrument.
- **Ambient, "never line up" within 64 bars: Done-when unmet, not a mismatch.** See "Done-when lines unmet", below.
- **A Lock-test exemption not taken.** The Lock test ("over chords twice the phrase") leaves out Phrase 1 for Deep techno only. Drone's first profile failed it at Phrase 1 for the same reason (a one-bar line holds one note, its ending, with one pool tone in the chord); the exemption was not extended to Drone, the pool was changed until the test passed as written.

- **Drone's move spacing is set by its cells (F4 review S1).** No field of Drone's profile says how often it may move (`changeBars: 8` is Lock's rate). Every Drone cell holds one tone for 8 beats, so a move comes at least 32 sixteenths after the last; the test reads that minimum from the profile's cells (`4 * beats`, asserted 32) rather than from a profile field. Adding a field would change Drone's style file and the profile type for no change in sound; not done.
- **Breakbeat's steps band (F4 review M3).** For the Carried line: over 64 seeds 9 below 0.25 (0.08 the lowest) and 1 above 0.8.
- **Dub techno's and 2-step's bands (F4 review M1).** Both vibes' bands also hold on the generic profile (version 3 reading only F3's profiles); only their own tests (two notes per cell, no minor sixth, off-beat share) and "the old planner breaks a band" tell the profile apart. A later band change should not lean on these bands alone.

## Done-when lines unmet (F4 review)

- **"Ambient's layers do not realign within 64 bars" (tested): unmet.** Carried: "F4 Done-when 'Ambient's layers do not realign within 64 bars' is unmet: the lead's rhythm repeats every 8 bars (the phrase loop); carrying the chain across loops would still realign it at 9 bars (7 + 11) or 31 (7 + 11 + 13); only the 7, 11 and 13-beat cells played as separate loops at the same time stay apart past 64 bars, which breaks 'a phrase loops unchanged' for Ambient. For Pedro: parallel loops, or the line goes."
- **"Drone moves by step no more often than its profile says" (tested): in part.** Spacing holds and is tested; by step only over the Groove's first chord. Carried: "Drone moves by step over the Groove's first chord only; over B flat 6 of 8 seeds leap 2 to 4 scale steps (B flat to F, a fifth, on 4)". No data setting found keeps both chords to steps and the knob and Lock tests (Mismatches, above).

## Smoke (slice b)

`python3 tools/smoke.py dist --part core` on f0ee68a, once: PART core PASSED (about 18 minutes), its lab check included. No other part was run; the close's full smoke covers the rest.

## Not done in slice b

Ambient's 64-bar line (unmet, a planner change; above). Drone's steps over the second chord (above). Whether any of these lines or beats sounds right is Pedro's ear, through `#lab`.
