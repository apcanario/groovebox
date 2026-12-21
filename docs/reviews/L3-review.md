# L3 review: the tablet and the lab, look 6

Reviewer, 21 Dec 2026, Opus 5.5. HEAD f62a6ca, base 02ad8a3, commit before L1 abf68aa. Read: CLAUDE.md, RUN 3, 4b (Look rows), 4c; spec 8.12, 8.13, 9.1 to 9.4, 10.6; the bundle 22 to 24 rules and row L3; C70, C71; `docs/reviews/L3.md`.

## Script results (on f62a6ca)

| Run | Result |
|---|---|
| `npm run check` | passes |
| `python3 tools/shots.py` (look 3) | SHOTS PASSED |
| `python3 tools/shots.py --look 6` | 532 failure lines, all at 360 x 640 (not a target, D6; C70, C71). None at 412 x 915, 390 x 844, 800 x 1280, 1280 x 800, 1024 x 768, 880 x 620, 768 x 1024, 600 x 960. `PERFORM_MM` passes, both modes; the kick drag passes at 800 x 1280 and 1280 x 800 |
| `python3 tools/shots.py --lab --look 6` | SHOTS PASSED (20 screens) |
| `python3 tools/test_perform_mm.py` | passes (4); it draws nothing, so it is the same in both looks |
| `python3 tools/look6use.py dist --tablet` | **exit 1**: pressable 0, chosen 0, held 0, room 0; **areas 75** (counted); areasBody 94 and areasW1 643 (listed, not counted) |
| `git diff abf68aa..HEAD -- src/style.css` | empty |
| Guard, `git diff --name-only 02ad8a3..HEAD -- src index.html` | `src/look6.css` only: a reskin |
| `docs/archive/look-v6/` against `look-before-v6/` | the same twelve file names |

## Test scripts the builders changed

- `tools/shots.py` `walk_kick_pad` (line 1113 on): **fair.** The drag starts at the pad's corner radius plus 2 px in (5 px in look 3, 10 px in look 6) and still ends 2 px from the top right corner (`inset + (w - 2 - inset)` = `w - 2`), so the values it must reach are unchanged. A thumb at the very corner of a rounded pad misses it too. The builder's self-test (mouse made inert) fails all eight cases.
- `tools/shots.py` `--lab --look 6` (line 2094 on): **fair, it adds a check.** It stores the look before load and fails if the root is not in look 6. It proves no look-6 property of the lab, but the Done-when line asks only that the lab passes the walk in look 6.
- `tools/look6use.py --tablet`, held-pad check (`held_fill`, `held_selftest`): **fair.** It samples the pad's own colour at a point clear of the icon, word, outline and hatch, at once and after 0.6 s, and counts in the exit code; the self-test removes the fill and requires the check to fail. The "(tested)" line on a held pad has a test that would fail if it were false.
- `tools/look6use.py --tablet`, page chips as keys on a tablet (T2): fair; 8.13 gives the text sub-tabs "on a phone".
- `tools/look6use.py --tablet`, `areasW1` (lines 250 to 258, 291 to 293): **a loosening.** Key gaps inside `[data-whole]`, the dock's grid, lanes and strip, and Perform's pads half and harmony pad go to a list that is printed but not counted, and the group threshold there drops from 11.5 to 9.5 px. 643 lines are set aside this way. It is recorded (W1, W3) and the uncounted list is printed, as `areasBody` (C70) is, so it hides nothing; but it is an exemption Pedro has not given. See S1.

## Is the tablet in look 6, or only recoloured?

I compared `look-before-v6/11-desk-1280x800.png` with `look-v6/11-desk-1280x800.png`: every box is in the same place and size. On the tablet, look 6 has the grounds, states, type, windows, dials, rail, transport window and punch pads. It does not have 8.13's spacing (6 / 12 / 14 px) on most screens. Look 3's spacing stays in four places: every tablet under 1200 px (W2), the whole pads half and the harmony pad on the 1280 x 800 desk (W3), inside every whole Advanced panel (W1), and the dock's grid, lanes and strip. 8.13 spacing shows only in the header, the rail, and the Simple panels on the desk and the dock. So it is more than a recolour, because grounds, states and type all change. But the "Shapes" line of 8.13 is mostly not built on the tablet.

**Is that a fair reading of "no control moves or changes size"?** The bundle rule names 8.13's gaps as an exception: a gap change that moves a control or shrinks it by a few px is allowed. So "a control would change size" is not a reason to keep look 3's spacing. A hard limit is a reason: 9.1 (nothing scrolls, and paging depends on screen size only), 10.6 and `PERFORM_MM` (10 mm floors, the thumb arcs), the 48 px floor, and no cut-off. W1 (panels would page), W2 (cut-off pads, scrolled pages, the rail off the screen at 1024 x 768) and W3 (lanes 67.6 px under 68, lane 4 and section pad 4 out of the arcs) each name such a limit. So the fallbacks are **fair where they are measured**. But each one covers a whole area, not the measured conflict: for example, the dock strip is 2 px apart in Simple, where there is no grid column to stay under (S2), and the punch column is 2 px apart although no limit was measured for it. The builders recorded every fallback for Pedro at H14, as the rule asks. This review does not reopen them. It asks that the fallbacks be cut down to what a limit forces (S2).

## Pictures (RUN 4b): reviewer renders, 2x, beside the nearest JPEG

Each picture below is in `docs/archive/look-v6-L3/` and I looked at each one. No JPEG draws a tablet or the lab. The nearest JPEG is named for each.

| Picture | Nearest JPEG | Differences, and how each closes |
|---|---|---|
| `reviewer-desk-simple-layer1.png` (1280 x 800) | phone-2 advanced layer | (1) No grv wordmark: content, not style (T1; adding it moves the header's keys). (2) Strip "Intro/Break/Outro" not "4 bars": content (L2 #16). (3) Grid pads 2 px apart, groups 10 px: W3, recorded. (4) The strip and the deck are 2 px apart: **E1**. (5) Back is drawn disabled (body, outline): content, because nothing can be undone yet. (6) The XY pad is short (about 60 px), and the 38 px dot fills most of its height: content, look 3's height, 9.2. (7) Dials at 40 px with the value under: matches. (8) The rail: body, hairline and orange marker under "layer 1", 700: matches the tab bar |
| `reviewer-desk-advanced-drums.png` (1280 x 800) | phone-2 | (1) The 16 voice rows are all keys, 3 px between voices and 2 px between a voice's two rows: one voice is hard to tell from the next. Only the dial labels and the "1" of each row show it: **S3** (D1). (2) Effect-slot and voice dial caps of about 14 to 20 px: **M1**. (3) Kick and punch XY pads 74 px wide, 30 px dot, readout under the top name: X1, recorded. (4) Sends as label and value over a recess: D3, recorded. (5) Playing step: ink outline on step 1: matches L2 |
| `reviewer-desk-advanced-harmony.png` and `reviewer-perform-riser-held.png` (Perform) | phone-1 simple play | (1) Riser held: filled yellow, ink outline, 700. It reads as held: matches the Done-when line. (2) One harmony stop (bottom) is an empty, wordless disabled key: **S4** (U1). (3) Bass follow chip disabled: content (`harmony.tsx:169`, bass never follows). (4) The harmony panel's top is about 330 px of empty body: content, look 3's place for the thumbs (10.6). (5) The strip and the deck are 2 px apart: **E1**. (6) Thin lanes in window colour, wide lanes teal on it: content (L2) |
| `reviewer-dock-simple-layer1.png` (800 x 1280) | phone-1 | (1) The panel ends at the dock's hairline: matches. (2) Lanes as on the phone: matches. (3) Strip tiles 2 px apart with no grid above: **S2**. (4) The strip and the transport are 2 px apart: **E1** (A2) |
| `reviewer-dock-advanced-mix.png` (800 x 1280) | phone-2 | (1) Whole Mix panel: dial caps about 14 px with 17 px values: **M1**. (2) Group headings (master, space, audio, build ...) on 10 px gaps: W1, recorded. (3) Fader thumbs are light keys over the colour: matches. (4) Disabled fast and safe drawn as disabled: matches. (5) Prose in sentence case: content (8.13 lower-cases labels, not prose). (6) Grid and strip 2 px, strip under the columns: W1, fair here |
| `reviewer-lab.png` (412 x 915) | phone-2 | Keys, teal for chosen, tallies as windows, pairs framed by `--led` with the open pair in ink, the heading in sentence case and 700. Each matches the builder's table (rows 1 to 11, L1 to L6), which I checked against the picture; nothing new |

The twelve after-pictures in `docs/archive/look-v6/`: I looked at 10, 11 and 12. They show what the builder's table says, and U1 is visible in 10 and 11.

## Use questions (reviewer, from the pictures above)

| Screen | What can be pressed | Where each group ends | What is on, playing or queued |
|---|---|---|---|
| Desk 1280 x 800 | Clear: light keys (header, punch column, grid pads, label blocks, strip, Morph, DROP, Stop, record, panel keys and dial caps); the rail's text tabs; windows (vibe, transport, lanes, XY) are not pressed. The two dark-grounded windows a finger moves in (XY, harmony) are clear from their dot or lanes | Clear between the punch column, the grid with its labels, the rail and the panel (wide body). **Not clear between the strip and the deck**: 2 px, so the two rows read as one block. They can be told apart by their shapes, not by the body (E1). In Advanced Drums, the boundary between voices is weak (S3) | Clear: pads on in colour, playing column with its teal bar, B teal "playing", Stop red, the rail's marker, On teal, a held punch pad filled with its outline |
| Dock 800 x 1280 | Clear, as on the desk | Clear between the panel (hairline), the punch row, the lanes or grid, and DROP's row. **The strip and the transport are 2 px apart** (E1). The grid or lanes and DROP's row are 4 px apart | Clear |
| Perform (desk, Harmony, a pad held) | Clear | As the desk: the strip and the deck are 2 px apart (E1) | Clear: a held pad by its fill and outline, the playing section, the followed chips, the colour stop chosen. The empty stop says nothing (S4) |

## Findings

### Errors

- **E1. "The three use tests pass on the desk, the dock and Perform (tested)" is not true.** `tools/look6use.py dist --tablet` exits 1 with 75 counted `areas` lines: desk and Perform `div.secs and div.deck` 2 px (16), dock `div.secs and div.top` 2 px and `div.nowlist and div.droprow` 4 px and the others of A2 to A4 (59). The pictures confirm the desk and Perform strip-to-deck boundary, and the dock's strip-to-transport boundary, show no body. Files: `src/look6.css` 2033 to 2060 (Perform pads half at 2 / 10 px), 2085 to 2092 (dock transport top 2 px), 1983 (dock strip). Fix: open these group gaps to 12 px where no measured limit forbids it (the dock: take the 10 px from the panel above, not from a control with a floor, then rerun `walk_tablet` and the Mix fader-track check from E1 of slice a). Where `PERFORM_MM` forbids it (the desk's strip and deck), the line stays false until Pedro accepts W3 and A1 at H14. The close must report this Done-when line as **not met**, with the counts, and must not call it passed.
- **E1b. The record is stale on the dock.** `docs/reviews/L3.md` line 58 (A2) says the strip and the transport are 6 px apart. On f62a6ca they are 2 px (`div.secs and div.top: 2.0 px`), after slice b's E1 fix moved the transport row's top. Fix: correct A2 to the measured numbers, so that Pedro decides H14 on true figures.

### Should-fix

- **S1. `areasW1` is an exemption that is not yet accepted.** `tools/look6use.py` 250 to 258 and 291 to 293 set aside 643 lines and lower the group threshold to 9.5 px for W1 and W3 sites. Fix: keep the list, but print its count beside `areas` in the summary line and name it in the bundle's reply as "listed, not counted, pending H14". If Pedro does not accept W1 and W3, count it.
- **S2. The fallbacks are broader than the measured conflicts.** `src/look6.css` 1983 (dock strip 2 px also in Simple, where there are no grid columns to stay under); 2033 on (the punch column and the deck at 2 px, but only the lanes, lane 4 and section pad 4 were measured against `PERFORM_MM`); 1989 (every tablet under 1200 px, wholesale). Fix: scope each fallback to the elements whose limit was measured (for example `.dock .secs` only when `.deskgrid` is shown; the punch column at 6 px if `PERFORM_MM` still passes), and measure again. Anything that cannot be scoped stays recorded for H14.
- **S3. Advanced Drums on the desk: one voice is hard to tell from the next** (D1). All steps are keys, 3 px between voices and 2 px between a voice's two rows (`src/look6.css` 1858 on). Fix: try 6 px between voices (the group gap 8.13 names for keys of one group) if eight 48 px rows still fit in 644 px. Otherwise give each pair's first row a `--led` hairline on the body above it. Otherwise record it for H14 with the picture `reviewer-desk-advanced-drums.png`.
- **S4. U1: the colour stops that a vibe does not fill are drawn as wordless disabled keys** (`.hstop.none`, rendered by `src/ui/harmony.tsx:30` and `36`). These keys answer "can it be pressed" but not "what is it". Look 3 did not show them (dark on dark). Fix, no control moves: in `src/look6.css` after line 1555, add `:root[data-look="6"] .hstop.none { visibility: hidden; }`. The box keeps its place and size, so the lanes do not move, and the screen matches what look 3 shows. Then check that `look6use.py` (pressable and chosen) and `shots.py --look 6` still pass at 412 x 915 and 1280 x 800.

### Minor

- **M1. Dial caps of about 14 to 20 px in whole panels** (dock Advanced Mix, desk Advanced Drums' effect slots). 8.13 allows a smaller cap where the block has less height. But at this size the cap reads as a mark beside a number, not as a thing to turn. Fix: none in this row. Add it to W1's note for H14 with `reviewer-dock-advanced-mix.png`.
- **M2. The `look6use.py --tablet` walk covers only 1280 x 800 and 800 x 1280.** The four smaller tablets (W2) get only `shots.py`'s checks and no use test. Fix: carry this to C70 for the bundle 24 player pass, or add the four sizes to `TABLET_USE` with `--no-room`.
- **M3. `src/look6.css` 2024 (`.layertab .btn.idea:disabled`)** applies on the phone too, although its comment names the tablet. The rule is right for both (8.13 States). Fix: say "every screen" in the comment.

## Verdict

**fix.** 2 errors (E1, E1b), 4 should-fix (S1 to S4), 3 minor (M1 to M3). Look 3 is unchanged and the guard holds. `check`, both `shots.py` runs (on the targets), the lab, `test_perform_mm.py` and the held-pad test pass. The archive holds the twelve. The one Done-when line that does not hold is the use tests on the tablet (E1). Part of it can be fixed on the dock. On Perform it holds only if Pedro accepts W3 and A1 at H14, and the reply must say that.

## Fixer (21 Dec 2026, Opus 5.5)

Every finding applied except where said. Details and measurements: `docs/reviews/L3.md`, "Fixer".

- **E1:** applied. The dock's three group gaps and the desk's strip-to-deck gap are 12 px; `look6use.py --tablet` counts 0 `areas` lines (exit 0). The 26 px on the dock come from its five rows, not the panel (the Mix tracks keep their spare); `PERFORM_MM` passes. No group gap is left at 2 px, so no exemption for E1 was needed.
- **E1b:** applied (A2 corrected to the f62a6ca numbers).
- **S1:** applied: a summary line on stderr names `areasW1` and `areasBody` as listed, not counted, pending H14, and `exempt`.
- **S2:** applied for the dock (grid, lanes and strip 6 px, Simple and Advanced), the punch column, the deck, the desk's group gaps and the harmony panel's margin. Kept, each with its measured limit in L3.md: the desk's grid and strip (section pad 4 at 449 px, reach 439), the pads' half's 12 px margin (441 px), the harmony pad's 2 px (wide lane 4 at 442 px). **Not done: W2** (every tablet under 1200 px) is still wholesale; scoping it needs each of its four sizes measured again, more than the fixer's budget held. Carried in C71.
- **S3:** applied as the second fix the finding names: a `--led` hairline between voices. The first (6 px) does not fit: 15 px more takes the twelve rows from 49.1 to 47.9 px.
- **S4:** applied as written.
- **M1:** applied (W1's note in L3.md).
- **M2:** carried to C70 (the four smaller tablets get no use test), for the bundle 24 player pass.
- **M3:** applied (the comment says every screen).
- **A finding of the review that was wrong in part:** E1 lists the dock's A4 lines ("the others of A2 to A4") as group gaps the fix would close. They are not: the two effect keys of the dock's Simple Drums, Bass and Synth stand 106.1 px apart with body between (look 3's column beside the XY pad), not dials; closing it moves a key. It is now a named exemption of the test, with its measurement, carried in C71.
