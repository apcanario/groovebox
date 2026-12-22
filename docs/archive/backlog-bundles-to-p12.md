# Backlog: the text of the closed bundles, to 22 Dec 2026

Word for word from `docs/BACKLOG.md` as it stood at f605349, when the board became one file per item (`backlog/`, restructure step P12). The table is an index of bundles, not items. Closed: nothing here is work.

The next open bundle is the first numbered bundle below with a row not in Done. A row marked **Fable chat** (a V row) is never worked from the Sonnet starter: a chat that finds one next stops and gives that row's own prompt (`docs/RUN.md` 5). `docs/RUN.md` says how a chat works it. One chat works one whole bundle; a chat that stops early is resumed with the same starter and picks up at the first row not Done.

| Bundle | Rows | What you get |
|---|---|---|
| 4 | P1, P1b, P2 (Done) | The new screens, the look, Simple and Advanced |
| 5 | P3, P4, P5, P6 (Done) | Eight vibes, Simple chords, five lead styles |
| 6 | P7, P9, P8 (Done) | New sounds, effects, all 24 vibes |
| 7 | P10 (Done), P11 (Done) | The Drop, Morph |
| 7b | R1, P10b, P10c, P10d, player pass (Done) | A leaner build cycle, the drop's wind-down (C21), the bundle 7 player findings (C23), two live-build bugs from Pedro (play button, DROP and Morph position) |
| 8 | T1 (Done), T2 (Done), T3 (Done) | Tablet layouts, punch pads |
| 9 | G6 (Done) | The APK |
| 10 | F0 (Done), F1 (Done), F2 (Done) | The rubber-bass fix (C24). Phase 4: straight in with a random top vibe, the new picker, the new kick and Thump |
| 11 | F3 (Done), F4 (Done) | Phase 4: leads that hold together in all fourteen top vibes, the lab |
| 11b | K1 (Done) | Housekeeping: everything found so far, fixed where plain, and one list of decisions for Pedro |
| 11c | M1 to M4 (Done) | Melody: the new measures, the motif planner, lead version 4 wired in (nothing plays it yet) |
| 11d | M5, M6, M7, M8 (Done) | Melody: the fourteen profiles for version 4 (most Done-when lines unmet, C52 to C54), the lab's round 2 and Copy results |
| 11e | N1 (Done), N2 (Done), N3 (Done) | Melody fixes: the planner's missing features, the spec's conflicts, the fourteen profiles retuned until their `it.fails` marks release (C48 to C55) |
| 11f | V1 (Done) | A Fable chat, built nothing: settled what bundle 11e left (`docs/reviews/V1.md`), revised `docs/MELODY-SPEC.md`, wrote bundle 11g |
| 11g | W1 (Done), W2 (Done), V2 (Done), W3 (Done), W4 (Done), W5 (Done) | Melody, settled: an audit that tells the truth, a motif that leaves the chord (links), statements and endings that hold, ten profiles retuned. Only `#lab` plays it. W2's stop rule fired (2 of 10) and V2 settled it (`docs/reviews/V2.md`): no number stops the bundle again; what stays false is listed as open (C60) and Pedro's ear is next (H9), on the lab's short round W5 builds (30 pairs at most) |
| 12 | F5 (Done), F6 (Done), F7 (Done) | Phase 4: the harmony pad, Perform on the Y700, Signature. The bundle's player pass (F5, F6 and F7) remains |
| 15 | U1, U2, U3, player pass (Done, then **reverted by R2**) | The signature look, built on 7 Dec 2026 and reverted the same day. Nothing of it is in the app |
| 16 | Q1, Q2 (withdrawn, never run) | The signature look made usable. Withdrawn by Pedro, 7 Dec 2026 |
| 20 | S2 (Done) | A new track every time: a vibe picked, rolled or drawn at launch plays a fresh take on that vibe (key, bpm, chords, lead and arp seeds), never the same fixed song |
| 21 | V6 (Done) | A Fable chat, built nothing: a new look chosen from four rounds of mockups (D, flat, after Braun), written as spec 8.13 with the `v6` reference set, bundles 22 to 24 written (`docs/reviews/V6.md`) |
| 22 | L1 (Done) | Look 6 behind a switch on the phone: the tokens, the shared parts, the frame, Play and both Layer tabs. The old look stays the default. Then Pedro uses it (H13) |
| 23 | L1b (Done), L2 (Done), L3 (Done) | L1 fixed against the JPEGs (Pedro's H13 notes), then look 6 on every other phone screen and state, then on the tablet and `#lab`. Runs only with a `Notes:` line (H13). Then Pedro uses it (H14) |
| 24 | L4 | Look 6 becomes the app: the default flips, the old look and the switch go, store and portfolio pictures retaken, the APK. Runs only when `Notes:` says the look is approved (H14) |
| 13 | G7, M9 | Retouch from notes; new jams on lead version 4, vibe by vibe, from the lab tally |
| 14 | V4 (Done) | A Fable chat, built nothing: the signature look written into the spec (8.12 replaced, `docs/reviews/V4.md`), the `v4` reference set, bundle 15 written |
| 17 | V5 (Done) | A Fable chat, built nothing: the look relaxed for use from Pedro's five screens (8.12 "Relaxed for use", `docs/reviews/V5.md`), bundle 16 written |
| 18 | R2 (Done) | The revert: the app is the build of `7d421be` again (the look approved 23 Nov 2026), spec 8.12 restored, the signature work archived as a UI study |
| 19 | S1 (Done) | The name grv and the Play Store package: the Roll launcher icon, the app named grv, `store/` (icon, feature graphic, screenshots, listing). Pushed with `[skip ci]`: the next push to `main` or a manual `apk.yml` run builds the APK with it |

## Carried

Fixes waiting for the next chat. The first builder of the next bundle clears them.

## Bundle 11: phase 4, leads

Read spec 8.5 and 10.3 in full before any row of this bundle. `docs/reviews/P5-patterns.md` shows what the old planner prints.

## Bundle 11b: housekeeping

K1 is in Done. Its open fixes are K2 in Later; its decisions are under "Decisions for Pedro".

## Bundle 11c: melody, the planner

Runs after bundle 11b. Read `docs/MELODY-SPEC.md` in full, with spec 8.5 and 10.3, before any row of this bundle. Each row is one slice for one builder (60 minutes), then a reviewer and a fixer as RUN.md says. No row of this bundle changes what the app plays: `LEAD_VERSION` stays 3 and nothing stores `leadVersion` 4. No existing test, band or threshold is edited or loosened; versions 1 to 3 are not edited.

## Bundle 11d: melody, the fourteen vibes and the lab

Runs after bundle 11c. Read `docs/MELODY-SPEC.md` sections 5 to 8 in full. Each row is one slice for one builder. No row changes what the app plays outside `#lab`. The rules of MELODY-SPEC 7.1 bind M5 to M7: the two hard floors, version 3 must fail, a band moves only inside its row and every move is listed, no band is widened for a 64-seed miss.

## Bundle 11e: melody fixes

Runs after bundle 11d, before bundle 12 (Pedro, 30 Nov 2026: one fresh session fixes everything M5 to M8 left). Read `docs/MELODY-SPEC.md` in full, `docs/reviews/M5.md`, `M6.md`, `M7.md` and the three `-after.md` files, and Carried C48 to C54 before any row. Each row is one slice for one builder (60 minutes) or more slices as RUN.md 3 says. No row changes what the app plays outside `#lab`; `LEAD_VERSION` stays 3; versions 1 to 3 replay their fixtures note for note. Where the spec contradicts itself (N2) the builder takes the pick written in the row, edits the spec in the same commit, and records it under Choices; Pedro vetoes. A band moves only for a spec inconsistency, never for a measured miss (MELODY-SPEC 7.1), and every move is listed with its before and after.

## Bundle 11f: the settle-up

V1 is in Done (`docs/reviews/V1.md`). It wrote bundle 11g.

## Bundle 11g: melody, settled

Runs after V1, before bundle 12, from the usual starter. Four rows, in order: the audit first, so that the planner rows are measured by tests that can fail. W1 and W2 are Done; V2 (Done, `docs/reviews/V2.md`) settled W2's stop rule and rewrote W3 and W4 below. One chat works W3, W4 and W5.

Rules for every row of this bundle:

- **Read first:** `docs/MELODY-SPEC.md` in full (its sections 12 and 13 list what V1 and V2 changed), `docs/reviews/V1.md` and `docs/reviews/V2.md`. Every builder, reviewer and fixer prompt names all three beside `docs/SPEC.md`. The main chat stays thin and reads none of them.
- **Nothing outside `#lab` changes.** `LEAD_VERSION` stays 3. Versions 1 to 3, their fixtures, the F3 and F4 tables, the lab's round 1 and every smoke threshold are not edited. No style file changes outside its `melody` block.
- **Tests of version 4 follow the spec** (MELODY-SPEC 7.1). Where a test of version 4's own planner holds a line section 12 or 13 names as changed, the builder rewrites it to the new line and lists it in the row's review file: test name, old assertion, new assertion. A builder does not revert a spec change because an old version 4 test goes red; it does revert anything that turns a version 1 to 3 test red.
- **No mark without an owner.** Every `it.fails` left by a row names the later row of this bundle that releases it, or `V3` under the next rule. W4 leaves none owned by a W row.
- **A line that cannot be made true is listed, and the bundle goes on** (V2, MELODY-SPEC 7.1; this replaces the stop rules W2 and W4 had). When the fix the row names for a line is built and measured and the line is still false, the builder does not keep tuning and the chat does not stop: the numbers at 64 seeds and what was tried go into the row's review file under "Open", the line's mark gets the owner `V3` in `src/music/owners.testkit.ts`, the table lists it as open, and the main chat adds it to C60 in Carried at the row's close. A line may be listed only after its named fix is built: the reviewer checks each line owned by `V3` for the fix, the numbers and what was tried, and a line listed without them is an error. No V row opens; V3 is in Later and runs only when Pedro asks.
- **Measured, not tuned blind.** Each row regenerates `docs/reviews/melody-table.md` (W1 builds it). A builder who has tried twenty `melody` values on one line without moving it stops, writes the numbers, and the line is listed as open by the rule above.
- **The two melody gates beside `check`:** every builder, reviewer and fixer of this bundle, and the main chat at each row's close (RUN.md 4 step 1), runs `npm run knobs` (every knob line through the harness at 64 seeds, about 80 s) and `npm run table` (the whole of `docs/reviews/melody-table.md`, knob column included, against the code, about 65 s; `MELODY_TABLE=write npm run table` regenerates it) beside `npm run check`. Both must pass; `check` does not run them (W1).
- **Smoke:** only `#lab` plays version 4, so a slice that changes the planner runs `core` once (its `walk_lab` plays version 4), as RUN.md 3 says; a slice of tests, audit code or docs runs `npm run check` only.

## Bundle 12: phase 4, the harmony pad, Perform and Signature

**F5 is Done (2 Dec 2026), F6 and F7 are Done (6 Dec 2026).** The bundle's player pass (`docs/RUN.md` 4b) is done (6 Dec 2026, `docs/reviews/bundle-12.md`: pass, 1 should-fix fixed, 3 nits carried in C64). Bundle 12 is closed. Bundle 11g is Done (D12, melody before the pad). Read spec 10.2, 10.4 and 10.6, with 9.2 and 9.6, in full before any row of this bundle. A `Notes:` line may carry H5's four numbers and H6's three tracks.

## Bundle 15: the signature look, built, then reverted

U1, U2 and U3 and their player pass were built on 7 Dec 2026 and **reverted the same day by R2** (Pedro: "This flat spec is not working"). The bundle as written is in `docs/archive/2026-12-07-ui-study-signature-look/backlog-bundles-15-16.md`; the study is that folder's `README.md`.

## Bundle 16: the signature look, made usable (withdrawn)

Q1 and Q2 were written by V5 and never run. **Withdrawn by Pedro on 7 Dec 2026** after he saw the mockups: he reverted to the look before instead. As written: same file as bundle 15.

## Bundle 18: the revert

R2 is Done (7 Dec 2026; see Done). It had no row before it ran: Pedro asked for it in the V5 chat.

## Bundle 19: the name and the store

S1 is Done (7 Dec 2026; see Done in the changelog). It had no row before it ran: Pedro asked for it directly.

## Bundle 20: a new track every time

Asked by Pedro on 7 Dec 2026: "every time I open the app and I select a different style, or I go into a specific style by randomness because it selects a new one at random, the track that it plays is also random within the style, instead of it being a fixed track to start every style, because that is getting very boring very fast." Runs from the plain starter; needs no `Notes:` line. Read spec 8.2 and 10.1 in full first.

S2 is Done (8 Dec 2026; see Done, and `docs/reviews/S2.md`). Its row as written is in `git show cc25add:docs/BACKLOG.md`.

## Bundle 21: look 6, designed

V6 is Done (20 Dec 2026; see Done, and `docs/reviews/V6.md`). It had no row before it ran: Pedro asked for mockups in a Fable chat, chose one, and asked for the plan; the chat was the row.

### L1. Done

L1 is in Done (20 Dec 2026). Its text, with the exemptions the fixer named from 8.13 in its Done-when lines, as it stood: `git show 5630456:docs/BACKLOG.md`. L2 reads the use tests as built (`tools/look6use.py`, `src/ui/look6.test.ts`) and `docs/reviews/L1.md`.

### L1b. Done

L1b is in Done (21 Dec 2026). Its text as it stood: `git show d86d21c:docs/BACKLOG.md`; Pedro's notes `docs/reviews/L1b-notes.md`; record `docs/reviews/L1b.md`, review `docs/reviews/L1b-review.md`, C4 comparison `docs/reviews/L1b-c4.md`.

### L2. Done

L2 is in Done (21 Dec 2026). Its text as it stood: `git show 1d836a0:docs/BACKLOG.md`; record `docs/reviews/L2.md`, review `docs/reviews/L2-review.md`; screens `docs/archive/look-v6-L2/`.

### L3. Done

L3 is in Done (21 Dec 2026). Its text as it stood: `git show 02ad8a3:docs/BACKLOG.md`; record `docs/reviews/L3.md`, review `docs/reviews/L3-review.md`; screens `docs/archive/look-v6-L3/`, the twelve after-pictures `docs/archive/look-v6/`.

## Bundle 17: the look relaxed for use, designed

V5 is Done (7 Dec 2026; see Done, and `docs/reviews/V5.md`). It had no row before it ran: Pedro asked for it in a Fable chat with five screens, and the chat was the row.

## Bundle 14: the signature look, designed

V4 is Done (6 Dec 2026; see Done, and `docs/reviews/V4.md`). Its row as written is in `docs/archive/backlog-v4-row.md`.

## Later

Kept here so no row disappears without a record.
