# N1 review

Reviewer, 30 Nov 2026, on `8873fc0` (`git diff 9c3970b..HEAD`), against `CLAUDE.md`, `docs/SPEC.md`, `docs/MELODY-SPEC.md`, row N1 of `docs/BACKLOG.md` (bundle 11e intro, Carried C48 to C55) and the builders' claims in `docs/reviews/N1.md`. No source file changed.

## Runs

- `npm run check`: passed (70 files, 1902 passed, 69 expected fail; offline check clean).
- `python3 tools/shots.py dist <out> --lab`: 7 screens at 360 x 640, passed.
- Lab checks bite (scratch Playwright probe outside the repo, on `dist`): a lab button forced to 40 px is reported by both `LAB_SMALL` and `SMALL`; a label cut off with `text-overflow: ellipsis`, a label wrapped to five lines and a label clipped by a large font are each reported by `LAB_FIT`; the clean page reports nothing.
- Smoke part `vibes` (the part nearest the diff), once: passed, no flake met.
- Drum and bass's big leap measured over the 64 seeds of the new test (scratch script outside the repo, `vite-node`): leap at a unit boundary on 18 of 64 (at B's start on 10), inside A′ on 28, inside a stated A on 9, inside B on 9; the step back a scale step (2 semitones at most) on 23 of 64.

## Verified true

- Only the allowed test edits: `it.fails` became `it` (m5 `deepTechno:fallback`, `minimalTechno:fallback`, `minimalTechno:lock`, nine knob cases; m6 `breakbeat:fallback`, Busy, Range, Register, Tension, Phrase; m7 `ambient:chain`; leadV4 Roll's planned-phrase test and `drift:density`); comment numbers on marks that stay; `MISSED.minimalTechno` gains `distinct` and `range (kept)`, `MISSED.ambient` gains `endLong`, each with its numbers in `N1.md` (slice a, slice d). No test body, band, threshold or style-file field moved (`src/styles/drumAndBass.ts` changes only its comment). `check` passing proves every released mark holds and every remaining mark still fails.
- `LEAD_VERSION` and `src/music/leadPlanned.ts`, `leadKit.ts` untouched; `planMotifPhrase` is reached only at version 4 (`leadStyles.ts` 262), so nothing outside `#lab` plays differently; the fixture tests of versions 1 to 3 pass. No `Math.random()`; the new draws (`rollSequence`) come from `MOTIF_STREAMS.realize` through `createRng(deriveSeed(...))`.
- The regenerated rows of the table of fourteen in `docs/reviews/M7-after.md` are checked against the code by `m7Profiles.test.ts` (318) and pass.
- `walk_lab` reads the lead layer (`LAB_LEAD`, `instrumentLevel`) and fails when no lead layer is found.
- No leftovers: no `src/music/scratch/`, no `zz_*`, no untracked file; the reverted tries left no dead code that `tsc` or a grep finds.
- New tests that would fail without their feature: Minimal techno 0 of 64 (64 before); Ambient's onsets 64 of 64 (and `differ > 0`); Roll's `sequenced`; the closing step back (Roll 21, 26 before); the four slice c tests; `onChain`.

## Findings

### Errors

E1. **Done-when "each feature above is built and tested" is not true** (`docs/reviews/N1.md`, "Slice d: Done-when status"). Unbuilt or partial, each carried with numbers but the Done-when allows carrying only for `nctShare`:
- (a) Range-0 and other knob-end fallbacks, C49d: 40 of 1248 knob-end runs fall back (`m5Profiles.test.ts` 80 to 88, `m6Profiles.test.ts` 76 to 77).
- (b) C49a, Phrase's restatement drift: 7 of 132, unchanged (`leadMotifPhrase.test.ts`, `it.fails`).
- (c) C48a and C51, Drift's cells and the knobs: Drift motifs 10 of 16; Drift Tension 48 of 64, Hook Tension 43, Roll Tension 24 (`leadV4.test.ts` 192, `UNMET`).
- (d) C49e, `back` breaks: partial (Hook 56, Phrase 59, Roll 33, Drift 42 of 192 phrases).
Fix: build them, or (the builders' diagnosis is that each is a spec question: Range 0 against 4.7 and 10.3, C49a's redo direction, 4.2's figure model against section 7, 4.5 against "then a step back") the main chat records each as unmet in Carried with the numbers above and its spec question for N2 or a Fable chat, and says so in the row's close. The code does not need rebuilding for this.

E2. **The Drum and bass "(tested)" line is tested with a looser reading than the row's own test** (`src/music/leadMotifN1.test.ts` 45 to 49). M6's test of the same line (`src/music/m6Profiles.test.ts` 204 to 224, "the note after it steps back", a scale step, at most 2 semitones) stays `it.fails`; N1's new test copies it and widens the step back to `BACK_MAX` (5 semitones) and is then used to call the line "met". Measured: a scale step back on 23 of 64 seeds (1 of 8 audit seeds). The new test also accepts a move of 3 to 5 semitones that is neither one pool step nor a chord tone, which `lineBreaks` (`leadKit.ts` 609 to 611) does not count as a step back. Fix: mark the line unmet in "Slice d: Done-when status" (carried, with 23 of 64 and 1 of 8) unless the main chat rules that spec 10.3's `lineBreaks` reading is the Done-when's; in either case tighten the N1 test to `lineBreaks`' rule (one pool step, or a chord tone a fourth at most, the other way) so it fails on a step back that rule rejects.

E3. **The big leap is not placed where MELODY-SPEC 4.3 puts it** (`src/music/leadMotif.ts` 1141 to 1143, `placeBigLeaps`'s `order`). 4.3 (MELODY-SPEC 142): "placed as built, at a unit boundary"; section 5 (272): "opens B". The order tries B's start, then a developed unit's start, then any onset of a developed unit, then any onset of a stated unit. Measured over 64 seeds: at a unit boundary 18, inside a stated A 9 (A no longer heard as A, 4.5), inside A′ 28, inside B 9. `N1.md` slice b reports where it lands but not that this departs from 4.3. Fix: restrict the candidates to unit starts (B first), and where none keeps the rules, carry the miss with numbers; at least drop stated units' inner onsets from `order`.

### Should-fix

S1. **`docs/reviews/M7-after.md` 54 (Misses table, Ambient row) hides Ambient's new miss**: it still shows M7's "nctShare 7, density 3, nctStrong 1, kept steps 7" and no `endLong`; after the chain it is nctShare 8, density 0, nctStrong 0, kept steps 8, endLong 1 (`N1.md` slice d). The note at 75 points to N1.md but the row itself is stale, and no test reads it. Line 67 ("Ambient's density and nctStrong follow from the missing chain") and the kept-bands row at 64 (Steps 0.23 (0..0.43); now 0.17 .. 0.33) are stale too. Fix: regenerate Ambient's rows (8 L0 and L4 at least) and drop the stale sentence.

S2. **Comment numbers on a mark that stays are stale** (`src/music/m7Profiles.test.ts` 66 to 68): `ambient:bands` still reads "Ambient nctShare 7, density 3, nctStrong 1, kept Steps 7". Fix: Ambient nctShare 8, kept Steps 8, endLong 1 (seed 1975980065, 0.875); density and nctStrong 0.

S3. **The Drum and bass test covers the first phrase only** (`src/music/leadMotifN1.test.ts` 31 to 52): the Done-when says the leap is kept per 8 bars; Lock changes (`ctx.bigLeaps`, which `N1.md` slice b says Lock keeps) are not tested. Fix: add the same assertion after four change points at the style file's Lock (as `melodyAudit4(..., { loop })` does for the bands).

S4. **`nctShare` "carried with its new numbers" is in `N1.md` only.** Fix (main chat, at close): carry slice c's table and Ambient's slice d numbers into Carried (C52a) in `docs/BACKLOG.md`.

S5. **The comment in `src/styles/drumAndBass.ts` 39 to 42** says the leap "then steps back"; by M6's own reading (a scale step) it does on 23 of 64 seeds. Fix: "then steps back as `lineBreaks` counts it (a scale step on 23 of 64 seeds)", or as E2 settles.

### Minor

m1. `src/music/m5Profiles.test.ts` 99 to 102 and 161: the test says "the ones M5-after records", but `docs/reviews/M5-after.md` does not list Minimal techno's new `distinct` and `range (kept)`. Fix: add them to M5-after's misses with N1's numbers, or point the comment to N1.md.

m2. Entries that no longer miss stay in the recorded lists (`MISSED.minimalTechno` `nctStrong`, `syncopation`; `MISSED.ambient` `density`, `nctStrong`), so a regression on those bands would pass. Fix: N3, when it retunes, removes entries that no longer miss.

m3. `src/music/leadMotif.ts` 787 (`rollSequence`): a sequenced `a` unit is recorded as move `repeat`, with its shift only in `plan.sequenced`; a reader of `plan.moves` (Lock, the lab) cannot tell it moved. Fix: note it in `leadMotifLock.ts` where moves are read, or record `sequence`.

m4. `src/music/leadMotifN1.test.ts` 1 to 4: the header says "slices a, b and c"; slice d's tests are in the file too. Fix: "a to d".

m5. `docs/reviews/N1.md` slice c, item 2: "splits a one-onset cell later under Busy 0.5 (three quarters at Busy 0, the half at 0.5 as before)" reads as if Busy 0.5 changed; the code (`motifOnsets`) changes only Busy under 0.5. Fix: "below Busy 0.5".

## Verdict

**Fix.** The built code is sound and the test edits stay inside what the main chat allowed, but four Done-when items are unbuilt or partial without a carry the row allows (E1), the Drum and bass "(tested)" line is called met on a test looser than the row's own (E2), and the big leap is placed against MELODY-SPEC 4.3 (E3). E2 and E3 are a short fixer slice; E1 is a main-chat decision to carry, not a rebuild.

Counts: 3 errors, 5 should-fix, 5 minor.

## Fix

Fixer, 30 Nov 2026, on `5f7cb66`. `npm run check` passed (70 files, 1907 passed, 72 expected fail; offline check clean). `src/music/leadMotif.ts` changed where version 4 plays (`placeBigLeaps`' order), so smoke part `vibes` ran once, on `882f67a`'s build: passed, no flake met. `LEAD_VERSION` stays 3; versions 1 to 3, every band and threshold, and every existing test body unedited; test edits are new tests, new `it.fails` and new numbers in comments of marks that stay.

- **E1, applied (main chat's decision: carried, not tried again).** `docs/reviews/N1.md` "Slice d: Done-when status" rewritten: "each feature built and tested" is "unmet, carried", and each unmet feature says "unmet, carried" with its numbers, its holding `it.fails` and its spec question. Holds checked: (a) knob-end fallbacks remeasured at 38 of 1248 (not 40: Breakbeat Phrase 0 / 2 since slice c, which the old status still listed); Ambient Phrase minimum 1 of 4 had no test (M7 tests no Ambient knob): new `it.fails` in `m7Profiles.test.ts`. (b) C49a 7 of 132, `leadMotifPhrase.test.ts` `it.fails`. (c) Drift Tension 48, Hook 43, Roll 24 of 64 (`leadV4.test.ts` `UNMET`), Drift motifs 10 of 16 (`leadMotif.test.ts` `it.fails`). (d) `back` breaks over the whole line had no test: new `it.fails` "no planned phrase owes a step back it does not take" and a guard at the counts in `leadMotifN1.test.ts`; Drift is 39, not 42 (slice c's figure changes moved it). `nctShare`: `MISSED` entries and `bands` `it.fails`, as before.
- **E2, applied.** The N1 test is renamed and commented as what it checks (one leap per 8 bars, the step back as `lineBreaks` counts it), and tightened: a step back of 3 to 5 semitones must land on a tone of the chord sounding there (a move `lineBreaks` rejects now fails it). The Done-when status calls the "(tested)" line "unmet, carried": a scale step back on 22 of 64 seeds, 1 of 8 audit seeds; `drumAndBass:bigLeap` stays `it.fails`, its comment with the new numbers. Placement fix tried: scale-step ways first across every tier: 23 of 64, 1 of 8, no gain; reverted. The scale step comes with inner onsets, so it trades against E3.
- **E3, applied in part; the rest carried.** `placeBigLeaps` tries unit starts first (B's, then a developed unit's, then any), in every way and attempt; then a developed unit's inner onsets; a stated unit's inner onsets only as the last resort. Over 64 seeds: at a unit start 25 (18 before), inside a stated A 7 (9 before), inside A′ 24, inside B 8. Without a stated unit's inner onsets (unit starts and developed units' onsets only): 7 of 64 phrases keep no leap, so the one-leap tests fail; unit starts alone leave more without (25 placed there), not run as a separate count. Test "unit starts are tried before any inner onset ..." fails on the code before the fix (checked by swapping `leadMotif.ts` back); new `it.fails` "the leap sits at a unit boundary on 64 of 64 seeds (4.3)" holds the carried miss. Scale step back: 23 to 22 of 64. `docs/reviews/M7-after.md` Drum and bass row regenerated (peakAt 0.30 to 0.33, peakCount 1.6 to 1.8); no band miss moved.
- **S1, applied.** M7-after's Misses rows are computed by a new test (`missesRow` in `m7Profiles.test.ts`) and regenerated from the code: Ambient nctShare 8, kept steps 8, endLong 1 (64: nctShare 64, kept steps 62, endLong 8, kept range 9); Downtempo was stale too (motifShape 7, kept steps 5 since slice c); Dub techno's 64 L4 cell reordered. A second test proves the check bites (Downtempo pitches [4, 4]). The kept-bands rows of Ambient and Downtempo remeasured, the stale sentence replaced, M7's old rows quoted in a note.
- **S2, applied.** `m7Profiles.test.ts` `UNMET` comment: Ambient nctShare 8, kept Steps 8, endLong 1 (1975980065, 0.875), density and nctStrong 0; Downtempo's numbers updated with it.
- **S3, applied.** New test: the same leap check after four change points at the style file's Lock, 64 of 64.
- **S4, not applied here:** a main-chat step at close (`docs/BACKLOG.md` is not mine to edit). Numbers for C52a: slice c's table and slice d's Ambient line in `N1.md`.
- **S5, applied.** `src/styles/drumAndBass.ts` comment: steps back as `lineBreaks` counts it (a scale step on 22 of 64), and where it sits (unit start 25, developed unit 32, stated A 7). Comment only.
- **m1, applied.** `docs/reviews/M5-after.md`: a note under Misses with Minimal techno's `distinct` and kept `range` from N1.
- **m2, not applied:** the finding gives it to N3 (removing entries that no longer miss is a retune-time step; removing them now would also be outside the allowed test edits).
- **m3, applied as a note.** Nothing reads `plan.moves` outside `leadMotif.ts` and tests (`leadMotifLock.ts` does not), so the note sits on `MotifPlan.moves`: a sequenced `a` unit is recorded `repeat`, read `sequenced` beside it. Recording `sequence` would break M3's tests that read `a` slots as `repeat`.
- **m4, applied.** Header: "slices a to d and the review's fix".
- **m5, applied.** "below Busy 0.5 (three quarters at Busy 0; from Busy 0.5 up the half, as before)".
