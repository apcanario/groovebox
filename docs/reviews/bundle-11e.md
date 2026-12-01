# Bundle 11e player pass: N1, N2, N3

Head `d141334` (main). Player: Opus 5.5, fresh. Read: `CLAUDE.md`, `docs/RUN.md` 4b, `docs/MELODY-SPEC.md`, the rows N1 to N3 as written (`git show 47ea8da:docs/BACKLOG.md` for N1 and N2, `git show 892ebef:docs/BACKLOG.md` for N3), their Done entries, `CHANGELOG.md`, `docs/reviews/N1.md`, `N2.md`, `N3.md`, `N1-review.md`, `N2-review.md`, `N3-review.md`, `N3-after.md`, `11e-fable-handoff.md`, Carried C48 to C57 and K2. No source file changed. `tools/shots.py` not run (no screen changed).

**Verdict: PASS WITH FIXES.** Every Done-when line is either true now with a test that bites, or unmet and held by an `it.fails` or a recorded miss with its numbers, carried in C56 and C57 and in the handoff. Nothing the app plays outside `#lab` changed. Four documentation findings, none in code: 0 errors, 1 should-fix, 3 minor.

## Runs

- `npm run check`: passed. 71 test files, 1923 passed, 69 expected fail (1992); build and offline check passed. Same counts as the N3 close.
- `npm run smoke`: `SMOKE PASSED: all 13 parts green on their fingerprints` (20.5 min). `core` (15.3 min) and `kick` (5.2 min) ran and passed on the first run, no rerun, so neither K2 flake of the N3 close recurred; the other 11 parts were skipped as green in the ledger on this head's fingerprints (drop-4 `3b085cd3fc1d`).
- Bundle diff `8102d21..d141334` (the commit before N1 slice a to the head) on `src/`: app code changed only in `src/music/leadMotif.ts` (version 4's planner, reached only through `planMotifPhrase` at version 4 and `melodyAudit.ts`); the six style files changed only inside their `melody` blocks (Downtempo, Drum and bass, Melodic techno, Progressive, Synthwave, 2-step; read hunk by hunk). `LEAD_VERSION` is 3 (`src/music/leadPlanned.ts:32`; held by `leadV4.test.ts:71` and `leadV2.test.ts:268`).
- `docs/MELODY-SPEC.md`, `c6ea8f9..d141334`: exactly the seven lines N2 names (4.5's Hook U = 2; section 5's knob-settings sentence; the Progressive, Lo-fi, Downtempo and Synthwave rows; 7.1's floors). N3 changed none.
- Scratch check (not committed; `vite-node` on a file in `/tmp`): the audit lead's knobs and song (`auditLead`) equal the `gen` and `song` stored in `m4-v123-leads-7e0c701.json` on all 14 top vibes, so the fixture replay covers the style files as they stand today, not only the planners (the gap the handoff's slice b bullet names is closed for this head, not by a test).

## Done-when, line by line

"Bites" means the named test fails if the line were false (read in the code, and for `it.fails` marks: the mark turns red once its line holds).

### N1. The planner's missing features

| Line | Now | Evidence |
|---|---|---|
| Each feature above is built and tested | Unmet, carried (C56) | Built and tested: `endings()` (Minimal techno), `bigLeapBars`, Ambient's chain, Roll's `sequence`, the closed ending's step back, figure roles and `resolveFigures`, Drift Busy (`leadMotifN1.test.ts`). Partial or unbuilt, each an `it.fails` with numbers: `nctShare` floors (`<vibe>:bands`), Drift motifs 10 of 16 (`leadMotif.test.ts`), Hook, Roll, Drift Tension (`leadV4.test.ts` `UNMET`), Range-0 fallbacks (`<vibe>:knob:range`), C49a Phrase 7 of 132 (`leadMotifPhrase.test.ts`), `back` breaks ("no planned phrase owes a step back it does not take", `leadMotifN1.test.ts:192`), the leap at a unit boundary (`:105`). |
| Minimal techno falls back on 0 of 64 seeds | True, tested | `leadMotifN1.test.ts:23` (`motifFallbacks()` after `melodyAudit4("minimalTechno", 64)` must be 0; bites) and `m5Profiles.test.ts` `minimalTechno:fallback` (not in `UNMET`). |
| `nctShare` reaches each floor at the style files' Tension, or the miss is carried with new numbers | True by its second branch | Under the floor on 12 of 13 vibes with a block (`N3-after.md`), held by `MISSED` (a new or a stale miss turns red since N3's F1 fix) and `<vibe>:bands`; numbers in C56a and C57a. |
| Drum and bass keeps exactly one leap of a sixth or an octave per 8 bars with the step back (tested) | Unmet, carried (C56f) | One leap per 8 bars holds on 64 of 64 (`leadMotifN1.test.ts:64`, `:68` at L4; bite: `toBe(1)`). The scale step back holds on 22 of 64 and 1 of 8: `m6Profiles.test.ts` `drumAndBass:bigLeap` stays `it.fails`. |
| Ambient's version 4 onsets are version 3's step for step (tested) | True, tested | `leadMotifN1.test.ts:258` (64 seeds, onset, length and accent strings equal, 0 fallbacks, pitches differ on some seed) and `m7Profiles.test.ts:229` `ambient:chain` (8 seeds, four phrases). Both bite: a differing onset fails `toEqual([])` / `toBe`; a fallback to version 3, which would match trivially, fails the fallback assertion. |
| The fixtures of versions 1 to 3 replay | True, tested | `m4fixtures.test.ts`, one test per vibe, `toEqual` note for note at the file's Lock and Lock 0; the stored knobs equal today's style files (scratch check above). `leadAudit.test.ts:51` (F4-after) and `f4bv2.test.ts` hold version 3 over the style files as they stand. |
| `check` passes | True | This pass. |

### N2. The spec's conflicts

| Line | Now | Evidence |
|---|---|---|
| Each conflict settled in the spec with its pick, nothing else changed (git diff only those lines) | True | Diff above: seven lines, each the row's pick. Note: section 5 now says Lo-fi's Shape is `fall`, which the style file does not do (N3 reverted it): the spec line is true of the pick, not of the code (handoff, N2 and N3 slice b). |
| The tests that cited a conflicting line updated in the same commit, each still failing if its line were false | True, with the carried gaps | Hook U = 2: `leadMotifPhrase.test.ts:215` (`a~ a′!`), unchanged because the code already played section 5's form. Downtempo B: `downtempo:b-moves` (`m7:203`, released by N3; fails on a `rest` weight). Synthwave: `synthwave:motif-len` at Slide 0 and the 4-of-8 count at Slide 0.15 (`m6:326`, bites on any differing bar). Lo-fi: `loFi:shape-fall`, `loFi:direction-fall` (`it.fails`, N3's). Progressive: `progressive:knob:shape` back at 4.10's ends as `it.fails`, Rise against Fall its own test. 7.1: `profiles4.testkit.ts` `melodyAudit4` and `outside4`, one copy (N2-review S1 and m3 applied). Open, in the handoff: the 7.1 rule is test-only and the audit tables still read motifShape over every unit; Lo-fi and Downtempo have no motifShape floor. |
| `check` passes | True | This pass. |

### N3. The fourteen profiles retuned

| Line | Now | Evidence |
|---|---|---|
| Bands at the first phrase hold for every vibe the planner can meet, tested | Unmet on 13 of 13 vibes with a block | `<vibe>:bands` `it.fails` in m5, m6, m7; counts in `N3-after.md` column 2; carried C57a. |
| Bands after four change points | Unmet on 12 of 12 | `<vibe>:bands-lock`; the measured loop repeats loop 0 on 39 of 40 seeds (handoff, slice a), so this line is weakly tested. |
| Version 3 outside a band | True on 13 of 13, tested | `<vibe>:v3` in m5, m6, m7: version 3 on the same seeds with the kept bands cleared must break at least one `bands4` band (`m5:146`; bites: `length > 0`). |
| The two floors | True, tested | "the floors hold on the style files" in m5, m6, m7. |
| 0 of 64 fallbacks | True on 13 of 13, tested | `<vibe>:fallback` in m5, m6, m7; `N3-after.md` column 6. |
| Every knob audible | Met on Melodic techno only, on 4 seeds; unmet on 11 | `<vibe>:knob:<knob>` `it.fails`. Each unmet knob in `N3-after.md` column 7 matches a key of the file's `UNMET` set (checked all 11 vibes, 31 keys). The 4-against-64-seed gap is in the handoff and C57b. |
| Only the `melody` block added | True, tested | `n3After.test.ts` `OUTSIDE_MELODY` hash against `5a31f9b`, and the third test proves it moves on a changed field; `git diff 8102d21 -- src/styles` agrees for N1 to N3. |
| Every other line an `it.fails` with its numbers in `N3-after.md` | True, tested | `n3After.test.ts` regenerates the table and `toContain`s it; its second test proves a changed profile changes the row. |
| Lo-fi's drop group passes with no threshold changed | True | Lo-fi's style file equals `5a31f9b`'s (hash); drop-4 green in the ledger on this head's fingerprint `3b085cd3fc1d` (run at the N3 close), so the full smoke passed it; no threshold file changed in the bundle diff. |
| `check` and `smoke` pass | True | This pass. |
| A kept band still unmet goes to Carried with its numbers | True | C57a: kept steps on 10 vibes, kept range on Minimal techno (L0, L4) and Dub techno (L4), kept rest on Downtempo at 64 only; agrees with `N3-after.md`. |
| The next bundle is then 12 | Superseded | Bundle 11f (V1) was added before N2 (`c6ea8f9`); BACKLOG, README and the N3 Done entry all name V1 next. Not a finding. |

### Bundle-wide

| Line | Now | Evidence |
|---|---|---|
| No row changes what the app plays outside `#lab` | True | Diff above; `LEAD_VERSION` 3; fixtures replay; F4-after and `f4bv2` tables unchanged; `labPin.test.ts` keeps round 1 on 3. |
| `LEAD_VERSION` stays 3, versions 1 to 3 replay | True, tested | As above. |
| A band moves only for a spec inconsistency | True | No `bands4` or `bands` value changed in `src/styles/` (diff above). |
| BACKLOG, CHANGELOG, README agree with the code and each other | True except F1 to F3 | Rows (N1 to N3 Done, V1 next), counts (1923 / 69, five releases, 13 and 12 vibes, 10 kept-steps vibes), C56, C57 and K2 checked against `N3-after.md` and this run. |

## Findings

**F1. SHOULD-FIX. The kick part's close result is told two ways.** Where: `docs/CHANGELOG.md` N3 line ("`kick` ... failed once, each passed on a rerun of the part alone"), `docs/BACKLOG.md` Done N3 ("both passed on rerun alone") against K2's own entry ("Punch zero crossings once ... then 'sweep: Click: kick 9 started 5 ms late' on the rerun; the third run passed"). Evidence: `git show d141334 -- docs/BACKLOG.md`. By K2 the kick part failed twice (two different checks) and passed on the third run; the CHANGELOG and the Done entry say once. Fix (main chat): make the CHANGELOG and the Done entry say what K2 says (kick: failed on the full run and on the first rerun alone, on two different K2 checks, passed on the second rerun), so the next close counts the right number of failures.

**F2. MINOR. C56(h) is still open but N3 did it.** Where: `docs/BACKLOG.md` C56(h) ("N3: remove from the recorded lists the entries that no longer miss (review m2)"). Evidence: N3 slices a and b removed stale entries, and the N3 fixer (review F1, `892ebef`) dropped Ambient's `nctStrong` and `density` and made `MISSED` fail on a stale entry in m5, m6 and m7. Fix (main chat): mark C56(h) closed by N3.

**F3. MINOR. Downtempo's comment still says `answer or rest`.** Where: `src/styles/downtempo.ts:37` ("(answer or rest); Free an arch; ..."), four lines above N3's own comment on `rest` dropped. Evidence: section 5 says `answer` or `fragment` since N2. Fix: "(answer or fragment)" in the next row that touches the file (a comment only; no test reads it).

**F4. MINOR. README's "Next" paragraph reads as if all of N2's picks landed.** Where: `README.md:75` ("the spec contradicts itself in six places; N2 settled the conflicts and N3 retuned the profiles"). Evidence: Lo-fi's Shape `fall` is in the spec (section 5) but not in `src/styles/loFi.ts` (still `valley`; `loFi:shape-fall` `it.fails`). The sentence also mixes "N1 built ... but the planner still cannot meet" with the later rows in one run. Fix (main chat): one clause, "N2 settled six of them in the spec (Lo-fi's Shape pick is not applied: it would change version 3's Lo-fi line)".

Not findings (already in the handoff, checked true on this head): the 4-seed knob judge against 64 seeds; the L4 loop that repeats L0; the fallback shape 0, +1, 0 that no test counts; `m4fixtures` replaying stored knobs (true today, scratch check above, but still not guarded by a test); Lo-fi's Shape against version 3; the picks past section 5 (Melodic techno `answer`, 2-step `passing`, `accented` on Progressive and Drum and bass, Synthwave `reach` 3).

## Fixes applied

- F1: CHANGELOG N3 line and BACKLOG Done N3 now agree with K2: `kick` failed twice (zero crossings, then a late Click onset), passed on the third run; `core` once.
- F2: C56(h) closed by N3.
- F3: `src/styles/downtempo.ts` comment reads "(answer)"; nothing else in the file changed.
- F4: README "Next" says N2 settled six conflicts in the spec and Lo-fi's Shape pick is not applied (it would change version 3's Lo-fi line).
