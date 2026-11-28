# F3 bands: the four lead profiles of slice d

Row F3, slice d. Deep techno, Deep house, Ambient and Drum and bass each carry a lead profile in their style file (`lead`, `LeadProfileDef` in `src/music/data.ts`): lead style, cell tags, pitch pool, phrase length, how often Lock may change one thing, and a band for each of the five measures of spec 10.3. `src/music/leadProfiles.test.ts` draws the audit's 8 seeds (F3-before.md's lead and seeds) and fails when a phrase falls outside a band; the same test asserts that the old planner (lead version 1) on the same style files and seeds breaks at least one band for every one of the four vibes.

**How the bands were chosen.** From what the new planner produces over the vibe's lead as its style file now sets it, first on the 8 audit seeds, then on 64 seeds (the audit's seed, then New idea 63 times) to see how close the edges sit, and from the spec's words for the vibe. Each band can fail: none spans its measure's whole scale, and the old planner falls outside at least one per vibe. The 64-seed misses are not tested (the spec's test is 8 seeds) and are listed so a later chat can judge them. Whether a line is good is Pedro's ear, in the lab (slice e), not these numbers.

**What the planner gained for them** (in `leadPlanned.ts` and `leadKit.ts`):
- The profile's Phrase is what its style file sets on the Phrase knob; the knob decides the bars, so it stays audible under every profile (tested, as in P5).
- `changeBars`: Lock's change points in bars (8 for all four), so a 4-bar phrase may change every second loop.
- `changes`: what Lock may change. Deep techno: a note only ("one note changes every 8 bars").
- `bigLeapBars` (Drum and bass): one leap of a sixth or an octave onto a chord tone per 8 bars, the move after it stepping back; `lineBreaks` counts any other number of such leaps as a break, so neither Lock nor Variation adds or removes one.
- `chain` (Ambient): two or three cells of unequal length laid end to end, cycling. Only sets whose cycle is not a whole number of bars are drawn: 7 and 11 beats (18), or all three (31). 7 and 13 make 5 bars and 11 and 13 make 6, which would fall back into step with the bar.
- Variation: where no pitch of the last bar can move without breaking a rule (Deep techno's flat-seven chord has one pool tone, E flat), the end differs by rhythm instead: its longest note splits in two at the same pitch.

**Style-file moves** (only these four files; the other twenty and their fixtures are unchanged):
- Deep techno Layer 1: Pulse to Hook, Phrase 4, Lock 0 (every 8-bar change point changes one note; Lock up freezes it); Groove Busy 0.7 to 0.5, so the cells play as written (2 to 4 notes; 0.7 filled the four-note cell to six). P6's Pulse knobs stay for when it is switched back.
- Deep house Layer 1: Phrase 2 to 4 (call, answer, call, answer with the ending).
- Ambient Layer 1: Phrase 8, Note length 0.9 to 0.5 (at 0.9 the notes overlapped and rest read 0.01 to 0.05: no "long rests"), Busy 0.4 to 0.75, Tension 0.5 (below).
- Drum and bass Layer 2: Phrase 4 to 8 (one big leap per 8-bar phrase).

| Vibe | Lead | Pool | Steps | Chord tones | Bar reuse | Range | Rest |
|---|---|---|---|---|---|---|---|
| Deep techno | Hook, 4 bars, 1-bar cells | 0, b3, 5, b7 | 0 .. 0.75 | 0.75 .. 1 | 0.66 .. 1 | 2 .. 7 | 0.3 .. 0.9 |
| Deep house | Hook, 4 bars, 2-bar cells | minor pentatonic | 0.5 .. 1 | 0.8 .. 1 | 0.3 .. 0.7 | 2 .. 9 | 0.4 .. 0.85 |
| Ambient | Drift, 8 bars, chain of 7/11/13 | the scale | 0.4 .. 1 | 0.4 .. 1 | none | 1 .. 6 | 0.1 .. 0.5 |
| Drum and bass | Phrase, 8 bars, 2-bar cells | the scale | 0.4 .. 0.9 | 0.6 .. 1 | 0.4 .. 0.6 | 6 .. 12 | 0 .. 0.3 |

## Deep techno

Spec: a one-bar cell of 2 to 4 notes on root, flat third, fifth, flat seventh; one note changes every 8 bars. F phrygian, i and bVII two bars each. 8 seeds: steps 0.00..0.50, chord tones 0.83..1.00, bar reuse 0.67, range 3..6, rest 0.58..0.81. 64 seeds: all inside (steps up to 0.71, rest down to 0.35).
- **Steps 0 .. 0.75.** The pool's tones are a third apart in the scale except flat seventh to root, so few moves are steps: this band is an upper bound, saying the line moves on the pool, not on the scale. A line that walked the scale would fail it.
- **Chord tones 0.75 .. 1.** Tension 0.2 lets about one strong onset in five off the chord.
- **Bar reuse 0.66 .. 1.** A one-bar cell repeated: at least two of the three bars after the first keep its rhythm (the fourth holds the ending). Old planner: 5 of 8 seeds outside.
- **Range 2 .. 7.** Inside an octave of scale steps. Old planner: 6 of 8 outside (7 to 9 on the old Pulse, 9 on Hook).
- **Rest 0.3 .. 0.9.** Mostly rest, never near-silent (the old Pulse read 0.90 to 0.96).
- Tested apart: every note in the pool; 2 to 4 notes in each bar but the ending's; Lock changes a note only, at the 8-bar points.

## Deep house

Spec: two-bar call and response, short notes, minor pentatonic, at least 40% rest. F dorian, i iv III iv a bar each. 8 seeds: steps 0.53..1.00, chord tones 0.91..1.00, bar reuse 0.33, range 2..8, rest 0.58..0.76. 64 seeds: all inside.
- **Steps 0.5 .. 1.** Mostly steps on the pentatonic pool (a pool step of a minor third counts as two scale steps, so this is the measure's floor, not the pool's). Old planner: all 8 below (0.11..0.37).
- **Chord tones 0.8 .. 1.**
- **Bar reuse 0.3 .. 0.7.** Call and response over 4 bars: bar 3 repeats bar 1's rhythm, bars 2 and 4 answer, so 1/3. A hook whose answer copied the call (1) or that never came back (0) fails.
- **Range 2 .. 9.**
- **Rest 0.4 .. 0.85.** The spec's 40% is the floor. Old planner: 7 of 8 below.

## Ambient

Spec: Drift, two or three cells of unequal length (7, 11, 13 beats) that never line up; no bar-repeat band (F4). E major, I and IV four bars each under the 8-bar phrase. 8 seeds: steps 0.50..1.00, chord tones 0.56..0.89, range 2..5, rest 0.27..0.34. 64 seeds: steps 2 of 64 below 0.4 (0.33 lowest), the rest inside.
- **Why the step share was low, and how it was settled.** Drift's notes are long, so nearly every onset is the first or last of its bar or on a beat: a strong onset, which takes a chord tone, and the triad's tones are a third apart. Slice b's cells measured 0.08. Pools were tried first (8 seeds, Busy 0.4, Tension 0.35, before the chain kept only sets out of step with the bar): no pool, steps 0.71 mean with a seed at 0.00; major pentatonic 0.45; root, 2, 3, 5, maj7 0.56. A gapped pool lowers the share (its steps are scale skips), so the profile keeps the whole scale. What moves the line by step is Tension, which spec 8.5 lets loosen chord tones on strong onsets, and more onsets per phrase so one third does not decide the share. Over 64 seeds: Tension 0.35 with Busy 0.4 left 9 of 64 below 0.5; Tension 0.5 with Busy 0.75 (each long note may split once) left 3, chord tones 0.44..0.90. Those were chosen. The measure was not changed.
- **Steps 0.4 .. 1.** Moving by step (spec 8.5's Drift).
- **Chord tones 0.4 .. 1.** The cost of Tension 0.5: about half the strong onsets are suspended tones. Old planner: 2 of 8 below (0.25).
- **Range 1 .. 6.** A narrow drift.
- **Rest 0.1 .. 0.5.** The cells are mostly sound: rest stays under half, and above a tenth so the line breathes. C11 said 4 notes in 8 bars was too sparse; this plays 8 to 11.
- No bar-reuse band: the chain's cells drift against the bar by design.
- Tested apart: the chain is 2 or 3 cells of distinct lengths whose cycle is not a whole number of bars, laid end to end from the top.

## Drum and bass

Spec: Phrase, half-time long notes, one leap of a sixth or an octave per 8 bars. F minor, i VI III VII two bars each. 8 seeds: steps 0.43..0.69, chord tones 0.63..0.94, bar reuse 0.43, range 7..11, rest 0.04..0.19. 64 seeds: steps 3 of 64 below 0.4 (0.13 lowest), bar reuse 2 of 64 below 0.4 (0.29, a Busy split inside a reused bar), the rest inside.
- **Steps 0.4 .. 0.9.** On the new planner the notes between the long strong onsets step, so the share sits near a half; no pool was needed. The generic Phrase profile's octave leaps are off (`octave` false): the one planned big leap is the only move past a fifth. Under 0.9 because the big leap and its step back are two non-step moves in 15 to 26 notes.
- **Chord tones 0.6 .. 1.** Tension 0.35 (the default).
- **Bar reuse 0.4 .. 0.6.** Two-bar cells over 8 bars: bars 3, 5 and 7 keep bar 1's rhythm, 3/7.
- **Range 6 .. 12.** The sixth or octave sets the floor.
- **Rest 0 .. 0.3.** Long notes, little rest. Old planner: 1 of 8 above.
- Tested apart: exactly one move of a sixth or an octave in each 8-bar phrase, the move after it going back the other way, no other move wider than a fifth.

## Other vibes

The ten other top vibes and the ten others carry no profile and plan from the generic ones (tested). Their style files are unchanged; `otherVibes.test.ts` and its fixture pass unchanged. F3-before.md is now taken from the four style files as they stood at e61db2d, pinned in `src/music/fixtures/f3-before-styles-e61db2d.json`, so its table still holds.
