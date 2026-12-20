# Bundle 22. Player pass

20 Dec 2026. Opus 5.5 agent, fresh, 45-minute budget (`docs/RUN.md` 4b). Row L1. Head `d595426`, base `abf68aa`. Read: `CLAUDE.md`, spec 8.13, "Bundles 22 to 24" and the L1 Done entry in `docs/BACKLOG.md`, L1's Done-when as it stood at `9036d82`, `docs/reviews/L1.md`, `docs/reviews/L1-review.md`. No source file changed. `shots/` and `shots6/` not committed.

## Runs

| Run | Result |
|---|---|
| `npm run check` | pass: 93 files, 2209 passed, 27 expected fail, 243 skipped, 1 todo (`look6.test.ts:208`, C70) |
| `python3 tools/shots.py` (look 3) | **SHOTS PASSED**, 893 screens, PLAY_PLACE included |
| `python3 tools/shots.py dist shots6 --look 6` | not finished in the budget: the walk had passed the phone frame, live and kick walks (screens saved to `shots6/`, used below) and was in the tablet walk at 45 minutes; its failure list prints only at the end, so it is unread. Owed: one run to the end, expected to fail only on L2 and L3 screens and 360 x 640 Simple Layer (C70) |
| Full smoke | not run, as asked (the lighter close; `core` passed on run 4 at close) |
| `git diff abf68aa..HEAD -- src/style.css` | empty (0 lines) |
| Guard `git diff --name-only abf68aa..HEAD -- src index.html` | `src/look6.css`, `src/ui/App.tsx`, `components.tsx`, `icons.tsx`, `look6.test.ts`, `lookSwitch.ts`, `tabs/MixTab.tsx`: all allowed |

## Done-when, line by line (L1 at `9036d82`)

| Line | True now? | Evidence |
|---|---|---|
| No stored choice, no `#look`: no `data-look="6"`; look-3 checks pass; `style.css` unchanged | True | `shots.py` prints "look 3" (root checked) and passes; the diff is empty. The one look-3 change (Motion half width on the tablet's whole Mix) is recorded for Pedro's veto (L1.md, Fixer S1) |
| Tokens exactly, no colour outside the block (tested) | True | `look6.test.ts:101`, `:104` pass; hex appears only in lines 9 to 25 of `src/look6.css` |
| Contrast (tested) | True | `look6.test.ts:113-130` pass |
| No shadow, filter, blur; gradients listed; one radius (tested) | True | `look6.test.ts:135`, `:141`, `:158` pass |
| Pressable reads as pressable, with the named exemptions (tested) | True in the test; one gap | `look6.test.ts:187` passes at 412 x 915. In `shots6/360x640-simple-play.png` the layer 2 label key is under DROP (E1): a control that cannot be pressed, which no test sees |
| Chosen reads as chosen, with the named exemptions (tested) | True | `look6.test.ts:190`, `:201` pass; New idea is a key in both Layer screenshots |
| Areas end (tested) | True for the frame; open inside a tab body | `look6.test.ts:193` passes; `:208` is `it.todo` (C70). Simple Layer 1 reads as one column (see use questions) |
| Lane hue under the playhead (tested) | True | `look6.test.ts:220` |
| Dial: pointer, eleven ticks, value outside, 48 px; look 3 markup as before (tested) | True | `look6.test.ts:233`; caps, pointers, ticks and values seen in both Layer screenshots |
| Lower case from the stylesheet; a song name as typed (tested) | True | `look6.test.ts:255`; the strip's section names render as stored ("WWWW…" in the walk) |
| `shots.py --look 6` passes for this row's screens; PLAY_PLACE both looks | Not shown on this build (the run did not finish in the budget); at close (L1.md) it had no failure on Play or Layer at 412 x 915 and 390 x 844. The walk cannot see E1 | |
| Review file answers the use questions beside the reference, differences listed | True | `L1.md` slice c and Fixer; repeated below on this build |
| `check`, `shots.py` both looks, `core` | True by the lighter close | `check` and look 3 pass here; look 6 as above; `core` passed at close (run 4) |

## Use questions (look 6, 412 x 915, `shots6/`, beside `docs/design/look/groovebox-v6-*.jpg`)

| Screen | What can be pressed | Where each group ends | What is on, playing or queued |
|---|---|---|---|
| Play, Simple | Clear: header keys, dice and arrows, five label keys, DROP (orange), Morph, Harmony, strip tiles, Stop (red), record, tabs. The vibe name and bpm are windows that take a tap (case 13, open for H13) | Clear: body shows between header, vibe row, lanes, DROP row, strip, transport, tab bar | Clear: a colour bar on each label key, B teal "playing" with its LED; nothing queued on this screen |
| Play, Advanced | Clear: row heads and cells | Clear | Mostly clear: on cells in their colour; the playing column's 3 px teal bar is lost on the teal bass cell and faint on the others (M3 of the review, H13); the teal B tile settles it. There is no column heading row in the grid; the strip's B tile below stands for it |
| Layer 1, Simple | Clear: On, four modes, five styles, dial caps, Back (disabled: body and outline), New idea, Echo, Phaser, the XY pad | **Not clear** inside the tab: head, mode row, style row, lane, dials and the Back / New idea row sit 6 px apart (C70) and read as one column; the purple fills alone mark where the mode and style sets are | Clear: On teal; Lead and Hook purple; New idea a plain key; B playing |
| Layer 1, Advanced (Sound page) | Clear: as Simple plus page chips, the sound presets, the send thumbs | **Not clear** inside the tab, as Simple (C70). Three rows of purple chosen keys (mode, style, page chip, preset) one under the other, 6 px apart | Clear: On teal, Lead, Hook, Sound and Bell purple, sends in purple; the page chip "sound" and the heading "sound" under it say the same thing twice (case 1) |

Differences from the reference, beyond those `L1.md` lists: the reference draws New idea filled purple; the build makes it a plain key (review E4, by 8.13's States).

## README and look 3

- README "What it does today" (line 31) and "Status" (L1 Done, L2 to L4 not started) describe the app as built.
- README line 83, "Where it is going", still opens "Next, H9 for Pedro, then bundle 13"; the backlog runs bundles 22 to 24 before 13, and the next for Pedro is H13 (S1).
- Look 3: `src/style.css` diff empty against `abf68aa`; look-3 shots pass.

## Findings

### Errors

**E1. Look 6, 360 x 640, Simple Play: DROP covers the layer 2 label key and lane.** `src/look6.css:715-717` (`.droprow` margin) with the 12 px group gaps (`:681-704`): the five lanes keep their look-3 height while the frame's groups take more room, so the DROP row is drawn over the bottom 30 px of layer 2; Morph's word is cut ("off" shows under it). Seen in `shots6/360x640-simple-play.png`; look 3 at the same size is clean (`shots/360x640-simple-play.png`). `shots.py` has no overlap check for the phone Play rows, so it does not fail on it (the kick quadrant and the tablet pads have one, `tools/shots.py:995`, `:1388`). 360 x 640 is not a phone target (D6), but a label key that cannot be pressed is "what can be pressed" with no clear answer. Fix: in look 6 at heights under 700 px give the lanes block the room (`:root[data-look="6"] .shell:not(.tablet) .playtab .nowlist { min-height: 0; flex: 1 1 auto; }` or the lanes' own height floor lowered, they are windows), and add to the phone frame walk a check that DROP, Morph and each label key are hit at their centre (`elementFromPoint`, as `:995`); if it cannot fit, carry it in C70 beside the Simple Layer overflows.

### Should-fix

**S1. README "Where it is going" names the wrong next step.** `README.md:83`: "Next, H9 for Pedro, then bundle 13". Fix: open the section with "Next, H13 for Pedro: use look 6 on the phone; then bundle 23 (L2, L3) on his notes", and keep H9 and bundle 13 after bundles 23 and 24.

**S2. Advanced Play's playing column has no heading.** 8.13 States: "the column's heading is filled teal"; the grid in `shots6/412x915-advanced-play.png` has no heading row, and the teal bar is invisible on the teal bass cell. L1.md slice c counts the strip's B tile as the heading. Fix: none in L1; record it as an 8.13 case in C71 for L2's slice b (the Advanced grid) so its Done-when line ("a teal heading") is tested against an element that exists.

### Minor

**M1. Page chip and group heading say the same word.** Advanced Layer, every page: the chosen chip ("sound") and the heading under it ("sound"). Case 1 of `L1.md` already carries the chips; add the repeated heading to C71.

**M2. `look6.test.ts` header** says the rendered tests run at 412 x 915 only; the 360 x 640 overlap (E1) shows why one smaller size should be walked by the use tests too. Fix: in L2, run `tools/look6use.py` at 360 x 640 for pressable at least.

## Close note (main chat)

The player's look-6 `shots.py` run did not finish in its budget. The main chat's own close run (20 Dec 2026, on `d595426`'s source, one run to the end) printed no failure on Play or on Layer 1 and 2 at 412 x 915 and 390 x 844, PLAY_PLACE included; it failed on the tablet 1280 x 800 screens and the picker there (L3), on the other tabs at 360 x 640 (L2) and on the 360 x 640 Simple Layer pages (C70). E1, S2, M1 and M2 are carried in C71; S1 is fixed.
