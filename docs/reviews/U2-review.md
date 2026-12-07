# U2 review

7 Dec 2026. Fresh Opus 5.5 reviewer (for a Sonnet 5.5 main chat), had not seen the build. Reviewed `git diff 772a114..HEAD` (`89afd26` to `07cfe43`, eight commits) against `CLAUDE.md`, spec 8.12 (all of it, "Screen by screen" above all), `docs/design/SIGNATURE-UI.md`, `docs/reviews/V4.md`, `docs/RUN.md` 3 and 4c, `docs/reviews/U1.md`, `docs/reviews/U1-review.md`, `docs/reviews/U2.md`, C66 and row U2 with "Rules for the three rows". No source file changed.

## What was run

- `npm run check` at `07cfe43`: passes (90 files, 2,041 tests, 27 expected fail, 243 skipped; build and offline check clean).
- `python3 tools/smoke.py dist --part drop-1` once, on the build `check` made, alone: see "drop-1" at the end.
- `tools/shots.py`: not run by this reviewer. `drop-1` held the machine for the window in which a shots run had to start (minute 20), and the rule is one heavy job at a time. The screens read are `/tmp/shots-c`, the slice (c) builder's run at `aa4287a` (finished 05:21, `SHOTS PASSED`, 893 screens). `aa4287a..07cfe43` changes only `docs/reviews/U2.md`, so those screens are HEAD's source.
- Path guard: `git diff --name-only 772a114..HEAD -- src` lists only `src/style.css` and files under `src/ui/`. Nothing under `src/engine/`, `src/music/`, `src/data/` or `src/styles/` changed.
- `PLAY_PLACE`: its body is unchanged (the shots.py diff deletes one line, in `PICKER_READ`); the builders' runs pass it.

## Done-when, line by line

| Line | True? | Would its test fail if the line were false? |
|---|---|---|
| Instrument tabs: every element that carries a hue carries that instrument's hue and no other (tested) | True as worded | Yes for a foreign hue (`TAB_HUES`, all fourteen mode-tab pairs required). It cannot see a hue that is missing, though: the tabs' dials are paper (E1) and the test passes. |
| Chords, Mix (Levels aside), picker, Songs, harmony pad: no hue but pistachio for playing and red for the vibe control and transport (tested) | True | Yes (`TAB_HUES`, `PLAY_HUES`, `SHEET_LOOK` with `SHEET_SEEN`) |
| The four section states and three instrument states as 8.12's table (tested; shown in the next-bar screens) | Not shown | **No** (E4) |
| DROP's and Morph's top edges where they were (`PLAY_PLACE`, unchanged) | True | Yes, unchanged |
| A sheet covers the viewport; no opacity between 0 and 1 behind or in it but disabled content at 0.55 (tested) | True for the five sheets the walks open | Yes for those five; the take sheet is never opened (S6) |
| The picker fits 25 tiles at 360 x 640, every tile 48 px (the walk's picker check, unchanged) | True | Yes. The check is not word for word unchanged (M1). |
| Motion off: no computed style changes a beat apart but the playhead and beat marks (tested) | Not shown for the hatch | **No** for the hatch (E5). It has teeth elsewhere: it found Morph's turning icon. |
| `tools/shots.py` passes; the reviewer compares every phone screenshot with `v4` | Passes at `aa4287a` (builder's run) | The comparison is below. No 390 x 844 screens exist (M2). |
| `check`, `shots.py` and the smoke part `core` pass | `check` passes; `core` is the close's | n/a |

## The phone screens against `v4`

Read at 412 x 915 and 360 x 640 (`/tmp/shots-c`, `aa4287a`). There is no 390 x 844 screenshot in any builder's set (M2). Differences are listed per screen. "Carried" means U2.md carries it.

**Simple Play** (v4 phone 1)
- Instrument names are 19 px (`.tile b`). v4 and the type table want 22 to 30 px. Not carried (S4).
- There is an ink band between the lanes and DROP's row, and another between DROP's row and the strip. v4 has rules only. Carried, and justified by `PLAY_PLACE`.
- Morph's tile is narrower and its name smaller than in v4. That is the layout kept, as 8.12 says it should be. Not a finding.
- No vibe is loaded, so the name tile reads "PICK A VIBE" on the ground. That is a different state from v4, not a difference.
- The section sub-labels read "WWW…", the walk's long-name song. Not a finding.

**Advanced Play**: v4 has no image for this screen. It matches 8.12's line. The grid's gaps are ink, not paper rules (carried).

**Harmony pad**
- "Now" is pistachio and "Next" is on the ground. Lanes sit on rules, the mood in use is paper, the mood-less stop shows a dash at 55%, and Bass is at 55%. All as 8.12 says.
- The chord reads "AM" for A minor: the chord name is in Anton capitals (S7).
- Mood names are Anton capitals (carried, for Pedro).

**Simple Layer 1** (v4 phone 2)
- The dials' arcs are paper. v4 draws them violet (E1).
- "LAYER 1" is violet text on the ground. v4 has a paper name (E2).
- "B · WWW" is in Anton capitals. v4 has Newsreader "B · Groove" (E2).
- There are no paper rules between the dials or between groups, and the group headings are not 20 px rows (E6).
- The XY readout "80 · 20" is paper. v4 has it violet (S1).
- Lead, Arp, Pad and Drone have no visible rules between them. v4 has rules. The cause is the same as E6.

**Advanced Layer 1** (v4 phone 3): the same as Simple Layer 1 for the dials, name, sub-label, readout and rules. The send bars and page chips match v4.

**Drums, Bass, Synth, Layer 2**: the same dial (paper arcs), name (hue text), sub-label and rule differences as Layer 1.

**Chords, Simple**
- The playing card is pistachio with ink blocks and "Playing", and the other cards have paper blocks. As 8.12 says.
- "WARM · 1 OF 10" is in Anton capitals. A hint is Newsreader 500 (M5).
- Lower, More chords and Higher are Anton (recorded for Pedro).

**Chords, Advanced**
- The progression row's chords are all paper, the picked one included. None is pistachio for the chord sounding now (E3).
- Chord names ("AM", "BDIM") are Anton capitals. 8.12 says Newsreader (E3).

**Mix, Levels**: dials are in each instrument's hue with no icons, and the master meter is paper. Its "DB" unit is Anton capitals (M6).

**Vibe picker**
- The red band, ground tiles and rules match 8.12.
- Signature is the same size as the other tiles. 8.12 asks for 22 px against 17 (S5).

**Songs**: the paper band, ground rows, the open song paper and Newsreader names match 8.12. The menu's gaps are not rules (carried, for Pedro, and justified: it is a size change).

**Effect picker**: the salmon band and the chosen effect salmon on paper rules match 8.12.

**DROP build** (Ambient): the hatch and the paper fill are as 8.12 says. "DROP" and the count are hard to read over the hatch (carried to Pedro, M3).

## Findings

### Errors

**E1. Dials on the instrument tabs are paper, not the instrument's hue.**
- Where: `src/ui/logic.ts:375` (`MACRO_COLOR`, every macro `var(--paper)`), used by `src/ui/tabs/SimpleTab.tsx:36`. Also the lead dials' `d.color` (`src/ui/tabs/lead.tsx:52`, from the same tables) and every other Simple and Advanced instrument dial whose colour comes from a table U1 set to paper.
- Rule broken: spec 8.12 Colours ("every control on an instrument's tab … its dials") and Dials ("the value as an 11 px square-cut arc in the instrument's hue (in paper on the Mix tab's own dials)"). v4 phones 2 and 3 draw them in the hue.
- Seen on every instrument tab at 412 x 915. U2 (b) owned these screens and neither did this nor carried it.
- Fix: give every dial on an instrument tab or panel `INST_COLOR[inst]` (or `var(--c)`). Keep paper only for the Mix tab's own dials and Morph's.
- Add to `TAB_HUES` (`tools/shots.py`, about line 560): on an instrument tab, every `.dial .arc` stroke must be the tab's hue. The present test only rejects foreign hues, so it passes paper.

**E2. The instrument tab's title is in the hue on the ground, and its sub-label is in Anton capitals.**
- Where: `src/ui/tabs/InstrumentTab.tsx:148` (`<em style={{ color: INST_COLOR[inst] }}>`) and `src/style.css:527-533` (`.head .sub`, Anton, uppercase).
- Rule broken: 8.12 Colours ("Text in a hue on the ground is allowed for one thing: … the XY pad's readout") and Type (a section's name under an instrument is a sub-label: Newsreader 500). v4 phones 2 and 3 show a paper "LAYER 1" and Newsreader "B · Groove".
- `TAB_HUES` lets an instrument's hue through on text and fill alike, so it passes this.
- Fix: no inline colour on `.head em` (it inherits paper). Make `.head .sub` Newsreader 500, sentence case, no `text-transform`. In `TAB_HUES`, allow the hue as text only on `.xy .rv`.

**E3. Advanced Chords' progression row.**
- Where: `src/style.css:1001-1013` (`.step` and `.step.on` are both paper on ink text) and `src/ui/tabs/ChordsTab.tsx:146` (no class for the chord sounding now).
- What is wrong: the chord picked for editing cannot be told from the others, and no chord is pistachio. The chord names under the numerals are Anton capitals (`src/style.css:983-989`, `.degree span, .step span`), so "Am" reads "AM" and "Bdim" reads "BDIM".
- Rule broken: 8.12 "Chords, Advanced": "the numeral in Anton, the chord's name in Newsreader under it. In the progression row the chord sounding now is pistachio and the chord picked for editing is paper."
- Fix:
  - `.step` becomes a ground tile with paper text, and `.step.on` paper with ink.
  - Add a `playing` class for the chord the engine is sounding now (read in `src/ui/`, no engine change). It fills pistachio with ink.
  - The chord name becomes Newsreader 500 with no `text-transform`.
  - `TAB_HUES` on `advanced-chords-chords` asserts the picked step is paper, the sounding step is pistachio, and the rest are ink.

**E4. Done-when "the four section states and the three instrument states … (tested …; shown in `tools/shots.py`'s next-bar screens)": its test would not fail if the line were false.**
- `PLAY_HUES` has the state checks (`tools/shots.py`, about lines 430-445), but on the phone it only meets what the frame walk shows: a playing section, off sections, and on and off tiles and cells.
- The next-bar screens are tablet only (`tools/shots.py:2469` and `:2484`, labels without `-play`, sizes not in `SIZES`), and `play_hues` runs only on phone `-play` labels (`tools/shots.py:964`).
- So a queued section, an editing section, a queued Simple tile and a queued Advanced cell are never checked on a phone, and nothing requires them, unlike DROP's `PLAY_DROP_WANT`.
- U2.md marks the line "Yes for the states the walks meet", which hides this.
- Fix:
  - In the phone frame walk, at 412 x 915 in both modes, queue a Simple tile, an Advanced cell and the next section, and run `PLAY_HUES` before the bar line.
  - Set a section to "Edit without playing" and run it again.
  - Collect every state met in a `PLAY_STATE_SEEN` set and fail the run if any of the seven states is missing, as for DROP.

**E5. Done-when "with motion off, no computed style changes between two frames a beat apart …": its test would not fail for the hatch.**
- `walk_still` (`tools/shots.py:2234-2290`) compares Simple Play, Advanced Play and Simple Layer 1, with nothing queued and DROP at rest.
- 8.12 Motion says what motion off must stop: "the hatch stands still". No compared frame holds a hatch: no queued tile or section, DROP neither armed nor in build or wind-down. If `.still` stopped stilling the hatch, the walk would pass.
- Fix: before the second Simple Play comparison, queue a tile and press DROP so that it is in build. Compare the two frames there, and fail if no compared frame held a `repeating-linear-gradient`.

**E6. The 20 px group headings and the paper rules on `.dials` and between groups were carried to U3. That is not justified.**
- C66 gives them to U2 (b) by name ("U2 (b): group headings at 20 px with the paper rules on `.dials` and between groups"). Row U2's first line is "each screen to its line of spec 8.12 … and to the `v4` phone images".
- The reason recorded is the slice's hour, not a conflict: U2.md (b), Carried, first item.
- U3's row text and Done-when say nothing about phone group headings ("U3 owns the same at the tablet sizes" was C66's split). Carried this way, the item is likely to be lost.
- Every instrument tab shows the difference against v4 phones 2 and 3: tiles on ink, no visible rules, 14 px headings.
- Fix:
  - In U2's fixer, give back the group gaps (`margin-top: calc(10px - var(--rule))` on `.cards`, `.cardtools` and others, and the 10 px `gap`s) to the stretching parts. Put the groups on paper so the 2 px gaps are rules, and make each group heading a 20 px row.
  - Measure 360 x 640 with the walk's `CHECK` and `SMALL`.
  - If it cannot be done at 360 x 640 without a control under 48 px, record that case and write it into U3's row by name.

### Should-fix

**S1. The XY readout is paper, not the hue.**
- `src/style.css:1366` sets `color: var(--c, var(--paper))`, but `src/style.css:1372`, later in the same rule, sets `color: var(--paper)`.
- U2.md slice (b) says the readout is "in the hue on the ground". That is not true.
- Fix: delete line 1372.

**S2. A sheet now closes on taps it used to ignore. That is a behaviour change.**
- `src/ui/components.tsx:441` and `src/ui/vibes.tsx:156` close on `e.target === e.currentTarget`. The sheet is now the full-screen element that also holds the rows.
- So a tap in the 10 px gap between the picker's groups, between a sheet's rows, or in the 12 or 24 px under the last row closes the sheet. Before, only the shade above the sheet did.
- Fix: close only when the tap is above the first row, or wrap the rows in one element so their gaps are not the sheet's own.

**S3. Disabled is still the whole tile at 0.55 outside the tab body and sheets.**
- `src/style.css:102-105` (`button:disabled { opacity: 0.55 }`) still applies in the header: the vibe arrows and dice while recording, and any disabled button in the strip or transport.
- Slice (a) carried this "to (b) and (c)". Those slices covered only `.shell > .body`, `.sheet` and `.vibes`, and nothing carries the rest now.
- Fix: apply the content-at-55% rule to every `.shell button:disabled`, with the words in an element.
- 8.12 States: "Its content at 55%, the tile unchanged".

**S4. Instrument names on Simple Play are 19 px.**
- `src/style.css:778` (`.tile b`). The type table gives instrument names 22 to 30 px, and v4 phone 1 draws them larger.
- Fix: 22 px, under the text-fit rule. Check at 360 x 640.

**S5. Signature in the picker is the same size as the other tiles.**
- `src/style.css:1961-1963` (`.vibe.vsig` sets only `grid-column`).
- 8.12 The picker: "the same tile at a larger size (22 px against 17)".
- Fix: `font-size: 22px` on `.vibe.vsig`.

**S6. The take sheet is a sheet, but `SHEET_LOOK` never checks it.**
- `SHEET_WANT` (`tools/shots.py:691`) names five sheets, and no walk opens the take sheet. The Done-when sheet line is therefore unproven for it.
- Fix: open it in a walk, or in the smoke's record walk, and add it to `SHEET_WANT`.

**S7. Chord names in Anton capitals lose the minor in the harmony strip.**
- "Am" shows as "AM": `.hstrip b`, `src/style.css` (the rule after `.hstrip small`, `text-transform: uppercase`).
- Fix: set chord names in Newsreader, as 8.12 sets a chord's name on Chords Advanced, or without `text-transform`. Apply the same wherever a chord name is set in Anton.

### Minor

**M1.** `PICKER_READ` (`tools/shots.py`, about line 1140) now measures the sheet's height from what it holds, not its box. The arithmetic is the old height, and it cites SPEC.md 8.12 Sheets, so it is not loosened. But the Done-when line says the check is "unchanged". Record the departure in U2.md's Done-when table, not only in the parts table.

**M2.** No phone screenshot is saved at 390 x 844, the size of the `v4` images. `walk_still` works at that size but saves nothing, so this review compared at 412 x 915 and 360 x 640. Fix: save Simple Play, Simple Layer 1 and Advanced Layer 1 at 390 x 844 in `walk_still` (motion on, after the comparison).

**M3.** During the build, "DROP" and its count over the ink stripes of the hatch are hard to read (`412x915-simple-play-ambient-drop-build.png`). It is carried to Pedro, and that is right: 8.12 does not say. Keep it on G7's list.

**M4.** `tools/dropcheck.py` (the motion-off check `ds["band"]`, about line 226) has been vacuous since U1 removed the band, and it does not see the hatch march with motion off. Not introduced by U2. For U3: read `.dhatch`'s `background-position` twice a beat apart.

**M5.** Simple Chords' "WARM · 1 OF 10" line (`.glabel.cardline`) is in Anton capitals. It is a hint, so Newsreader 500, sentence case.

**M6.** The master meter's unit "DB" is in Anton capitals. Units are Newsreader 500 (type table).

**M7.** `docs/reviews/U2.md` is not listed in `docs/archive/README.md`. The bundle's starter requires every review file to be listed. Fix: add its row beside U1's.

## Tools edits

- **`tools/dropcheck.py`.** Three checks were changed. Each cites SPEC.md 8.12 Motion "DROP", and each asserts at least what it did before:
  - The build's fill is half the tile and still through the first bar. The old check was "grows".
  - "On" is a computed paper fill. The old check was the band, which is gone.
  - The wind-down is full and still, then half. The old check was "drains".
- **`tools/shots.py`.**
  - `PLAY_PLACE` is unedited.
  - `PICKER_READ`: see M1.
  - `PLAY_HUES`, `TAB_HUES`, `SHEET_LOOK` and `walk_still` are new.
  - Nothing was deleted or skipped.
- **`src/ui/picker.test.ts`.** The `.vphead` min-height assertion is replaced by its new value, and `PICK_PAD` is pinned. Same strictness.
- **`src/ui/look.test.ts`.** The hatch list is renamed (same test), and the new block only adds assertions.

None of these edits is loosened. The weak points are coverage, not loosening: E4, E5 and S6.

## Claims in U2.md that are not true

- (b) "XY pads: … the readout in the hue on the ground": the readout is paper (S1).
- (c) Done-when table, "The four section states … Yes for the states the walks meet": the walks meet only two section states and two instrument states on a phone (E4).
- (b) Carried: the group headings and rules are "to U3". U3's row does not name them (E6).

## drop-1

`python3 tools/smoke.py dist --part drop-1`, run alone at `07cfe43`'s build: **PART drop-1 PASSED**. The P10 walk passed with the new DROP checks: armed, built 2 bars with the countdown, landed, stayed on 6 bars, and wound down 2 bars back in the same section, with the song document identical. The P10b drop group of 5 runs and the harmony slide also passed, and the oscillator patch reports 0 threw.

## Verdict

**fix.** Six errors, seven should-fix, seven minor. No rebuild:
- The path guard holds.
- No sound file changed.
- `PLAY_PLACE` is untouched.
- The sheets, DROP, the harmony pad, Play and the picker are close to 8.12.

The errors are what is missing from the instrument tabs and Advanced Chords (hue dials, title, progression row, group rules) and two Done-when tests that cannot fail where it matters.
