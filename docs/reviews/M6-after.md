Replaced on 1 Dec 2026 by `docs/reviews/melody-table.md` (row W1 slice c), generated from the code and pinned by `src/music/melodyTable.test.ts`; this file is the record as it stood and is no longer kept true by any test.

# M6 after: version 4 profiles for Progressive, Drum and bass, Breakbeat, Lo-fi, Synthwave

30 Nov 2026, builder, on `28c6ce6`; fixer after `docs/reviews/M6.md` (E1, S1, S2, m1 to m3), Progressive re-measured. Each style file gains a `melody` block (MELODY-SPEC 5's row, 7's starting bands, plus `nctStrong` 0 .. 0.34 and `endLong` 1 .. 4 as M5); no other field changed (`git diff 28c6ce6 -- src/styles` is 95 added lines in five files, none removed). Measured with `melodyAudit4` as M5 (auditLead: its seed, then New idea; first phrase "L0" and the phrase after four change points at the style file's Lock "L4"; unit = the profile's `motifBars`). Tested in `src/music/m6Profiles.test.ts`. Mean (min..max) over the seeds; `fb` is the count of phrases that fell back to version 3's planner; `cadencePair` and `endClosed` are counts of seeds. Read C52 first: the planner limits M5 found hold here too.

**No band was moved.** Every band is section 7's starting value. Figure chances are 1 for the figures section 5 names, 0 for the others; the leads' Tension is the style file's (0.35; Lo-fi 0.5).

## Profile values chosen beyond section 5 (not bands)

Section 5 does not set `reach` or `net`; the defaults (2; -1, 0, 1) were measured first, then a few values per vibe (8 and 64 seeds). Kept where they cut fallbacks or put the line where section 5 asks; listed so a later row can undo them.

| Vibe | Kept | Section 5 defaults gave | Kept gives |
|---|---|---|---|
| Progressive | `reach: 1`, `net: [0, 1]`; `moves` `{ sequence: 1, answer: 1, fragment: 1 }` (section 5's form A, A′, A, B: B is answer or fragment, 4.5) | direction under 2 on 6 of 8, peakAt under 0.6 on 2 of 8, motifShape 1 of 8; 64: direction 44, peakAt 14, motifShape 21 | direction 6 of 8, peakAt 0, motifShape 1 (1.00 over 0.95), syncopation 2; 64: direction 34, peakAt 1, motifShape 4 |

Progressive's trade (fix E1): the builder's `moves: { sequence: 1 }` left B no move (B played `repeat`, form A, A′, A, A) and gave direction under 2 on 3 of 8 (28 of 64), motifShape 0 of 8 (11 of 64), syncopation 0. With B's answer and fragment back, Variation gives different notes on 4 of 4 knob seeds (0 fallbacks; it was 2 of 4 the same), rise holds on 8 of 8 (64 of 64) and the peak after the middle on 8 of 8 (63 of 64). Direction misses either way and so does the bands line, so the variant that meets the Variation line is kept; two band names newly miss at 8 seeds (motifShape one seed at 1.00, syncopation two seeds at 0.38) and are in `MISSED`.
| Breakbeat | `reach: 1`, `net: [0]` | fallback 5 of 8, 40 of 64; motifShape 8 of 8 | fallback 0 of 8, 2 of 64; motifShape 6 of 8 |
| Lo-fi | `reach: 1`, `net: [-1]` (the motif falls) | fallback 4 of 64; motifShape 6 of 8 | fallback 0 of 64; motifShape 1 of 8 |
| Drum and bass, Synthwave | none | | |

Tried and not kept: Breakbeat `reach` 3 (fallback 7 of 8), `pitches` [4, 5], `stride` 1, `moves` tail (no change); Lo-fi `net` [1], [1, 2], [0], [-2, -1], `reach` 3 (direction stays positive, 0 to 2 of 8 negative); Progressive `net` [1] (fallback 1 of 8), `stride` 3 (no change); Drum and bass `reach` 1, `net` [0], tail only, answer only (no band cleared, no leap of a sixth); Synthwave `reach` 1, `pitches` [5, 6] (no band cleared).

## Measured, version 4

| Vibe | Run | fb | motifRhythm | motifShape | distinct | direction | peakAt | peakCount | nctShare | nctResolved | density | syncopation | endLong | endClosed | cadencePair |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Progressive | 8 L0 | 0 | 0.87 (0.83..0.90) | **0.85 (0.67..1)** | 7.63 (7..8) | **1.66 (1.11..3.00)** | 0.85 (0.77..0.88) | 1.38 (1..2) | **0 (0..0)** | - | 3.17 (2.63..3.63) | **0.16 (0..0.38)** | 1.88 (1.75..2.50) | 3/8 | 3/8 |
| Progressive | 64 L0 | 0 | 0.88 (0.83..0.96) | 0.80 (0.61..1) | 7.70 (6..10) | 2.01 (0.38..4.50) | 0.84 (0.46..0.90) | 1.36 (1..3) | 0.01 (0..0.15) | 1 (n3) | 3.24 (2.63..3.88) | 0.13 (0..0.38) | 1.80 | 33/64 | 33/64 |
| Drum and bass | 8 L0 | 0 | 0.81 (0.80..0.86) | **0.62 (0.44..1)** | **6.13 (5..7)** | -0.16 (-2.40..1.80) | 0.37 (0.25..0.66) | **1.75 (1..3)** | **0.01 (0..0.12)** | 1 (n1) | 2.20 (1.75..3.13) | 0.25 (0.18..0.50) | 1.67 | 8/8 | 8/8 |
| Drum and bass | 64 L0 | 0 | 0.86 (0.80..0.93) | 0.62 (0.25..1) | 6.52 (3..10) | -0.53 (-6.67..4.00) | 0.50 (0.05..0.88) | 1.42 (1..3) | 0.02 (0..0.21) | 1 (n9) | 2.43 (1.75..3.25) | 0.30 (0.18..0.50) | 1.50 | 56/64 | 64/64 |
| Breakbeat | 8 L0 | 0 | 0.94 (0.88..1) | **0.50 (0.29..0.83)** | **4.38 (4..7)** | 1.78 (-3.80..2.80) | 0.68 (0.14..0.78) | 2 (1..3) | **0.07 (0..0.20)** | **0.95 (n7)** | 3.81 (3.50..4) | **0.31 (0..0.67)** | 1.94 (1.50..3) | 8/8 | 8/8 |
| Breakbeat | 64 L0 | **2** | 0.87 (0.36..1) | 0.52 (0.17..1) | 4.69 (4..7) | 0.42 (-5.00..3.80) | 0.40 (0..0.81) | 2.42 (1..5) | 0.12 (0..0.25) | 0.86 (n59) | 3.89 (3.50..4.25) | 0.38 (0..0.67) | 1.94 (1.50..4) | 64/64 | 64/64 |
| Lo-fi | 8 L0 | 0 | 0.77 (0.67..0.86) | **0.68 (0.20..1)** | 4.38 (4..5) | **2.77 (2.00..3.25)** | 0.60 (0.55..0.64) | 1.63 (1..3) | **0.03 (0..0.10)** | **0.33 (n3)** | 2.94 (2.50..3.25) | 0.94 (0.69..1) | 1.36 (1.25..1.67) | 8/8 | 8/8 |
| Lo-fi | 64 L0 | 0 | 0.79 (0.67..0.86) | 0.68 (0..1) | 4.56 (4..6) | 2.27 (-4.00..4.00) | 0.56 (0.05..0.77) | 1.70 (1..5) | 0.04 (0..0.15) | 0.46 (n27) | 3.04 (2.50..3.25) | 0.89 (0.69..1) | 1.44 | 64/64 | 64/64 |
| Synthwave | 8 L0 | 0 | 0.88 (0.83..0.90) | 0.86 (0.83..0.89) | 5.25 (5..6) | 1.06 (0.86..1.25) | 0.25 (0.03..0.84) | 4.75 (1..6) | **0.02 (0..0.05)** | 1 (n4) | 5.69 (5.25..6.50) | **0.08 (0..0.33)** | 1.50 | 8/8 | 8/8 |
| Synthwave | 64 L0 | 0 | 0.88 (0.83..0.90) | 0.84 (0.69..0.92) | 5.64 (5..8) | 1.11 (-1.86..2.00) | 0.29 (0.03..0.84) | 4.09 (1..6) | 0.05 (0..0.32) | 1 (n47) | 5.95 (5.25..7.25) | 0.09 (0..0.33) | 1.50 | 64/64 | 64/64 |

Bold: outside its band on at least one seed (a dash or an unbolded column with no band is not banded for that vibe). At 8 seeds the misses at L4 are L0's on all five, seed for seed in count; at 64 seeds L4 differs by one or two seeds on a few measures (below).

## Misses (seeds outside, per band)

Row N2 (MELODY-SPEC 7.1) judges `motifShape`'s low end on the units that can restate the motif, so this table's motifShape counts (measured over every unit) are stale: Lo-fi's A, B has no such unit and its motifShape misses left the row; on the code at N2, Drum and bass's motifShape misses are 7 of 8 seeds over every unit and 3 of 8 on the restating units (64 seeds: 35 to 14; `docs/reviews/N2.md`). Not regenerated here; a row that moves the rule into `melodyAudit.ts` regenerates it.

| Vibe | 8 L0 (L4 the same) | 64 L0 | 64 L4, where it differs |
|---|---|---|---|
| Progressive | nctShare 8, direction 6, syncopation 2, motifShape 1; kept steps 8 | nctShare 63, direction 34, motifRhythm 6, motifShape 4, peakCount 4, syncopation 4, peakAt 1; kept steps 63 | direction 35, motifShape 3 |
| Drum and bass | nctShare 7, motifShape 5, peakCount 2, distinct 1; kept steps 8, kept range 1 | nctShare 55, motifShape 24, distinct 14, peakCount 5; kept steps 59, kept range 22 | |
| Breakbeat | nctShare 7, motifShape 6, syncopation 4, distinct 1, nctResolved 1; kept steps 1 | motifShape 40, nctShare 31, syncopation 21, nctResolved 15, motifRhythm 6, distinct 3, nctStrong 1; kept steps 11; fallback 2 | distinct 2 |
| Lo-fi | direction 8, nctShare 5, nctResolved 2, motifShape 1; kept steps 5 | direction 57, nctShare 37, motifShape 17, nctResolved 16; kept steps 28 | motifRhythm 1 |
| Synthwave | nctShare 8, syncopation 6; kept steps 8 | nctShare 59, syncopation 47, density 11, motifShape 3; kept steps 60 | motifShape 5 |

Causes, as far as read (C52 holds for each):

1. **nctShare** under its floor on all five: the planner's figure limit of C52 (1). At Tension 0.35 to 0.5 a chance of 1 gives 0 to 0.12.
2. **Kept Steps** under its floor on all five (Progressive 0.12, Drum and bass 0.07, Breakbeat 0.38, Lo-fi 0.36, Synthwave 0.15 at 8 seeds): version 4 moves by chord-tone rungs (C52 (4)).
3. **Lo-fi direction** is +2 to +3.25 on all 8 seeds against -7 .. -1. The anchors do not cause it: the phrase is two units (4 bars, 2-bar motif), and `anchorPath` over two units gives valley the contour [1, 1], a flat path with both anchors on one rung; valley, flat and arch give the same eight directions (3.25 .. 2.00; rise differs on one seed). The rise comes from realising the motif over the chords under it (Groove's IV, V, i, i: unit 2 is restated on i's ladder). 15 melody-block values were tried on 8 seeds (`net` [1], [0], [-1], [-2], [2] at `reach` 1 and 2; `stride` 1; `motifBars` 1 with and without `net` [-1]; `moves` fragment, rest, tail, answer plus rest; `peak` any; no figures): at most 2 of 8 negative (`net` [2], `reach` 2); `motifBars` 1 gives 0 of 8 and 0 of 64; `moves` fragment, rest or tail change nothing. Only the style file's Shape turns it: `fall` gives 8 of 8 negative (-7.25 .. -3.50, one seed under the -7 floor); Free with `contours: { fall: 1 }` gives 7 of 8. Version 3 on the same seeds is negative on all 8 (-6.3 to -0.3).
4. **Synthwave syncopation** under 0.05 on 6 of 8: its cells are straight eighths on the beat; the rhythm is the cell's, not the profile's.
5. **Breakbeat and Drum and bass motifShape** (0.50 and 0.62): the Hook and Phrase restatement drift of C49a and C52 (2).
6. **Progressive's endClosed** is 3 of 8: `closed: "high"` ends on the upper root or the fifth by design, and is not banded.

## Kept spec 10.3 bands beside version 4 (8 seeds, L0)

| Vibe | Steps band / v4 | Chord tones band / v4 | Range band / v4 | Rest band / v4 |
|---|---|---|---|---|
| Progressive | 0.45 .. 0.95 / **0.12 (0.04..0.16)** | 0.6 .. 1 / 1.00 | 4 .. 12 / 8 (6..11) | 0.15 .. 0.5 / 0.30 |
| Drum and bass | 0.4 .. 0.9 / **0.07 (0..0.37)** | 0.6 .. 1 / 1.00 | 6 .. 12 / **6.75 (5..9)** | 0 .. 0.3 / 0.09 |
| Breakbeat | 0.25 .. 0.8 / **0.38 (0.22..0.44)** | 0.6 .. 1 / 1.00 | 2 .. 9 / 4.5 (4..8) | 0.4 .. 0.85 / 0.64 |
| Lo-fi | 0.45 .. 1 / **0.36 (0.10..0.83)** | 0.6 .. 1 / 1.00 | 2 .. 10 / 5.25 (4..6) | 0.15 .. 0.5 / 0.28 |
| Synthwave | 0.5 .. 1 / **0.15 (0.11..0.22)** | 0.6 .. 1 / 1.00 | 2 .. 12 / 4.25 (4..5) | 0.05 .. 0.4 / 0.20 |

Not moved (6.1): carried with these numbers.

## Done-when, line by line

- Bands, 8 seeds, L0 and L4: **unmet for all five** (above). `it.fails` per vibe; a plain `it` per vibe holds the misses to the 8-seed table, so a new miss turns red.
- Version 3 outside at least one `bands4` band: met for all five (tested).
- Floors on the style files: met (tested).
- Fallback 0 of 64: met for Progressive, Drum and bass, Lo-fi, Synthwave; **unmet Breakbeat 2 of 64** (`it.fails`).
- Every knob audible, both ends planned by version 4 (audit lead; seeds own, 1, 77, 1234; 32 bars; as M5). Met on version 4: Busy, Lock, Register, Note length, Phrase, Repeats, Slide, Accent on all but Breakbeat (Busy, Register, Phrase there fall back); Shape on Drum and bass; Range on Lo-fi and Synthwave; Variation on Synthwave. **Unmet** (`it.fails`):
  - Notes the same at both ends (seeds of 4): Progressive Shape 4 (rise against Free, which section 5 sets to Rise: a spec conflict, below), Tension 4; Drum and bass Tension 3, Variation 1; Breakbeat Shape 3, Tension 2, Variation 4; Lo-fi Tension 1, Variation 2; Synthwave Shape 4 (M4's Hook lean leaves the notes the same: rise, arch, fall and free identical on 4 of 4 seeds, flat differs on one; background C49b), Tension 3.
  - Progressive Variation: **met** after fix E1 (different notes on 4 of 4 seeds, 0 fallbacks).
  - An end falls back (seeds of 4 at the minimum / maximum): Range 3 / 0 on Progressive and Drum and bass (C49d); Breakbeat Busy 0 / 2, Range 0 / 1, Register 1 / 1, Phrase 0 / 2; Lo-fi Shape 0 / 1.
- Only the `melody` block added: met (`git diff`, above).
- Progressive's last quarter higher than its first on all 8 seeds: **met** (tested; 64 of 64 at 64 seeds). Its highest note first sounds after the phrase's middle on all 8: **met** (tested; peakAt 0.77 to 0.88; 63 of 64).
- Drum and bass, exactly one leap of a sixth or an octave per 8 bars with a step back after it: **unmet**: no leap of 8 semitones or more on any of 8 seeds (largest 5 or 7) nor of 64. `bigLeapBars` is in the `lead` profile but version 4 does not place it (C49g; `ctx.bigAt` cleared). The planner was not changed in this row (`it.fails`).
- Lo-fi's `direction` negative on all 8 seeds: **unmet**, +2 to +3.25 on 8 of 8 (7 of 64 negative), cause 3 above (`it.fails`).
- Synthwave's bars 1 to 3 hold the motif note for note in rhythm: **met for onsets** on 8 of 8 (64 of 64; tested). With played lengths as well, 4 of 8 seeds differ (34 of 64 hold): a note in bar 1 or 3 plays 4 steps where bar 2's plays 2.5. The cause is Slide: the note at step 14 of bar 1 is held to glide into bar 2's first note. At Slide 0 the bars match on 8 of 8; Repeats 0, or Note length 0 or 1, leave them different. Slide is a style-file knob (0.15), outside this row. Kept as a separate `it.fails` so the stricter reading is on record.
- `check` passes.

## For Carried

All unmet lines above, with their numbers; nothing the app plays changed (`LEAD_VERSION` 3; the five vibes store no `leadVersion` 4). C52's decisions (planner row for figures, Hook restatement, `endings()`) cover nctShare, kept Steps and motifShape here too; Drum and bass needs C49g.

- **Lo-fi direction, a decision for Pedro or a later row** (a style-file change, not M6's): the style file's Shape `fall` gives 8 of 8 negative but one seed (-7.25) under the -7 floor; Free with `contours: { fall: 1 }` gives 7 of 8. No melody-block value gives more than 2 of 8.
- **Progressive Shape, a spec question for a Fable chat** (section 5 against 4.10, not a planner limit): the knob test's ends are `rise` and `free`, and section 5 sets Progressive's Free to Rise, so both ends draw the same contour on every seed under any profile that follows section 5. Either compare Shape against another end for this vibe, or let Free draw something else. The `it.fails` stays.
- **Synthwave motif lengths**: Slide (0.15) holds a note across the bar; a style-file choice.
