# F4 after: lead profiles for five more top vibes (slice a)

Row F4, slice a. Melodic techno, Minimal techno, Dub techno, Progressive and 2-step get a lead profile in their style file and six cells each in `src/data/cells/` (checked by `checkCell`). The measures, seeds and lead are F3's (`src/music/leadAudit.ts`, F3-after.md "How it was taken"). The new planner is now lead version 3 (`LEAD_VERSION`). Whether a line is good is Pedro's ear, through `#lab`, not these numbers.

**Lead versions.** Version 3 is F3's planner reading every style file's profile and every cell. Version 2, what a jam saved under F3 stores, reads only F3's four profiles (`F3_PROFILED`); every other vibe plans from the generic profiles, as it did at 9cfa2da. `f4v2.test.ts` replays 8 seeds x 16 bars of each of the five vibes' F3 leads, taken at 9cfa2da before any F4 change, at version 2, note for note. Version 1 is unchanged (`f3old.test.ts` passes unchanged). F3-before.md and F3-after.md still match: their tests now read the five style files as they stood at 9cfa2da (`fixtures/f3-after-styles-9cfa2da.json`). The lab's new side and new jams store 3; the smoke's core lab check now expects versions 1 and 3 (not run in this slice).

## The fourteen top vibes, new planner (version 3)

`leadAudit.test.ts` fails if this table stops matching what the planner plays. Breakbeat, Lo-fi, Drone, Downtempo and Synthwave are not profiled yet (slice b onward); their rows are F3-after's.

| Vibe | Lead | Phrase | Notes | Steps | Chord tones | Bar reuse | Range | Rest |
|---|---|---|---|---|---|---|---|---|
| Deep techno | hook, Layer 1 | 4 bars | 12.3 (7..15) | 0.33 (0.00..0.50) | 0.95 (0.83..1.00) | 0.67 (0.67..0.67) | 3.6 (3..6) | 0.69 (0.58..0.81) |
| Melodic techno | phrase, Layer 2 | 8 bars | 38.3 (34..41) | 0.84 (0.73..0.97) | 0.78 (0.73..0.83) | 0.43 (0.43..0.43) | 7.6 (6..10) | 0.33 (0.24..0.43) |
| Minimal techno | hook, Layer 1 | 4 bars | 10.6 (7..13) | 0.00 (0.00..0.00) | 0.94 (0.86..1.00) | 0.75 (0.67..1.00) | 2.0 (2..2) | 0.80 (0.69..0.89) |
| Dub techno | drift, Layer 1 (not in Lead) | 8 bars | 7.6 (7..9) | 0.84 (0.67..1.00) | 0.92 (0.78..1.00) | 0.59 (0.43..0.86) | 2.5 (1..4) | 0.53 (0.49..0.55) |
| Deep house | hook, Layer 1 | 4 bars | 18.4 (16..21) | 0.73 (0.53..1.00) | 0.99 (0.91..1.00) | 0.33 (0.33..0.33) | 6.4 (2..8) | 0.66 (0.58..0.76) |
| Progressive | phrase, Layer 1 (not in Lead) | 8 bars | 25.8 (23..30) | 0.70 (0.50..0.84) | 0.81 (0.70..1.00) | 0.43 (0.43..0.43) | 7.9 (5..10) | 0.30 (0.21..0.38) |
| Drum and bass | phrase, Layer 2 | 8 bars | 19.5 (15..26) | 0.57 (0.43..0.69) | 0.78 (0.63..0.94) | 0.43 (0.43..0.43) | 8.8 (7..11) | 0.08 (0.04..0.19) |
| 2-step | hook, Layer 1 | 4 bars | 15.1 (15..16) | 0.91 (0.62..1.00) | 0.89 (0.63..1.00) | 0.33 (0.33..0.33) | 5.3 (4..7) | 0.74 (0.66..0.82) |
| Breakbeat | hook, Layer 1 | 2 bars | 11.9 (7..14) | 0.75 (0.38..1.00) | 0.82 (0.75..1.00) | 0.13 (0.00..1.00) | 2.6 (2..6) | 0.58 (0.51..0.64) |
| Lo-fi | phrase, Layer 1 | 4 bars | 16.9 (16..19) | 0.78 (0.53..0.93) | 0.97 (0.85..1.00) | 0.67 (0.33..1.00) | 5.0 (3..8) | 0.21 (0.13..0.29) |
| Ambient | drift, Layer 1 (not in Lead) | 8 bars | 9.1 (8..10) | 0.71 (0.50..1.00) | 0.74 (0.56..0.89) | 0.05 (0.00..0.14) | 3.0 (2..5) | 0.31 (0.27..0.34) |
| Drone | drift, Layer 1 (not in Lead) | 4 bars | 2.1 (2..3) | 0.00 (0.00..0.00), none 3 | 0.94 (0.50..1.00) | 0.29 (0.00..0.33) | 1.4 (0..3) | 0.06 (0.02..0.19) |
| Downtempo | phrase, Layer 1 | 4 bars | 16.3 (15..18) | 0.78 (0.60..0.93) | 0.97 (0.83..1.00) | 0.67 (0.33..1.00) | 6.1 (3..10) | 0.18 (0.10..0.24) |
| Synthwave | phrase, Layer 1 | 4 bars | 17.3 (16..19) | 0.72 (0.58..0.85) | 0.89 (0.67..1.00) | 0.67 (0.33..1.00) | 6.8 (3..10) | 0.24 (0.14..0.31) |

## The five profiled in this slice, beside their bands

8 seeds' min..max, then the band. "In" means every seed is inside. `leadProfiles.test.ts` asserts the 8 seeds (first phrase, and the phrase after four change points at the style file's Lock) and that the old planner (version 1) on the same style files and seeds breaks at least one band for each vibe. The 64-seed column is the audit's seed and New idea 63 times, not tested.

| Vibe | Steps | Chord tones | Bar reuse | Range | Rest | 64 seeds |
|---|---|---|---|---|---|---|
| Melodic techno | 0.73..0.97 in 0.6 .. 1 | 0.73..0.83 in 0.6 .. 1 | 0.43 in 0.4 .. 0.6 | 6..10 in 4 .. 12 | 0.24..0.43 in 0.15 .. 0.5 | range: 1 of 64 below (3) |
| Minimal techno | 0.00 in 0 .. 0.5 | 0.86..1.00 in 0.75 .. 1 | 0.67..1.00 in 0.66 .. 1 | 2 in 1 .. 4 | 0.69..0.89 in 0.6 .. 0.95 | all inside |
| Dub techno | 0.67..1.00 in 0.4 .. 1 | 0.78..1.00 in 0.6 .. 1 | 0.43..0.86 in 0.4 .. 1 | 1..4 in 1 .. 5 | 0.49..0.55 in 0.4 .. 0.7 | range: 1 of 64 above (6); chord tones: 1 of 64 below (0.57) |
| Progressive | 0.50..0.84 in 0.45 .. 0.95 | 0.70..1.00 in 0.6 .. 1 | 0.43 in 0.4 .. 0.6 | 5..10 in 4 .. 12 | 0.21..0.38 in 0.15 .. 0.5 | steps: 2 of 64 below (0.43, 0.42); bar reuse: 1 of 64 below (0.29) |
| 2-step | 0.62..1.00 in 0.5 .. 1 | 0.63..1.00 in 0.6 .. 1 | 0.33 in 0.3 .. 0.7 | 4..7 in 2 .. 9 | 0.66..0.82 in 0.5 .. 0.9 | range: 5 of 64 above (10, 10, 10, 11, 10) |

**Old planner (version 1) on the same style files and seeds**, the bands it breaks: Melodic techno steps 8 of 8 (0.00..0.39), chord tones 1, rest 1; Minimal techno range 8 of 8 (7..8), chord tones 6, rest 6, bar reuse 6; Dub techno bar reuse 8 of 8 (0.00..0.14), chord tones 2; Progressive steps 7 of 8, chord tones 1; 2-step steps 8 of 8, range 7, rest 7, bar reuse 6, chord tones 3.

No band was widened or narrowed to take in a 64-seed miss; they are listed for the carried list.

## Each profile

- **Melodic techno.** Spec: Phrase, 8 bars, minor, climbing to one peak. A minor. Layer 2 (the Groove's lead): Roll at 2 bars becomes Phrase at 8, Shape Arch (was Zigzag); the Groove's Busy 0.8 becomes 0.55 so the cells play near as written (0.8 split them to 49..59 notes in 8 bars). Six two-bar cells of eighths and quarters (`mt*`), the whole scale. Bands: steps 0.6 .. 1 (mostly steps; the old Roll read 0.00..0.39); chord tones 0.6 .. 1; bar reuse 0.4 .. 0.6 (two-bar cells over 8 bars: bars 3, 5, 7 keep bar 1's rhythm, 3/7); range 4 .. 12 (an 8-bar climb needs room, inside an octave and a half); rest 0.15 .. 0.5. Tested apart: the phrase's highest note first sounds between bar 3 and bar 7 on all 8 seeds.
- **Minimal techno.** Spec: Hook, two or three notes, mostly rest. G dark (phrygian). Layer 1: Pulse becomes Hook, Phrase 4, Busy 0.8 becomes 0.5, Range 0.3 becomes 0.4 (at 0.3 Shape's Rise and Free gave the same notes on one of the four knob seeds, spec 8.5); Pulse's Hits and Length stay for when it is switched back. Six one-bar cells of two or three short notes (`mn*`), pool root, flat third, fifth. Lock may change a note or the ending, never an onset (with onsets changing, bar reuse fell to 0.33 after eight change points on seed 1005478665: the hook's rhythm is the hook). Bands: steps 0 .. 0.5 (an upper bound, as Deep techno's: the pool's tones are two or more scale steps apart, so every move is a skip; a line that walked the scale fails it); chord tones 0.75 .. 1; bar reuse 0.66 .. 1; range 1 .. 4; rest 0.6 .. 0.95 (mostly rest). Tested apart: every note in the pool, 2 or 3 notes in each bar but the ending's.
- **Dub techno.** Spec: Drift, nearly absent: the echoing chord is the melody. C house (minor). No section plays a lead in Lead mode, so the vibe plays none; the profile is what Layer 1 plays when switched to Lead (as the lab does). Layer 1: Phrase 8, Note length 0.9 becomes 0.5 (at 0.9 every note ran 2.4 times its cell length), Slide 0 (a slide held each note to the next and filled the rests), Range 0.5 (unset, 0.35; at 0.35 Range's ends gave the same notes on one knob seed). Six two-bar cells of two half-bar notes (`db*`), the whole scale, ending rest 4 sixteenths. Bands: steps 0.4 .. 1; chord tones 0.6 .. 1; bar reuse 0.4 .. 1 (the cells repeat every two bars; the old planner read 0.00..0.14); range 1 .. 5; rest 0.4 .. 0.7. Tested apart: not in Lead mode in any section, two notes of 8 sixteenths per cell, no slide.
- **Progressive.** Spec: Phrase, 8 bars, slow rise. A minor. Layer 1: Phrase 4 becomes 8 (Shape Rise already). No section plays it in Lead mode (the Groove's Layer 1 is the arp), as F3-after.md found. Six two-bar cells of long notes (`pg*`), the whole scale. Bands: steps 0.45 .. 0.95; chord tones 0.6 .. 1; bar reuse 0.4 .. 0.6; range 4 .. 12; rest 0.15 .. 0.5. Tested apart: the last two bars' mean pitch is above the first two's on all 8 seeds.
- **2-step.** Spec: Hook, short syncopated, bright (major or dorian). G house (minor). Layer 1: Phrase 1 becomes 4 (a 1-bar phrase has no bar reuse, so its band could not be read), Range 0.35 becomes 0.45 (at 0.35 Tension's ends gave the same notes on one knob seed). Six two-bar cells of one- and two-sixteenth notes, most off the beat (`ts*`); pool 0, 2, 3, 5, 7, flat 7: the minor scale without its minor sixth (below). Bands: steps 0.5 .. 1; chord tones 0.6 .. 1; bar reuse 0.3 .. 0.7 (call and response: bar 3 repeats bar 1, 1/3); range 2 .. 9; rest 0.5 .. 0.9. Tested apart: at least half the onsets off the beat, no note on the key's minor sixth, every cell note at most two sixteenths.

## Mismatches

For the carried list. Each is where the spec's words and what the planner (or the vibe) can do part.

- **Dub techno, "nearly absent".** The lead rests about half its phrase (0.49..0.55), not "nearly absent". One half-bar note per two bars (rest 0.74 on every seed) was tried first and is nearer the words, but then Range, Tension and Shape each gave the same notes at their two ends on one of the four seeds the knob test plays (two bars: one or two notes), which breaks spec 8.5's "every knob must be audible". Two notes per two bars is the sparsest Drift (notes of half a bar or more) that keeps every knob audible. The vibe still plays no lead: no section has a layer in Lead mode, so the echoing chord is the melody as built. Whether to put a lead into a section is a sound choice for Pedro.
- **2-step, "bright (major or dorian)".** The vibe's mood is House (the minor scale), so its chords are minor. The pool leaves out the minor sixth, so the lead plays only notes minor and dorian share; it cannot be major or dorian without changing the vibe's mood (Deep is dorian), which changes the chords and bass too and is outside a lead profile. A choice for Pedro.
- **Minimal techno, "two or three notes".** Read as two or three notes a bar (the cells) on a pool of three pitch classes; the line uses 2 to 3 pitches (range 2 scale steps on all 8 seeds, up to 4 over 64). If the words meant two or three pitches in the whole hook, the pool already holds it to three pitch classes, though octaves of them can sound.
- **Progressive and Dub techno: no lead in the vibe.** Both profiles are measured on Layer 1 switched to Lead; neither vibe plays a lead in any section. Spec 10.3's table gives both a lead; putting one in a section is a sound change outside this slice.
- **Melodic techno, "climbing to one peak".** Tested as: the highest note first sounds in bars 3 to 7. Inside that, the line often turns between two neighbouring notes for a bar or more (an arch over 8 bars with mostly steps), so the peak is a plateau more than a point. The ear judges it.

## Not in this slice

The drum direction for these five (slice b); profiles for Breakbeat, Lo-fi, Drone, Downtempo and Synthwave. The lab already lists every top vibe (`TOP_ORDER`); its new side now plays version 3, and it shows "Own profile" for the nine profiled. No smoke part was run (pure data, pure functions and tests); the core part's lab check was edited to expect versions 1 and 3 and has not run.
