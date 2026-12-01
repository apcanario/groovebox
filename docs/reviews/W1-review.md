# W1 review

1 Dec 2026, row W1, reviewer (Opus 5.5, fresh agent), on `git diff 2b6c14f..HEAD` (`1fb9f32`). Read: `CLAUDE.md`, `docs/RUN.md` 3 and 4c, `docs/SPEC.md`'s rules as the row names them, `docs/MELODY-SPEC.md` (4.2 to 4.10, 5 to 7.1, 12), `docs/reviews/V1.md`, bundle 11g's rules and row W1 in `docs/BACKLOG.md`. `docs/reviews/W1.md` was read as claims and each was checked against the code or a run. No source file changed. No smoke part was run: the row touches no sound, scheduling, UI or saved-song path (bundle 11g rule; RUN.md 3).

## Runs

| Command | Result |
|---|---|
| `npm run check` | passes, 1 min 26 s; 74 files, 1799 passed, 25 expected fail, 206 skipped (the 205 knob lines and the whole-file table test) |
| `npm run knobs` | passes, 1 min 21 s; 168 passed, 38 expected fail (206) |
| `npm run table` | passes, 1 min 5 s; the whole file, knob column included, equals the code's |
| Fixture guard, forced (Lo-fi `layer1.register` 0.5 to 0.55, `src/styles/loFi.ts:29`) | 1 failed ("loFi: the audit lead's knobs and song are the fixture's gen and song"), 14 passed; reverted, `git status` clean |
| Fixed shape by hand, Synthwave, 64 seeds (scratch test, deleted) | 41 seeds by the notes alone (first unit L H L L H L ...), the table's 41. Same seeds as a pattern, indices 0, 1, 2, 4, 6, 7, 8, 9, 12, 14 ... 63. (On Deep techno the note-only method is ambiguous: a two-onset unit "72 77" reads as the fixed shape too, which gives 29 against the table's 28; Synthwave's six- to eight-onset unit has no such ambiguity.) |

## Done-when, line by line

| Line | Verdict | How checked |
|---|---|---|
| `melodyAudit4` reports `floorShape`, testkit copy gone (tested: D&B leaves out B, Lo-fi B's first half, v3 whole phrase) | True | `melodyAudit.ts` `floorNotes` / `melodyAudit4Loops`; `melodyAudit.test.ts` replays each phrase and measures the named part by hand (D&B `at < steps - unit`, Lo-fi and Downtempo `at < 1.5 unit`, v3 equals `motifShape`), each with a "differs on some seed" guard so the test can tell the readings apart; `floorNotes` by form at U = 2, 4, 8, 16; the testkit's source is grepped for a copy |
| Fixed-shape count over 64 seeds in the table for thirteen vibes, equal to a hand count (shown) | True | `melody-table.md` section 2 `fixed`; builder's Breakbeat 14 = 14; this review's Synthwave 41 = 41 |
| Every knob line, generic four and thirteen vibes, through the one harness at 64 seeds (tested: forced deaf knob; forced fallback on one seed) | True, outside `check` | `knobLines.test.ts` only; no knob line left in `leadV4`, `m5`, `m6`, `m7`; `w1Harness.test.ts` forces a deaf Accent (differ 0) and a fallback on seed 1 + 7919 x 5 at the maximum (0 / 1, not audible); 48 passes, 47 does not. Run by `npm run knobs` only (see S1) |
| After Lock reads every loop to the fourth change point at both Locks (tested: a band broken only on loop 2 turns it red) | True | `afterLockMisses` loops 1 .. 4 x every at the file's Lock and at 0; the loop-2 test sets a band every real loop meets and forces loop 2 out: misses appear, all `L2@` (would stay empty if only loop 4 were read). See S3 for the other test |
| Fixture guard fails when a style file's lead knob changes (shown, reverted) | True | Shown again above on Lo-fi; the guard loops `TOP_IDS` and a test asserts the fixture's keys are the fourteen |
| No `bands4` holds a band V1 dropped (tested) | True | `w1Harness.test.ts` reads the style files: `NOT_JUDGED` keys absent everywhere, the three lab-only blocks `{}`, Lo-fi `direction` absent; Melodic techno `peakAt` 0.25 |
| Every mark has an owner (tested) | True for `it.fails` and `UNMET`; implicit for `MISSED` (S2) | `owners.testkit.ts` `OWNERS`, every value W2/W3/W4 (tested); `marked`/`owned` register a failing test for an unowned key (tested by `ownerBody`); each `UNMET` file tests `unowned` is empty; a grep test refuses a bare `it.fails(` under `src/`; the table's unmet section prints owners and fails on "none" |
| `melody-table.md` pinned, the pin bites (tested) | True, split | Under `check`: sections 1 to 3, floors and the unmet rows by `toContain` (M3); whole file under `npm run table`; "the pin bites" forces Downtempo `pitches` [4, 4] |
| `git diff 2b6c14f..HEAD -- src/styles/` shows `bands4` lines only | True | 13 files; every changed line is a `bands4` entry (density, syncopation, `nctStrong` out; Lo-fi `direction` out; Progressive, Dub techno, Ambient `bands4: {}`; Melodic techno `peakAt` 0.25 .. 0.9). No dropped band remains |
| Review file lists every rewritten test, old and new | True | Every removed or renamed test in the diff of `leadV4`, `leadMotif`, `leadMotifN1`, `leadMotifPhrase`, `n3After`, `m5` to `m7`, `melodyAudit.test.ts` is in W1.md's tables; no unlisted assertion change found |
| `check` and `smoke` pass | `check` true; smoke not run (by rule) | The close's full smoke judges it; the style-file edits clear every part's fingerprint |

Also checked: `LEAD_VERSION` is 3 (`src/music/leadPlanned.ts:32`); no file under `tools/`, `src/lab`, `src/engine`, `src/ui`, `src/store`, `src/music/fixtures` or `docs/reviews/F*` changed; every `it.fails` at the base was in version 4's own tests (`leadMotif*`, `leadV4`, `m5` to `m7`, `n3After`), so the grep test removed no version 1 to 3 mark; `melodyAudit.ts` is imported by no app file; `bands4` is read at run time only by `validateMelody`'s shape check; the `drawMotif` counter is tested to change no motif. Nothing outside `#lab` changes what the app plays. The four `-after.md` files carry the one first line.

## Findings

### Errors

None.

### Should-fix

- **S1. The two gates moved out of `check` are documented only where the next row's agents will not look.** `npm run knobs` (205 knob lines, 38 marks) and `npm run table` (the whole-file pin, knob column included) are named in `package.json`, the file headers and `docs/reviews/W1.md`, but not in `CLAUDE.md` Commands (`CLAUDE.md:15`), `docs/RUN.md` 3 and 4 (builders and the close run `check` and `smoke` only) or bundle 11g's rules (`docs/BACKLOG.md:149`). W2 to W4's Done-when lines ("Tension is audible by the harness", "every knob audible ... (tested)") and the "each row regenerates the table" rule then rest on a command no agent is told to run: a knob mark that W2 makes true would not go red under `check`, and the knob column could go stale. **Fix:** add both commands to `CLAUDE.md` Commands (what each runs, about 80 s and 65 s, and `MELODY_TABLE=write npm run table` to regenerate); add one bullet to bundle 11g's rules in `docs/BACKLOG.md` saying every builder, reviewer and fixer of 11g and the row's close run `npm run knobs` and `npm run table` beside `check`.
- **S2. `MISSED` entries have no owner of their own, and the review file names a different one.** `MISSED` in `src/music/m5Profiles.test.ts:50`, `m6Profiles.test.ts:54`, `m7Profiles.test.ts:50` is held only by the vibe's `<file>:<vibe>:bands` mark (W4 in `owners.testkit.ts`), which no test ties to it; `docs/reviews/W1.md:20`, `:21` and `:22` and the comments at `m6Profiles.test.ts:58` and `m7Profiles.test.ts:48` say "owner W3" for the Lo-fi and Downtempo `motifShape` entries. **Fix:** in each of the three files add a test that every key of `MISSED` has an owned `bands` key in its `UNMET` set (`unowned(file, Object.keys(MISSED).map((id) => \`${id}:bands\`))` is empty), and say in the three comments and W1.md that a `MISSED` entry is held by the vibe's `bands` mark (W4), the `motifShape` ones being the planner work of W3 (4.5).
- **S3. "reads every loop ... at Lock 0" proves its point through a miss W2 is meant to remove.** `src/music/w1Harness.test.ts:74` shows each loop and Lock was read only because Synthwave misses `nctShare` on every loop at both Locks. When W2 makes `nctShare` hold (its whole purpose), this test goes red for a reason unrelated to what it checks, which invites loosening it. **Fix:** inside a `try`/`finally` like the loop-2 test, set Synthwave's `bands4` to a band no phrase meets (for example `{ distinct: [99, 99] }`, kept bands `{}`) and assert every `L<l>@<lock>` for l = 1 .. 4 x every and both Locks appears; or pass a `play` hook that records the bars and Lock asked for.

### Minor

- **M1.** `src/music/knobHarness.testkit.ts:2` says the harness is imported by `leadV4.test.ts` and `m5` to `m7Profiles.test.ts`; it is imported by `knobLines.test.ts`, `w1Harness.test.ts` and `melodyTable.testkit.ts`. **Fix:** name those three.
- **M2.** `src/music/owners.testkit.ts:5` says "owners.test.ts greps for it"; the grep is in `w1Harness.test.ts` ("no test file of src/ holds a bare it.fails"). **Fix:** name the right file.
- **M3.** Under `check`, `src/music/melodyTable.test.ts:36` to `:40` checks the file by `toContain` per section and per unmet row, so a row the code no longer produces (a stale unmet line, a vibe row left behind) still passes until `npm run table` runs. **Fix:** under `check`, compare the file with section 4 and the knob rows of section 5 cut out against the same cut of `melodyTable(parts())`, exactly; or count the unmet rows in the file against the code's.

## Verdict

**Fix.** 0 errors, 3 should-fix, 3 minor. Every Done-when line holds and every "(tested)" line has a test that fails when it is false. The fixes are documentation and test hardening: S1 so the 64-seed knob lines and the whole-table pin are run by W2 to W4 and at each close, S2 so `MISSED` ownership is explicit and agrees with W1.md, S3 so the after-Lock coverage test survives W2.
