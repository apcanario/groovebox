# UI study: the signature look on grv

6 to 7 Dec 2026. A flat, two-neutral poster look was specified, built across the whole app in one night, used on the phone for a few minutes, patched on paper, and reverted. This folder is the record. Nothing here is a rule: the look of the app is spec 8.12, the one approved on 23 Nov 2026.

## What was tried

Pedro's ask, 6 Dec: the look built for ram becomes his signature UI on every app, grv in dark mode, "a one-to-one conversion of what the apps already have".

The look, as spec 8.12 wrote it (`spec-8.12-signature.md`): two neutrals (ink `#0b0b0b`, paper `#F1E9DA`) and seven hues, each with one meaning; Anton for names and numbers, Newsreader for values; no radius, shadow, gradient or third neutral; tiles edge to edge with a 2 px paper rule as the only separator; off is an ink tile, chosen is a paper fill, disabled is content at 55%.

## What happened

| When | What | Record |
|---|---|---|
| 6 Dec, 23:36 | Design chat: style spec v1, two mockups | `docs/design/SIGNATURE-UI.md`, `docs/design/signature/` |
| 7 Dec, 00:01 | V4: the look written into spec 8.12, a five-screen reference set, bundle 15 | `docs/reviews/V4.md`, `docs/design/look/groovebox-v4-*.jpg` |
| 7 Dec, 00:08 | The revert point recorded and its APK saved, at Pedro's ask | `7d421be`; `docs/archive/apk/…-7d421be-before-signature-look.apk` |
| 7 Dec, 00:45 to 16:09 | Bundle 15 built: U1, U2, U3, a player pass. 52 commits, 69 files outside `docs/`, about 3,700 lines added and 1,300 removed. Three fresh reviews: 12 errors, 19 should-fix, 21 minor; the player pass 0, 7, 5. Full smoke 13 of 13, APK green | `docs/reviews/U1.md` to `U3.md` and their `-review.md`, `docs/reviews/bundle-15.md` |
| 7 Dec, 16:15 | Pedro, with five screens from his phone: applied "so directly that there's no concern for usability" | `../2026-12-07-v5-notes/`, `docs/reviews/V5.md` |
| 7 Dec, 16:28 | V5: "Relaxed for use" added to 8.12 (three grounds, two rules, dim hues, a marked playing column), bundle 16 written | `spec-8.12-signature.md`, `backlog-bundles-15-16.md` |
| 7 Dec, 16:35 | Mockups of the relaxed look, from the real build with a prototype stylesheet | `../2026-12-07-v5-mockups/` |
| 7 Dec, 16:37 | Pedro: "let's revert to the previous UI. This flat spec is not working." | R2 in the changelog |

## What failed, in his words and in the code

1. **Pressable and dead looked the same.** "I don't know what the hell I'm supposed to click on, or even if it's clickable." One ground (`--ink`) carried five meanings: an off control, a disabled control's tile, a lane, a sheet, empty space.
2. **No area had an edge.** "They're just lines. I don't know that one vertical area ends in where other begins." The rule between two tiles of a group and the rule between two groups were the same 2 px paper line.
3. **State without a look.** "I have no indication that one of the columns is playing. Everything is just the same color." The Advanced grid marked the playing column's cells `live` and the stylesheet's rule for it was empty; a hue at "100% or not at all" left no way to show armed against sounding.
4. **A rule that was right per note and wrong per lane.** "The melody is white, whereas the other ones are colored." A note turned paper under the playhead; a pad's tone lasts the bar, so the lane was always paper.
5. **Too dark.** "Some buttons are just not visible."

## What the process missed

- **The reference was five screens; the app has dozens of states.** V4 drew Simple Play, Simple Layer 1, one Advanced screen, the desk and the dock. Harmony, Advanced Chords and the Advanced grid, where three of the five complaints landed, were converted by rule and never drawn before they were built.
- **The checks measured conformance, not use.** `look.test.ts` and `shots.py` (893 screens walked) asserted that an off tile was ink, that no third neutral existed, that no opacity but 0.55 was used. Every one of those passed, and each is one of the failures above. Fifty-two findings were raised in review and none of them was "you cannot tell what is pressable".
- **"One to one" kept the layout and dropped what the old look used to say things.** The look of 23 Nov had cards on a ground, a side margin, gaps between groups, corner radius, dim text: all of them carried grouping and affordance, and all were removed by rule in one step.
- **The first look in the hand came after the build.** Bundle 15 ran unattended overnight to a green smoke and an APK. A few minutes on the phone found what fifteen hours of building and checking did not.
- **The source was made for another app.** The style was built for ram, a tracker with a few screens of lists. grv is an instrument with dense, stateful controls.

## What worked, and is worth keeping from it

- The revert point and its APK were saved before the first commit, at Pedro's ask. The revert was one `git restore` and a proof of identity.
- The path guard (only `src/style.css`, `src/ui/`, `src/assets/`) held: no engine file moved, so the revert carried no sound risk.
- From the look itself, as candidates for a later, smaller pass on the old look, none of them decided: the lanes ("the music is visible" predates the signature look and stays), instrument icons in their hue on the tab bar, section letters over the Advanced grid's columns with the playing one marked, dim hue for armed-not-sounding. The mockups in `../2026-12-07-v5-mockups/` show the last three.

## If a new look is tried again

- Draw the hardest screens first, in every state, and have them looked at on the phone before a line is built.
- Put one screen in the hand before the rest are converted.
- Write the checks for use: can a pressable thing be told from ground, is a group closed, does a state have a look.
- Keep the revert point, as here.

## Where everything is

| What | Where |
|---|---|
| The style spec that started it (not applied in grv any more) | `docs/design/SIGNATURE-UI.md` |
| First two mockups | `docs/design/signature/` |
| V4's reference set and its source | `docs/design/look/groovebox-v4-*.jpg`, `gen_v4.py`, `type-test/` |
| Spec 8.12, signature and relaxed, word for word | `spec-8.12-signature.md` (this folder) |
| Bundles 15 and 16 as written | `backlog-bundles-15-16.md` (this folder) |
| What bundle 15 left open (C66 to C68) | `carried-c66-c68.md` (this folder) |
| Design and build records | `docs/reviews/V4.md`, `U1.md`, `U1-review.md`, `U2.md`, `U2-review.md`, `U3.md`, `U3-review.md`, `bundle-15.md`, `V5.md` |
| Twelve screens before, the same twelve after | `../look-before-signature/`, `../look-signature/` |
| The app icon and lab in the look | `../u3b/` |
| Pedro's five screens from the phone | `../2026-12-07-v5-notes/` |
| The relaxed mockups and their prototype CSS | `../2026-12-07-v5-mockups/` |
| The APK of the signature build (4.5 MB, sha256 `3cd2622a04a09bae46b7eaf2cceb724c35fc1e891a06a0190ac72fcdc373a1c0`, from release `latest` after the green `apk.yml` run on `d794cf7`) | `../apk/groovebox-debug-2026-12-07-d794cf7-signature-look.apk` |
| The source of the signature build | commit `d794cf7` (app files unchanged since `7e299fe`); tag `signature-look` if the push of the tag went through (changelog) |
| The source reverted to | commit `7d421be` |
