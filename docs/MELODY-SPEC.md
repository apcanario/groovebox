# Melody spec: lead version 4

Written on 29 Nov 2026 in a Fable design chat (RUN.md section 6), on `238f2d5`. A spec only: no source file changed. A builder follows this with `docs/SPEC.md`; where the two differ, `docs/SPEC.md` wins and the builder says so in the changelog. Nothing here reopens a decision of `docs/SPEC.md`: the lead styles, their names, the twelve knobs, rhythm cells, Lock, `leadVersion`, the lab and the top vibes stay as sections 8.5 and 10.3 set them. This adds one more planner, lead version 4, beside versions 1 to 3.

**Revised on 1 Dec 2026 by row V1** (a Fable chat, RUN.md section 6), after bundles 11c to 11e built this spec and could not meet it: 69 lines were left as `it.fails`. `docs/reviews/V1.md` holds one decision per problem; section 12 lists every line of this file V1 changed, with why. Rows W1 to W4 (bundle 11g) build the revision. Where a row M1 to N3 cites a line section 12 names, the line as it stands now wins.

**Revised again on 1 Dec 2026 by row V2** (a Fable chat), after W2 built links and its stop rule fired: 2 of the ten banded vibes reached both the `nctShare` floor and the kept Steps band, 8 were asked. `docs/reviews/V2.md` holds the measurements and one decision per carried line; section 13 lists every line of this file V2 changed. In short: version 3, the planner this spec replaces, passes both of those measures, so they are no longer what version 4 is held to; and no number stops the work again before Pedro has listened (7.1).

Every number in sections 5 to 7 is a starting value: version 4 does not exist yet, so no band here has been tested against it. Whether any line it plays is good is Pedro's ear, through `#lab` (CLAUDE.md).

## 1. The problem

Pedro, after bundle 11: the version 3 lead is inoffensive and not melodic. One or two notes a bar, the same note or two notes of one chord, no progression, no sense of going anywhere. Its rhythm is less random than version 1's, but the line only follows the chords.

The lab, 8 seeds per vibe, blind A/B, new (version 3) against old (version 1): new 105 kept, 7 killed; old 101 kept, 11 killed. Kills per vibe, new/old: Deep techno 3/2, Melodic techno 1/0, Minimal techno 0/1, Deep house 2/5, Drum and bass 1/3, the other nine 0/0. Nine vibes with no kill on either side carry no signal. Progressive, Deep house, Dub techno and Minimal techno were hard to tell apart or too quiet to judge.

### 1.1 What the code does (read, `238f2d5`)

- `pitchLine` (`src/music/leadKit.ts`) pitches a phrase one onset at a time. A strong onset (on a beat, or first or last in its bar) takes the chord tone nearest the note before it; a weak onset takes one pool step toward the next strong tone. Most onsets of a sparse cell are strong, so most notes are the nearest chord tone.
- The Shape knob only sets a target height (`aim`) that breaks ties. The nearest-tone rule wins, so the contour barely shows.
- A cell is tiled over the phrase, so the rhythm recurs. Nothing makes the pitches of bar 3 relate to those of bar 1. There is no motif.
- The phrase has one ending. There is no half-way point that stays open and no pair of phrases.
- The five measures of spec 10.3 gate "not wrong": steps, chord tones on strong onsets (a floor, no ceiling), bar reuse (rhythm only), range, rest. None measures recurrence of a pitch shape, direction, or tension and its release.

### 1.2 What version 3 measures on the new measures

Taken in this chat with a scratch script over `auditLead` and `playLead` (the audit's 8 seeds, first phrase, style files as they stand), then deleted; not in the repo. Row M1 builds the measures properly and commits its own table, which replaces this one. Mean over 8 seeds; the measures are defined in section 6. Unit: the vibe's cell length (1 or 2 bars).

| Vibe | Unit | Onsets per bar | Distinct pitches | Chord tones, all onsets | Motif rhythm | Motif shape | Peak count |
|---|---|---|---|---|---|---|---|
| Deep techno | 1 | 3.1 | 3.3 | 0.89 | 0.85 | 0.39 | 3.1 |
| Melodic techno | 2 | 4.8 | 7.6 | 0.65 | 0.91 | 0.42 | 3.6 |
| Minimal techno | 1 | 2.7 | 2.0 | 0.91 | 0.90 | 0.25 | 4.1 |
| Dub techno | 2 | 1.0 | 3.4 | 0.92 | 0.87 | 0.35 | 1.9 |
| Deep house | 2 | 4.6 | 5.8 | 0.90 | 0.86 | 0.36 | 3.3 |
| Progressive | 2 | 3.2 | 8.6 | 0.72 | 0.89 | 0.46 | 1.4 |
| Drum and bass | 2 | 2.4 | 9.0 | 0.76 | 0.91 | 0.35 | 1.8 |
| 2-step | 2 | 3.8 | 3.9 | 0.88 | 0.86 | 0.40 | 2.9 |
| Breakbeat | 2 | 4.2 | 4.0 | 0.84 | 0.85 | 0.41 | 3.6 |
| Lo-fi | 2 | 3.1 | 5.0 | 0.95 | 0.83 | 0.50 | 2.6 |
| Ambient | chain | 1.1 | 3.8 | 0.74 | 0.14 | 0.00 | 2.0 |
| Drone | 2 | 0.4 | 2.3 | 0.66 | 0.69 | none | 1.1 |
| Downtempo | 2 | 2.1 | 5.6 | 0.96 | 0.97 | 0.40 | 1.1 |
| Synthwave | 1 | 5.7 | 6.8 | 0.65 | 0.86 | 0.49 | 2.9 |

What it shows:

- **The rhythm recurs and the pitch shape does not.** Motif rhythm is 0.83 to 0.97 in twelve vibes; motif shape is 0.25 to 0.50, about what unrelated lines give when a move can only go up, down or stay.
- **Eight vibes play chord tones on 84% or more of all onsets** (Deep techno, Minimal techno, Dub techno, Deep house, 2-step, Breakbeat, Lo-fi, Downtempo). The line is the chord, one note at a time.
- **Four vibes use two to four pitches a phrase** (Deep techno, Minimal techno, 2-step, Breakbeat).
- **The highest note comes back about three times a phrase** in eight vibes. There is no peak.
- Pedro heard one or two notes a bar; the count is 2 to 6 onsets a bar in every vibe but Dub techno, Ambient and Drone. Repeated pitches and short notes may account for the difference; the measure does not say.

### 1.3 The goal, in Pedro's words (1 Dec 2026, after V2)

- **Themes.** A lead should be a melodic theme that repeats and evolves, not notes that never come back. Some genres can wander; most live on a theme. And the player can reshuffle when he wants the jam to move on.
- **What the first lab round was like.** Many sides were hard to hear, the lead muffled in the mix. Others were right over the chords and completely boring.
- This is what version 4 is built as: a motif, restated and developed (4.2 to 4.5); Lock changes one thing and never the first statement (4.8); New idea draws a new theme (spec 10.3). The floor that stands for it is `motifShape` (7.1). "Right over the chords and boring" is what the two measures V2 dropped rewarded.
- It also sets how the lab asks (8.5): few pairs, the lead audible, and one question, which side has a theme.

## 2. Research

Paraphrased. Each line names its source in section 11. A claim with no source is marked unsourced. Nothing here is a claim about how version 4 will sound.

### 2.1 Motif and development

- **MeloForm** (Lu and others, 2022) [S1] builds a melody with an expert system from motifs to phrases to sections, then lets a Transformer refine pitches without changing form. Its motif is one to two bars; pitches start from the chord's tones and embellishing tones are added; neighbouring pitches are at most 7 semitones apart. A bar has at most 2 beats of rest and at least 3 notes. A motif becomes a phrase by three kinds of move, which can combine: sequence (real, tonal, rhythmic or modified; rhythmic preferred when the chord changes), transformation (acceleration, decoration with passing and neighbour tones, fragmentation, fine-tuning) and ending (a last pitch lower than the first, or a prolonged final note). Its example: a 2-bar motif, sequence in bars 3 to 4, transformation in 5 to 6, ending in 7 to 8. The paper states no probabilities for choosing a move. Its listening test (10 people, 30 samples) scored it above its baselines and below the human melodies of the POP909 set.
- **Yin-Yang** (Bhandari, Wiggins and Colton, 2025) [S2] argues that a model writing note by note cannot correct itself once it leaves the motif, and adds a refiner that makes melodic and rhythmic variations of the motif. Its transformations at generation time: fragmentation, permutation, inversion (chromatic or modal), retrograde, augmentation, diminution, reduction and masking, grouped into high-similarity ones (fragmentation, duration changes, reduction) and low-similarity ones (pitch permutation, inversion, pitch retrograde). It scores how far later phrases derive from the first with a learned measure and pairs it with a diversity score, because repetition alone inflates the first.
- **The sentence and the period** (Open Music Theory, Peterson) [S3]. A sentence is a basic idea, its repetition (often varied), then a continuation that fragments, quickens, sequences and ends in a cadence. A period is two phrases: an antecedent ending on a weaker cadence and a consequent ending on a stronger one, each a basic idea and a contrasting idea. Usual changes to a repeated idea: embellishment, transposition, a change of harmonisation, a change of interval size.
- **Practice in electronic music** (practitioner sources, low weight). A Native Instruments tutorial on melodic techno [S10] writes a one-bar lead, repeats it in bars 3, 5 and 7 with the pitches changed to fit the chords, over 8 bars with chords every two bars. Computer Music's hook tips [S11] say a hook should be short and repeatable, and that tech house and techno often leave out an obvious lead melody in favour of simple riffs and call-and-answer sounds.

Design consequences: plan a motif first and keep it (section 4.2); develop it by named moves, not by drawing new pitches (4.4); restate it on the new chord by tonal sequence, as S1 and S10 do (4.3); use the sentence and the period as the forms (4.5); measure recurrence and variety together, as S2 does (section 6).

### 2.2 Contour

- **Ableton, "Creating Melodies 1: Contour"** [S4]: balance rise against fall and steps against leaps; after a leap, step back the other way (a chord arpeggio is the exception); a melody usually has one highest note, heard once, often on a strong beat; many melodies rise to a peak near the middle and fall. The page says most good melodies break these now and then.
- **Huron, "The Melodic Arch in Western Folksongs"** (1996) [S5]: in 36,075 phrases of the Essen collection, 38.6% were convex (arch), 28.8% descending, 19.4% ascending, 9.7% concave. An ascending phrase was followed by a descending one more often than the reverse (2,612 against 1,522). The author limits the finding to Western vocal folksong.
- **Tierney, Russo and Patel** (2011) [S6]: in the same corpus the last note of a phrase averaged 1.58 times the phrase's mean note length, against 0.93 for the others.
- **Caution.** Cornelissen and others (2026) [S7], read as an abstract only, find no evidence that phrase contours fall into discrete types and say type frequencies such as Huron's may be unreliable. So the shapes here are controls and defaults, not a claim about how melodies divide.

Design consequences: the contour is planned over the phrase's units, not per onset (4.6); one peak in the Phrase styles; an arch as the default where a profile names none; phrase pairs that rise then fall; a longer last note (already spec 10.3).

### 2.3 Tension and resolution

- **Embellishing tones** (Open Music Theory, Peterson) [S8]: a passing tone is approached and left by step in one direction; a neighbour by step and back; an appoggiatura is approached by leap, left by step, usually on a strong position; an escape tone is approached by step and left by leap, usually weak; a suspension is a held note that steps down, always strong; an anticipation arrives early, usually weak.
- **Expectation.** Pearce and Wiggins (2006) [S9] summarise Narmour's implication-realization theory: a small interval (5 semitones or fewer) implies going on in the same direction, a large one (7 or more) implies turning back and a smaller interval; closure comes from a change of direction and a move to a smaller interval. Schellenberg's two-factor reduction keeps pitch proximity and pitch reversal. Their own model, statistical learning over a corpus, explained listeners' expectations as well as or better than the two-factor model (about 72% against 68% of variance in their first experiment, 83% against 75% in the second). Narmour's and Schellenberg's own texts were not read here; this is Pearce and Wiggins's account of them.
- **Syncopation.** Witek and others (2014) [S12], read as an abstract only: with drum breaks, medium degrees of syncopation drew the most wish to move and the most pleasure, an inverted U. Drum breaks, not leads; and their syncopation index is not the measure of section 6, which is this spec's own.
- **Hooks.** Van Balen and others (2015) [S13] modelled how fast people recognised 1,715 segments of 321 pop songs: melodic repetitivity predicted recognition (0.12 in the symbolic model), as did conventionality of melody and range. Pop songs with vocals, not electronic leads.

Design consequences: non-chord tones are placed as named figures whose resolution is part of the figure, so they resolve by construction (4.3); weak positions by default, one accented figure where Tension is high; a phrase ending closes by a step and a change of direction where the pool allows (4.7); syncopation gets a band with a floor and a ceiling per vibe (section 7); repetition is kept high on purpose.

### 2.4 Not found

- No source read here gives rates for how often each development move should be used; MeloForm states none. The weights of section 5 are this spec's guesses.
- No measured study of lead melodies in techno, house or drum and bass was found. The per-vibe directions come from spec 10.3 and the practitioner pages, not from data.

## 3. What version 4 is

A fourth planner for Hook, Phrase, Roll and Drift. Pulse is unchanged.

- **Rhythm first, as spec 10.3:** the same cells of `src/data/cells/`, the same Busy.
- **Then a motif:** the cell's first unit (1 or 2 bars) given a pitch shape, stored as offsets, not as notes.
- **Then a phrase built from it:** each later unit is the motif again or one named development of it, restated on the chord under it, at a height the phrase's contour sets.
- **Two halves:** the first ends open, the second closes.
- **Non-chord tones as figures** that resolve by step.
- **Lock changes one thing,** and never the first statement of the motif.

### 3.1 Fit with the codebase

- **Pure and seeded.** New code sits in `src/music/`, no audio dependency, no Tone.js, every draw from `createRng(deriveSeed(seed, n))`. No `Math.random`. Nothing in `src/engine/` changes but the version list a `Lead` accepts (4.9); the sequencer already passes `song.leadVersion`.
- **Seed streams.** Version 3 uses streams 31 to 37 and 5000 plus the loop. Version 4 uses 41 to 49 and 6000 plus the loop, so no draw is shared.
- **Old songs replay note for note.** `LEAD_VERSIONS` becomes 1, 2, 3, 4. Versions 1 to 3 are not edited; fixtures taken before the first source change prove it (row M4). `LEAD_VERSION`, what a new jam stores, stays 3 until row M9 (section 9).
- **The ten other vibes** store no `leadVersion` and play version 1. No row here touches their style files.
- **Same shapes.** Version 4 returns the `Line` and `LineContext` of `leadKit.ts`, so `stepPlanned` (`leadStyles.ts`) keeps its per-note knobs (Note length, Repeats, Slide, Accent, velocity), its chord-run bookkeeping, `clone`, `rewind` and the lanes' look-ahead unchanged.
- **Bounded.** A phrase is planned at its top, in the scheduler's look-ahead. Every retry loop has a fixed cap (8) and a deterministic fallback; the last fallback is version 3's `planPhrase` for that seed, counted by the audit.

## 4. The generator

Files: `src/music/leadMotif.ts` (motif, realisation, moves, forms, contour, cadence, `planMotifPhrase`, `lockChangeMotif`) and `src/music/melodyMeasure.ts` (section 6). Types in `src/music/data.ts`.

### 4.1 Terms

- **Unit:** the motif's length, 1 or 2 bars (`motifBars` in the profile; the cell's length where absent; never longer than the phrase).
- **Phrase:** the Phrase knob's bars, as built. It holds `U` units (phrase bars over unit bars).
- **Half:** the first and second half of a phrase of two or more units.
- **Ladder:** at a step, the notes in the pitch window (Range, Register) that are tones of the chord sounding then and in the pool (the scale where the profile has no pool), low to high. Where that is empty, the pool's notes.
- **Stair:** the pool's notes in the window, low to high. A stair step is the "step" of spec 10.3.

### 4.2 The motif

`drawMotif(cell, knobs, melody, rng)` returns notes, each `{ at, len, accent, role, offset }`.

1. **Rhythm.** The cell's onsets inside the unit, after `busyCell` (as built, so Busy thins or fills the motif and every unit follows).
2. **Pillars and links** (V1). A **pillar** is the unit's first onset and, where the unit holds three onsets or more, its last. `role: "tone"`, `offset` a whole number of ladder rungs from the unit's anchor. Every other onset is a **link**. A link is a tone on its own rung (an arpeggio note) unless step 4 frees it.
3. **Shape.** The tones' offsets are a seeded walk under these rules: the first is 0; each is within the profile's `reach` (default 2 rungs) of the anchor; at least one move is not zero; no three equal offsets in a row; after a move of two rungs or more the next move goes back the other way; the net move (last minus first) is one of the profile's `net` values (default -1, 0, 1). In a Hook the Shape knob chooses the net move's sign (4.6).
4. **Free links: Tension is a count, the seed says which** (V1; was a chance per weak onset between two fitting tones). A link is **eligible** when the onset after it is a tone, the link before it is not free, and a figure fits (below). Of the unit's `E` eligible links, `n = round(Tension x tension x E)` go free, clamped to 0 .. `E`, and at least 1 where `Tension x tension` is 0.15 or more and `E` is 1 or more (`tension` is the profile's multiplier, default 1). Off-beat links go first; a link on a beat goes free only while the unit's strong onsets on chord tones stay at or above the low end of the profile's kept `chordTones` band (spec 10.3), so the kept band holds by construction. With every `figures` weight 0 no link is ever free (Minimal techno). A link is also eligible only while the motif with it free stays within `pitches[1]` (V2, as W2 built it, C59e): Tension frees links of the motif the seed drew and never pushes it past the profile's ceiling or into a redraw, so a motif at its ceiling has fewer eligible links, and the value that gives it more is `pitches[1]`. A free link takes its pitch from the tone it leads to, so it resolves by construction:
   - the note before it and the tone after it are equal: **neighbour** (one stair step above or below that tone, drawn);
   - they differ: **passing** (the stair note one step short of the tone after it, on the side the line comes from; where they are a third apart this is the classic passing tone, where they are further apart it is an approach note left by step);
   - the tone after it is on a new chord: **anticipation** (that tone, early) may be drawn instead;
   - the profile's `figures` weights choose where more than one fits; a weight of 0 forbids the kind;
   - a stair note more than one scale step from the tone it leads to (a pentatonic stair) is not a figure: the link stays a tone (as built, N1).
5. **Accented figure.** Only where Tension is above 0.66 and the profile allows (`accented`): at most one tone per unit, never the unit's first or last onset, becomes an **appoggiatura** (one stair step above its rung), and the next onset takes the rung.
6. **Enough pitches.** `pitches[0]` is read as no more than the unit's onsets. A motif with fewer distinct offsets and figures than that is drawn again (cap 8), then again with `reach` one rung wider (cap 8), then set to the fixed shape 0, +1, 0. The fixed shape is counted (`motifShapeFallbacks()`), reported per vibe, and held to 4 of 64 seeds at most on a banded vibe (section 7): a vibe that plays one fixed shape on most seeds has no motif, whatever its fallback count says. The count of pitches is made on the motif with every eligible link free (V2, as W2 built it, C59d), so the same motif is drawn at every Tension and the knob changes only how many links go free. At a low Tension a motif may therefore sound fewer than `pitches[0]` pitches; what holds then is the phrase's `distinct` floor (7.1), judged at the style file's Tension.

A motif is data: it holds no MIDI note. That is what lets it be restated.

### 4.3 Realising a unit

`realizeUnit(motif, anchor, chordAt, ctx)` gives the unit's notes.

- A **tone** with offset `r` at step `t` takes the ladder of `t`'s chord, finds the rung nearest the anchor pitch (ties down) and moves `r` rungs, clamped to the ladder. So when the chord changes inside or between units the motif keeps its shape on the new chord's tones: a tonal sequence, with interval sizes changing by a step where the chords differ.
- A **free link** (4.2 step 4) takes its pitch from the tone after it, on the stair, after the tones are placed. Its resolution is therefore always there: the note after it is a chord tone one stair step away (or the same pitch, for an anticipation). `resolveFigures` (built, N1) stays as the guard after the cadence and Lock move notes.
- **Leaps.** Spec 10.3 holds: a fifth at most (an octave where the profile allows), then a step back. A developed unit whose notes break it, counted with the existing `lineBreaks`, is realised again one rung nearer the previous unit's last note (cap 2), then replaced by a plain restatement.
- **A statement is never bent** (V1; C49a). A stated unit (`a` or `A`, move `repeat`) is realised on its own anchor, note for note what the first statement played on those chords; it is not realised again toward the note before it. Where the move into it would be wider than a fifth, the unit before it yields: its anchor moves one rung toward the statement (cap 2), then it becomes `repeat`.
- **Where the step back is owed** (V1; C49e). Inside a unit, always. Into a stated unit and into the closed ending the leap (a fifth at most) may stand without one: the restatement and the root win, because "A heard as A" and "closed on the root" are what the phrase is made of. The planner's own test counts `back` breaks inside units only and asks for none.
- **A ladder of one pitch class** (as built, N1): the unit holds the pitch before it and does not leap by octaves.
- **The profile's big leap** (Drum and bass, `bigLeapBars`): one move of a sixth or an octave per `bigLeapBars` bars, from a chord tone onto a chord tone, at a unit's start or inside a developed unit, never inside a stated unit (V1; was "at a unit boundary", which B's two notes leave no room for). The move after it goes back the other way: a scale step, or a chord tone a fourth away at most, as `lineBreaks` reads spec 10.3. Where no place outside a stated unit keeps one leap per stretch, the count wins and the seed is listed.

### 4.4 Development moves

Each is a pure function from motif to motif, one change each. A unit after the first is the motif under one move.

| Move | What changes | After |
|---|---|---|
| `repeat` | Nothing. | S3, S13 |
| `sequence` | Nothing in the motif; the unit's anchor moves a rung up or down. | S1, S3 |
| `tail` | The offsets of the last one or two tones are drawn again, under 4.2's rules. | S1 "ending", S3 |
| `displace` | One onset, not the first, moves one or two sixteenths earlier or later, onto no other onset. | S1 fine-tuning |
| `split` / `merge` | One note of length 2 or more becomes two; or two neighbours become one. | S1 decoration, S2 reduction |
| `fragment` | The motif's first half, twice. | S1, S2, S3 |
| `invert` | Every offset changes sign. | S2 |
| `augment` | Lengths double; every second onset is dropped. | S2 |
| `answer` | Same rhythm; the offsets after the first tone are drawn again so the unit ends on the other side of the anchor from the call. | S3 contrasting idea |
| `rest` | The unit's second half is silent. | spec 10.3 (Deep house, Downtempo: rest, long gaps) |

A profile gives each move a weight; a weight of 0 forbids it. A move that leaves the unit breaking a rule of 4.3 is replaced by `repeat`.

### 4.5 Forms

The form assigns a move slot to each unit. `cad` marks the unit that ends a half (4.7). Variation decides how many slots marked `v` are developed (below).

| Lead style (spec 8.5) | U = 1 | U = 2 | U = 4 | U = 8 |
|---|---|---|---|---|
| **Hook:** a motif, repeated; it changes only at the end of a phrase | a cad | a, a′ cad | a, a, a, a′ cad (half ends open by its last note only) | as U = 4, twice; the second time closes |
| **Phrase:** A, A varied, A, B | a cad | A, B cad | A, A′ cad-open, A, B cad-closed | (A, A′, v, v cad-open), (A, A′, v, B cad-closed) |
| **Roll:** driving sixteenths | a | a, a′ | a, a, a, a′ | as U = 4, twice |
| **Drift:** sparse long notes moving by step | a | a, a′ | a, v, a, v | a, v, a, v, a, v, a, v |

- **U = 16** (V1; the table had no column, so Phrase 16 on a one-bar unit fell back on 64 of 64 seeds): Hook, Roll and Drift play their U = 8 form twice, the first time ending open, the second closed; Phrase plays its U = 8 form twice, the first closing on the third, the second on the root.
- **Hook** keeps spec 8.5's rule: only the last unit of the phrase is developed, and the half-way point differs from the end by its last note alone.
- **Phrase** is spec 8.5's A, A varied, A, B. A′ is `sequence` or `tail`; B is `answer` or `fragment`, then the cadence. **In a two-unit Phrase (A, B: Lo-fi, Downtempo) B keeps A's first half** (V1): the unit's first bar is A's first bar on the new chord, and the answer or fragment is made of the second bar only, so a four-bar phrase states its motif and brings it back once. At U = 8 each half is a sentence (idea, idea varied, two developed units) and the two halves are a period [S3].
- **Roll** has no top vibe in version 4's profiles; it gets a generic profile (a one-bar ladder zigzag with neighbour figures, `sequence` on every chord change, the octave where the profile allows).
- **Drift** develops by `sequence` of one rung and `augment`; its figures are the held-over tone that steps down.
- **Which of Drift's tones can be held** (V2; C59b, C59c). As W2 built it a tone was eligible only where it sounded over a bar line, or over a half bar and was not the unit's last, so a cell of one onset a bar had none to hold: Tension gave different notes on 31 of 64 seeds on the generic Drift and 24 on Dub techno, and no `melody` value moves a count of none. Now: a tone after the unit's first is eligible wherever it stands, the unit's last onset and a two-onset unit's second onset among them (V1's line, which was not built). Where it sounds over a bar line or a half bar it is split after that line, as built. Where it sounds over neither it must be four sixteenths or longer and is split at its middle. Either way the first part is the stair note above and the second the tone, two sixteenths or longer: an appoggiatura that steps down [S8]. Only the phrase's last onset is never held, because the ending owns its pitch (4.7). The count is 4.2 step 4's. This is built after 4.3's step-back rule: W2's trial of it failed only on two pins of the old rule (the steps back owed into the closed ending, which 4.3 no longer owes, and "not on the unit's last tone"), and those tests are rewritten with it (7.1).
- **A Hook, Phrase or Roll unit of two onsets has no link** (V2): its second onset ends the unit, and a figure there would resolve into the next unit's first note, which a restatement may not bend (4.3).

**Variation** (spec 8.5: how much the end of a phrase differs from its start). At 0 every `v` and primed slot is `repeat` and only the cadence differs. Rising, slots are developed from the last backwards; at 1 every slot not marked `a` or `A` is developed. In Hook it scales how much of the last unit changes: at 0 the ending note, at 1 its tail and one `displace`. **A developed slot always differs** (V1; 11 to 23% of developed slots still played `repeat`): where none of the slot's weighted moves fits, it takes `sequence` by one rung, then `tail` on its last tone alone, and only then `repeat`, which is counted.

### 4.6 Contour

The Shape knob sets where each unit's anchor sits: `anchor(u)` is the ladder rung nearest `lo + contour(shape, u / (U - 1)) x span` (the existing `contour` and window), moving at most the profile's `stride` rungs (default 2) from the unit before, so a leap between units stays inside 4.3.

- **Free** takes the profile's own contour, drawn once per seed from its `contours` weights (default: arch most likely, then fall, then rise [S5]). Free is the profile's choice, not an end of the knob (4.10).
- **In a Hook** the units hold one height (spec 8.5, C49b), so Shape shapes the motif itself (V1; this replaces the lean of U = 1 below for Hook at every U): Rise makes the motif's net move positive, Fall negative, Flat zero, Arch and Valley put its highest or lowest tone in the middle with a net of zero, Zigzag alternates every move, Free reads the profile's `net` and `contours`. The Shape knob overrides the profile's `net` for this.
- **Flat** holds the anchor; the motif's own shape is then the only movement.
- **One peak** (profiles with `peak: "once"`, the Phrase styles): the phrase's highest note sounds in one unit only. A unit that would reach it elsewhere is realised one rung lower. Where the window is under an octave (Range near 0) the rule gives way: the peak may sound in more than one unit (V1; `peak: "once"` caused the Range-0 fallbacks of Progressive and Drum and bass).
- With U = 1 the knob shapes the motif itself: the walk of 4.2 leans toward the contour.

So the motif is heard at a new height as the phrase goes on. That, with the chords under it, is what "going somewhere" is made of here.

### 4.7 Cadence: open, then closed

Spec 10.3 stays: the last onset of a phrase is longer, lands on the root, third or fifth, and is followed by rest (`endPhrase`, unchanged). Version 4 adds the half-way point and a rule for which of the three.

- **Closed** (the phrase's end): the root of the chord then, where the ladder has it within the stride; else the third. Approached by one stair step where the pool allows, from the side opposite the move before it [S9, closure].
- **Open** (the end of the first half): the fifth or the third, never the pitch the phrase closes on. No rest is forced after it beyond the cell's own.
- Where the note before the ending is not a stair step away and the cell has a weak onset before it, that onset becomes a passing figure into the ending.
- A profile may set `closed: "high"` (Progressive: the rise ends on the upper root or fifth).
- With U = 1 there is one ending, closed.
- **A window under an octave** (V1; Range 0 left 6 semitones in which these rules could not be met and the phrase fell back to version 3). The rules relax in this order and the phrase is still planned by version 4: the closed ending takes the root, the third, the fifth, then the ladder note nearest the note before it; the open ending takes the fifth, the third, then any ladder note that is not the closing pitch, then the closing pitch itself, held shorter than the close. The same order applies wherever Register clamps the window at the instrument's edge.

These are melodic, not harmonic, cadences: the chords loop as the section has them and are not rewritten.

### 4.8 Lock: one change at a time

Spec 10.3 holds word for word: a phrase loops unchanged; when Lock lets it change, one note, one onset or the ending changes, never the whole phrase; New idea redraws everything.

`lockChangeMotif(line, plan, lock, seed, loop, kinds)`:

- Same change points as version 3 (`changeLoops`, counted per chord run, `mutationChance(lock)`), stream 6000 plus the loop.
- **Note:** one note in a unit after the first moves one rung (a tone) or to the other neighbour (a figure). **Onset:** one `displace`, `split` or `merge` in a unit after the first. **Ending:** the closed ending moves among root, third and fifth, or the open one between third and fifth.
- **The first unit is never changed** while the phrase has more than one unit, so the motif stays on record however long Lock runs. With U = 1 it may change.
- **A change point that draws a change gets one** (V1; Deep techno's note-only Lock gave the same notes at Lock 0 and 1 on 36 of 64 seeds): the allowed kinds are tried over every candidate note, in seeded order, until one keeps the rules; only where none does is the loop left as it was, and that is counted.
- No change may break a rule the line kept: the `lineBreaks` counts no worse, every figure still resolved, the peak still once.
- The profile's `changes` (Deep techno: note only) and `changeBars` are read as in version 3.
- A knob that shapes the line replans it and drops Lock's changes, as built (F3 review M3).

### 4.9 Wiring

- `LEAD_VERSIONS = [1, 2, 3, 4]`. `LEAD_VERSION` stays 3 (row M9 changes what new jams store).
- `Lead` accepts 4; `stepPlanned` calls `planMotifPhrase` and `lockChangeMotif` where the version is 4, else what it calls today.
- `leadProfile(...)` at version 4 returns the vibe's profile with its `melody` block; a vibe or style without one gets `GENERIC_MELODY[style]`.
- `validateSong` accepts 4 through `LEAD_VERSIONS`; a version 3 jam survives a save and a load.
- **Drone** sets `melody: "v3"`: version 4 plays version 3's planner for it (one or two held tones moving a step is not a motif).
- **Ambient** sets `melody: "v3"` too (V2; it kept version 3's chain for its rhythm and gave it version 4's pitches). Cells of 7, 11 and 13 beats laid end to end never line up with the bar inside the phrase (spec 10.3), so there is no unit to restate: over 64 seeds `motifRhythm` is 0.08 and `motifShape` is null on 47. The chain dropped Drift's held tone on most seeds (Tension differed on 31 of 64) and Phrase fell back on 2. No section of any jam plays Ambient's lead (C41). The lab offers Ambient round 1 only, as it does Drone (`src/lab/lab.ts` reads `melody`). D2 (Pedro, 29 Nov 2026): the 64-bar line is gone, and the phrase loops unchanged every 8 bars, as in every vibe.

### 4.10 Every knob stays audible

Spec 8.5's test runs on version 4 for each planned style and each profile: at a knob's minimum and maximum the notes differ.

**What "differ" means** (V1; the tests judged 4 seeds and several lines that passed there failed at 64):

- **64 seeds** (1 + 7919 i), 32 bars, or four of the vibe's change points for Lock where that is longer. The knob is audible when the two ends give different notes on at least 48 of the 64 and neither end falls back to version 3 on any seed. 48 is a floor that holds (7.1).
- **Shape's ends are Rise and Fall.** Shape is a selector, not a range; Free is the profile's own choice and may equal either.
- **Exempt, by name:** Tension on a profile with no figure to play, which is one whose `figures` weights are all 0 (Minimal techno: no figures by design) or whose pool is one chord (Deep techno, V2: spec 10.3 gives it root, flat third, fifth and flat seventh, its tonic seventh chord, with one pair a scale step apart; a figure exists on 31 of 64 seeds and no value changes that; the count is printed in the table, not judged); every knob on `melody: "v3"` (Drone, and Ambient since V2). Nothing else is exempt: a line that cannot be met is a planner fault or a spec question, and since V2 it is listed as open with its numbers (7.1), not marked and left.
- **Tension's line is the floor on "not only the chord"** (V2, 7.1). At Tension 0 every onset is a chord tone (tested since W2). So the two ends differing on 48 seeds means that on 48 seeds the line leaves the chord when the knob asks it to. A share of notes off the chord at one knob position is a default, not a floor.

| Knob | In version 4 |
|---|---|
| Busy | Thins or fills the motif's cell (`busyCell`). |
| Lock | 4.8. |
| Shape | The anchors' path (4.6). |
| Range, Register | The window: the ladder, the stair, how far a sequence can travel. |
| Tension | Figures: none, weak figures, one accented figure (4.2). |
| Phrase | The number of units and the form (4.5). |
| Variation | How many units are developed (4.5). |
| Note length, Repeats, Slide, Accent | Per note, as built. |

## 5. Profiles for the fourteen top vibes

A profile's `melody` block sits in the vibe's style file beside `lead`, read only by version 4:

```ts
melody?: "v3" | {
  motifBars?: 1 | 2;            // the unit; the cell's length when absent
  pitches: [number, number];    // distinct pitches a motif must hold, least and most
  reach?: number;               // rungs from the anchor (2)
  net?: number[];               // allowed net move of the motif, in rungs ([-1, 0, 1])
  moves: Partial<Record<Move, number>>;  // weights; 0 or absent forbids
  contours?: Partial<Record<LeadShape, number>>;  // what Free draws from
  stride?: number;              // rungs an anchor may move between units (2)
  peak?: "once" | "any";
  figures: { passing: number; neighbour: number; anticipation: number };  // weights among the kinds that fit; all 0: no free link
  tension?: number;             // multiplies Tension in 4.2's count of free links (1; 0.5 .. 3); see below
  accented?: boolean;
  closed?: "root" | "high";
  bands4: Partial<Record<MelodyMeasure | MeasureName, Band>>;
}
```

The lead style, cells, pool, phrase, `changeBars` and `changes` are the profile's existing fields, unchanged, as are the style files' knob settings, Lo-fi's Shape included (V1 takes back N2's pick: `fall` there changes what every Lo-fi jam plays on version 3). Spec 10.3's directions column is the brief for each row; the mismatches F4 recorded (C41) stay as they are.

| Vibe | Style, phrase | Motif | Form and moves | Contour (Free) | Figures | Ending |
|---|---|---|---|---|---|---|
| Deep techno | Hook, 4 | 1 bar, 3 to 4 pitches on root, flat third, fifth, flat seventh | a, a, a, a′. Last unit: `tail`. Lock: note only, every 8 bars (as set) | Flat; the motif dips or lifts one rung | The pool's tone outside the chord, as neighbour or passing; none accented | Open on fifth or flat third at bar 2, closed on root at bar 4 |
| Melodic techno | Phrase, 8 | 2 bars, 5 to 8 pitches | A, A′ (`sequence` up), A, B (`fragment` 3, `answer` 1, then cadence) | Arch (the style file sets Arch), peak once, in bars 3 to 8 (A′ climbs, so the top may come there) | Passing and neighbour, weak; one accented allowed | Open on fifth at bar 4, closed on root at bar 8 by step down |
| Minimal techno | Hook, 4 | 1 bar, 2 to 3 pitches on root, flat third, fifth | a, a, a, a′. Last unit: `displace` | Flat | None by design; a pool tone outside the chord resolves by the next tone | Closed on root; Lock: note or ending (as set) |
| Dub techno | Drift, 8 | 2 bars, 2 notes | a, a′ (`sequence` one rung), a, a″ | Fall | The held tone over a chord change, stepping down | Closed on root or third; heard only in the lab |
| Deep house | Hook, 4 | 2 bars: a call bar and an answer bar, 4 to 6 pitches, minor pentatonic | a, a′. Last unit: `tail` on the answer bar | Arch inside the motif | Passing, weak | The answer is open at bar 2, closed at bar 4 |
| Progressive | Phrase, 8 | 2 bars, 3 to 5 long notes | A, A′, A, B, each unit one rung higher (`sequence`) | Rise (as set), peak in the last quarter; Shape acts on the anchors only (4.6) and Free keeps this rise | Passing, weak; one accented allowed | `closed: "high"`; heard only in the lab |
| Drum and bass | Phrase, 8 | 2 bars, 3 to 4 half-time notes | A, A′ (`tail`), A, B (`answer`); the one big leap of a sixth or octave opens B, then steps back | Arch, peak once | Passing and neighbour, weak; one accented allowed | Open at bar 4, closed on root at bar 8 |
| 2-step | Hook, 4 | 2 bars, short and off the beat, 3 to 5 pitches | a, a′. Last unit: `displace` by a sixteenth | Zigzag inside the motif | Neighbour and passing, weak | Closed on root or third |
| Breakbeat | Hook, 4 | 2 bars: call and response on the pentatonic, 4 to 6 pitches | a, a′. Last unit: `fragment` of the call | Arch inside the motif | Passing, weak | Open at bar 2, closed at bar 4 |
| Lo-fi | Phrase, 4 | 2 bars, behind the beat, pentatonic, 4 to 6 pitches | A, B: A's first bar again, then `answer` and the cadence (4.5) | The style file's Shape, as set (Valley); no direction is claimed | Neighbour, weak | Closed on root or third by step down |
| Ambient | Drift, 8 | `melody: "v3"` (V2) | Version 3's planner | | | |
| Drone | Drift, 8 | `melody: "v3"` | Version 3's planner | | | |
| Downtempo | Phrase, 4 | 2 bars, 3 to 4 notes | A, B: A's first bar again, then `answer` or `fragment` (4.5) | Arch | Passing, weak | Closed on root; Lock: note or ending (as set) |
| Synthwave | Hook, 4 | 1 bar of eighths, 5 to 7 pitches, `reach` 3 | a, a, a, a′: bars 1 to 3 the same onsets, their played lengths judged at Slide 0. Last unit: `tail` | Arch inside the motif | Neighbour and passing, weak | Closed on root at bar 4 |

- **2-step.** F4's close narrowed its lead (Range 0.05, Note length 0.65, commit `a3b40e8`) so its drop measures wider. Version 4 keeps those knob values. Any row that makes version 4 the default for 2-step runs smoke part drop-3 on it (row M9).
- **Progressive, Dub techno, Ambient and Drone** play no layer in Lead mode in any section (C41). Their profiles are heard only in `#lab`, as today. **So no band is claimed for them** (V1): Progressive and Dub techno keep their `melody` blocks and are held to the lines that keep a planner honest (0 of 64 fallbacks, the floors, no unresolved figure, every knob audible by 4.10), their measures are printed in the table, and the lab is their only judge. Ambient and Drone play version 3's planner (4.9). The ten **banded vibes** are the other ten of the table above; **twelve vibes have a block** (V2: thirteen before Ambient left).
- **`tension`: about half the links by default** (V2). The count of 4.2 is linear, so at the usual Tension of 0.35 a third of a unit's eligible links go free, and the line is the chord's arpeggio with a recurring shape (Melodic techno: a third is 0.40 of its note-to-note pairs, a step 0.19). Synthwave at `tension` 2.5 frees nearly all of them and reads as a line moving by step (a step 0.59), with the same `floorShape`. That default came from the formula, not from a decision. So W4 sets each block's `tension` to the lowest of 1, 1.5, 2, 2.5 and 3 at which Tension x `tension` is 0.5 or more at the style file's Tension (0.35 gives 1.5, 0.2 gives 2.5, 0.5 gives 1), never under the value W2 set, and only where it costs no knob line and no fallback; where it costs one, the highest value under it that costs none, listed. Minimal techno has no figures and is left. A starting value like every other here: after H9 one number per vibe makes version 4 plainer or freer.

## 6. Measures

`src/music/melodyMeasure.ts`, pure: notes in, numbers out, over one phrase, like `leadMeasure.ts`. A note is `{ at, midi, len }`; the context adds `unitSteps` (16 times the unit's bars). Heights are `scaleHeight` (scale steps). A chord tone is a pitch class of the chord sounding at the note's onset.

| Measure | Definition |
|---|---|
| `motifRhythm` | For each unit after the first: onset positions it shares with the first unit, over the positions either has. The mean. Null with one unit. |
| `motifShape` | For each unit after the first, over the onset positions both units have, leaving out each unit's first onset: the share where the move from the unit's previous note (up, down or level) is the first unit's. The mean over units that have a position to compare. Null where none has. |
| `distinct` | Distinct MIDI pitches in the phrase. |
| `direction` | Mean height of the last third of the notes minus that of the first third, in scale steps, signed. |
| `peakAt` | Where the highest note first sounds, 0 to 1 along the phrase. |
| `peakCount` | Onsets on the highest pitch. |
| `nctShare` | Share of onsets that are not chord tones. |
| `nctResolved` | Of those, the share whose next onset in the phrase is a chord tone one scale step away, or the same pitch as a chord tone of its own chord. Null with no non-chord tone. |
| `nctStrong` | Of the non-chord tones, the share on a beat. Null with none. |
| `density` | Onsets per bar. |
| `syncopation` | Share of onsets off the beat with no onset on the next beat (the note is held over the beat, or silence falls on it). This spec's own measure. |
| `endLong` | The last note's length over the median of the others. Null with one note. |
| `endClosed` | 1 when the last note is the root of its chord, else 0. |
| `cadencePair` | 1 when the last onset of the first half and the last onset of the phrase differ in pitch and the last is the root or third of its chord, else 0. Null with one unit. |

`motifShape` has a second reading, `floorShape`, used for its low end (7.1): the same measure over the units that can restate the motif. It lives in `src/music/melodyAudit.ts` (row W1), not in a test helper, and every table prints both.

`density`, `syncopation` and `nctStrong` are reported, not banded (V1, section 7). Spec 10.3's `steps` is reported beside them for version 4 (V2, 6.1).

`motifRhythm` and `motifShape` are reported together and banded together: recurrence with a ceiling below 1 on at least one of them wherever the form develops a unit, so plain repetition cannot pass as development [S2].

### 6.1 Which spec 10.3 bands version 4 keeps

No existing threshold or test changes. `leadProfiles.test.ts`, `leadAudit.test.ts`, `leadV2.test.ts`, `f3old`, `f4v2` and `f4bv2` keep running on versions 1 to 3 as they are. Version 4 is tested against `bands4`:

| Spec 10.3 measure | For version 4 | Why |
|---|---|---|
| Steps | **Reported, not judged** (V2; was kept, the vibe's band unchanged). The leap rule is kept and tested (`lineBreaks`, 4.3) | Spec 10.3's "mostly steps" bullet is a leap rule: a fifth at most, then the step back. That holds. The band beside it was set around version 3's lines, and version 3 sits inside it on 54 to 64 of 64 seeds on every vibe by stepping between a chord tone and its neighbour and back (`docs/reviews/V2.md`). That wobble is what section 1 sets out to replace, so the band cannot be what version 4 is held to. With every block value at its end, version 4 sits inside it on 23 of 64 seeds on Melodic techno and 8 on 2-step. |
| Chord tones on strong onsets | **Kept**, the band unchanged, and `nctShare`, `nctResolved`, `nctStrong` added | The floor stays: strong onsets take chord tones. With a floor and no ceiling, a line of nothing but chord tones passes; eight vibes sit at 0.84 or more of all onsets (1.2). `nctShare` measures the tension, `nctResolved` its release. (V2: `nctShare` is a band set from the table, with no floor of its own; the floor on "not only the chord" is Tension's knob line, 4.10.) |
| Bar reuse | **Replaced** by `motifRhythm` and `motifShape`; not banded for version 4 | It compares each bar's onsets with bar 1's and nothing of pitch. Over two-bar cells it reads 3/7 in an 8-bar phrase and 1/3 in a 4-bar one whatever the line does (eight vibes sit on 0.43 or 0.33 with no spread over the seeds, `F4-after.md`), so those bands were set around the cell length, not the line. `displace`, `fragment` and `rest` change a bar's rhythm on purpose. |
| Range | **Kept**, the band unchanged | |
| Rest | **Kept**, the band unchanged | |

Where version 4 cannot sit inside a kept band (chord tones, range, rest), the row reports it in Carried with the numbers. The band is not moved.

## 7. Bands for version 4

Starting values, to be tested over the audit's 8 seeds (first phrase, and the phrase after four change points at the style file's Lock) with a 64-seed rerun printed beside them, as F3 and F4 did. Bands are inclusive, low then high. A dash is not banded. `cadencePair` and `endClosed` are counts of the 8 seeds.

| Vibe | motifRhythm | motifShape | distinct | nctShare | nctResolved | density | syncopation | Other |
|---|---|---|---|---|---|---|---|---|
| Deep techno | 0.8 .. 1 | 0.7 .. 1 | 3 .. 4 | 0.05 .. 0.3 | 0.8 .. 1 | 2 .. 4 | 0.2 .. 0.7 | cadencePair 6 of 8 |
| Melodic techno | 0.6 .. 0.95 | 0.6 .. 0.95 | 6 .. 10 | 0.2 .. 0.45 | 0.85 .. 1 | 3.5 .. 5.5 | 0.05 .. 0.4 | peakCount 1 .. 2; peakAt 0.25 .. 0.9; cadencePair 6 of 8 |
| Minimal techno | 0.8 .. 1 | 0.7 .. 1 | 2 .. 3 | 0 .. 0.2 | 0.8 .. 1 | 1.5 .. 3.25 | 0.2 .. 0.7 | endClosed 6 of 8 |
| Dub techno | 0.7 .. 1 | 0.6 .. 1 | 3 .. 5 | 0 .. 0.3 | 0.8 .. 1 | 0.75 .. 1.25 | - | |
| Deep house | 0.7 .. 1 | 0.65 .. 1 | 4 .. 7 | 0.1 .. 0.35 | 0.85 .. 1 | 3.5 .. 5.5 | 0.4 .. 0.8 | cadencePair 6 of 8 |
| Progressive | 0.6 .. 0.95 | 0.6 .. 0.95 | 6 .. 10 | 0.15 .. 0.4 | 0.85 .. 1 | 2.5 .. 4 | 0 .. 0.35 | direction 2 .. 9; peakAt 0.6 .. 1; peakCount 1 .. 2 |
| Drum and bass | 0.6 .. 0.95 | 0.6 .. 0.95 | 6 .. 10 | 0.1 .. 0.35 | 0.85 .. 1 | 1.75 .. 3.5 | 0.15 .. 0.5 | peakCount 1 .. 2; cadencePair 6 of 8 |
| 2-step | 0.65 .. 1 | 0.65 .. 1 | 3 .. 5 | 0.1 .. 0.35 | 0.85 .. 1 | 3 .. 5 | 0.6 .. 0.9 | |
| Breakbeat | 0.65 .. 1 | 0.65 .. 1 | 4 .. 6 | 0.1 .. 0.35 | 0.85 .. 1 | 3.5 .. 5 | 0.3 .. 0.7 | cadencePair 6 of 8 |
| Lo-fi | 0.6 .. 1 | 0.6 .. 1 | 4 .. 7 | 0.05 .. 0.3 | 0.85 .. 1 | 2.5 .. 4 | 0.6 .. 1 | |
| Ambient | - | - | 3 .. 6 | 0.15 .. 0.5 | 0.8 .. 1 | 0.75 .. 1.5 | - | |
| Drone | - | - | - | - | - | - | - | version 3's bands, on version 3's planner |
| Downtempo | 0.5 .. 1 | 0.6 .. 1 | 4 .. 7 | 0.05 .. 0.3 | 0.85 .. 1 | 1.5 .. 3 | 0 .. 0.5 | endClosed 6 of 8 |
| Synthwave | 0.8 .. 1 | 0.7 .. 1 | 5 .. 8 | 0.15 .. 0.4 | 0.85 .. 1 | 4 .. 6.5 | 0.05 .. 0.4 | cadencePair 6 of 8 |

Also for every banded vibe: `endLong` 1 .. 4; the fallback to version 3's planner used on 0 of 64 seeds; the fixed motif shape (4.2 step 6) on 4 of 64 at most; and the kept bands of 6.1 (chord tones, range, rest).

**What V1 took out of this table, and why.** The numbers stay printed above as the record of what was first asked; these are no longer judged:

- **The density and syncopation columns, for every vibe.** They come from the cells and Busy, which version 4 shares with version 3 (section 3, choice 12); no `melody` value moves them, so they judged the cells and proved nothing about the planner. Reported in the table.
- **`nctStrong`.** Pillars are chord tones and the kept `chordTones` band caps what leaves the chord on a beat (4.2 step 4); a second cap on the same thing made long-note vibes unreachable. Reported.
- **The rows of Progressive, Dub techno and Ambient** (section 5: lab only). Reported.
- **Lo-fi's direction** (section 5). **Melodic techno's peakAt** now starts at 0.25, not 0.4: its form climbs in A′ (bars 3 and 4), which the old band forbade.
- **The values of `nctShare` and of the kept Steps band are the two the old planner could not reach on any vibe.** They are not loosened here: links (4.2) are what must reach them, and row W2 stops the bundle if they do not (its stop rule). Row W4 then sets every banded value once from the measured table, inside 7.1.

**What V2 took out, and why** (`docs/reviews/V2.md`). W2 built links and its stop rule fired: 2 of 10 vibes. Measured then, on the same 64 seeds:

- **Version 3 passes both measures.** It sits inside the kept Steps band on 54 to 64 of 64 seeds on every vibe and has `nctShare` of 0.05 or more on 51 to 64 seeds on eight vibes of ten. It is the planner section 1 replaces. A measure it passes does not say what was wrong with it.
- **No `melody` value reaches them.** At Tension 1, `tension` 3, both figure kinds weighted and `pitches[1]` 12, four vibes of ten meet the stop rule's two lines.
- So **the kept Steps band is not judged on version 4** (6.1), and **`nctShare` has no floor** (7.1): W4 sets its band from the table with the others, and its low end may be 0. The stop rule is gone with them.
- **Ambient's row** is version 3's planner (4.9).

### 7.1 Rules for setting them

Bands written before the thing they judge can be bent to fit it. So:

- **Floors that hold.** For a banded vibe: `motifShape`'s low end is never under 0.6; `distinct`'s never under 3 (2 for Minimal techno); a knob is audible on 48 of 64 seeds or more (4.10). The first two say in numbers what Pedro said in words (a motif, more than two notes); the third, on Tension, is "not only the chord". Moving any is a spec change, for a Fable chat, not a builder's. (V2 took out a fourth, `nctShare` never under 0.05 at the style file's Tension: version 3 clears it on eight vibes of ten, version 4 cannot on five whatever the block holds, and a share at one knob position is a default. Tension's line says the same thing in a way that can fail.) `motifShape`'s low end is judged on `floorShape` (section 6): a Phrase's `B` redraws the shape by design and is left out where the form has other units to judge; in a two-unit Phrase (A, B: Lo-fi, Downtempo) B's first half restates A's (4.5) and the floor is judged on that half (V1; N2 had left these two vibes with no floor at all). The high end is judged on every unit.
- **Version 3 must fail.** For each banded vibe a test asserts that version 3, on the same seeds and style file, falls outside at least one `bands4` band (as F3 did for version 1). A profile whose bands version 3 passes says nothing new.
- **A band may move only inside its row.** The builder of M5 to M7 may move a starting value, within the floors, before the row closes; each move is listed with the measured table in the row's review file and under Choices. After the row closes a band is a threshold like any other and is never loosened. **V1 opens this once more, for row W4 only:** the planner under the bands changed (4.2), so W4 sets each banded value from W3's measured 64-seed table, inside the floors, every move listed with its before, after and the table row that argues it. A band set there must still fail version 3, and must not be wider than twice the spread the 64 seeds show.
- **Bands follow the planner, not the other way round.** Bundles 11d and 11e tuned about 250 `melody` values against bands written before any planner existed, and released five lines. A band no value of the block can move is a spec fault; it is not tuned against, and it is not left as a mark with no owner (V2: where it goes is the next rule).
- **A line that cannot be made true is listed, and the work goes on to the ear** (V2; this replaces W2's and W4's stop rules). The melody work has stopped twice for a design chat on measures that, once measured, did not separate version 3 from version 4. Nothing outside `#lab` plays version 4, and M9 moves a vibe to it only on Pedro's taps, so an unmet line costs him nothing while a third stop costs another round before he has heard a note. So: when the fix a row names for a line is built and measured and the line is still false, the builder stops tuning it (twenty values at most), writes its numbers and what was tried in the row's review file, and gives its mark the owner `V3`; the table lists it as open and the main chat adds it to C60 in Carried. A line may be listed only after its named fix is built; the reviewer checks that. W4 then closes, H9 runs, and V3 is a row in Later that runs only if Pedro asks for it once he has listened.
- **Tests of version 4 follow this file.** Where V1 changed a line, the test of version 4 that held the old line is rewritten to the new one in the row that builds it, and listed with its old and new assertion in the row's review file. This covers only version 4's own tests (`leadMotif*.test.ts`, `leadV4.test.ts`, `m5` to `m7Profiles.test.ts`, `n3After.test.ts`, `melodyAudit` tests). Tests, fixtures, tables and thresholds of versions 1 to 3, of the lab's round 1 and of the smoke are never edited.
- **No mark without an owner.** An `it.fails` names the open row that will release it. After W4 none is owned by a W row; any still left is owned by `V3`, is in Carried (C60) with its numbers and what was tried, and is named in README and in the reply (V2; was: the bundle stops for a Fable chat).
- **64 seeds.** The rerun's misses are listed for Carried; no band is widened to take one in (as F3 and F4). The knob lines and the fallback counts are judged on the 64 themselves (4.10).
- **After Lock.** "The phrase after four change points" is judged on every loop up to the fourth change point, at the style file's Lock and at Lock 0, not on the fourth alone (which repeated loop 0 on 39 of 40 seeds, so it judged nothing).
- **The numbers say whether a line has a motif, a direction and a release.** They do not say it is good.

## 8. The lab

`#lab` stays a plain page, not linked from the UI, playing through its own `Engine`, writing one key.

### 8.1 What must not move

- `LAB_KEY` (`"groovebox.lab"`), `LAB_SEEDS` (8), `LAB_STREAM` and `labSeeds(vibe)` are unchanged, byte for byte. A test pins `labSeeds` for all fourteen vibes against a fixture taken before the row.
- Every entry already stored (`vibe:index` with `newSide`, `A`, `B`) still parses, still counts and still reads out as today: `tallyLine` on a store of only such entries returns the same string as before the row (tested on a fixture).
- **Round 1 is pinned to version 3.** Today `sideVersion` returns `LEAD_VERSION` for the new side. When row M9 moves `LEAD_VERSION`, round 1 would silently become version 4 against version 1 and Pedro's taps would be read against the wrong planner. Round 1's new side becomes the constant 3.

### 8.2 Round 2: versions 1, 3 and 4

- **Same seeds.** Round 2 plays `labSeeds(vibe)[i].seed`, so each seed's round 1 verdicts and round 2 verdicts are about the same lead seed.
- **Three sides, A, B and C,** each one of versions 1, 3 and 4 on the same patch. The order per seed comes from a new stream (`LAB_STREAM2`, 7302) of the seeded generator; `labSeeds` is not touched.
- **Per side:** Play, Keep, Kill, as today.
- **Per seed, two more taps,** because nine vibes had no kill and so no signal:
  - **Best:** one of A, B, C. A forced choice separates sides that are all kept.
  - **Same:** "I cannot tell these apart." Stored as a fact, not as a verdict on any side.
- **Stored** in the same store under a new key shape, `vibe:index:r2`: `{ order: [vA, vB, vC], A?, B?, C?, best?, same? }`. The order is stored with the verdicts, so the tally unmasks them, as `newSide` does in round 1. `parseStore` accepts both shapes and drops anything else.
- **Tally.** A second line beside round 1's: per vibe with a verdict, then the total, for each of v1, v3 and v4: kept, killed, best; and the count of seeds marked Same.
- **Lead forward,** one switch for the whole page, off by default: the lab's song plays with the Synth and the other layer off in its section, so the lead is heard over drums and bass. It applies to every side alike and changes no level or patch. It answers "too quiet to judge" without touching the mix. Stored in the page's state only.
- **Drone** shows a note that versions 3 and 4 are the same planner there, and offers round 1 only. So does **Ambient** since V2 (4.9).
- A round switch at the top chooses which round's rows are shown; round 2 is reachable from the round switch; the short round is the default (8.5). All three tally lines always show.

### 8.3 Copy results

- A **Copy results** button beside the tally lines, at least 48 px.
- It copies the store's raw value, the string under `LAB_KEY`, verbatim, as plain text. Nothing added, so what is pasted can be parsed back.
- `navigator.clipboard.writeText` where there is one. Where it is missing or refuses (an insecure context, a WebView), the same text appears in a read-only text box, selected, with the words "Copy this by hand".
- The button reads "Copied" for two seconds after it succeeds. With an empty store it copies `{}`.
- Pure part: `copyText(storage)` returns the raw string or `{}`; tested. The button's wiring is checked in smoke core's `walk_lab`.

### 8.4 Checks

- `lab.test.ts`: the pinned `labSeeds`; the round 1 tally fixture; round 2's order uses all six orders across the fourteen vibes and is the same every visit; the three sides of a seed are the same song but for `leadVersion`; a round 2 entry survives a reload; `parseStore` keeps both shapes and drops a malformed one; the round 2 tally unmasks by the stored order.
- Smoke core, `walk_lab`: versions 1, 3 and 4 all sound on Deep techno's first seed; Best and Same are stored and survive a reload; Copy results puts the stored string on the clipboard; only `groovebox.lab` is written; no control under 48 px at 360 x 640 and 1280 x 800.

### 8.5 The short round (V2, 1 Dec 2026)

Round 2 over twelve vibes is 96 seeds of three sides, 288 plays and up to five taps a seed. That is too long to finish and too much for an ear to stay fair through. The short round is the one Pedro is asked to do (H9); rounds 1 and 2 stay as they are, for depth on a vibe when wanted.

- **Two sides, versions 3 and 4.** Round 1 already compared 1 with 3. Order per pair from a new stream (`LAB_STREAM3`, 7303); blind, as before.
- **Ten vibes, three seeds each: 30 pairs at most.** The ten banded vibes (section 5): the four whose lead no jam plays, or that play version 3's planner either way, are left out. Seeds are the first three of `labSeeds(vibe)`, which is not touched.
- **A vibe ends early.** When its first two pairs get the same answer the third is not shown. So 20 to 30 pairs.
- **Each side plays 8 bars and stops**, long enough for the theme to come back once (a 4-bar phrase twice; inside an 8-bar phrase A returns in bar 5). Play again is allowed. As an estimate, not measured: 11 to 16 seconds a side, so 8 to 16 minutes of sound for the whole round.
- **One question, one tap a pair:** "Which one has a theme?" with A, B, Same (cannot tell them apart) and Neither (both boring). No Keep or Kill.
- **The lead is audible by default.** Lead forward (8.2) is on, and so is **Bright lead**, a second switch: in the lab's copy of the song only, the lead layer's filter is opened to a fixed setting and its level raised by a fixed amount, the same on both sides. It is for judging notes, not the patch; the jam's sound is not changed and nothing is saved. Both switches can be turned off, and Bright lead is offered in rounds 1 and 2 as well, off by default there.
- **Resumable.** Every tap is stored at once under `vibe:index:r3` as `{ order: [vA, vB], pick?: "A" | "B" | "same" | "neither" }`; the page shows "pair n of 30" and opens at the first pair with no pick. "pair n of 30" is the pair's place among all 30, so it skips a number when a vibe ends early. `parseStore` keeps all three shapes.
- **Tally.** A third line: per vibe and in total, picks for v3, picks for v4, Same, Neither. Copy results is unchanged (the raw store). A pick on a third pair that is later hidden (its vibe's first two picks changed to agree) stays stored and in Copy results but is not in the tally line, so M9 counts from `tally3` on the pasted store, not from the raw entries.
- **What M9 does with it:** a vibe moves to version 4 when version 4 is picked on two of its pairs. Two answers of Neither put the vibe in C60 as "boring on both planners", for V3. Anything else stays on 3.
- **Checks:** `lab.test.ts`: the three seeds are `labSeeds`' first three; the two sides are one song but for `leadVersion`; the early end; a pick survives a reload; the tally unmasks by the stored order; Bright lead changes the lab's song only and both sides alike. Smoke core, `walk_lab`: both sides sound on Deep techno's first pair and stop after 8 bars; a pick is stored; only `groovebox.lab` is written; no control under 48 px at 360 x 640 and 1280 x 800.

## 9. Slices

Nine rows, each one slice for one builder (60 minutes, RUN.md 3b), then a reviewer and a fixer as any row. Full text in `docs/BACKLOG.md`, bundles 11c and 11d and row M9.

| Row | What | Sound changes |
|---|---|---|
| M1 | The measures and the before table | No |
| M2 | The motif and its realisation | No |
| M3 | Moves, forms, contour, cadence: a whole phrase | No |
| M4 | Lead version 4 wired in, Lock, every knob audible | No (nothing stores 4) |
| M5 | Profiles: Deep techno, Melodic techno, Minimal techno, Deep house, 2-step | No |
| M6 | Profiles: Progressive, Drum and bass, Breakbeat, Lo-fi, Synthwave | No |
| M7 | Profiles: Dub techno, Ambient, Downtempo; Drone on version 3 | No |
| M8 | The lab: round 2 and Copy results | Only in `#lab` |
| M9 | New jams store version 4, vibe by vibe, from Pedro's tally | Yes |

Added by V1 (bundle 11g; full text in `docs/BACKLOG.md`):

| Row | What | Sound changes |
|---|---|---|
| W1 | The audit tells the truth: `floorShape` and the fixed-shape count in `melodyAudit.ts`, 64-seed knob lines, every loop after Lock, the fixture guard, one generated table | No |
| W2 | Links: the motif leaves the chord (4.2), Tension as a count; a stop rule if `nctShare` and kept Steps stay out of reach | Only in `#lab` |
| W3 | Statements, endings and knob ends (4.3, 4.5 to 4.8) | Only in `#lab` |
| W4 | The ten banded profiles retuned, bands set once from the table, no mark left | Only in `#lab` |

Changed by V2 (full text in `docs/BACKLOG.md`):

| Row | What | Sound changes |
|---|---|---|
| W3 | Gains a first slice, V2's lines that change no planner code (Ambient on `"v3"`, Deep techno's Tension exempt, the kept Steps band and the `nctShare` floor out of the tests), and Drift's held tone (4.5) in its second | Only in `#lab` |
| W4 | No stop rule. Three floors, bands from the table, `tension` at about half the links, any line still false listed as open (owner V3, C60) | Only in `#lab` |
| W5 | The lab's short round and Bright lead (8.5), after W4, so H9 is 30 pairs at most | Only in `#lab` |
| V3 | In Later: a Fable chat on the open lines and the tally, only when Pedro asks | No |

Until M9, version 4 is heard only in `#lab`. M9 runs only when the starter's `Notes:` line carries a round 2 tally.

## 10. Choices for Pedro's veto

Each is the recommended option, taken. He vetoes; he does not confirm.

1. **Version 4 is heard only in the lab until his tally says otherwise** (M9). Override if: he wants it as the default at once, untested by ear.
2. **M9 flips vibe by vibe.** A vibe where version 4 is not picked Best more often than version 3 stays on 3. Override if: he wants one planner for all fourteen.
3. **The melody bundles (11c, 11d) run after 11b and before bundle 12** (the harmony pad). Override if: the harmony pad should come first.
4. **Bar reuse is not banded for version 4** (6.1); the other four spec 10.3 bands are kept unchanged.
5. **Hard floors:** motif shape 0.6, distinct pitches 3 (Minimal techno 2).
6. **Hook develops only its last unit** (spec 8.5's wording kept). Override if: hooks still sound static in the lab; that is a spec 8.5 change.
7. **Cadences are melodic only:** no chord is rewritten to make a half or full cadence.
8. **Drone plays version 3's planner under version 4; Ambient keeps version 3's chain rhythm.** D2 and D3 under Decisions for Pedro are untouched.
9. **Round 1 of the lab is pinned to version 3** so his existing taps keep their meaning.
10. **Round 2 adds Best, Same and Lead forward.** Override if: the page gets too busy on the phone.
11. **Copy results copies the raw JSON only,** with no tally text added.
12. **No new cells.** Version 4 reuses the 84 cells of `src/data/cells/`. Override if: the lab shows the rhythms themselves are the problem.
13. **Roll gets only a generic version 4 profile** (no top vibe plays Roll).
14. **Row prefix M.** M9 sits in bundle 13 beside G7 because both wait for his notes.

Added by V1 (1 Dec 2026), same rule: taken, he vetoes.

15. **The motif leaves the chord through links, and Tension is a count** (4.2). Override if: after W2 the lab's version 4 sounds busier or more wrong than version 3; then Tension's multiplier drops per vibe.
16. **Ten banded vibes; Progressive, Dub techno and Ambient are judged by ear in the lab only** (section 5). Override if: he wants those three tuned to numbers although no jam plays their lead.
17. **Density, syncopation and `nctStrong` are reported, not banded** (section 7).
18. **Lo-fi's Shape stays as the style file has it;** no direction is claimed for Lo-fi. Override if: he wants Lo-fi to fall, which is a sound change for G7.
19. **A knob is audible at 48 of 64 seeds; Shape is judged Rise against Fall; Minimal techno's Tension is exempt.**
20. **A statement is never bent; the step back is owed inside a unit only** (4.3).
21. **A four-bar Phrase brings its first bar back in B** (4.5), so Lo-fi and Downtempo have a motif to recognise.
22. **Section 5 takes N3's four measured values:** Melodic techno's B `fragment` 3, `answer` 1; 2-step's passing figure; `accented` on Progressive and Drum and bass; Synthwave `reach` 3.
23. **Drift's claim is smaller:** its four cells hold 20 motifs, so 16 seeds give at least 8 different ones, not 16. No new cells (choice 12 stands).

Added by V2 (1 Dec 2026), same rule: taken, he vetoes.

24. **Version 4 is not judged on the kept Steps band** (6.1). Version 3 passes it by stepping between two notes; the leap rule stays. Override if: he wants version 4 held to "mostly steps" as a number; then the band needs a planner whose notes between chord tones walk the scale, which is a new design.
25. **`nctShare` has no floor; Tension's knob line is the floor on "not only the chord"** (4.10, 7.1).
26. **About half of a unit's links go free at the style file's Tension** (section 5, `tension`). Version 4 will leave the chord more in the lab than it does today. Override if: it sounds busy or wrong; one number per vibe takes it back.
27. **Ambient plays version 3's planner under version 4, as Drone does** (4.9). Only the lab changes: Ambient offers round 1 only. Override if: he wants a version 4 line for Ambient, which needs D2 settled first.
28. **No number stops the melody work again before he listens** (7.1). A line still false after its fix is built is listed as open and the bundle goes on to H9; V3 runs only if he asks. Override if: he wants every floor met before he spends time in the lab; then V3 opens on W4's list.
29. **Deep techno's Tension is exempt** (4.10): four pool notes, all of one chord. Override if: he moves Deep techno to version 4 and the knob feels dead; then figures may leave the pool at high Tension, a spec change.
30. **Drift's held tone needs no bar line, and a Hook unit of two onsets gets no link** (4.5).

31. **H9 is the short round** (8.5): versions 3 and 4, ten vibes, three seeds, one tap a pair, a vibe ending early on two equal answers. Override if: he wants version 1 in the comparison or more seeds; round 2 is still there.
32. **Bright lead and Lead forward are on by default in the short round.** He judges notes on a lead he can hear; the patch as the jam plays it is judged in H8, not here.
33. **The question is "which one has a theme?", with Neither as an answer.** Two Neithers send a vibe to V3 as boring on both planners.

## 11. Sources

Read on 29 Nov 2026 through WebFetch, which returns a model's reading of a page, not the page; figures were not checked against the PDFs by eye. A builder who leans on a number should open the source.

- **S1.** Peiling Lu, Xu Tan, Botao Yu, Tao Qin, Sheng Zhao, Tie-Yan Liu. "MeloForm: Generating Melody with Musical Form based on Expert Systems and Neural Networks." arXiv:2208.14345, 2022. https://arxiv.org/abs/2208.14345 (PDF read).
- **S2.** Keshav Bhandari, Geraint A. Wiggins, Simon Colton. "Yin-Yang: Developing Motifs With Long-Term Structure And Controllability." arXiv:2501.17759, 2025. https://arxiv.org/abs/2501.17759 (PDF read).
- **S3.** John Peterson. "The Phrase, Archetypes, and Unique Forms." Open Music Theory. https://viva.pressbooks.pub/openmusictheory/chapter/phrase-archetypes-unique-forms/
- **S4.** Ableton. "Creating Melodies 1: Contour." Making Music: Creative Strategies for Electronic Music Producers. https://makingmusic.ableton.com/creating-melodies-1-contour (the page names no author).
- **S5.** David Huron. "The Melodic Arch in Western Folksongs." Computing in Musicology 10, 1996, pp. 3-23. https://csml.som.ohio-state.edu/Huron/Publications/huron.arch.text.html
- **S6.** Adam T. Tierney, Frank A. Russo, Aniruddh D. Patel. "The motor origins of human and avian song structure." PNAS 108(37), 2011, pp. 15510-15515. https://pmc.ncbi.nlm.nih.gov/articles/PMC3174665
- **S7.** Bas Cornelissen, Willem Zuidema, John Ashley Burgoyne, Henkjan Honing. "Melodic contour does not cluster: Reconsidering contour typology." arXiv:2604.13119. https://arxiv.org/abs/2604.13119 (abstract only).
- **S8.** John Peterson. "Embellishing Tones." Open Music Theory. https://viva.pressbooks.pub/openmusictheory/chapter/embellishing-tones/
- **S9.** Marcus T. Pearce, Geraint A. Wiggins. "Expectation in Melody: The Influence of Context and Learning." Music Perception 23(5), 2006, pp. 377-405. https://research.gold.ac.uk/1001/2/COM_2006-Pearce-Wiggins.pdf (first 100,000 characters read; experiment 3 not read). Source here for Narmour's implication-realization theory and Schellenberg's two-factor model, whose own texts were not read.
- **S10.** Sara Simms. "How to make a melodic techno track." Native Instruments blog. https://blog.native-instruments.com/melodic-techno/ (practitioner tutorial; no date on the page).
- **S11.** Computer Music. "16 quick-fire ways to come up with a hook." MusicRadar, 24 April 2017. https://www.musicradar.com/how-to/16-quick-fire-ways-to-come-up-with-a-hook (practitioner tips).
- **S12.** Maria A. G. Witek, Eric F. Clarke, Mikkel Wallentin, Morten L. Kringelbach, Peter Vuust. "Syncopation, Body-Movement and Pleasure in Groove Music." PLOS ONE 9(4), 2014, e94446. https://doi.org/10.1371/journal.pone.0094446 (abstract only; the full text could not be opened).
- **S13.** Jan Van Balen, John Ashley Burgoyne, Dimitrios Bountouridis, Daniel Müllensiefen, Remco C. Veltkamp. "Corpus Analysis Tools for Computational Hook Discovery." ISMIR 2015. https://archives.ismir.net/ismir2015/paper/000148.pdf

Opened and not used: Ableton's "Linear Rhythm in Melodies" (it is about splitting a line between instruments, not about reusing a rhythm).

## 12. What V1 changed (1 Dec 2026)

`git diff 80d764b -- docs/MELODY-SPEC.md` shows the old text of each. One line per change; the decision behind each, with the handoff entry it answers, is in `docs/reviews/V1.md`.

| Where | Was | Now |
|---|---|---|
| 4.2 steps 2, 4 | Every strong onset a chord tone; a weak onset a figure by chance, only between two fitting tones | Pillars and links; any link that leads to a tone can go free; Tension is a count; the kept `chordTones` band is the cap on beats |
| 4.2 step 6 | Fixed shape after 8 draws, uncounted | `pitches[0]` capped at the unit's onsets, a wider `reach` tried first, the fixed shape counted and held to 4 of 64 |
| 4.3 | A unit that breaks the leap rule is realised toward the note before | A stated unit is never bent, the unit before it yields; the step back is owed inside a unit; the big leap sits at a unit start or in a developed unit |
| 4.5 | No form for U = 16; a two-unit Phrase's B all new; a developed slot could play `repeat` | U = 16 forms; B keeps A's first half; a developed slot always differs |
| 4.6 | Hook ignored Shape; one peak always | Shape sets a Hook motif's net move; one peak gives way under an octave |
| 4.7 | Ending rules fixed | Their order of relaxing in a window under an octave |
| 4.8 | A drawn change could find no note and change nothing | Every candidate tried |
| 4.10 | "The notes differ", judged on 4 seeds, Shape at Rise and Free | 64 seeds, 48 must differ, no fallback at an end, Rise against Fall, two named exemptions |
| 5 | Lo-fi's Shape `fall` and a direction; Melodic techno's peak in bars 4 to 8; fourteen profiles all banded | Lo-fi as the style file; bars 3 to 8; N3's four values; `tension`; ten banded vibes and three lab-only |
| 6 | `motifShape` over every unit | `floorShape` beside it, in the audit |
| 7 | Bands for thirteen vibes over twelve measures | Density, syncopation, `nctStrong`, the three lab-only rows and Lo-fi's direction reported only; Melodic techno's peakAt from 0.25; the fixed shape capped |
| 7.1 | Two floors; bands move in M5 to M7 only; the fourth change point | Four floors; W4 sets bands once from the table; tests of version 4 follow the spec; no mark without an owner; every loop after Lock |
| 9, 10 | Nine rows, fourteen choices | W1 to W4; choices 15 to 23 |

## 13. What V2 changed (1 Dec 2026)

`git diff d3ba93a -- docs/MELODY-SPEC.md` shows the old text of each. The measurements and the decision behind each, with the carried line it answers (C59), are in `docs/reviews/V2.md`.

| Where | Was | Now |
|---|---|---|
| 4.2 step 4 | Unsaid: W2's builder made `pitches[1]` part of "a figure fits" | Said, as built |
| 4.2 step 6 | Unsaid: W2's builder counted `pitches[0]` with every eligible link free | Said, as built; the phrase's `distinct` floor is what holds at a low Tension |
| 4.5 | Drift's held tone only over a bar line or a half bar, never on a unit's last onset | Any tone of four sixteenths or more, the unit's last among them; never the phrase's last onset. A Hook, Phrase or Roll unit of two onsets has no link |
| 4.9, 5, 8.2 | Ambient: version 3's chain with version 4's pitches | Ambient `melody: "v3"`; twelve vibes have a block; the lab offers it round 1 only |
| 4.10 | Two exemptions; a line that cannot be met is not a mark | Deep techno's Tension exempt by name; Tension's line is the floor on "not only the chord"; an unmet line is listed as open |
| 5 | `tension` 1 unless W2 set it | About half the links free at the style file's Tension, set by W4 |
| 6, 6.1 | Steps kept, the vibe's band unchanged | Steps reported; the leap rule kept. `nctShare` a band with no floor of its own |
| 7 | `nctShare` and kept Steps "not loosened", W2 stops the bundle if links do not reach them | Both out of what version 4 is held to, with the numbers that say why |
| 7.1 | Four floors; an unmet line stops the bundle for a Fable chat; after W4 no mark | Three floors; an unmet line is listed as open, owner `V3`, and the bundle goes on to H9; after W4 no mark owned by a W row |
| 9, 10 | W3, W4 as V1 wrote them; choices to 23 | W3 and W4 as rewritten, V3 in Later; choices 24 to 30 |
| 1.3, 8.5 | No statement of the goal; H9 was round 2, 288 plays over twelve vibes | Pedro's goal in his words (themes that repeat and evolve, a reshuffle); the short round (30 pairs at most, one tap, Bright lead), row W5; choices 31 to 33 |
