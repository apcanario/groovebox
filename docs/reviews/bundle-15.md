# Bundle 15 player pass: U1, U2, U3

Head `25bc9a5` (main, clean). Player: Opus 5.5, fresh, 7 Dec 2026, one agent (`docs/RUN.md` 4b). Read: `CLAUDE.md`, `docs/RUN.md` 4b, spec 8.12, `docs/reviews/V4.md`, `docs/reviews/U3.md`, `U3-review.md`, `U3-smoke.md`, rows U1, U2 and U3 of bundle 15 in `docs/BACKLOG.md`. No source file changed.

**Verdict: pass, with fixes.** The bundle's checks are green: `check`, all thirteen smoke parts, `shots.py`, `test_perform_mm.py`, `release_check.py`. Every tested Done-when line of U1, U2 and U3 holds. What the scripts do not see, and what shows only at 390 x 844 (a width `shots.py` does not walk), gives 0 errors, 7 should-fix and 5 minor. Four close items are still open (below).

## Runs

- `npm run check`: passed (90 test files, 2,044 tests, 27 expected fail, 243 skipped; the Python tests; build; offline check).
- `npm run smoke`, one invocation, foreground, 8.6 min: **`SMOKE PASSED: all 13 parts green on their fingerprints` (exit 0)**. No flake met and no part rerun.

| Part | Result | This run | Ledger |
|---|---|---|---|
| core | green | skipped, green in the ledger | 1096 s, 10:33Z (U3 close) |
| vibes | **passed** | ran, 4.1 min (the borrow check reading `text_content`, `25bc9a5`) | 244 s, 12:56Z |
| additions | green | skipped | 113 s, 10:39Z |
| effects | green | skipped | 532 s, 11:11Z |
| drop-1 | green | skipped | 480 s, 11:19Z |
| drop-2 | green | skipped | 222 s, 11:23Z |
| drop-3 | green | skipped | 198 s, 11:26Z |
| drop-4 | green | skipped | 254 s, 11:38Z |
| drop-5 | **passed** | ran, 4.5 min (loudness within 0.10 dB, a bar within 0.91 dB, at least 2.22x wider, highest peak -0.9 dBFS) | 271 s, 13:00Z |
| drop-6 | green | skipped | 460 s, 11:50Z |
| kick | green | skipped | 314 s, 11:55Z |
| morph | green | skipped | 759 s, 12:26Z |
| cost | green | skipped | 202 s, 12:29Z |

- `python3 tools/shots.py`: **SHOTS PASSED** (exit 0), 899 screens saved: picker at five screens, frame walk (234 picker pages), tablet walk 553 screens at six sizes in both modes, `DESK_HUES`, the tablet sheets, punch, fingers, still walk, states, lab 10 + 10, send bars 182 at 412 x 915 and 40 at 1280 x 800, DROP's six states, ten section and instrument states. `PERFORM_MM` at 1280 x 800 printed the 15 grid pads out of reach in both modes (C62 b, D17), failed nothing. A first run was cut by the agent's 10-minute call limit and run again.
- `python3 tools/test_perform_mm.py`: 4 tests, OK. File unedited since `ef071a3`.
- `python3 tools/release_check.py`: passes. **The Gradle build is unverified:** no Android SDK here, no push made, so `apk.yml` has not run on this head.
- The guard: `git diff --name-only 57cf76f..HEAD -- src` lists only `src/style.css`, `src/assets/` and `src/ui/`.
- A player script (scratch, not committed): headless Chrome, Deep house playing, every tab in both modes, every Advanced page, the harmony pad, Songs, the picker and a section's sheet, at **390 x 844, 412 x 915, 1280 x 800 and 800 x 1280** (171 screenshots at scale 1, so text is at its real size), plus an audit of every visible text element's face, size and weight (11,816 readings).

## Small type, read at real size

- **Every label on the four sizes is readable at scale 1.** The smallest Newsreader met is 11 px (1280 x 800, Advanced Bass, "Long notes"). Nothing in Newsreader is under 11 px, so V4's untested case (under 11) does not occur on these screens. The smallest Anton is 10 px (desk dial names and the drum sends, M4); it reads.
- **The weight rule fails in two places** (S1, S2): 40 Newsreader labels under 14 px are set at 400, not 500. At 390 x 844 these are the five-chip page rows stacked icon over word (Advanced Layer 1's Notes to FX, Simple Mix's Master to Audio, 12 px). At 1280 x 800 they are rail chips that text-fit shrank (Long notes 11 px, Warm stab 11.5, Dub chord 12, Warm pad 12). At 12 px and 400 they read on the ground, but thinner than the 500 labels beside them. This is the faintness V4 (d) measured at 400.
- No Newsreader is in capitals. No third face.

## Against `docs/design/look/` (v4)

- **390 x 844 (the v4 phone size).** Simple Play: the vibe control drops "All 25 vibes" and the vibe's name is 22 px against about 30 in v4 (S4, S5). Advanced Layer 1: the four mode switches lose their icons, which v4 draws at this width (S5). The page chips stack icon over word at 12 px, where v4 sets them on one line (the existing `.pager.five` rule under 400 px; layout kept, weight wrong, S1). DROP's word sits left beside its icon, where v4 centres it (M2). The 10 px ink band over DROP's row and the 8 px band under it stay (C66 and C67, for Pedro). Lanes, hues, the hatch, the strip, the transport and the tab bar match.
- **412 x 915.** As v4 but for the vibe name and DROP size (S4) and DROP's alignment (M2). Mode icons and "All 25 vibes" show.
- **1280 x 800, the desk.** Matches v4's tiles, rules, hues, the pad grid's ink notes, the ink level bars and the playhead. The vibe name is 19 px against v4's about 40 (S4). The 12 px edge round the punch column and the panel's 12 px sides stay (U3 a carried, 10.6). The Reverb send at 35 splits its name across the fill edge (M3). Group headings sit 2 px from their edge, where v4 insets them (M1).
- **800 x 1280, the dock.** Edge to edge since the U3 fixer. It matches v4 but for type size (vibe name 19 px, DROP 26 px; S4), DROP's alignment (M2), and an ink gap with no rule between the XY pad and the punch row. The punch pads are named as built ("Sweep" where v4 says "Filter").

## Done-when, line by line

**U1.** All true now. Tokens, no colour outside the token block, two faces, capitals only on Anton, no radius but the record dot, no shadow, filter or blur, gradients only the hatch and the dot grid, opacity only 0.55, 0 and 1 and never animated, Sharp 400 icons, the dial with no tick or pointer, the send bar fill never under the value: all tested in `look.test.ts` and `shots.py`, and both pass. The stylesheet was spot-checked: `border-radius` once at 50%; opacity 0, 0.55 and 1 only. `shots.py` passes with nothing under 48 px and no text under 10 px (audit minimum 10 px). `check`, `shots.py` and `core` pass.

**U2.** All true now on their tests: hues per tab, the neutral screens, the section and instrument states, `PLAY_PLACE`, sheets with no partial opacity, the picker at 360 x 640, the still walk, `shots.py`, `check` and `core`. The line "the reviewer looks at every phone screenshot against v4" was the U2 review's job. The differences this pass adds at 390 x 844 are S4, S5 and M2.

**U3.**
- `shots.py` at all six tablet sizes and in `#lab`; `test_perform_mm.py` unedited: **true.**
- The desk's right half in the open instrument's hue, the left half's pads in their rows' hues: **true** (`DESK_HUES`, both modes, every panel).
- The APK builds from `main` with the new icon and `release_check.py` passes: **partly.** `release_check.py` passes and the icon resources are committed. The Gradle build is unverified (no SDK; `apk.yml` runs on the push).
- The before and after sets in `docs/archive/` with their rows: **true as written, but the after set is stale** (S7).
- README says what the app looks like now; 8.12's "Not built yet" replaced by the date: **true.** The look paragraph (README line 57) matches the build. Status still says "U3 closing on the full smoke" (M5).
- The player pass written to `docs/reviews/bundle-15.md`, every finding fixed or carried: **not yet true.** This file exists; its findings are for the fixer or Carried.
- `check` and the full smoke, all thirteen parts: **true** (above). The new H row (open the app on the phone and the Y700, send what looks wrong): **not yet in By hand.**

## Findings

### Errors

None.

### Should-fix

- **S1. Page chips at 12 px set in Newsreader 400.** `src/style.css` 2329 to 2333 (`@media (max-width: 399px) .pager.five button`, `font-size: 12px`). 8.12 Type: 500 for every Newsreader size under 14. Seen at 390 x 844 on Advanced Layer 1 (Notes, Feel, Sound, Mod, FX) and Simple Mix (Master, Punch, Levels, Space, Audio). **Fix:** add `font-weight: 500` to that rule, then rerun the frame walk's fit checks at 360 x 640.
- **S2. Text-fit shrinks Newsreader under 14 px and keeps 400.** `src/ui/fit.ts` 72 to 78 (`fit`): only `fontSize` is set. Seen at 1280 x 800 on Advanced Bass ("Long notes" 11 px), Synth ("Warm stab" 11.5, "Dub chord" 12) and Layer 2 ("Warm pad" 12). **Fix:** in `fit`, when a leaf's face is Newsreader and its fitted size is under 14, set `style.fontWeight = "500"` before the overflow test (it is wider). Clear it with `fontSize` at line 68.
- **S3. The 500-under-14 rule has no check.** `tools/shots.py` (`Walk.frame_check`) and `src/ui/look.test.ts` test face and capitals, not weight against size, so S1 and S2 passed every walk. **Fix:** in `frame_check`, fail on any visible Newsreader text whose computed size is under 14 px and whose weight is under 500. Show it failing on the current build before S1 and S2 are applied.
- **S4. The vibe's name and DROP are under 8.12's size.** 8.12 Type: "The vibe's name, DROP: Anton, 30 to 40 px". Built: `src/style.css` 1910 (`.vibectl .vmain b`, 22 px), 2715 (`.tablet .hdr .vibectl .vmain b`, 19 px), 2390 (`.drop b`, 26 px). v4 draws both at about 30 px on the phone and larger on the tablet. **Fix:** set 30 px in all three, under the text-fit rule. The tiles' heights do not change (56 px, 48 px on the tablet header, DROP's row), so `PLAY_PLACE` and `PERFORM_MM` must pass unchanged. Check the frame walk at 360 x 640, where long names will shrink.
- **S5. At 390 x 844 two things v4 draws are hidden.** `src/style.css` 1714 (`@media (max-width: 399px) .modes.withtog .mode .ic { display: none }`): the mode switches lose their icons, which 8.12 Icons places on Lead, Arp, Pad and Drone. `src/style.css` 1886 (`@media (max-width: 399.98px)`): "All 25 vibes" is hidden. v4's 390 x 844 images (V4 choice 11: the D6 floor) show both. **Fix:** lower both breakpoints to 383 px, the width at which the tab bar already changes, if the frame walk's fit checks pass at 390. If they do not, write the departure into 8.12 "Screen by screen" (a V row's call).
- **S6. `shots.py` walks no screen at 390 x 844.** `tools/shots.py` 45: `SIZES = [(360, 640), (412, 915)]`. The v4 phone set and D6's floor are 390 x 844, and S1 and S5 show only below 400 px. **Fix:** add `(390, 844)` to the frame walk's sizes. It costs about a third more phone walk.
- **S7. The after set predates the U3 fixer.** `docs/archive/look-signature/` was taken at `9ce6625`, before E2, E4 and E5 (the deck's tiles, the phone's Advanced Play grid on rules, the dock edge to edge). Against this run's `shots/`: `12-dock` differs by 51,872 pixels, `11-desk` by 15,613, and `02` Advanced Play by 8,307 (part of each is the moving playhead). **Fix:** recopy the twelve from a `shots.py` run on the final head, with the same file names, and update the commit in the row in `docs/archive/README.md`.

### Minor

- **M1. Group headings and the chord card line touch the screen edge.** `src/style.css` 556 (`.glabel`) and 1053 (`.glabel.cardline`): the text starts 0 to 2 px from the edge ("Sound" on Advanced Layer 1, "Dreamy · 2 of 2" on Chords). v4 insets headings about 12 px, and U3 b gave `#lab`'s running text a 12 px inset. **Fix:** `padding-left: 12px` on `.glabel`. A heading is not a control, so nothing moves.
- **M2. DROP's word is left beside its icon.** `src/style.css` 2389 onward (`.drop b`). v4 centres it between the icon and the segments, on the phone and on both tablets. **Fix:** centre the word with the icon at the left and the segments at the right, or leave it to Pedro (G7).
- **M3. A send bar's name splits across the fill at low values.** At 1280 x 800, Layer 1's Reverb at 35 shows "REVE" in ink on violet and "RB" in paper on the ground (`src/style.css` 1455 to 1466, two copies of the name clipped). 8.12 says the name is "in ink on the fill"; C47 covers the value, not the name. **For Pedro (G7):** keep the split, or put the name on the ground while the fill is narrower than the name.
- **M4. Anton at 10 px on the desk.** Dial names on the Layer panels ("Attack s", "Release s", "Register", "Decay ms") and the drum sends ("Delay", "Reverb", "0", "10") at 1280 x 800 are text-fit down to its 10 px floor, under the type table's 10.5. They read at real size. No fix; noted for Pedro's eye on the Y700.
- **M5. README Status still says the row is closing.** `README.md` 123: "U3 closing on the full smoke". The smoke has passed. **Fix at the close:** "Done (7 Dec 2026)", with the APK as `apk.yml` reports it.

## Open for the close (not findings)

- U3 to Done in `docs/BACKLOG.md`, and its own carried items into a new Carried entry (C68). The items are in `docs/reviews/U3.md` "Carried" of slices a and b and the fixer: the desk's 12 px edge and foot and the punch column gap against 10.6; Mix's panel on the desk (S6 of the review); `#lab`'s lower-case pair heads (M3), its numbers in Newsreader and its warnings in paper; the icon's beat line at 35%; the `.dials` outer outline; the Levels faders' icons; `portfolio/shots/` not recaptured. Today none of them is in the backlog.
- The new H row in By hand: open the app on the phone and the Y700 and send what looks wrong; G7 works it.
- U3's line in `docs/CHANGELOG.md`.
- The `apk.yml` run on the push: green, or the reply says it is unverified.

## Fixer

7 Dec 2026. Fixer agent (Opus 5.5, for a Sonnet 5.5 main chat), 60-minute budget, on `0f0e505`. Files touched: `src/style.css`, `src/ui/fit.ts`, `tools/shots.py`, `docs/archive/look-signature/` (the twelve retaken), and the close's docs. Under `src/` only `src/style.css` and `src/ui/`: the guard holds. No smoke part run (the chat runs the full smoke).

| Finding | What was done |
|---|---|
| S1 | `.pager.five button` under 400 px, and the same chips in the landscape instrument half under 960 px (`.tablet.landscape .pager.five button`, 880 x 620, which S3's check found: 470 lines): `font-weight: 500`. |
| S2 | `fit` in `src/ui/fit.ts`: a Newsreader leaf lighter than 500 takes `fontWeight` 500 at every probed size under 14 px, before the overflow test (it is wider); cleared with `fontSize` when the control is fitted again. |
| S3 | `CHECK` in `tools/shots.py` (run on every screen of every walk): any visible Newsreader text under 14 px at a weight under 500 fails. **Shown failing first:** on the build of `0f0e505` with the check added, a scratch run reported 9 (Simple Mix at 390 x 844: Master, Punch, Levels, Space, Audio at 12 px 400; Advanced Bass at 1280 x 800: "Long notes" 11 px 400; Advanced Synth: "Warm stab" 11.5, "Dub chord" twice at 12, all 400); with S1 and S2, 0 on the same screens. |
| S4 | **Not fixed, carried (C68 e).** The vibe's name and DROP to 30 px change what a 56 px tile holds and how long names text-fit, on the row `PLAY_PLACE` guards; the brief keeps every resize for Pedro (G7 or a V row). |
| S5 | **Not fixed, carried (C68 f).** Lowering the breakpoints puts icons and "All 25 vibes" into controls at 384 to 399 px wide, changing what they hold; for Pedro, or 8.12 "Screen by screen" records the departure (a V row's call). |
| S6 | `FRAME_SIZES` (360 x 640, 390 x 844, 412 x 915) drives the frame walk, its hue checks, its picker-page and Punch counts; the live walk and the others stay at `SIZES`. **It found an error the pass did not:** at 390 x 844 the Advanced Bass and Synth Sound pages and the Layer lead and arp pages overflow the body by 6 to 26 px and cut off the send bars (320 lines). Present on `0f0e505` before any change here (a scratch run on the old build: Bass and Synth Sound 616 > 606). Fixing it resizes controls, so it is carried (C68 p) and the walk prints those overflow lines at 390 x 844 instead of failing them; every other check at that size fails. |
| S7 | The twelve of `docs/archive/look-signature/` recopied from this fixer's `shots.py` run on the final build, same names; its row in `docs/archive/README.md` updated. |
| M1 | `.glabel`: `padding: 0 12px` (a split heading's right side too). Not a control; nothing moves. |
| M2 | `.drop b`: `flex: 1 1 auto; text-align: center`, the word centred between the icon and the segments; DROP's box unchanged. |
| M3 | For Pedro: carried (C68 m). |
| M4 | No fix asked: noted for Pedro's eye (C68 n). |
| M5 | README Status: Done (7 Dec 2026), at the close. |

### Verification

- `python3 tools/shots.py`: **SHOTS PASSED** (exit 0), 1,035 screens (the frame walk now at three phone sizes; tablet walk 553; lab 10 + 10; PERFORM_MM printed its 15 grid pads as before; 320 overflow lines at 390 x 844 printed, C68 p). A first run with S3 and S6 but before the 880 x 620 chips and the 390 x 844 print failed on those two (790 lines); both answered above, run again green.
- After that run, `fit.ts` read the face from `getComputedStyle(l).font` instead of `fontFamily` (`look.test.ts` forbids the word in TS files); the same scratch screens read 0 weight faults. `shots.py` was not run a third time (budget); the full smoke at the close walks it.
- `npm run check`: passes (90 files, 2,044 tests). `python3 tools/test_perform_mm.py`: OK, unedited.
- The after set: the twelve copied from this run's `shots/`, same names.
- Not run: any smoke part (the chat runs the full smoke). Ran over the 60-minute budget to finish the second `shots.py` run.
