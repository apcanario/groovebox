# W3 review

Row W3 of bundle 11g, `git diff 7998df43..5060e47` (slices a to d). Reviewer: Opus 5.5, fresh, has not seen the build. Read: `CLAUDE.md`, `docs/RUN.md` 3, 3b, 4c, `docs/SPEC.md`, `docs/MELODY-SPEC.md`, `docs/reviews/V1.md`, `docs/reviews/V2.md`, row W3 and the bundle's rules in `docs/BACKLOG.md`, `docs/reviews/W3.md`. No source file changed. One scratch test was run and deleted (below).

## Gates, run here

- `npm run check`: passed (76 files, 1826 passed, 30 expected fail).
- `npm run knobs`: passed (238 passed, 6 expected fail).
- `npm run table`: passed.
- `core` (the diff changes the planner `src/music/leadMotif.ts`, `leadMotifLock.ts`, and `walk_lab`): passed on the first run (`PART core PASSED`, built from HEAD).
- Scratch (deleted, not committed): the `restate-u4` test's own loop at HEAD, and a count of Drift phrases ending on a held tone (role is not on line notes, so that count could not be made from the line; see E2).

## Done-when, line by line

| Line | Now | Test |
|---|---|---|
| Ambient plays version 3's planner at version 4, round 1 only in the lab | true | `m7Profiles` (note for note, 8 seeds, four phrases, Lock, knob ends), `leadMotifN1` (64 seeds), `labM8` |
| No test or judged table line holds version 4 to kept Steps or an `nctShare` floor; the table prints `steps` | true | `KEPT_NOT_JUDGED` in `outside4` and `bandLines`; the table test pins the printed column |
| Deep techno's Tension exempt by name, count printed | true | `w1Harness` (two tests) |
| Phrase at U = 4: units one and three the same notes on 132 of 132 (plain `it`) | **false, 124 of 132** at HEAD; listed Open with stale numbers (E3) | `owned("leadMotifPhrase:restate-u4")`, V3 |
| Hook: only the last unit differs, 192 of 192 (plain `it`) | true | `leadMotifPhrase` "in Hook only the last unit differs" |
| No planned phrase owes a step back inside a unit, 192 a style | true | `leadMotifN1`, plain |
| Tension audible on generic Drift and Dub techno | true | `knobs` |
| No held tone is the phrase's last onset | built (`unheld`), **not tested** (E2) | none |
| Drum and bass: one leap of a sixth or an octave per 8 bars, 64 of 64, every loop to the fourth change point; never inside a stated unit, or the seeds listed (4 at most) | count true on every loop; placement tested on the first leap of the first phrase only (S2) | `leadMotifN1` (two tests) |
| 0 of 64 fallbacks at both ends of Shape, Range, Register, Phrase on the twelve vibes | true but Drum and bass Register (2 / 2), listed V3 (S1) | `knobLines` "never falls back at a knob's ends" |
| Every knob audible on generic Hook, Phrase, Roll, Drift | true | `knobs` (no generic key in `UNMET`) |
| A developed slot plays `repeat` on 2% or fewer at Variation 1 | Hook, Phrase, Drift true; Roll 122 of 576, listed V3 | `leadMotifPhrase`, one test a style |
| Lock 0: every change point changes on 60 of 64, generic and Deep techno | generic true; Deep techno 51, listed V3 | `leadMotifW3d` (M2) |
| Lo-fi and Downtempo: B's first bar has A's onsets and moves on 64 of 64; `floorShape` judged, not null | onsets true; moves 47 and 34, listed V3; `floorShape` Lo-fi true, Downtempo null on 13, listed V3 | `leadMotifW3d` |
| The U = 16 forms are 4.5's | true as forms | `leadMotifPhrase` forms table at U = 16 (M3) |
| Table regenerated, every unmet line names W4 or is open | true | `npm run table` |
| Review file lists each rewritten test | true (checked against the diff: every changed assertion in version 4's tests is in a table) | |
| `check`, `knobs`, `table`, `smoke` | `check`, `knobs`, `table` pass here; `core` above; the full smoke is the close's | |

Spec 4.6 (V1) "Shape sets a Hook motif's net move", which row W3 slice d names, is not built and not listed (E1).

## The Open list against the bundle's rule

The rule: a line may be owner `V3` only after the fix its row names is built and measured, with its 64-seed numbers and what was tried in `W3.md`. Twenty `melody` values is a cap on tuning (bundle rules, "Measured, not tuned blind"; 7.1), not a floor, so "no `melody` value tried" is not by itself a breach. Line by line:

| Line | Named fix built | 64-seed numbers | Tried | Meets the rule |
|---|---|---|---|---|
| Phrase U = 4 restatement | yes (the unit before yields, two rungs, then `repeat`) | **no: "126 of 132, not re-measured"; HEAD is 124 of 132** | yes | **no (E3)** |
| Roll `repeat` 122 of 576 | yes (`sequence` both ways, `tailLast`, the plain-restatement alternative) | yes | yes, with the cause (Roll's last unit at the window's top) | yes |
| Variation's ends 5 of 960 | yes (slice c's endings, slice d's always-differs) | yes | yes | yes |
| Deep techno Lock 0, 51 of 64 | yes (`LOCK_TRIES` gone, every candidate) | yes, seeds listed | yes, with the cause | yes |
| Lo-fi B's first-bar moves 47, Downtempo 34 | yes (`halfMove`: B's move on its second half only) | yes | yes, with the cause (clamp at the window's edge, one pitch class held) | yes |
| Downtempo `floorShape` null 13 of 64 | yes | yes | yes; a measure question (A's first bar holds one onset) | yes |
| Drum and bass Variation 47 of 64 | W3's fix yes | yes | yes | letter yes; owner wrong (S1) |
| Drum and bass Register 2 / 2 | W3's fix yes (4.7's order at the edge) | yes (heading says 3 / 3, M1) | yes, plus a reverted scratch | letter yes; owner wrong (S1) |

Downtempo Tension 45 of 64, owner W4: legitimate. W4's Done-when holds "for all twelve vibes with a block: every knob audible by the harness" and W4 sets `tension` (section 5), the lever that adds links to B's second half; Lo-fi's Tension is already W4 on the same reasoning. It is a loss W3 caused (audible before slice d), stated in `W3.md` line 156, `knobLines.test.ts` line 58 to 61 and `owners.testkit.ts` line 75; not hidden. See M4.

## Findings

### Errors

**E1. Shape in a Hook (4.6, V1) is not built and not listed.** `src/music/leadMotif.ts` line 1129 (`lean = units === 1 || style === "hook" ? shape : undefined`): Hook still uses the lean, which 4.6 says the net-move rule replaces ("this replaces the lean of U = 1 below for Hook at every U"). `docs/reviews/W3.md` line 154 says the rule was tried, turned eight tests red and was reverted, "Left for the reviewer: not built". The eight red tests (Tension 0 all chord tones, the kept `chordTones` floor, unresolved links, fallbacks, band misses, the table) hold lines 12 and 13 did not change, so the attempt broke rules rather than old pins, and the bundle's answer is not silence: build it so those lines hold, or list it. The Done-when line "every knob audible on Hook" is true through the lean, so nothing goes red today, and V1's fault 4 ("Hook ignores Shape") stays open with no owner. Fix: build 4.6's Hook rule inside `drawOnce`'s walk as a constraint on `net` (Rise only positive nets, Fall only negative, Flat 0, Arch and Valley the extreme tone in the middle with net 0, Zigzag alternating moves, Free the profile's `net` and `contours`), drawn under 4.2's existing rules and draws so that links, the Tension 0 chord-tone line and the `chordTones` floor keep holding (redraw, then wider `reach`, then the counted fixed shape, as step 6 already does); add a test on the generic Hook and the Hook vibes, 64 seeds, that each Shape gives its net sign (plain `it`). If after that it still turns a kept line red, list it under Open with the 64-seed number of each red line and what was tried, a marked test owned `V3`, and its key for C60.

**E2. "No held tone is the phrase's last onset" has no test.** Done-when says each line is tested; `unheld` (`src/music/leadMotif.ts` line 1082) and its call in `endNotes` (line 1475) are covered by no test (searched every `*.test.ts`: the only held-tone tests are `suspendMotif` unit tests and the count in `w2Links.test.ts`). The played line carries no `role`, so the line cannot be checked from the output by role (the reviewer's scratch count was meaningless for that reason). Fix: a plain `it` in `leadMotifN1.test.ts`: generic Drift and Dub techno, 64 seeds, Tension 1 and the style file's Tension, every phrase length, three moods: from the plan (or `buildPhrase`'s realised notes, which keep `role`), the phrase's last onset is a `tone` and the note before it is not an `appoggiatura` that ends where it starts; plus a unit test that `unheld` joins `[…, appoggiatura, tone]` of one offset into one tone and leaves other endings alone.

**E3. The Phrase U = 4 restatement is listed with stale numbers.** `docs/reviews/W3.md` line 180 ("126 of 132 … not re-measured at `af079cc`"), `src/music/owners.testkit.ts` lines 22 and 23 ("6 of 132"), and the test's own comment, `src/music/leadMotifPhrase.test.ts` lines 301 to 305 ("7 of 132", M3; it says dark and major 113867 hold). Measured here at HEAD with the test's own loop: **124 of 132**, eight bent: 8 bars, dark 113867, 185138, 470222; major 113867, 185138, 272247, 391032, 470222. Seed 113867 (both moods), which the comment says held since M3 and slice b's list leaves out, is bent again: a regression after slice b's measurement (slice c or d), not recorded. The rule requires the numbers; these are not the line's numbers. Fix: find which change bent 113867 (bisect `6778b3b`, `dc07908`, `4450856` on this one test) and restore it, or record it as what slice c or d cost; then write the HEAD numbers and seed list in `W3.md` Open, `owners.testkit.ts` and the test's comment (one count, not three).

### Should-fix

**S1. Drum and bass Variation and Register are owned by V3 before W4's retune.** `src/music/owners.testkit.ts` lines 68, 69 and 71; `src/music/knobLines.test.ts` lines 55 and 56 and line 102; `docs/reviews/W3.md` lines 181 and 184. Both are knob lines of a vibe with a block (4.10: audible means 48 of 64 and no fallback at either end). W4's Done-when holds them ("for all twelve vibes with a block: every knob audible by the harness … (tested)") and W4 retunes the block, so W4's retune is a fix still to run: Variation is one seed short (47), and Register's cause is the one peak (`peak: "once"`, a `melody` value of section 5) in a 20-semitone window. Lo-fi's and Downtempo's Tension, the same kind of line, are W4. Fix: owner `W4` for `knobs:drumAndBass:variation`, `knobs:drumAndBass:register` and `fallbacks:drumAndBass:register`; keep their entries in `W3.md` as what W3 built and measured; W4 lists them `V3` if its retune leaves them false.

**S2. The big leap's place is tested on one leap of one phrase.** `src/music/leadMotifN1.test.ts` lines 107 to 123: `findIndex` takes the first leap of the first phrase only. The Done-when line is "at the first phrase and on every loop to the fourth change point, never inside a stated unit, or the seeds where the count won are listed (4 at most)"; the every-loop test (lines 124 to 140) checks the count only. A Lock change that moves the leap into a stated A on a later loop, or a second 8-bar stretch's leap inside one, passes. Fix: in the every-loop test, for every leap of every 8-bar stretch of every loop, record the seed when the leap lands inside a stated `A` (not its first onset), and assert those seeds are within `COUNT_WON` (4 at most).

**S3. The owners test still allows W2 and W3.** `src/music/w1Harness.test.ts` line 183 accepts `["W2", "W3", "W4", "V3"]`. W2 is Done and W3 owns no key now (`W3.md` line 170), so a key left with a closed row's owner would pass. Fix: `["W4", "V3"]` (the `Owner` type in `owners.testkit.ts` line 16 the same), so the test fails on a mark owned by a Done row.

### Minor

**M1. Drum and bass Register's numbers disagree.** `docs/reviews/W3.md` line 181 heads it "fallbacks 3 / 3" and says "After slice d: 2 / 2" in the body; `knobLines.test.ts` line 101 and `owners.testkit.ts` lines 65 and 66 say "3 / 3" (seeds 1, 182138, 356356); `docs/reviews/melody-table.md` line 222 and `knobLines.test.ts` line 55 say 2 / 2. Fix: 2 / 2 everywhere, with the two seeds left at HEAD.

**M2. The generic Lock 0 tests accept any change; the Done-when says "changes a note".** `src/music/leadMotifW3d.test.ts` line 38 (in `lockZero`) counts `d.notes || d.onsets || d.ending`. 4.8 allows all three kinds on the generic profiles, so the test holds 4.8; the Deep techno test's name ("changes a note") is right only because its profile is note-only. Fix: name the generic tests "changes a note, an onset or the ending" and say in `W3.md` that this is how the Done-when line was read.

**M3. U = 16 is reached by no knob, so its endings are untested.** `PHRASE_BARS` (`src/music/lead.ts` line 21) ends at 8 bars and every cell is a bar or more, so `formOf(style, 16)` and `openPitch`'s `third` flag (`src/music/leadMotif.ts` lines 1566 and 1723, Phrase "the first closing on the third") are never planned. The forms table test covers the slots; nothing tests the third-first ending or the half-way endings at units 4 and 12 that `W3.md` line 126 leaves unmarked. Fix: one `planMotifPhrase` test at U = 16 (a 16-step phrase over half-bar units, or a direct `formOf` plus `openPitch` call) asserting Phrase's unit 8 ends on its chord's third where one is in reach; put the unmarked half-way endings in `W3.md` under Choices.

**M4. Downtempo's Tension is a loss W3 caused, owned by W4; say so where W4 will read it.** `owners.testkit.ts` line 75 and `knobLines.test.ts` lines 58 to 61 record it. Fix: the main chat adds a Carried line for W4 at the close ("Downtempo Tension 45 of 64 since W3 slice d, audible before; W4's `tension` value"), so W4's builder does not read it as W2's.

**M5. `relaxedEnd` is mutable state on the shared `BuildArgs`.** `src/music/leadMotif.ts` line 1398, set in `endings` (line 1846), read in `check` (line 1881); the retry `buildPhrase({ ...args, rng })` (line 1177) copies whatever the failed first call left. It is set on every path that reaches `check` today, so no wrong result was found. Fix: return it from `endings` with the notes and pass it to `check`.

## Item 5 (rules), checked

- Rewritten tests: every changed assertion in version 4's tests is listed in `W3.md` (slice a 17 rows, b 9, c 4, d 7). Versions 1 to 3 tests (`leadProfiles`, `leadAudit`, `leadV2`, `f3old`, `f4v2`, `f4bv2`) and fixtures: untouched. `labM8.test.ts`: round 2's test only; round 1's untouched.
- Nothing outside `#lab` changes: `src/lab/lab.ts` is a comment; `LEAD_VERSION` stays 3; no `src/ui/` or engine file.
- Style files: `src/styles/ambient.ts` only, its `melody` block and that block's comment.
- `tools/smoke.py`: the two `walk_lab` expectations and the docstring only, no threshold, timing or sound check. They match MELODY-SPEC 4.9 and 8.2 ("Drone … offers round 1 only. So does Ambient since V2"): the round-1-only note on Ambient and Drone, round 2's buttons for 12 vibes (288).
- No `Math.random()` added. No UI change, so no control or stuck-state change.

## Item 6 (owners)

No key is owned by W2 or W3; every W4 key is a line W4's Done-when holds; no key names a W row that does not exist. The `V3` keys C60 must name at the close: `leadMotifPhrase:restate-u4`, `leadMotifPhrase:variation-ends`, `leadMotifPhrase:variation-share-roll`, `w3d:loFi:b-first-bar-moves`, `w3d:downtempo:b-first-bar-moves`, `w3d:downtempo:floor-not-null`, `w3d:deepTechno:lock0`, and (unless S1 moves them to W4) `knobs:drumAndBass:register`, `fallbacks:drumAndBass:register`, `knobs:drumAndBass:variation`. Each has an entry in `W3.md` Open; the restatement's numbers are wrong (E3).

## Verdict

**fix.** Errors 3, should-fix 3, minor 5. The planner work is in place and the gates pass; the fixer builds Shape in a Hook or lists it (E1), adds the held-tone test (E2), and re-measures and corrects the restatement line and its regression (E3) before the row closes.
