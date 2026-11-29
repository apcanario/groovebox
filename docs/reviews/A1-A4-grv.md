# Portfolio A1 and A4 (grv): the case study folder and the run-rule line

Opus 5.5 fresh reviewer, 29 Nov 2026, on a28e7a2 (base 5df76e7). Rows A1 (grv) and A4 (grv) of `apcanario/portfolio` BACKLOG, Bundle 5. Read: portfolio `docs/CASE-PROMPT.md`, `docs/CONTRACT.md`, BACKLOG R5, X17, X21, X23, X24, X27; groovebox `CLAUDE.md`, `docs/RUN.md`, README, SPEC, MELODY-SPEC, BACKLOG, CHANGELOG, `docs/reviews/`. No source file changed. The clone is depth 1: anything before 5df76e7 (commit hashes, times, the 110 and 256 commit counts, 24,192 lines) is unverifiable here, not wrong.

## Runs

- `git show --stat HEAD`: 24 files: `.gitignore`, BACKLOG, CHANGELOG, RUN.md, `portfolio/` (case.md, case.toml, notes.md, six diagrams, eleven shots). No file under `src/`, `tools/`, `android/`, `public/`; README untouched.
- `diff -r` of `portfolio/` against portfolio `content/groovebox/`: every changed line read and judged below. `facts.json` not copied (the fetch writes it): correct.
- `/tmp` copy of the portfolio repo with this folder as `content/groovebox` (plus the existing `facts.json`): `tools/check.py content/groovebox`: 0 errors, 0 warnings. `tools/build.py`: built. `tools/coverage.py site`: exit 0, no MISSING; brief words groovebox 311 (at most 320). `tools/sheet.py site`: 0 findings; groovebox brief 2370 / 1334 / 1343 px at 412 / 1024 / 1280.
- Word counts (check.py's rule): summary 37 (40), `[role].me` 20 (25), result 27 (30), not_measured 27 (30); key decisions what/tradeoff 18/19, 25/14, 24/7 (25/20). case.md 1,120 (1,200). Twelve decisions, seven needs work, three key.
- R5 fields exact: the key decision's `what` and `not_measured` match Pedro's wording of 28 Nov character for character.
- X17 removals stay out: no Suno, "broad strokes", AI music generator, interview, rounded corners, "I noticed and asked", "hard sell", "on my phone" (outcome.result's "on my phone" is the approved wording, see M4).
- No recorded claim that a sound is good in the folder or the new CHANGELOG line ("sounds good within a minute" in case.md 5 is the brief's aim, not a claim).
- Recounts from the files at a28e7a2:
  - Reviews: 30 row reviews (G1 to G6, P1, P1b, P2 to P9, P10, P10b, P10c, P10d, P11, R1, T1 to T3, F0 to F4), 330 findings, 35 errors (P10's 18 and 1 from its CHANGELOG line); 8 player reviews (bundle-4, 5, 6, 7, 7b, 9, 10, 11), 53 findings, 1 error. 38 / 383 / 36: agrees. Earlier sub-totals 282/30 and 42/1 agree. kick-others, F3-smoke and the measure files are not reviews: correctly not counted.
  - review-gate: fix 28 times (all but P10c and P10d), pass twice, no rebuild: agrees.
  - Tasks: Done holds G0 to G6, P1, P1b, P2 to P11 with P10b to P10d, R1, T1 to T3, F0 to F4 = 31, 30 reviewed (G0 none): agrees.
  - Tests: 1524 in 58 files (CHANGELOG F4 and Bundle 11 player pass): agrees.
  - Smoke parts: `PARTS` in `tools/smoke.py` 3870 holds 13 (kick added by F2): agrees. But see S4.
  - F0: probe 0 of 24 against 8 of 24, drop-5 and drop-6 three in a row (CHANGELOG F0, BACKLOG C35): agrees. Spec 10.5 puts the kick quadrant on Drums in both modes: the 10.4 to 10.5 fix is right. `MAX_ACTIVE_FX = 6` at `src/music/effects.ts:37`: agrees. `#lab`, Surprise me, More vibes, no Continue last jam in `src/ui/`: agrees.
- Shots (each read): play, picker, layer, layer-advanced, chords, drop, punch at 720 x 1600; desk 1280 x 800; all under 300 KB. Each matches its caption: play shows five lanes under one playhead; picker the F1 sheet (fourteen top vibes, More vibes, ten others), its top edge over the dimmed header; layer four dials and two effects; layer-advanced the Notes page; chords the six feels; drop DROP 3 filling during the build; punch the six pads; desk the pads left, one panel right. No unreferenced file (`layer.jpg` used twice, as before). m-first, m-simple, m-look byte-identical to the portfolio copies.
- A4: RUN.md §4 step 3 carries the line exactly as CASE-PROMPT step 5 gives it. It is in the close steps the main chat follows, and the main chat is what commits a row, so it is read where it applies. Builders, reviewers and fixers are told to read CLAUDE.md, the spec and the row, not RUN.md §4; that is acceptable because they do not commit the close. No check lists shipped files (`offline_check.py` reads `dist`, `release_check.py` looks only for keystores, `tsconfig` includes `src` only, Pages uploads `dist`), so nothing had to exclude `portfolio/`.
- `.gitignore`: `shots/` to `/shots/`. `git ls-files` tracks only `portfolio/shots/*`; `.watchdog`, `.smoke-ledger.json`, `dist`, `node_modules`, `__pycache__` stay ignored; `git status --ignored` shows nothing new untracked. See M3.
- The smoke record: CHANGELOG says the first full run was 12 of 13 with core failing on C37's flake ("a pad tap beside an open panel did not queue") while the portfolio's build, coverage and sheet tools ran beside it, and the rerun passed core in 15.6 min, 13 of 13. The commit message says the same. That is recorded exactly. Running headless Chromium tools beside the smoke went against RUN.md's "Run one smoke at a time" and "nothing heavy beside it", but the record does say it happened.

## Findings

### Errors

**E1. The folder says Pedro's ear and the lab tally are not on record after 27 Nov, but MELODY-SPEC §1 holds both.** `docs/MELODY-SPEC.md` 9 to 11: "Pedro, after bundle 11: the version 3 lead is inoffensive and not melodic …", and the lab's blind round 1, "new 105 kept, 7 killed; old 101 kept, 11 killed". That is H7's tally (BACKLOG 62: "After bundle 11, go through `#lab` … the tally line"). It is the reason for the melody spec.
- `portfolio/case.toml` 241 says "the lab tally that is to judge them is not in (H7, H9)". This is false for H7.
- `portfolio/notes.md` 41 says "No `Notes:` line from Pedro and no listen item answered since 27 Nov … so the verdict stands". This leaves out the one ear verdict the record holds.
- `case.toml` 112 (outcome.evidence) lists his ears "on record a few times" and ends at 25 Nov.
- `case.toml` 91 (timeline, Sun 29 Nov) gives the melody spec with no cause.
- The summary (`case.toml` 7, "My ears have not caught up") and the key decision "… before my ears caught up" are now partly contradicted. H8, the listen list, is still open; the lead was judged by ear the day F4 closed.

Fix:
- 241: replace the last sentence with "Phase 4 reworked the fourteen top vibes' leads before the list was answered (F3, F4, 29 Nov). The same day I judged the new lead 'inoffensive and not melodic', and the lab's blind round kept 105 of 112 new lines against 101 of 112 old (docs/MELODY-SPEC.md §1). The listen list (H8) is still open."
- 112: add "and the lead after bundle 11, with the lab's first round, on 29 Nov".
- notes.md: correct line 41, and add a "decision worth telling" line. Lead version 3 was built in F3 and F4, judged not melodic by ear the day it closed, and is being replaced by version 4. This is work judged and set aside, the kind CASE-PROMPT step 3 asks for.
- Leave the verdict, the summary's last sentence and the key title to Pedro or the design chat, and list them as such in notes.md.
- In groovebox's BACKLOG Carried: H7 is still listed open in the Human queue, though its tally is in MELODY-SPEC §1. Add that to C43 or a new C44 for K1.

### Should-fix

**S1. The key decision's title and `what` now give two spans in one brief cell.** `portfolio/case.toml` 235 and 239. "Thirty-one tasks before my ears caught up" sits above "… 24 vibes, twelve effects and the Android app in five days". A reader takes this as 31 tasks in five days, but it was 26 tasks from 22 to 27 Nov. This is X23's problem, made new on the brief. The `what` is Pedro's R5 wording and cannot change. Fix: restore the approved title "Twenty-six tasks before my ears caught up", which is true for the `what`'s span, and log the revert in notes.md. Alternatively, leave the title to the design chat and say so in notes.md. Do not ship both spans.

**S2. "A known failure": the evidence now undercuts the insight, and "the next work package" is wrong in the past tense.**
- `portfolio/case.md` 107 says "It was fixed two days later, first in the next work package". Bundles 8 and 9 (T1 to T3, G6) ran between P10b (bundle 7b) and F0 (bundle 10). Fix: "… first in the work package after the APK."
- Judgement on the builder's choice: changing the bullet and evidence to say F0 fixed it is right. Leaving "It is first in the next work package" would be false, and step 1 requires the change. Keeping the verdict at "needs work" is also defensible. The decision broke CLAUDE.md's "Never push with check or smoke failing", and the smoke was red now and then for two days.
- But the insight (`case.toml` 252: "stays aside until a row restores it. A known failure needs a date, not a later") now sits over evidence where a row did restore it two days later without a date. The verdict text, the insight and the evidence no longer argue the same thing.
- Fix: keep the verdict, and add to notes.md's open question that the insight needs rewording by the design chat. Or reword it now by deletion: drop "A rule set aside once stays aside until a row restores it." Do not move the verdict without Pedro.

**S3. `[role].state` and `[outcome].next` say the next steps twice on the deep page.**
- `portfolio/case.toml` 19 has "Next: a housekeeping pass, a motif-driven lead, the harmony pad."
- `case.toml` 114 says the same with more words. Both render on the deep page (Orchestration head and Outcome), against PLAN §7's "nothing twice".
- Fix: delete that sentence from `state`.

**S4. Thirteen smoke parts is right, but the cited source says twelve.**
- `docs/RUN.md` 18 lists the parts as "core, vibes, additions, effects, drop-1 to drop-6 …, morph, cost". That is twelve, with no kick. RUN.md is stale since F2.
- `portfolio/notes.md` 39 cites "RUN.md §1 and C38" for thirteen.
- `portfolio/diagrams/loop.json` 4 gives RUN.md as its source for "thirteen parts".
- Fix: cite `tools/smoke.py` `PARTS` (13) in notes.md 39 and loop.json's source. Carry "RUN.md §1 part list lacks kick (F2)" in BACKLOG Carried for K1. The fix is one word in RUN.md, but it is outside this row.

**S5. The CHANGELOG models cell is incomplete, and the deviation from the prompt is not listed.**
- `docs/CHANGELOG.md` 7 names the Opus 5.5 builder but not the model of the portfolio Bundle 5 main chat that launched it.
- CASE-PROMPT says "Fable for the writing". The story was refreshed by an Opus 5.5 agent, and that is not among the Choices.
- Fix: name the main chat's model, and add to Choices: "Writing by an Opus 5.5 agent, not Fable as the case prompt says: a refresh against the record, approved wording kept."

### Minor

**M1. The IA puts the kick quadrant on the Kick page.** `portfolio/diagrams/ia.json` 21 says "Kick (the kick quadrant)". `src/ui/tabs/kick.tsx` 2 to 5: the quadrant "takes the Drums XY pad's place in both modes", and the Kick page holds Advanced's Click, Tune and Root. Fix: "Beat, Steps, Kick, Hats, Kit, FX; the kick quadrant in the pad's place; Filter on short screens".

**M2. The time anchors for the bass fix change on one page.** `case.toml` 87 (timeline) says "a day after the APK". `case.md` 107 and `case.toml` 251 say "two days later" (after the push). Both are true, but a reader sees two counts for one fix. Fix: drop "a day after the APK" from the timeline line ("The bass fix. The app opens …"), by deletion.

**M3. `/shots/` covers the root only.** `tools/shots.py` 1642 writes to a cwd-relative `shots`. Run from any other folder, it leaves an untracked, unignored `shots/` there. Fix (optional): `shots/` plus `!portfolio/shots/` in `.gitignore`.

**M4. "An instrument on my phone" (`case.toml` 111) is approved wording.** X17 removed "on my phone" elsewhere because the record does not hold it. Fix: none by a build agent; add it to X17's list for Pedro.

**M5. "Thirty-six errors in the code" counts more than code.** `case.md` 106. Some of the errors are in the check tools (T1 E1 and F1 E1, `tools/shots.py`). Two are unmet Done-when lines (F4 E1, E2). Fix: none here (approved framing); note for the design chat.

**M6. X23 persists.** The page shows three commit figures: facts.json's 331 at 5df76e7, and `shows.delivery`'s 110 and 256 (`case.toml` 99). notes.md 46 flags this correctly. No fix here.

## Verdict

**fix.** 1 error, 5 should-fix, 6 minor. Shape, limits, R5 wording, recounts, shots, the A4 line, `.gitignore` and the smoke record all hold. E1 is a record contradiction in the story's key decision and outcome and must be fixed before the folder is fetched. S1 to S5 are deletions, citations and record lines. Whether the story reads right is Pedro's call.
