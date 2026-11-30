# N2: review

Row N2 (the spec's conflicts), reviewed on `f26f334` against `c6ea8f9`. Read: `CLAUDE.md`, `docs/MELODY-SPEC.md`, row N2 and the bundle 11e intro, Carried C48 to C56, `docs/reviews/N2.md`, `docs/reviews/11e-fable-handoff.md`.

## What was checked

- `npm run check` passes.
- Changed files: `docs/MELODY-SPEC.md`, `docs/reviews/11e-fable-handoff.md`, `docs/reviews/M7-after.md`, `docs/reviews/N2.md`, `src/music/m5Profiles.test.ts`, `m6Profiles.test.ts`, `m7Profiles.test.ts`. No `src/` file but tests, no style file, no band, no fixture; `LEAD_VERSION` (`src/music/leadPlanned.ts`) unchanged. No smoke part needed.
- Spec diff: seven lines. Each old text in `N2.md` matches `git show c6ea8f9:docs/MELODY-SPEC.md`. Hook U = 2, Lo-fi (both lines), Downtempo's B, Synthwave and 7.1 carry the row's picks. Progressive's line adds a rule the pick does not give (E1).
- Mutations (scratch, each reverted, none committed):
  - Hook U = 2 form set to `a, a` in `leadMotif.ts`: `leadMotifPhrase.test.ts` "each form puts its slots ... where 4.5's table does" goes red. Holds.
  - Progressive `contours: { arch: 1 }`: "Shape Free gives Rise's notes" goes red. Holds.
  - Planner ignoring the Shape knob (`shape = freeShape(...)`): Progressive's knob test (Rise against Fall) goes red. Holds for what it now checks (see E1).
  - Synthwave `motif-len` run at the style file's Slide 0.15: red (as recorded). At Slide 0 it passes 8 of 8 and still compares played lengths, so it checks what the new spec line says.
  - Downtempo `moves: { answer: 1, fragment: 1 }`: the `it.fails` `downtempo:b-moves` goes red (the line would hold). `moves: { sequence: 1 }`: stays an expected fail. Holds.
  - Lo-fi `shape: "fall"`: `loFi:shape-fall` goes red; `direction-fall` stays an expected fail (the 12075339 fallback). As recorded.
- The 7.1 wrapper, re-measured on 64 seeds at L0 and L4. Hook, Roll and Drift vibes: `floorShape` is the whole phrase's value, so nothing changes. Phrase vibes: `floorShape` is never null on Melodic techno, Progressive or Drum and bass (U = 4), and always null on Lo-fi and Downtempo (U = 2). The high end is still judged on the whole phrase. Seeds missing motifShape, before and after the rule: Drum and bass 35 to 14 (L4 37 to 15), Melodic techno 8 to 5 (L4 8 to 5), at 8 seeds Drum and bass 7 to 3, Melodic techno 0 to 0.

## Findings

### Errors

- **E1. Progressive's Shape: a spec rule the pick does not give, and a knob test whose ends were changed until it passed.** `docs/MELODY-SPEC.md:271` adds "so the knob is judged Rise against Fall". The pick is only "Shape acts on the anchors only, Free keeps the profile's rise". 4.10 (line 228) still says the notes differ "at a knob's minimum and maximum", which for Shape are `rise` and `free` (`LEAD_SHAPES`). So the spec now contradicts itself in a new place. `src/music/m6Profiles.test.ts:228` swaps those ends for `rise` and `fall` on Progressive alone, and the knob was taken out of `UNMET` (line 108): 4.10's line, which the pick makes false, has turned into a different line that passes. **Fix:** cut ", so the knob is judged Rise against Fall" from line 271. Restore the knob test to 4.10's ends and keep `progressive:knob:shape` in `UNMET` (`it.fails`), with a comment saying the pick makes it unmeetable until V1 rules on 4.10 (handoff, already listed). Keep the Rise-against-Fall check as its own `it` so Shape's audibility is still proven. Fix the comment at line 105 to match.

### Should-fix

- **S1. A null `floorShape` passes the low end on Phrase forms that do restate.** `src/music/m5Profiles.test.ts:85`, `m6Profiles.test.ts:83`, `m7Profiles.test.ts:87`: `f !== null && f < low` lets a null floor through. Before N2, a null motifShape was reported as a miss. On a U = 4 Phrase (Melodic techno, Progressive, Drum and bass), units that can restate but have no comparable position would now be silently "not judged". This happens on 0 of 64 seeds today, but the wrapper can hide a miss on a vibe whose form restates. **Fix:** treat null as "not judged" only when the form has no unit besides A and B (U = 2). Otherwise, report a null `floorShape` as the old code did.
- **S2. The changelog line the row asks for is missing.** Row N2's second bullet says every changed spec line is listed in the changelog with its old text. `docs/CHANGELOG.md` is untouched; the list is only in `docs/reviews/N2.md`. **Fix (main chat, at close):** N2's changelog line names the seven lines and points to `N2.md` for the old texts, or the row is reworded.

### Minor

- **m1. `N2.md`'s 64-seed counts do not re-measure.** `docs/reviews/N2.md:42` gives Drum and bass "64 seeds 35 to 22" and Melodic techno "8 to 6". Re-measured with the wrapper's logic: 35 to 14 and 8 to 5 at L0 (L4: 37 to 15, 8 to 5). The 8-seed figure (7 to 3) is right. **Fix:** correct the two numbers.
- **m2. The Drum and bass wrapper test cannot tell which unit was dropped.** `src/music/m6Profiles.test.ts:181` to 185 only asserts that `floorShape` differs from the whole on some seed, so it would pass if the wrapper dropped A instead of B. **Fix:** also assert that `floorShape` equals `measureMelody` on the notes before `steps - unit` for one seed, or that the dropped notes all start at or after `steps - unit`.
- **m3. The exemption also reaches version 3's rows.** The "version 3 must fail" tests (`m5Profiles.test.ts:208`, `m6:213`, `m7:219`) run through the wrapper with `version: 3`, so the B exemption is applied to version 3's lines, whose form is not A, B. 7.1's "version 3 must fail" is weaker than intended there, though every test still finds a band. **Fix:** in the wrapper, set `floorShape` to the whole value when `opts.version` is not 4.
- **m4. `M6-after.md` is stale on motifShape.** `docs/reviews/M6-after.md` lines 13 to 17 and the Misses table still count motifShape on every unit for Lo-fi, Drum and bass and Progressive. Recorded in the handoff, but the file is not annotated, unlike `M7-after.md`. **Fix:** add one sentence under its Misses heading, as N2 did in `M7-after.md`, or let N3 regenerate it.
- **m5. The wrapper and the `outside4` branch are copied three times** (`m5`, `m6`, `m7Profiles.test.ts`, lines 37 to 64 and 79 to 87 in each). One fix has to land three times. **Fix:** export them once from `m5Profiles.test.ts` (as `outside4` already is), or from a shared test helper, until V1 moves the rule into `src/music/melodyAudit.ts`.
- **m6. Synthwave at Slide 0.15 is held only by a comment.** `src/music/m6Profiles.test.ts` (UNMET comment above line 140) records "differ on 4 of 8" at the style file's Slide. No test keeps that number true, and that Slide is what plays. **Fix:** add an `it` asserting the count of seeds whose played lengths differ at Slide 0.15 (4 of 8), so a change shows.

## Handoff

Five "(review)" bullets were added to `docs/reviews/11e-fable-handoff.md` under "From N2" (E1, S1, m3, m1, and the stale `M6-after.md` table beside the copied wrapper).

## Verdict

**Fix.** 1 error, 2 should-fix, 6 minor. E1 and S1 go to a fixer in this row; S2 goes to the main chat at close.

## Fix

Fixer, on `5032fd6`. `npm run check` passes. No `src/` file but tests (and the new test-only `src/music/profiles4.testkit.ts`), no style file, no band; `LEAD_VERSION` 3.

- **E1.** Cut ", so the knob is judged Rise against Fall" from section 5's Progressive line; the spec diff against `c6ea8f9` now carries only the pick there. `m6Profiles.test.ts`: the knob loop is back to `c6ea8f9`'s (4.10's ends, rise and free, for every vibe); `progressive:knob:shape` is back in `UNMET` (`it.fails`) with its numbers (same notes on 4 of 4 seeds) and the reason (open until V1 rules on 4.10); the UNMET comment is corrected. New `it`: "Progressive: Shape Rise and Fall give different notes, both planned by version 4" (4 of 4, no fallback). The handoff's "From N2" gets a "(fix)" bullet recording the open question.
- **S1.** Rows carry `floorJudged`, false only on a version 4 Phrase of two units (A, B); `outside4` reports a null `floorShape` as a miss ("motifShape none ... (restating units)") wherever `floorJudged` is true. New `it` in `m6`: Drum and bass's rows with one seed's `floorShape` set to null must name that seed; Lo-fi's rows are `floorJudged` false and name no restating-unit miss. With the old condition (`f !== null && f < low`) the test goes red (checked).
- **S2.** Not applied: the changelog is the main chat's.
- **m1.** Re-measured with the wrapper (64 seeds): Drum and bass 35 to 14 (L4 37 to 15), Melodic techno 8 to 5 (L4 8 to 5), as the review says; `N2.md` corrected.
- **m2.** Drum and bass's wrapper test now asserts four units and `floorJudged`, that `floorShape` equals the phrase measured on its notes before the last unit on every seed, and that leaving out A instead would read another value on some seed. With the wrapper dropping A, the test goes red (checked).
- **m3.** The wrapper judges version 3's rows (`opts.version` not 4) on the whole phrase (`floorShape` the whole value, `floorJudged` true). New `it`: Drum and bass's and Lo-fi's version 3 rows have `floorShape` equal to the whole and are judged. Every "version 3 must fail" test still passes.
- **m4.** `M6-after.md`: one paragraph under its Misses heading says the motifShape counts are stale under 7.1 and why (Lo-fi out; Drum and bass 7 to 3 of 8, 35 to 14 of 64); table not regenerated.
- **m5.** The wrapper and `outside4` (identical in the three files) are in `src/music/profiles4.testkit.ts`, imported by `m5`, `m6` and `m7Profiles.test.ts`; the copies are removed. No band moved, no test loosened (same tests pass and fail as before, plus the new ones). It is a test-only file outside the `*.test.ts` pattern so its code is not collected as tests three times.
- **m6.** New `it`: Synthwave at the style file's Slide (0.15, asserted) has bars 1 to 3's played lengths differ on 4 of 8 seeds, no fallback; the UNMET comment points to it.
