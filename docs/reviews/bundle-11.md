# Bundle 11 player pass (F3, F4)

Opus 5.5 player, 29 Nov 2026, on 4454ef6. No source file changed.

## Runs

- `npm run check`: pass, 58 files, 1524 tests.
- `npm run smoke`: SMOKE PASSED, all 13 parts green in the ledger at their fingerprints (core 752bfb259a67 ... cost bb49b8362e7c); no part reran, 0.0 min.
- `python3 tools/shots.py`: SHOTS PASSED, 845 screens, 0 failures (frame walk, picker, kick, tablet, punch walks).
- Looked at: Advanced Layer 1 Hook Notes and Drift Feel, Simple Layer 1 Phrase, the picker and its More group, at 360 x 640 and 412 x 915. No cut-off or wrapped text, no control under 48 px; layout matches `docs/design/look/groovebox-v3-phone-3-advanced-layer.jpg` (the default song's long "WWWW" section names shrink as in earlier bundles).
- `#lab` at 360 x 640 in headless Chrome (scratch Playwright script, outside the repo): opens without the app's shell; viewport readout "Viewport 360 x 640, devicePixelRatio 1, screen 360 x 640"; fourteen top vibes, 224 Play buttons (8 seeds x A and B); each seed row Play A, Keep, Kill, Play B, Keep, Kill on one line; 673 lab buttons, none under 48 px, none wrapped; no horizontal overflow, document height 640; tally "Total: new 0 kept 0 killed, old 0 kept 0 killed"; reach test (Reset reach) present; no page errors.
- `git diff e61db2d..HEAD -- src/styles`: 14 files, all top vibes. The ten others (acidHouse, afroHouse, dubstep, edm, electro, futureGarage, idm, trance, trap, tropicalHouse) unchanged.

## F3 Done-when

| Line | True now | Evidence |
|---|---|---|
| Each of the four vibes' phrases sits inside its profile's bands for 8 seeds (tested, fails on old planner) | yes | `leadProfiles.test.ts` "8 seeds' phrases sit inside the profile's bands on the new planner" and "the old planner (lead version 1) breaks at least one band on the same seeds", per vibe |
| A pre-phase song fixture prints identical notes before and after (tested) | yes | `src/engine/f3old.test.ts` "plays every lead style note for note as at 583fda0"; `leadV2.test.ts`, `f4v2.test.ts`, `f4bv2.test.ts` hold version 2 note for note |
| Every knob's minimum and maximum give different notes, per planned style (tested) | yes | `leadProfiles.test.ts` "under the profile, <knob>: its minimum and maximum give different notes (spec 8.5)", per vibe |
| A phrase loops identically until Lock lets one thing change, then exactly one note, onset or ending differs (tested) | yes | `leadProfiles.test.ts` "loops unchanged while Lock is frozen", "when Lock lets it, exactly one note, onset or ending changes"; `leadV2.test.ts` Lock tests. Deep techno at Phrase 1 changes nothing (C40, review M1), recorded |
| The lab plays both planners on the same patch and its tally survives a reload (smoke check in core) | yes | `walk_lab` in core, green at this fingerprint; `lab.test.ts` "plays both planners on the same patch", "survives a reload from storage" |
| No saved-jam format break (load fixtures pass) | yes | `check` passes, fixture tests included (`p2.test.ts`, `f3old.test.ts`, `otherVibes.test.ts`) |
| `check` and `smoke` pass | yes | above |

## F4 Done-when

| Line | True now | Evidence |
|---|---|---|
| All fourteen top vibes sit inside their bands for 8 seeds (tested) | yes | `leadProfiles.test.ts` band test runs for all fourteen; `lab.test.ts` each of the fourteen has its own profile |
| Ambient's layers do not realign within 64 bars (tested) | **no, UNMET** | The lead repeats every 8 bars. The test is renamed to what it checks ("no chain start falls on a bar line inside a phrase; over 64 bars its rhythm repeats only at the 8-bar loop points") with a comment saying it is not the Done-when line. Described as unmet in BACKLOG C41 and the F4 Done entry, CHANGELOG, README "What it does today" and Status, `F4.md`, `F4-after.md`. Nowhere described as met |
| Drone moves by step no more often than its profile says (tested) | **in part** | Spacing tested ("moving no more often than once a cell"); steps tested over the first phrase only; over B flat 6 of 8 seeds leap. Described as in part in C41, the Done entry, CHANGELOG, README "What it does today", `F4.md`, `F4-after.md`. README Status omits it (M1) but does not claim it met |
| The ten other vibes' style files are unchanged (git diff) | yes | diff above; `otherVibes.test.ts` "open the same song in the same section as before phase 4" |
| `check` and `smoke` pass | yes | above |

## README

"What it does today" names leads in all fourteen top vibes, lead version 3, `#lab` not linked, both unmet lines; "Where it is going" names bundle 11b next; Status has F3 and F4 Done.

## Findings

Errors: none new. The two known lines (Ambient unmet, Drone in part) are carried in C41 and honestly described; they stay open as decisions.

Should-fix:

- **S1. README does not describe 2-step's changed lead.** a3b40e8 set 2-step Layer 1 Range 0.05 and Note length 0.65 (a line on about C, D, F, 2 to 4 semitones, notes nearly twice as long). It is in C41 and CHANGELOG, but README's F4 bullet does not say it. Add one clause to the F4 bullet.

Minor:

- **M1. README Status row F4** says "Ambient's 64-bar line unmet" but not "Drone steps only over its first chord (in part)". Add it.
- **M2. README "Lead screens (P6)" bullet is stale:** "Roll in Melodic techno ... Pulse in Deep techno" in the present tense. Since F3, Deep techno's Layer 1 is Hook (was Pulse) and Melodic techno's Layer 2 is Phrase (was Roll) (`git diff e61db2d..HEAD -- src/styles/deepTechno.ts src/styles/melodicTechno.ts`). Either correct the list or date it.
- **M3. The lab's tally line wraps at 360 px** ("Total: new 0 kept 0 killed, old 0 kept 0 killed" on two lines). It is a text block, not a control, and nothing is cut off; noted only because the app's own frame forbids wrapped labels. No change needed unless Pedro wants it.

## Verdict

**Fix** (README only: S1, M1, M2). No source change needed; no Done-when line beyond the two carried in C41 is untrue.
