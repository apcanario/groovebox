Replaced on 1 Dec 2026 by `docs/reviews/melody-table.md` (row W1 slice c), generated from the code and pinned by `src/music/melodyTable.test.ts`; this file is the record as it stood and is no longer kept true by any test.

# M7 after: version 4 profiles for Dub techno, Ambient, Downtempo; Drone on version 3

30 Nov 2026, builder, on `9d2895b`. Each of Dub techno, Ambient and Downtempo gains a `melody` block (MELODY-SPEC 5's row, 7's starting bands, plus `nctStrong` 0 .. 0.34 and `endLong` 1 .. 4 as M5 and M6); Drone gains `melody: "v3"` and no `bands4`. No other field of a style file changed (`git diff 9d2895b -- src/styles` is added lines only, in these four files). Measured with `melodyAudit4` as M5 and M6 (auditLead: its seed, then New idea; first phrase "L0" and the phrase after four change points at the style file's Lock "L4"; unit = the profile's `motifBars`, Ambient's the seed's first chain cell). Tested in `src/music/m7Profiles.test.ts`. Read C52 and C53 first: the planner limits M5 and M6 found hold here too.

**No band was moved.** Every band is section 7's starting value. `LEAD_VERSION` stays 3; versions 1 to 3 are not edited; nothing the app plays changed (only version 4, which nothing outside tests and `#lab` plays, reads a `melody` block).

## Profile values

| Vibe | Values | From |
|---|---|---|
| Dub techno | `motifBars` 2, `pitches` [2, 3], `net` [-1], `moves` sequence 2, augment 1, `contours` fall, `stride` 1, `peak` any, figures anticipation 1 (the held tone over a chord change: `suspendMotif` reads the anticipation chance), closed root | Section 5 (2 bars, 2 notes; a, a′ sequence one rung, a, a″; Fall; held tone stepping down). This row's: `net` [-1], `stride` 1, `peak` any, and `pitches` [2, 3], past section 5's "2 notes" ([2, 2] measures the same on the bands, but Tension then gives the same notes on 4 of 4 knob seeds) |
| Ambient | `pitches` [2, 3], `moves` sequence 2, augment 1, `contours` arch, `stride` 1, `peak` any, figures anticipation 1, closed root; no `motifBars` (the chain cell) | Section 5 (the chain cell's 2 to 3 notes; sequence one rung, augment; slow arch; held tone). This row's: `stride` 1, `peak` any |
| Downtempo | `motifBars` 2, `pitches` [3, 4], `moves` answer 1 (M7: answer 1, rest 1; `rest` dropped by row N3, slice c, after N2 changed section 5 to `answer` or `fragment`; the notes are the same, since `rest` had no slot in Phrase's B), `contours` arch, `peak` once, figures passing 1, closed root | Section 5 (2 bars, 3 to 4 notes; A, B answer or fragment; Arch; passing, weak; closed on root). This row's: `peak` once |
| Drone | `melody: "v3"` | 4.9, section 5 |

Tried beyond section 5 (8 and 64 seeds; misses as counts of seeds at 8 L0):

| Vibe | Tried | Gave | Kept |
|---|---|---|---|
| Dub techno | defaults (`reach` 2, `net` [-1, 0, 1]) | motifShape 4, kept steps 4; 64: motifShape 31, kept steps 25, distinct 10, range 11 | |
| Dub techno | `net` [-1] (the motif falls, with Fall) | kept steps 8, motifShape 0; 64: motifShape 0, kept steps 52, distinct 6 | **kept**: clears the hard floor (motifShape) on 64 of 64; kept steps misses either way |
| Dub techno | `net` [0]; `net` [-1] with `stride` 2; `reach` 1; `pitches` [2, 2]; `contours` arch | net [0]: motifShape 8; stride 2: motifShape 8, steps 7; reach 1, pitches [2, 2]: as defaults; arch: motifShape 4 only (against section 5's Fall) | no |
| Downtempo | `reach` 1 with `net` [0] | motifShape 4, nctShare 6, kept steps 4 (distinct cleared); but Range the same at both ends on 2 of 4 seeds and Variation on 4 of 4 | no: the knob line is met by the defaults but for Tension; the bands line misses either way (M6's rule for Progressive) |
| Downtempo | `net` [0], [-1]; `reach` 1, 3; `moves` answer only; `pitches` [3, 5]; `stride` 1; figures all 1 | motifShape 3 to 8 of 8, nctShare 5 to 8 of 8 on every one; answer only gives the same per-seed motifShape as the style file's answer 1, rest 1 | no |
| Downtempo | `moves` rest only | no candidate of Phrase's B has weight, so B plays `repeat`: motifShape 1, .5, .5, .5, 1, 1, .67, .67 (4 of 8 under 0.6); Variation gives the same notes on 4 of 4 knob seeds | no |
| Ambient | `reach` 2; `pitches` [2, 2], [3, 3]; `net` [0]; `stride` 2; figures all 1 | no band cleared; [2, 2] and [3, 3] add kept rest or range misses | no |

## The fourteen at version 4

Each top vibe's 8 seeds' first phrase at version 4 as its style file stands, mean (low..high); `fb` the phrases that fell back to version 3's planner; End closed and Cadence pair are counts of seeds. Drone's row is version 3's planner (`melody: "v3"`). Minimal techno fell back on 8 of 8 (C52b) until row N1, slice a, which planned its row as it stands now (0 of 8). `m7Profiles.test.ts` regenerates this table and fails when it differs, so a profile that changes it fails until this file is updated; a second test proves that check bites.

| Vibe | Lead | Phrase | Unit | fb | Motif rhythm | Motif shape | Distinct | Direction | Peak at | Peak count | NCT share | NCT resolved | NCT strong | Density | Syncopation | End long | End closed | Cadence pair |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Deep techno | hook | 4 | 1 | 0 | 0.89 (0.83..1.00) | 0.33 (0.00..0.83) | 3.0 (3..3) | -0.19 (-1.00..0.50) | 0.07 (0.00..0.16) | 3.3 (1..6) | 0.02 (0.00..0.08) | 1.00 (1.00..1.00), none 6 | 0.00 (0.00..0.00), none 6 | 2.31 (1.75..3.00) | 0.56 (0.36..0.67) | 1.63 (0.75..2.00) | 8 of 8 | 8 of 8 |
| Melodic techno | phrase | 8 | 2 | 0 | 0.88 (0.85..0.93) | 0.61 (0.41..0.77) | 8.9 (8..10) | -2.83 (-4.08..-1.67) | 0.17 (0.03..0.44) | 1.3 (1..2) | 0.07 (0.00..0.19) | 1.00 (1.00..1.00), none 2 | 0.00 (0.00..0.00), none 2 | 4.44 (3.63..4.88) | 0.17 (0.08..0.45) | 2.31 (1.67..2.50) | 8 of 8 | 8 of 8 |
| Minimal techno | hook | 4 | 1 | 0 | 0.81 (0.75..0.89) | 0.46 (0.00..0.83) | 2.6 (2..4) | 1.34 (-2.00..4.50) | 0.28 (0.05..0.84) | 4.0 (1..7) | 0.02 (0.00..0.08) | 0.00 (0.00..0.00), none 6 | 0.00 (0.00..0.00), none 6 | 2.72 (2.00..3.00) | 0.43 (0.36..0.64) | 2.63 (2.00..3.00) | 0 of 8 | 0 of 8 |
| Dub techno | drift | 8 | 2 | 0 | 0.85 (0.83..1.00) | 0.96 (0.67..1.00) | 5.0 (5..5) | -3.75 (-4.00..-2.00) | 0.06 (0.00..0.09) | 1.0 (1..1) | 0.00 (0.00..0.00) | none (8) | none (8) | 0.89 (0.88..1.00) | 0.27 (0.00..1.00) | 1.13 (1.13..1.13) | 7 of 8 | 8 of 8 |
| Deep house | hook | 4 | 2 | 0 | 0.85 (0.78..1.00) | 0.52 (0.00..0.86) | 4.4 (4..6) | 1.21 (-1.60..3.60) | 0.31 (0.09..0.55) | 5.3 (1..9) | 0.02 (0.00..0.06) | 1.00 (1.00..1.00), none 6 | 0.00 (0.00..0.00), none 6 | 4.16 (4.00..4.50) | 0.47 (0.25..0.76) | 2.00 (2.00..2.00) | 8 of 8 | 8 of 8 |
| Progressive | phrase | 8 | 2 | 0 | 0.87 (0.83..0.90) | 0.85 (0.67..1.00) | 7.6 (7..8) | 1.66 (1.11..3.00) | 0.85 (0.77..0.88) | 1.4 (1..2) | 0.00 (0.00..0.00) | none (8) | none (8) | 3.17 (2.63..3.63) | 0.16 (0.00..0.38) | 1.88 (1.75..2.50) | 3 of 8 | 3 of 8 |
| Drum and bass | phrase | 8 | 2 | 0 | 0.81 (0.80..0.86) | 0.50 (0.33..0.92) | 6.6 (6..8) | -0.22 (-2.40..1.80) | 0.33 (0.25..0.66) | 1.8 (1..3) | 0.02 (0.00..0.16) | 1.00 (1.00..1.00), none 7 | 0.00 (0.00..0.00), none 7 | 2.20 (1.75..3.13) | 0.25 (0.18..0.50) | 1.67 (1.50..1.80) | 8 of 8 | 8 of 8 |
| 2-step | hook | 4 | 2 | 0 | 0.66 (0.57..0.71) | 0.49 (0.33..0.67) | 3.6 (3..4) | -0.94 (-1.40..-0.40) | 0.08 (0.03..0.09) | 5.5 (3..9) | 0.02 (0.00..0.09) | 1.00 (1.00..1.00), none 6 | 0.00 (0.00..0.00), none 6 | 3.53 (2.75..4.25) | 0.83 (0.67..0.94) | 2.00 (2.00..2.00) | 8 of 8 | 8 of 8 |
| Breakbeat | hook | 4 | 2 | 0 | 0.94 (0.88..1.00) | 0.57 (0.29..0.83) | 4.9 (4..7) | 0.75 (-3.80..2.80) | 0.42 (0.06..0.78) | 2.0 (1..3) | 0.09 (0.00..0.21) | 0.90 (0.67..1.00), none 1 | 0.05 (0.00..0.33), none 1 | 3.81 (3.50..4.00) | 0.31 (0.00..0.67) | 1.94 (1.50..3.00) | 8 of 8 | 8 of 8 |
| Lo-fi | phrase | 4 | 2 | 0 | 0.77 (0.67..0.86) | 0.53 (0.00..1.00) | 4.4 (4..5) | 2.92 (2.00..3.67) | 0.60 (0.55..0.64) | 1.6 (1..3) | 0.02 (0.00..0.10) | 1.00 (1.00..1.00), none 6 | 0.00 (0.00..0.00), none 6 | 2.94 (2.50..3.25) | 0.94 (0.69..1.00) | 1.36 (1.25..1.67) | 8 of 8 | 8 of 8 |
| Ambient | drift | 8 | chain | 0 | 0.10 (0.00..0.24) | 0.00 (0.00..0.00), none 7 | 4.0 (3..5) | 1.21 (-0.33..3.00) | 0.27 (0.05..0.63) | 1.5 (1..2) | 0.00 (0.00..0.00) | none (8) | none (8) | 1.14 (1.00..1.25) | 0.28 (0.11..0.50) | 1.27 (0.88..1.50) | 8 of 8 | 8 of 8 |
| Drone | drift | 8 | v3 | 0 | 0.69 (0.50..1.00) | none (8) | 2.3 (2..3) | 0.13 (-1.00..2.00) | 0.23 (0.00..0.50) | 1.1 (1..2) | 0.34 (0.25..0.50) | 1.00 (1.00..1.00) | 1.00 (1.00..1.00) | 0.41 (0.38..0.50) | 0.03 (0.00..0.25) | 0.68 (0.43..0.82) | 0 of 8 | 3 of 8 |
| Downtempo | phrase | 4 | 2 | 0 | 0.76 (0.75..0.80) | 0.42 (0.00..1.00) | 4.4 (3..6) | -0.83 (-5.00..2.67) | 0.29 (0.00..0.66) | 1.3 (1..2) | 0.00 (0.00..0.00) | none (8) | none (8) | 1.88 (1.75..2.25) | 0.25 (0.00..0.43) | 1.89 (1.43..2.33) | 7 of 8 | 8 of 8 |
| Synthwave | hook | 4 | 1 | 0 | 0.88 (0.83..0.90) | 0.86 (0.83..0.89) | 5.0 (5..5) | 0.56 (-0.75..1.14) | 0.05 (0.03..0.06) | 6.3 (6..7) | 0.05 (0.00..0.15) | 1.00 (1.00..1.00), none 4 | 0.00 (0.00..0.00), none 4 | 5.69 (5.25..6.50) | 0.08 (0.00..0.33) | 1.50 (1.50..1.50) | 8 of 8 | 8 of 8 |

## Misses (seeds outside, per band)

Regenerated by row N1's fix from the code as it stands (Ambient with its chain, Downtempo after N1 slice c); `m7Profiles.test.ts` ("M7-after.md's Misses rows ...") computes these rows and fails when one differs. M7's own rows were: Dub techno as now but 64 L4 in another order; Ambient nctShare 7, density 3, nctStrong 1, kept steps 7 (64: nctShare 52, density 15, nctStrong 12, kept steps 56, kept range 12, kept rest 4); Downtempo motifShape 8, nctShare 8, distinct 1 (L4 2), kept steps 6 (64: motifShape 62, kept steps 36). Row N2 (MELODY-SPEC 7.1) judges `motifShape`'s low end on the units that can restate the motif; Downtempo's A, B has none, so its motifShape 7 (L4 7; 64: 60, L4 60) left the row.

| Vibe | 8 L0 | 8 L4 | 64 L0 | 64 L4 |
|---|---|---|---|---|
| Dub techno | kept steps 8 | kept steps 8, kept range 1 | kept steps 52 | kept steps 52, kept range 4 |
| Ambient | kept steps 8 | as L0 | kept steps 62, kept range 9 | as L0 |
| Downtempo | motifShape 7, nctShare 8, kept steps 5, distinct 1 | motifShape 7, nctShare 8, kept steps 5, distinct 2 | motifShape 59, nctShare 63, kept steps 35, distinct 7, endLong 3, kept rest 10 | motifShape 59, nctShare 63, kept steps 35, distinct 6, endLong 3, kept rest 10 |

Fallbacks to version 3: 0 of 64 on all three (tested).

## Kept spec 10.3 bands beside version 4 (8 seeds, L0)

Ambient's and Downtempo's rows remeasured by row N1's fix (M7's: Ambient Steps 0.23 (0..0.43), chord tones 0.97 (0.75..1), rest 0.35 (0.21..0.45); Downtempo Steps 0.44, Range 4.38).

| Vibe | Steps band / v4 | Chord tones band / v4 | Range band / v4 | Rest band / v4 |
|---|---|---|---|---|
| Dub techno | 0.4 .. 1 / **0.24 (0.20..0.25)** | 0.6 .. 1 / 1.00 | 1 .. 5 / 5.00 | 0.4 .. 0.7 / 0.55 (0.49..0.55) |
| Ambient | 0.4 .. 1 / **0.24 (0.17..0.33)** | 0.4 .. 1 / 1.00 | 1 .. 6 / 3.75 (2..5) | 0.1 .. 0.5 / 0.31 (0.27..0.34) |
| Downtempo | 0.45 .. 1 / **0.47 (0.20..1)**, 5 seeds under | 0.6 .. 1 / 1.00 | 1 .. 9 / 4.50 (2..8) | 0.45 .. 0.85 / 0.60 (0.46..0.72) |

Causes, as far as read: nctShare and kept Steps are C52's planner limits (figures at Tension 0.35; version 4 moves by chord-tone rungs). Downtempo's motifShape 8 of 8: its 2-unit form is A, B, and B plays `answer` (Phrase's B draws only `answer` or `fragment`, 4.5 and `slotMoves`, so the profile's `rest` never plays), which changes the pitch shape by design (4.4), so motifShape over one developed unit sits at 0 to 0.5 (per seed 0, .5, .5, .5, .5, .5, .33, 0); a band from 0.6 on a two-unit Phrase with no restatement may not be meetable without a spec change (for a Fable chat). Since row N1 slice d Ambient plays its chain (below): density and nctStrong no longer miss; it misses nctShare, kept Steps and `endLong` (version 3's chain lengths, seed 1975980065 at 0.875).

## The other lines

- **Version 3 falls outside a `bands4` band** on all three (tested).
- **Floors** hold on the style files: motifShape from 0.6 where banded (Ambient's is not banded, section 7), distinct from 3 (tested).
- **Knobs** (Dub techno and Downtempo; the audit's lead, seeds its own, 1, 77, 1234; 32 bars; 0 fallbacks at every end, asserted): every knob but Tension gives different notes; Tension gives the same notes on 4 of 4 seeds on Downtempo and 3 of 4 on Dub techno (`it.fails`). Ambient, not required: Range 0 falls back on 4 of 4, Phrase minimum on 1 of 4, Tension the same on 3 of 4.
- **Downtempo's Lock never changes an onset** (8 seeds, eight change points each, Lock 0, version 4's plan, 0 fallbacks; tested, held).
- **Ambient's onsets are not version 3's** (`it.fails`): `planMotifPhrase` takes one cell for the unit and does not lay the profile's chain (MELODY-SPEC 4.9, last bullet, is not built); on the first phrase the onsets differ on 8 of 8 seeds (73 onsets on version 3, 59 on version 4, 19 at the same steps). A planner feature; the planner was not changed here. **Row N1 slice d:** built (`onChain`), the mark released; the table's Ambient row and its Misses row above are regenerated with it (`docs/reviews/N1.md`, slice d).
- **Drone at version 4 plays version 3's notes note for note** (8 seeds, four phrases, at the style file's knobs and at Lock 0 and 1, Tension 1, Busy 1, Shape free, Phrase 4; tested, held) and has no `bands4`.
- **`checkLeadProfile`** takes the `melody` block (`checkMelodyBlock` in `src/music/leadPlanned.ts`; `checkStyle` passes it, and refuses a `melody` without a `lead`); refuses unknown keys, an extra figure, a `contours` that is not an object and a counted band (`cadencePair`, `endClosed`) outside 0 .. 1; all fourteen style files validate; each field broken alone and each required field deleted is refused under that field, and a `melody` with no `lead` is refused (tested).
- **The ten other vibes' style files are unchanged**; `otherVibes.test.ts` and `kickVibes.test.ts` pass unedited.

## Unmet, for Carried

1. Bands, Dub techno (L0 and L4): kept Steps 0.20 to 0.25 on 8 of 8 against 0.4; at L4 distinct 1, kept Range 1.
2. Bands, Downtempo (L0 and L4): motifShape 8 of 8 (0 to 0.5 against 0.6), nctShare 8 of 8 (0 against 0.05), kept Steps 6 (0.44 mean against 0.45), distinct 1 (L4 2).
3. Bands, Ambient (8 seeds): nctShare 7, density 3, nctStrong 1, kept Steps 7 (0.23 mean against 0.4).
4. Tension the same notes at both ends on 4 of 4 seeds on Downtempo, 3 of 4 on Dub techno. Neither vibe's figure ever sounds at the style file's Tension: `nctShare` 0 on 8 of 8 seeds on both (C52's figure limit: Downtempo's passing figures never fire, Dub techno's `suspendMotif` never fires, so section 5's held tone over a chord change is never heard).
5. Ambient's onsets differ from version 3's on 8 of 8 seeds: version 4 has no chain (planner row).
6. Section 5 gives Downtempo's B `answer` or `rest`, while 4.5 and `slotMoves` allow `answer` or `fragment`: a spec question for a Fable chat.
