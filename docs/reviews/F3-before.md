# F3 before: the old lead planner, measured

Row F3, slice a. The five measures of spec 10.3 (`src/music/leadMeasure.ts`) over the lead planner as it stood at e61db2d, before any F3 change: 8 seeds for each of the fourteen top vibes, their style files unchanged. This is the audit: what "random" was, in numbers. Whether a line is good is Pedro's ear, not these numbers.

**How it was taken** (`src/music/leadAudit.ts`; `npm run lead-audit` prints the table, and `leadAudit.test.ts` fails if this table stops matching what the old planner plays):
- The lead: the vibe's Groove section, its first layer in Lead mode. Dub techno, Progressive, Ambient and Drone have no layer in Lead in the Groove; for them it is Layer 1's lead settings in the Groove, what it plays when switched to Lead (marked "not in Lead").
- Seeds: that layer's own seed, then New idea seven times. Each seed's first phrase (the Phrase knob as the style plays it), over the Groove's chords from its top, in the style file's key and mood.
- Each cell: mean (min..max) over the 8 seeds. "none (n)": the measure is undefined for n seeds.

**The measures:**
- Steps: share of moves that are one scale step. A move is a pitch change between consecutive onsets; a repeated pitch is not a move. Undefined with no move.
- Chord tones: share of strong onsets (on a beat, or the first or last onset of a bar) on a tone of the chord sounding then.
- Bar reuse: share of the bars after the first with the first bar's onsets. Undefined for a one-bar phrase.
- Range: lowest to highest note in scale steps.
- Rest: share of the phrase's sixteenths where no note sounds.

| Vibe | Lead | Phrase | Notes | Steps | Chord tones | Bar reuse | Range | Rest |
|---|---|---|---|---|---|---|---|---|
| Deep techno | pulse, Layer 1 | 4 bars | 7.4 (5..12) | 0.23 (0.00..0.50) | 0.87 (0.50..1.00) | 0.33 (0.00..1.00) | 5.0 (2..9) | 0.94 (0.90..0.96) |
| Melodic techno | roll, Layer 2 | 2 bars | 30.1 (28..32) | 0.15 (0.04..0.29) | 0.60 (0.20..0.78) | 0.13 (0.00..1.00) | 15.3 (11..17) | 0.27 (0.17..0.34) |
| Minimal techno | pulse, Layer 1 | 4 bars | 16.1 (11..20) | 0.16 (0.00..0.47) | 0.69 (0.33..1.00) | 0.79 (0.00..1.00) | 7.8 (5..9) | 0.88 (0.86..0.92) |
| Dub techno | drift, Layer 1 (not in Lead) | 4 bars | 1.0 (1..1) | none (8) | 0.75 (0.00..1.00) | 0.00 (0.00..0.00) | 0.0 (0..0) | 0.34 (0.25..0.54) |
| Deep house | hook, Layer 1 | 2 bars | 8.8 (5..10) | 0.23 (0.11..0.33) | 0.66 (0.33..1.00) | 0.75 (0.00..1.00) | 8.5 (7..9) | 0.27 (0.14..0.40) |
| Progressive | phrase, Layer 1 (not in Lead) | 4 bars | 12.0 (12..12) | 0.04 (0.00..0.10) | 0.76 (0.33..1.00) | 1.00 (1.00..1.00) | 10.3 (10..11) | 0.35 (0.32..0.55) |
| Drum and bass | phrase, Layer 2 | 4 bars | 12.0 (12..12) | 0.08 (0.00..0.27) | 0.79 (0.42..1.00) | 1.00 (1.00..1.00) | 9.9 (9..11) | 0.19 (0.19..0.22) |
| 2-step | hook, Layer 1 | 1 bar | 5.0 (5..5) | 0.06 (0.00..0.25) | 0.64 (0.33..1.00) | none (8) | 6.9 (4..9) | 0.38 (0.29..0.43) |
| Breakbeat | hook, Layer 1 | 2 bars | 6.9 (5..10) | 0.17 (0.00..0.50) | 0.64 (0.17..1.00) | 0.38 (0.00..1.00) | 8.6 (4..11) | 0.37 (0.15..0.50) |
| Lo-fi | phrase, Layer 1 | 4 bars | 12.0 (12..12) | 0.11 (0.00..0.27) | 0.78 (0.50..1.00) | 1.00 (1.00..1.00) | 9.5 (8..10) | 0.23 (0.22..0.34) |
| Ambient | drift, Layer 1 (not in Lead) | 4 bars | 1.0 (1..1) | none (8) | 0.63 (0.00..1.00) | 0.00 (0.00..0.00) | 0.0 (0..0) | 0.38 (0.25..0.62) |
| Drone | drift, Layer 1 (not in Lead) | 4 bars | 1.0 (1..1) | none (8) | 0.63 (0.00..1.00) | 0.00 (0.00..0.00) | 0.0 (0..0) | 0.33 (0.25..0.57) |
| Downtempo | phrase, Layer 1 | 4 bars | 12.0 (12..12) | 0.15 (0.09..0.25) | 0.86 (0.67..1.00) | 1.00 (1.00..1.00) | 9.6 (9..10) | 0.21 (0.15..0.31) |
| Synthwave | phrase, Layer 1 | 4 bars | 12.0 (12..12) | 0.13 (0.00..0.27) | 0.80 (0.50..1.00) | 1.00 (1.00..1.00) | 10.9 (9..12) | 0.27 (0.19..0.47) |

**What it says:**
- Steps are rare everywhere: 0.04 to 0.23 of moves. The old planner leaps far more than it steps; spec 10.3 asks for mostly steps.
- Range is wide for what are meant to be short lines: 5.0 to 15.3 scale steps on average for Hook, Phrase, Roll and Pulse (seven scale steps is an octave). Melodic techno's Roll spans 15.3 on average.
- Chord tones on strong onsets sit at 0.60 to 0.87, with single seeds as low as 0.17 (Breakbeat) and 0.20 (Melodic techno).
- Bar reuse splits by style: Phrase is 1.00 in every seed (its rhythm repeats bar to bar while pitches change); Hook and Pulse range from 0.00 to 1.00 by seed, so whether a hook repeats is down to the seed.
- Drift plays one note per four-bar phrase in every seed of Dub techno, Ambient and Drone (one very long note, rest 0.25 to 0.62), so steps and range say nothing there; this is C11's sparseness.
- Deep techno and Minimal techno play Pulse today, not the Hook spec 10.3 gives them; Deep house plays Hook at a 2-bar phrase; Drum and bass plays Phrase on Layer 2. Moving the four F3 vibes to their profile's lead style is slice c.

**Smoke (C35):** core failed once (`layer1: the pad filter's move was placed only -130 ms before its step time`, a timing check under load; slice a changes no file the app imports) and passed on one rerun. No threshold loosened.
