# W4 review

Reviewer: Opus 5.5, fresh, had not seen the build. Base `f7140a1`, HEAD `3ca5f55` (C60 pasted; not pushed). Read: `CLAUDE.md`, `docs/RUN.md` 3, 3b, 4c, `docs/SPEC.md`, `docs/MELODY-SPEC.md` (5, 6, 7, 7.1 above all), `docs/reviews/V1.md`, `V2.md`, `W3.md`, `W4.md`, row W4 and the bundle's rules in `docs/BACKLOG.md`. Reviewed `git diff f7140a1..HEAD` (24 files: 12 style files, 8 test files of version 4, README, BACKLOG, W4.md, the table).

## Gates, run by this review

- `npm run check`: passed. 76 files, 1836 passed, 27 expected fail, 243 skipped; build and offline check passed.
- `npm run knobs`: passed. 243 passed, 1 expected fail (`knobs:minimalTechno:density`, V3).
- `npm run table`: passed (2 passed, 2 skipped). The pinned table matches the code.
- Smoke part `core`: **passed on its first run** (`PART core PASSED`, 23:40 to 23:58, about 18.5 minutes, run alone with nothing beside it, on a build of HEAD). The rotation check's level floor read -50.1 dB over its ten sizes; the K2 fallback-box check passed. Slice c's level-floor failure at 800 x 1280 Advanced portrait (-58.6 dB against -57.3) did not recur, so no rerun and no paired run against `f7140a1` was needed. That check is K2's listed entry "core, the level floor while a panel is used" (`docs/BACKLOG.md:256`), not a new failure (M7). In any case no file of this diff reaches the default jam: `melody` is read only by version 4 (`leadPlanned.ts:163`, `leadStyles.ts:262`) and `LEAD_VERSION` is 3.

## Checks that hold

- Style files changed only inside `melody` and the comment above it: all twelve changed files are identical to `f7140a1` once the `melody` block and its comment lines are cut out (scripted comparison; `n3After.test.ts` passes too).
- `LEAD_VERSION` is 3 (`src/music/leadPlanned.ts:32`). `leadProfile` reads `melody` only when `version === 4` (`leadPlanned.ts:163`), so no changed file reaches a jam outside `#lab`. No `Math.random()` added. No file under `tools/`, no smoke threshold, no version 1 to 3 test, fixture, F3/F4 table or lab round 1 file is in the diff.
- `src/music/owners.testkit.ts`: `Owner` is `"V3"` only, 28 keys; `w1Harness.test.ts` "every owner is V3" and "C60 ... names every key owned by V3" both pass against the pasted C60.
- The three floors as band values: every banded `bands4.motifShape[0]` is 0.6 or more and `distinct[0]` 3 or more (2 on Minimal techno), tested in `m5`/`m6`/`m7Profiles.test.ts` ("the floors hold"). Version 3 falls outside at least one band on all ten (the `v3` tests). Fallbacks 0 of 64 and the fixed shape at 4 of 64 or fewer (Synthwave 1): table section 2.
- Every `tension` value follows section 5's rule or is W2's floor, listed with the file's Tension and what a higher value cost (W4.md slices a and b).
- Rewritten tests are listed with name, old and new assertion (W4.md, three tables); versions 1 to 3 tests untouched.
- The old C60 "Owned by W4" lines (Drum and bass Register 2 / 2 and Variation 47, Downtempo Tension 45) are released; `npm run knobs` confirms.

## Done-when, line by line

| Done-when line | State |
|---|---|
| Every `bands4` band and kept band holds on the 8 seeds, first phrase and every loop, both Locks (tested) | **False on all ten vibes.** `bands` or `bands-lock` is marked on every one; listed open (V3). |
| Version 3 outside at least one band (tested) | True. |
| The three floors of 7.1 hold (tested) | True as band values (tested). The knob floor is false on Minimal techno Busy (40 of 64), listed open. Not silently untrue: the 28 marks are the band lines, and the floor's band line (a motif whose shape recurs, `floorShape` 0.6 or more) is what fails, on 63, 60, 58, 35, 22 and 17 of 64 seeds on six vibes. README says so with the numbers. The reply must lead with it. |
| Fallbacks 0 of 64, fixed shape 4 of 64 or fewer (tested) | True. |
| 64-seed misses listed per band, none on more than 8 of 64 | Listed. Over 8: six `floorShape` lines, Drum and bass range 13, Downtempo rest 10, Minimal techno `endClosed`. All listed open. Drum and bass range was 6 of 64 before choice 5 (E2). |
| Every knob audible but the named exemptions (tested) | True but Minimal techno Busy, listed open with 12 values. |
| Every `tension` meets the rule or is listed | True. |
| The only marks left are V3, a test fails on another owner or when C60 misses a key | True. |
| Style files only inside `melody` (hash against base) | True. |
| Table pinned; `check`, `knobs`, `table`, `smoke` pass | `check`, `knobs`, `table` pass. Smoke: see `core` above; the full smoke is the close's. |
| A line that cannot be made true is open by the bundle's rule (review file, V3, C60) | True for the `floorShape` lines and Busy. Not met for the kept-band and `endClosed` lines (E1). |

### Are the V3 listings of `floorShape` allowed?

Yes. 7.1 makes 0.6 a floor no builder may move, so a band cannot take in a `floorShape` miss; the only legal ends are a `melody` value that moves it or a listing. W4's named fix is the retune (slices a and b) and the bands from the table (slice c); both are built. The values tried per line, with numbers: Deep techno 10, Minimal techno 15, 2-step 12, Breakbeat 8, Downtempo 15, Lo-fi 5, Deep house 5 to 7, Melodic techno 5, Drum and bass 2 (plus slice b's with floor numbers), Synthwave fixed by choice 8. Twenty is the bundle's cap, not a quota, so each listing meets the rule. Slice c's claim "no band can move `floorShape`" is true by 7.1's letter (it is a floor, not a band to set). Its claim "no value moved the floor on the eight 8-seed lines" holds on the numbers recorded: the values that moved the 64-seed count a long way did so by the fixed shape (Breakbeat `motifBars` 1: 24 of 64 but fixed shape 38; Deep techno `net` [0]: 50, fixed shape 58) or by costing a knob line (Lo-fi `reach` 2, `net` [0]). The one `melody` lever that cleared a line (`net` [0], Synthwave) was tried on Deep techno, Minimal techno, 2-step, Deep house, Lo-fi and Drum and bass; Breakbeat already has it. No planner behaviour is W4's to change (the row retunes blocks only). So the floor lines are open by the rule, not hidden.

## Errors

**E1. Kept-band and `endClosed` lines are listed V3 with no values tried on them.** `docs/reviews/W4.md:327` to `:333`, `docs/BACKLOG.md:35` (C60). The bundle's rule: "the reviewer checks each line owned by `V3` for the fix, the numbers and what was tried, and a line listed without them is an error." The values W4.md records were tried and judged on `floorShape`, Busy, Register or Tension. For these lines no value is recorded against the line itself:
- Drum and bass kept range, 13 of 64 (89 of 512 loop rows): one incidental number (`pitches` [3, 3]: 14).
- Downtempo kept rest, 10 of 64 (160 of 1024): none.
- 2-step kept rest, 3 of 64 (77 of 1024): none.
- Lo-fi kept rest after Lock, 5 loop rows: none.
- Minimal techno kept range, 4 of 64 (238 of 1024): none.
- Minimal techno `endClosed`, 0 of 64: five values in slice c, "0 of 64 on all five", and no reading (see S2).
Each of these rides inside a `bands`/`bands-lock` key that is already open for `floorShape`, which is why nothing failed, but C60 names them as separate open lines for Pedro and V3. Fix: for each line, try the block values that could move it (for range and rest: `reach`, `pitches`, `stride`, `net`, `moves`; for `endClosed`: `closed`, `moves`, `motifBars`), twenty at most, measured at 64 seeds on the line itself and on fallbacks and knob lines, and write per line the values, the numbers and the best in W4.md "Open"; take any value that makes the line true without costing another; otherwise leave it V3 with that record.

**E2. Choice 5 made a held line false and the row listed it as open without saying so; two bands were moved to absorb the same choice.** `src/styles/drumAndBass.ts:57` (`peak: "any"`), `:64` (`peakCount: [1, 5]`, `cadencePair: [0.625, 1]`); `docs/reviews/W4.md:123`, `:330`; C60. Before choice 5 Drum and bass's kept range missed 6 of 64 (inside the Done-when's 8); after it, 13 of 64. W4.md's Open and C60 list "Drum and bass kept range 13 of 64" as a line that "cannot be made true", but it was true at the row's base and turns true again if the choice is vetoed. Slice c then moved `peakCount` from 1 .. 2 (section 5: "Arch, peak once") to 1 .. 5 and `cadencePair` from 0.75 to 0.625, both to take in choice 5's costs (peakCount 16 of 64 from 6; cadencePair after Lock), so the tests no longer show those costs. The 14 values tried without `peak` "any" were judged on Register's fallbacks only, none on range. Fix: in W4.md Open and in C60, say that Drum and bass range was 6 of 64 before choice 5 and is the price of Register and Variation being audible; in choice 5, list the `peakCount` and `cadencePair` band moves as part of its cost, with what a veto would restore (Register fallbacks 2 / 2 and Variation 47 back to open, range 6, peakCount 1 .. 2); and try range-aimed values with `peak` "any" (E1) before leaving it open.

## Should-fix

**S1. Bands set to the measured range drop claims section 5 and section 7 make, and none of these moves is listed as a choice.** `docs/reviews/W4.md:184` (the method), the table at `:192`. Slice c moved each non-floor band to the 64 seeds' low and high, which is always at most twice the spread, so 7.1's "no wider than twice the spread" never binds and "no band is widened to take a 64-seed miss in" is moot: every non-floor band now misses 0 of 64 by construction. 7.1's letter allows it for W4. But several moves give up what the vibe's own row asks, which is a musical decision for Pedro's veto, not a fit: Melodic techno `peakCount` 1 .. 2 to 1 .. 7 (`src/styles/melodicTechno.ts:60`; the block says `peak: "once"` and its comment "one peak"; it missed 37 of 64 at slice a); Drum and bass `peakCount` 1 .. 5 and `cadencePair` 0.625 (E2); Downtempo `endClosed` 0.75 to 0.25 (`src/styles/downtempo.ts:55`; the row and the comment say "closed on root", now 2 of 8 after Lock passes); Deep techno `endLong` low 0.74 (`src/styles/deepTechno.ts:58`; section 7 gives every banded vibe 1 .. 4: an ending shorter than the median now passes); `motifRhythm` low 0.25 on Breakbeat, 2-step and Lo-fi (from 0.65, 0.65, 0.6). Fix: list these five under W4.md "Choices" as 10 onward, each with the band section 5 or 7 asked, the band set, and how many of 64 the old band missed, so a veto restores them; say in the method paragraph that bands set this way miss 0 of 64 by construction.

**S2. Minimal techno closes on the root on 0 of 64 seeds while its block asks `closed: "root"`, and its comment says it does.** `src/styles/minimalTechno.ts:39` ("closed on the root"), `docs/reviews/W4.md:299`, `:327`. `endClosed` and `cadencePair` are both 0 of 64 (table section 2); every value tried left it at 0. A line no value moves is a planner fault or a spec question (7.1), and W4.md gives no reading (W3.md's "Phrase 8: Minimal techno, the open ending could not leave the closing pitch" is a lead). Fix: the comment says what the block does now ("asks to close on the root; ends on it on 0 of 64, open, V3"); W4.md Open gives one line of reading for V3 (which note ends the phrase on a few seeds, and why not the root).

**S3. Deep techno's reading names no rule.** `docs/reviews/W4.md:69`, `:302`. "Units 2 and 3 play the motif's onsets on one pitch ... that is the planner's, not a value's", measured with `stride` 0 too (63 of 64). In a Hook of a, a, a, a′ a unit 2 on one pitch is not a restatement, which 4.3 ("statements never bent") and 4.5 require. Fix: say in W4.md Open that this contradicts 4.3/4.5 as built and is a planner question for V3, with the seed already given.

**S4. README overstates `tension`.** `README.md:34` ("about half at each style file's Tension") and `:118`. Synthwave and Drum and bass sit at 0.35 x 2.5 = 0.875 and 2-step at 0.45 x 2 = 0.9: nearly all links, as section 5 itself says of Synthwave. Fix: "about half on most vibes; nearly all on Synthwave, Drum and bass and 2-step (W2's floor)".

## Minor

**M1.** `src/music/leadMotifN1.test.ts:108`: the title says "only on the 4 seeds listed" and `COUNT_WON` now holds 5. The assertion (`won.length <= 4` on the current block) is right. Fix: "on the seeds listed (4 at most on one block)".

**M2.** `src/styles/breakbeat.ts:38`: "fallbacks ... 2 of 64 here" is stale; fallbacks are 0 of 64 (W4 slice b). Fix: "0 of 64 here (W4)".

**M3.** `docs/reviews/W4.md:295`: Deep house `pitches` [4, 4] gives `floorShape` under 0.6 on 6 of 64 (39 rows), inside section 5's 4 to 6, against the set [4, 5] at 8 (39). Not taken and not explained. Fix: take it if it costs no knob line, or say what it cost.

**M4.** `docs/reviews/W4.md:297`: Drum and bass `net` [0] "(4; 6, but Register fallbacks 5 / 5 without `peak` "any")" does not say whether it was measured with `peak` "any" and what its fallbacks were then. It halves the loop rows (11 to 6). Fix: state the measurement; take it if it costs nothing.

**M5.** No test holds "no band wider than twice the 64 seeds' spread" (a bullet of the row, not a "(tested)" Done-when line), and several bands are zero-wide (2-step `endLong` 2 .. 2, Synthwave 1.5 .. 1.5, `nctResolved` 1 .. 1 on nine vibes, Minimal techno `nctShare` 0 .. 0). Fix: a line in W4.md saying these bands are points, so any later planner change trips them, which is the intent after 7.1 ("never loosened").

**M6.** `README.md:118`: Status marks W4 "Done (1 Dec 2026)" before the close's full smoke has run. Fix: the close commit sets it, or it reads "built, closing".

**M7.** The `core` level floor at Advanced portrait is a listed flake, not a new one: K2's entry "core, the level floor while a panel is used" (`docs/BACKLOG.md:256`) records 2 failures of 5 W2-era runs (800 x 1280 and 600 x 960) and says a second close that fails it needs a paired comparison. Slice c's failure (-58.6 dB against -57.3 at 800 x 1280, `docs/reviews/W4.md:346`) is its third; W4.md calls it "the floor W2's close also saw fail once", which undercounts and does not name the entry. It passed here (the rotation check read -50.1 dB). Fix: W4.md names the K2 entry; the main chat adds slice c's reading and this pass to that entry at the close, and if the close's full smoke fails it, runs the entry's paired comparison against `f7140a1`.

## Verdict

**Fix.** 2 errors, 4 should-fix, 7 minor. Nothing calls for a rebuild: the retune, the `tension` values, the bands as band values, the owners and the gates hold, and only `#lab` plays version 4. The errors are records the bundle's rule requires before a line can be open (E1) and a choice whose cost is hidden as an open line and in two band moves (E2). The fixer changes W4.md, C60, the comments named and, where a value is found, the `melody` blocks; then `check`, `knobs`, `table` and `core`.
