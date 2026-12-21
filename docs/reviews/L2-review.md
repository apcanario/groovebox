# L2 review: every other phone screen and state, look 6

Reviewer, 21 Dec 2026, Opus 5.5, fresh agent that did not see the build. Base 1d836a0 (commit before the row's first slice), HEAD a74954c, commit before L1 abf68aa. Read: `CLAUDE.md`, `docs/RUN.md` 3, 4b (with "Look rows"), 4c; spec 8.13 and 8.12; the rules of bundles 22 to 24 and row L2 in `docs/BACKLOG.md`; Carried C70 and C71; `docs/reviews/L2.md`.

## Runs

| Run | Result |
|---|---|
| `npm run check` | passes (the look-6 use tests in `look6.test.ts` included; they run at 412 x 915 only, see E2) |
| `python3 tools/shots.py` (look 3, owed on HEAD) | SHOTS PASSED (PLAY_PLACE and PLAY_OVERLAP included) |
| `python3 tools/shots.py --look 6` | no failure at 412 x 915 or 390 x 844, PLAY_PLACE and PLAY_OVERLAP included; 4131 lines (as the builders'), all at 360 x 640 (497), the tablet sizes and the tablet harmony pads (L3, C70). The run exits 1 on those, by design until L3 |
| `python3 tools/look6use.py dist` (412 x 915) | passes (run inside `check`) |
| `python3 tools/look6use.py dist --size 390x844` (owed) | **fails**: areas, `advanced-layer1: div.sends and div.secs: -22.0 px` (E1); pressable 0, chosen 0, room 0; areasBody 106 (not counted, see S5) |
| `python3 tools/look6states.py dist` | passes: 51 states seen (17 x moving, Still switch, reduce-motion), every list empty; the "editing" state is not editing (E3) |
| `git diff abf68aa..HEAD -- src/style.css` | empty |
| Guard `git diff --name-only 1d836a0..HEAD -- src index.html` | `src/look6.css`, `src/ui/look6.test.ts`, `src/ui/tabs/PlayTab.tsx`: all `src/look6.css` or under `src/ui/`; passes |
| Controls under 48 px (reviewer script, every page of Play, Chords, Drums, Bass, Synth, Mix, both modes, at 412 x 915 and 390 x 844) | none |
| Base comparison: `look6use.py --size 390x844` on a build of 1d836a0 | the same -22 px on Advanced Layer 1 (so E1 is from L1b), plus the other failures listed there, which L2 fixed (meter, harmony stops, chord cards, songs, steps, the grid's heading row, the room of Drums Steps, Bass and Synth Sound) |


## Test-script changes: fair rule or loosening

| Change | Verdict |
|---|---|
| `look6use.py`: with a sheet or picker open (`role=dialog`), the three tests read the dialog alone | Fair. What is behind the shade cannot be pressed; the dialog's own keys, chosen items and groups are all still tested |
| `look6use.py`: `CTRL` takes `[role=group]:not(:has(button))`; a group of buttons is checked button by button | Fair. Every chip of the group is still tested; the XY pad stays one control |
| `look6use.py`: `.hlanes` skipped by pressable and chosen | Fair. 8.13 names the harmony pad a window a finger moves in, as the XY pad |
| `look6use.py`: `boxOf` counts `.meter`, `.hstrip`, `.colhead` as what a block draws | Fair. They are drawn windows and a drawn heading |
| `look6use.py`: walks Chords, Drums, Bass, Synth, Mix (every page), the sheets and pickers; `PLAYING_COLUMN`; `ROOM_INST`; `--size` | Fair, stricter. But the new screens' block gaps inside a tab body land in `areasBody`, which is not counted: a widening of C70 (Layer only) to every instrument tab and Mix without a Carried line (S5). `ROOM` still reads only Advanced Layer's Sound page, which is how E1 got past it |
| `look6use.py`: `ROOM_INST` holds an instrument tab's XY pad to 96 px (the CSS floor came down from look 3's 120) | A size change of a control the bundle rule does not name (S2); fair as a test |
| `PLAYING_COLUMN` | Would fail if the bar or the teal heading were removed: a real test. It reads computed style, so it passes where the bar cannot be seen (teal on the teal bass cell, S1) |
| `shots.py`: `PLAY_OVERLAP` beside `PLAY_PLACE` (unchanged) | Fair, stricter |
| `look6.test.ts`: the scope test skips an `@media` prelude | Fair. The prelude is not a selector; every rule inside is still matched and checked |
| `look6states.py` (new) | Fair checks, but its "editing" state is not editing (E3), and it runs in neither `check` nor the smoke (S4) |

## Side by side (RUN 4b, look rows)

At 412 x 915, look 6, device scale 2, beside the nearest JPEG at 2x, in `docs/archive/look-v6-L2/`:

| Picture | Nearest JPEG (no JPEG draws these screens) |
|---|---|
| `reviewer-simple-mix.png` | `groovebox-v6-phone-2-advanced-layer.jpg` (sub-tabs, dials, keys on the body) |
| `reviewer-advanced-bass-sound.png` | `groovebox-v6-phone-2-advanced-layer.jpg` |
| `reviewer-vibe-picker.png` | `groovebox-v6-phone-1-simple-play.jpg` |
| `reviewer-advanced-play-grid.png` | `groovebox-v6-phone-1-simple-play.jpg` |
| `reviewer-advanced-cell-queued.png` | `groovebox-v6-phone-1-simple-play.jpg` |
| `reviewer-simple-play-drop-build.png` | `groovebox-v6-phone-1-simple-play.jpg` (the DROP caught one bar into its build) |
| `reviewer-simple-play-drop-on.png` | `groovebox-v6-phone-1-simple-play.jpg` |
| `reviewer-advanced-editing.png` | `groovebox-v6-phone-1-simple-play.jpg` (Advanced, section C "Edit without playing") |
| Advanced Layer 1 at 390 x 844 | not committed (a reviewer probe outside the side-by-side set); described in E1 |

The builders' 61 side-by-sides (`builder-a-*`, `builder-b-*`, `builder-c-*`) were looked at too; their difference tables are sound except where a finding below says otherwise.

### Differences found by the reviewer

| # | Screen | Difference | Closes as |
|---|---|---|---|
| 1 | Mix | The master meter's reading (`--wtx`) and "master" (`--wmut`) sit on its teal fill (teal at 55% over the window): 8.13 "Text on a colour fill is ink, never white"; "master" on the fill is well under 4.5 to 1 | S3 |
| 2 | Mix | The orange peak line runs through "dB" | content, not style (the builder's row 19): the line moves with the level |
| 3 | Mix | "Open" capitalised | content, not style: C71 leaves word values open |
| 4 | Mix, Bass | Much body under the dials; dials in two rows (Mix 2 x 2, Bass 2 x 3) where the JPEG draws one row of five | content, not style: parameter count, no control moves |
| 5 | Bass Sound | Strip has no harmony tile; sections named, not "4 bars"; On key where the JPEG has back and new idea | content, not style (builder slice a, 15 and 16) |
| 6 | Bass Sound | Sends at 0: the graphite fill is empty, the thumb at the left | content, not style: the value |
| 7 | Vibe picker | Tile names 800 with tight spacing (`src/style.css` `.vibe`, no look-6 rule); 8.13 Type: key labels 500, 700 only when chosen | S6 |
| 8 | Vibe picker | Each tile's family edge is an inset `box-shadow` (style.css); 8.13 "No shadow"; the look-6 scope test cannot see it because it lives in style.css | M1 |
| 9 | Vibe picker | Title "Vibes" 800, capital | M2 |
| 10 | Vibe picker | No tile filled | content, not style: a new jam from the keeper has no vibe ("pick a vibe") |
| 11 | Advanced Play grid | The teal bar on the playing column: unseen on the teal bass cell, faint against coral, purple and yellow at 1x | S1 |
| 12 | Advanced Play grid | Cells shorter (the heading row) | S2 |
| 13 | Advanced Play grid | No vibe control and no lanes | content, not style: the Advanced layout (look 3 the same) |
| 14 | Advanced Play grid | The heading row repeats the strip's letters | content, not style: 8.13 asks for the heading; it is `aria-hidden` and not pressable, the strip takes the taps |
| 15 | Queued cell | Hatch frame in the instrument's colour round a key; no "next bar" words | content, not style: a grid cell carries no text in either look |
| 16 | DROP build | The word "drop" and the count sit on the marching hatch, ink on orange and key stripes, hard to read mid-build | M3 |
| 17 | Editing (Advanced) | C: key with a 2 px yellow outline and "editing"; nothing in the grid's column C shows it | matches 8.13 (the grid column has no editing sign in 8.13 or look 3); the look is right, the test is missing (E3) |
| 19 | DROP on | Orange, four ink LEDs, no band; the JPEG draws DROP off (dark orange LEDs) | matches 8.13 (States and Motion) |
| 18 | Every Play picture | "pick a vibe", four lit beat lights at beat 4 | content, not style |

## Use questions (reviewer, from the look-6 pictures)

| Screen | What can be pressed | Where each group ends | What is on, playing or queued |
|---|---|---|---|
| Simple Mix | Header keys and switch; the five sub-tabs (text tabs on a hairline); four dial caps with their words; strip, transport, tab bar | Meter window, sub-tab hairline, dials, strip: body between each (meter to sub-tabs only 6 px, S5) | Sub-tab "master" 700 with the orange marker; B playing teal; the level by the meter's fill |
| Advanced Bass, Sound | On, the five patch chips, six dial caps, the XY pad (a window with a dot), two slider thumbs, sub-tabs | Title row, lane window, sub-tab row, chips, dials, XY pad, sends, strip | On teal; "round" chosen teal (bass's colour); sub-tab "sound" 700 with marker; the lane plays (playhead) |
| Vibe picker | Surprise me; 25 tiles (keys with a family edge) | Title row, top group, "More vibes", other vibes: body between | The vibe playing is filled in its colour (none in a new jam) |
| Advanced Play grid | Row heads, 20 cells (key off, colour on), DROP, Morph, harmony, strip, transport, tab bar; the heading row is text, not pressable | Heading row, grid, DROP row, strip, transport, tab bar | Playing column: teal heading (clear) and the teal bar (S1: unseen on bass, faint on the rest); B playing teal in the strip |
| Queued cell | As the grid | As the grid | The cell queued: hatch frame in synth blue round a key |
| DROP build and on | As Play; DROP stays pressable | As Play | Build: orange hatch filling from the left, the bars left and the LEDs; on: orange, four LEDs lit |
| Editing (Advanced) | As the grid | As the grid | B playing teal; C editing: yellow outline and "editing" |
| Advanced Layer 1 at 390 x 844 (Lead, Pulse, notes page) | **No clear answer**: the sends are scrolled under the strip and the XY pad is cut through its dot | **No clear answer**: the XY pad runs into the strip with no body between | Lead, pulse, On, notes clear |

The last row is E1.

## Findings

### Errors

- **E1. Advanced Layer 1 overflows at 390 x 844; L2's first Done-when line is false at a phone size `shots.py` walks.** `tools/look6use.py --size 390x844`: `advanced-layer1: div.sends and div.secs: -22.0 px`. Measured (new song from `BAG_SEED`, Lead in the Pulse style, six sub-tabs): notes and feel pages 617 px of content in a 583 px body, mod 601; the body scrolls, the XY pad is cut through its dot by the strip and the sends are out of sight. Sound, pulse and fx fit, but their sends end on the strip's top edge (sends bottom 639 px, strip top 639 px: no body between, not 12). The same on the build of 1d836a0, so it came with L1b, but the row's Done-when ("the three use tests ... pass on every phone screen `shots.py` walks", which walks 390 x 844) is not true until it is fixed. `ROOM` (`tools/look6use.py` about line 264 and its walk about 437 to 444) reads only the Advanced Layer's Sound page, so no check saw it. Fix: in `src/look6.css`, on a phone under 412 px wide (or under about 860 px tall), let the Advanced Layer pages of six sub-tabs fit: the XY pad to its 96 px floor on every page, as the Sound page already has, then if needed the dial block of the notes and feel pages to 88 px rows; make `ROOM` walk every page of Advanced Layer 1 and 2 (`each_page`) and a Lead in the Pulse style. If it cannot fit without a control shrinking, record it in C70 for Pedro, with the picture, and say so in the Done-when.
- **E2. The "(tested)" use-test line has no test at 390 x 844.** `src/ui/look6.test.ts` line 180 runs `tools/look6use.py` at 412 x 915 only; the Done-when covers every phone screen `shots.py` walks (412 x 915 and 390 x 844). E1 shows a failure the check does not see. Fix: in `look6.test.ts` run `look6use.py` a second time with `--size 390x844` and merge the lists (the room walk need not run twice: or add a `--no-room` flag), so `check` fails at either size.
- **E3. The editing state is not tested.** `tools/look6states.py` lines 212 to 216 yield "editing" after tapping section C in Simple while stopped; that makes C the section to play (teal), not editing, and `SIGNS` never meets a `.sec.edit`. Slice c names "editing" and the Done-when says every state reads with motion off (tested). The reviewer checked it by hand: Advanced, hold C, "Edit without playing": `.sec.edit`, a 2 px yellow outline, "editing", unchanged 0.4 s apart with the Still switch (`reviewer-advanced-editing.png`). The look is right; the test is missing. Fix: in `states()`, replace the last step with Advanced Play, a long press on `[data-strip="2"]`, `#section-edit`, `#section-close`, then yield "editing"; make `SIGNS` fail when the state named "editing" shows no `.sec.edit` with a yellow outline. Rename the picture `builder-c-editing.png` to `builder-c-stopped-tapped.png` or retake it.

### Should-fix

- **S1. The playing column's teal bar cannot be seen on a teal cell, and is faint on the others** (`reviewer-advanced-play-grid.png`; `src/look6.css` 655 to 672). 8.13's sentence is met in the computed style, and the teal heading answers "what is playing", but "shown in the picture" (Done-when) holds only for the heading. The builder recorded it as B1 but it is not in Carried. Fix: carry B1 in C71 for H14 with the picture; no other colour is invented.
- **S2. Two control size changes the bundle rule does not allow are not carried for Pedro.** (a) The Advanced grid's cells are shorter by the heading row's 24 px plus a 6 px gap over five rows (`src/look6.css` 1488 to 1490); 8.13 asks for the heading, the bundle rule says no control changes size: a conflict between the two, recorded only as row 18 and case B1 of `L2.md`. (b) The XY pad's floor on an instrument tab came down from 120 to 96 px (slice a, row 12). Fix: add both to Carried (C71) as the row's size exceptions, for Pedro's veto at H14, with the measured sizes (the reviewer measured cells 102 px tall at 412 x 915).
- **S3. The master meter puts light text on its teal fill** (`src/look6.css` 1572 to 1587; the fill is `src/style.css` `.meter .fill`, teal at 0.55). 8.13: text on a colour fill is ink; `--wmut` on that fill is far under 4.5 to 1. Fix, look 6 only: draw the fill as a bar along the window's foot (for example `.meter .fill { top: auto; height: 6px; opacity: 1 }`) so the words stay on `--win`; or set the words in ink where they sit on the fill. No size changes.
- **S4. `tools/look6states.py` runs in neither `check` nor the smoke.** The Done-when's motion-off line is "tested as `dropcheck.py`'s motion-off check does today"; that one runs inside the smoke. Fix: run `look6states.py` from `src/ui/look6.test.ts` as `look6use.py` is (it takes about 2 minutes), or from `shots.py --look 6`, so a regression fails a script the close runs.
- **S5. Block gaps inside the new tab bodies are not counted, and not carried.** `areasBody` now holds 106 lines at 390 x 844 (the reviewer's run shows the same gaps at 412 x 915 on Mix and Bass) for Chords, Drums, Bass, Synth and Mix (meter to sub-tabs 6 px, sub-tabs to page 7 px, lane, XY pad, sends 6 px). C70 names only the Layer tabs. On Mix the meter (a window) and the sub-tab row are different groups by 8.13's own words. Fix: on Mix and the instrument tabs give the meter and the sub-tab row the 12 px group gap where the page fits (the use and room tests will say where it does not), and widen C70's text to every tab body the gap is not met in, with the counts.
- **S6. Vibe picker tiles are 800** (`src/style.css` `.vibe`, about line 1817; no look-6 rule). 8.13 Type: key labels 500, 700 for the chosen. Fix: `src/look6.css`: `:root[data-look="6"] .vibe { font-weight: 500; letter-spacing: 0 }` and `.vibe.on { font-weight: 700 }`; the same for the borrowing picker's tiles.

### Minor

- **M1. The vibe tiles' family edge is an inset `box-shadow`** (`src/style.css` `.vibe`). 8.13: no shadow. Fix: in look 6 draw the 4 px edge as a `::before` bar or a `border-left` in `--c`, `box-shadow: none`.
- **M2. Sheet titles ("Vibes", the Songs and section sheets) are 800**; 8.13 sets a title at 600 (the Layer tab's name). Fix: `src/look6.css`, sheet `h2` 600. The words stay as they are (sentence case, not labels).
- **M3. DROP's word and count are hard to read on the marching hatch during the build** (`reviewer-simple-play-drop-build.png`). 8.13 does not say how the word sits on the hatch; record it in `L2.md` as a case for Pedro (H14), no look invented.
- **M4. Advanced Chords shows no sign of the step playing** (look 3 neither). For "what is playing" on that page the answer is the strip only. Record as a case for Pedro; not a reskin fix.
- **M5. `L2.md` does not say how Pedro's notes were met.** The Done-when has "Pedro's notes are each fixed or answered"; they were worked by L1b (`docs/reviews/L1b-notes.md`). Fix: one line in `L2.md` saying so, or listing any note left for L2.

## Done-when, line by line

| Line | True on HEAD? |
|---|---|
| Use tests pass on every phone screen `shots.py` walks in look 6 (tested) | No: fails at 390 x 844 (E1); tested only at 412 (E2) |
| Advanced grid's playing column: teal bar on each cell and teal heading (tested, shown in the picture) | Tested (`PLAYING_COLUMN`); the heading shows; the bar does not show on teal (S1) |
| With motion off every state reads by fill, bar and hatch (tested in look 6) | True for 16 states and for editing by hand; editing not tested (E3); the test is outside `check` and smoke (S4) |
| Review file answers the use questions for every screen; player repeats them | Builders' and this file answer them; one screen has no clear answer (E1). Player: at the bundle close |
| Pedro's notes each fixed or answered | Answered by L1b; not stated in `L2.md` (M5) |
| Look 3 unchanged (empty diff, shown) | True |
| `check`, `shots.py` in both looks, smoke part `core` | `check` passes; `shots.py` look 3 passes; look 6: see Runs; `core` is the close's |

## Verdict

**Fix.** 3 errors, 6 should-fix, 5 minor. The look itself holds on the screens of the row at 412 x 915; the errors are a pre-existing overflow at 390 x 844 that the row's Done-when now covers, and two "(tested)" lines whose tests do not reach what they claim.
