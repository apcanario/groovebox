# W5 review

Reviewer: a fresh Opus 5.5 agent that did not see the build. Base `db55d38`, HEAD `7a7e698` (slices a and b, not pushed). Read: `CLAUDE.md`, `docs/RUN.md` 3, 3b, 4c, `docs/SPEC.md` (lab, phone rules), `docs/MELODY-SPEC.md` 1.3 and 8.1 to 8.6, `docs/reviews/V2.md`, row W5, `docs/reviews/W5.md`. Reviewed `git diff db55d38..HEAD`.

## Runs

- `npm run check`: passed (77 files, 1855 tests, 27 expected fail, 243 skipped; build and offline check OK).
- Smoke part `core` on `7a7e698`: PASSED, first run, no flake. Short round Deep techno pair 1: A version 3, layer1 -16.4 dB, 28 attacks, stopped after 8 bars in 16.2 s; B version 4, -21.1 dB, 30 attacks, 15.7 s (8 bars at 124 BPM: 15.5 s).
- `python3 tools/shots.py dist /tmp/w5shots --lab`: SHOTS PASSED, 10 screens at 360 x 640 and 10 at 1280 x 800. Looked at 360 x 640 short round top, first pair, end; 1280 x 800 short round top; 360 x 640 round 2 first vibe. Every control at least 48 px, every label on one line, nothing overlapping or cut; the pair the page opens at (pair 1 of 30) carries the brighter border.
- Fixture check: in a worktree at `db55d38` the base's own `parseStore`, `tallyLine` and `tallyLine2` were run on `src/lab/fixtures/lab-r12-db55d38.json` (160 entries, 63 of them round 2): the parse equals the raw store and all four lines (ids and names) match the fixture. The fixture is real. Worktree removed.
- A mutation of `vibeEnded` to compare letters instead of unmasked answers makes one test fail (`the tally's third line ... unmasks each pick`), so the "agree" rule is caught, though only indirectly (minor 4).

`knobs`, `table` and the full smoke are the close's.

## Done-when, line by line

1. **Rounds 1 and 2 store unchanged.** True. `labW5.test.ts` 88 to 110 on the fixture (confirmed against the base above) and on round 1's fixture; short round picks beside them move neither line. `LAB_KEY`, `LAB_SEEDS`, `LAB_STREAM` (7301, not exported, pinned through the `labSeeds` fixture), `LAB_STREAM2`, `labSeeds`, `labOrders`: no changed line in the diff. `isRound2` now needs three versions; a round 2 entry always has three (`parseRound2`), so nothing stored is read differently.
2. **Seeds and sides.** True. Tests 143 to 187: the seeds are `labSeeds(v).slice(0, 3)`, the ten are `BANDED_IDS`, A and B equal but for `leadVersion` under all four switch settings on all 30 pairs, both orders used.
3. **Early end.** True. Tests 212 to 254 and `walk_lab` (Same, Same hides; Same, Neither keeps; 29 shown). The unmasked-answer rule is caught only by the tally test (minor 4).
4. **Reload and opening.** True. Test 256 to 275 (`firstOpen`, reload) and `walk_lab_short_reload` (opens at Melodic techno's third, "pair 6 of 30", in view, picks shown).
5. **Tally unmasks by stored order.** True. Test 279 to 310 with orders opposite to today's draw. Choice 4: Copy results is the raw store, so a hidden third pair's pick is in it; nothing is lost there. It is lost only from the tally line, and only while hidden (minor 3).
6. **Bright lead and Lead forward.** True in the pure part (tests 174, 320 to 349: only the lead patch's cutoff and level move, both sides alike, the vibe's song untouched on all fourteen) and storage (walk_lab: four toggles, keys `["groovebox.lab"]`, value byte for byte). Bright lead is passed to `labSong` in all three rounds (`LabPage.tsx` `start`), off by default in rounds 1 and 2 (test 314, walk_lab after clicking Round 2). Nothing outside `#lab` is touched: no change under `src/engine`, `src/music`, `src/ui`; `labSong` clones. Not checked in `walk_lab`: that the song the page loads actually carries Bright lead (should-fix 2).
7. **8 bars.** The counter is unit-tested (`barStop`, 368 to 392). The `walk_lab` check could pass when false (error 1).
8. **Controls and text.** True at both sizes (shots above).
9. **Gates.** `check` and `core` pass here; `knobs`, `table`, full `smoke` at the close.

Also checked: no Tone.js import outside `src/engine/` (`LabPage.tsx` imports `Engine` only); no `Math.random()` in the diff; the order draw is seeded (`LAB_STREAM3` 7303); no `:hover` added; `LEAD_VERSION` 3 (test 137); versions 1 to 3 untouched (no change outside `src/lab`, `src/style.css` lab rules, tools, docs); the default round is the short one and rounds 1 and 2 are reachable (walk_lab, shots). README "What it does today" names the three rounds and H9 as the short one; Status "Built, closing" is right for an unpushed row. Choices 1 to 4 each say what they cost and when to override.

`tools/smoke.py`, every changed expectation: (a) `round 2 is not the default` removed, replaced by `the short round is not the default` (8.5 and the row make it the default); (b) the page counts as opened only with `[data-lab-tally3]` too; (c) round 2's checks now click Round 2 first, before the vibe list and after the reload, and add a check that round 2 opens with both switches off; (d) the 360 x 640 size and fit loop gains round 3; (e) new `walk_lab_short` and `walk_lab_short_reload`. No threshold changed, no check loosened beyond (a), which follows the spec.

## Findings

### Error

1. **`tools/smoke.py` 3576 to 3584 (`walk_lab_short`): the 8-bar check can pass when a side does not stop after 8 bars.** `heard` is the page's own counter, clamped to `bars` when it fires (`lab.ts` `barStop`), so `heard != 8` can never fail once the page stops a side by it; it only repeats the counter's opinion. The time bounds are `took >= 0.9 * want` and the wait of `want + 6 s`, with `took` timed from the click (engine init included: 0.7 s on A, 0.2 s on B). At 124 BPM a bar is 1.94 s, so 9, 10 or 11 bars (17.4 to 21.3 s) pass, and on side A 7 bars (13.5 s + 0.7 s = 14.2 s, above 13.9 s) passes. The line "each side stops after 8 bars (walk_lab)" therefore has no check that would fail if it were false by a bar. Fix: count the bars in the smoke independently of the page's counter, from the engine's own positions (subscribe `engine().onPosition` in the page's eval, or expose a separate count in `__lab` fed straight from positions without the clamp) and require exactly 8 distinct bars heard before `playing` goes false; and time from the first position with `playing` true, not from the click, with bounds of 8 bars minus half a bar to 8 bars plus half a bar.

### Should-fix

2. **`tools/smoke.py` `walk_lab_short`: nothing checks that Bright lead and Lead forward reach the song the engine plays.** A page that dropped `brt` or `fwd` from `labSong` would pass every test and every check (the unit tests call `labSong` directly; walk_lab checks only the switch state and storage). Fix: on Deep techno pair 1 with both on, read `E.engine().getSong()` and assert the lead layer's patch cutoff is at least 0.85 and its level is above the vibe's, the same patch on A and B; toggle Bright lead off while playing and assert they return to the vibe's; in round 2 (both off) assert the vibe's patch.
3. **`docs/MELODY-SPEC.md` 430 (8.2) contradicts the build and 8.5:** "round 2 is the default" and "Both tally lines always show". The build makes the short round the default (row W5) and shows three lines. Fix the spec, not the build: 8.2's line to "round 2 is reachable from the round switch; the short round is the default (8.5). All three tally lines always show." Also add to 8.5 what was built and the spec does not say (each is the build's choice, the spec should record it): "pair n of 30" is the pair's place among all 30 and skips a number when a vibe ends early (Choice 3); a pick on a third pair that is later hidden stays stored and in Copy results but is not in the tally line (Choice 4), so M9 must count from `tally3` on the pasted store, not from the raw entries. Otherwise 8.5 matches the build (two sides, versions 3 and 4, `LAB_STREAM3` 7303, the ten banded vibes, first three seeds, Same and Neither, early end by the same answer, 8 bars, Play again, both switches on in the short round and off in 1 and 2, `vibe:index:r3` shape, third tally line, Copy results unchanged).

### Minor

4. **`src/lab/labW5.test.ts` 224 to 226:** "The same letter on both is not the same answer when the orders differ" is tautological on Deep techno: its pairs 0 and 1 are both `[3, 4]`, so the line asserts `vibeEnded(...) === true` and never tests two orders. The rule is caught only by the tally test at 279. Fix: use Melodic techno (pair 0 `[3, 4]`, pair 1 `[4, 3]`): A, A does not end it; A, B does.
5. **`src/lab/lab.ts` `vibeEnded` reads a stored entry whatever its order (`stored3`), while `pickOf` and `setPick` read it only under the pair's order.** With a stored order other than today's draw (only possible if the draw changes), a pair shows no pick but can still end its vibe. Today's orders are fixed, so it cannot happen now. Fix: either compare orders in `vibeEnded` and `tally3` as `pickOf` does, or say in a comment that a stored entry is read by its stored order on purpose.
6. **`src/lab/labW5.test.ts` 351 to 359:** "the switches write nothing" calls `labSong` (pure) and one `saveStore`; it cannot fail by anything a switch does. The real check is `walk_lab`'s. Fix: retitle it to what it tests (a pick's save writes only `groovebox.lab`), or drop it.
7. **`src/style.css` 3393 to 3395:** `.lab-switches .lab-btn { flex: 1 1 0 }` repeats `.lab-btn`'s own `flex: 1 1 0`; it does nothing. Fix: drop it, or keep `.lab-switches` only if it is to carry something else.
8. **`tools/shots.py` `_walk_lab_size` docstring** still says "at 360 x 640" and "round 2 (the default)". Fix: "at each of LAB_SIZES ... the short round (the default), round 2 and round 1".
9. **`src/lab/LabPage.tsx` `start`, the stop at bar 9:** the side stops on the first position of bar 9, so whatever the engine has already scheduled for bar 9's first step (kick, a lead onset) may sound before `stop()`. Not judged here (no ear); if Pedro hears a stray downbeat, stop on the last step of bar 8 instead. Record it in W5.md as a known edge, not a fix now.
10. **`docs/SPEC.md` 609** still describes `#lab` as round 1 only (8 seeds, old against new). Pre-existing since M8, but now two rounds behind. Fix: one line pointing at MELODY-SPEC 8 for the rounds.

## Verdict

**fix.** One error (the 8-bar `walk_lab` check cannot fail by a bar), two should-fix (the switches unchecked at the engine; MELODY-SPEC 8.2 contradicts the build), seven minor. The build itself matches the row and 8.5; no source logic is wrong.
