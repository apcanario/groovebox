# F6 review. Perform on the Y700

Reviewer: fresh agent, Opus 5.5, 6 Dec 2026. Diff `1376ded..3ba6e95` (slices a, b, c), read against `CLAUDE.md`, `docs/RUN.md` 3, 3b, 4c, spec 7, 9.2, 9.6, 10.6 and row F6.

## Runs

- `npm run check` at 3ba6e95: passed (tsc, vitest, every python self-test including `tools/test_perform_mm.py`, 4 tests, build, offline check).
- Smoke part `core` (the diff touches `src/engine/index.ts`, so every fingerprint; core holds the desk, PERFORM_MM, WHOLE and rotation): **PART core PASSED** on the first run, no flake. `PERFORM_MM 1280x800 simple: 15 controls`, `advanced: 15 controls`; tablet walk 555 screens at 6 sizes, both modes; rotation: 10 sizes in both modes while playing, level floor -48.8 dB, transport running.
- `python3 tools/shots.py dist /tmp/f6shots`, run after core (nothing beside core): **SHOTS PASSED** (no failure line; it does not run PERFORM_MM, S1).

## Done-when, line by line

| Line | True? | Backed by a check that would fail if false? |
|---|---|---|
| Every performing control at least 10 mm on its short side at the Y700 viewport by the stored px/mm (shots, `PERFORM_MM`) | True: 15 controls in each mode, all 68 px on the short side (core run above; screenshots agree) | Yes: `perform_mm_failures` fails a control at `need - 1` = 67 px for each control and each dimension (`perform_mm_selftest`, run first in core and in `check` via `tools/test_perform_mm.py::test_one_pixel_under`). But it runs only in the smoke, not in `tools/shots.py` (S1). |
| Each control's centre inside the reach arc of its side (shots) | True for the 15 controls measured (punch column, section pads, DROP, wide lanes) | Yes for those 15 (`test_reach_by_side`, the self-test's DROP at y 0). Not true of every control a thumb hits while playing (S2). |
| Seven instrument panels still whole at 1280 x 800 (`full` tests) | True: WHOLE passes in the tablet walk at 1280 x 800, both modes; the instrument half's width is untouched by the diff | Yes (existing WHOLE check, unchanged). |
| Rotation still changes layout with no audio gap (core) | True (core above) | Yes (existing rotation check, unchanged). |
| `check` and `smoke` pass | `check` true; core true; the full smoke is the close's | n/a |
| Row bullet: tablet landscape opens on Harmony | True (screenshots `1280x800-*-landscape-harmony.png`; `App.tsx` 386) | Partly: `openingPanel` is unit-tested, its wiring in `App.tsx` is not (S3). |
| Row bullet: no change to phone or tablet portrait | True (see "Phone and portrait") | Yes: DOCK, PUNCH at 800 x 1280 and the phone frame walk pass unchanged in core. |

No Done-when line of F6 is marked "(tested)", so RUN 4c's rule has no line to fail; the shots/core lines above are each backed by a check that fails when the line is false.

## The three position assertions slice c edited (`tools/shots.py`)

1. **DESK, punch space** (`tools/shots.py` 1121 to 1123): from `PUNCH_COLUMN_MIN_W` the column must be at least 47.5 px wide and end left of the grid, strip and DROP; narrower, the old assertion verbatim. Threshold 47.5 and tolerance 0.5 unchanged.
2. **PUNCH, band position** (`tools/shots.py` 1274 to 1277): on a desk from 1280 px, `bx.right > under.left + 0.5`; elsewhere the old assertion verbatim. The 47.5 px band height and every pad check (48 px each way, inside the screen, no overlap, hit-test) kept.
3. **DESK, DROP's place** (`tools/shots.py` 1135): the stacked branch adds `adv && innerWidth >= PUNCH_COLUMN_MIN_W`; both branches' tolerances (0.5, 12, 1) unchanged.

No threshold, timing or level assertion is touched in `tools/shots.py` or `tools/smoke.py` (the smoke diff only adds `walk_perform_mm` and its import). All three edits are listed under Choices in `docs/reviews/F6.md` ("Position assertions changed"), with old and new text. Confirmed.

## Spec 9.2 and 10.6 against the build

- 9.2's new text (column of six at the left edge from 1280 px wide, from the bottom up beside grid, strip and DROP; Advanced from 1280 px DROP with Morph over the transport bar) matches `src/style.css` 3713 to 3753 and the screenshots: column x 12 to 80, Cut on top, Riser at the foot; Simple DROP and transport side by side, Advanced stacked.
- 10.6's new sentence matches; "a narrower desk keeps the band over the grid" matches the < 1280 px path (1024 x 768 and 880 x 620 screens pass DESK and PUNCH in core).
- The edit reopens a settled spec decision (9.2 "punch pads on top", CLAUDE.md "do not reopen") without an entry for Pedro's veto (S4).

## Phone and portrait

Every new CSS rule is under `.tablet.landscape`. `DeskPads` renders its band unless `ctx.desk`, which is `size === "landscape"` (`App.tsx` 497), so the dock keeps it; `deskColumns(n, false)` returns the old template string verbatim; `stripCols` and the "Sections" label change only when `size === "landscape"`; `lastPanel` starts on Chords for phone and portrait (`openingPanel`). `harmony.tsx` 101 to 103 sets `--lanes-h/--lanes-w` on every layout, but only `.tablet.landscape` rules read them. No code path of the phone or tablet portrait changes behaviour.

## Section 7 and CLAUDE.md rules

- No UI file imports Tone.js (`harmony.tsx` and `harmonyPad.ts` take `WIDE_WEIGHT` through `src/engine/index.ts`, which re-exports `src/music/harmony.ts`, no audio). No `Math.random()`, no UI timer added.
- No sound, scheduling or parameter path changed (the only `src/engine/` change is one re-export), so no new stuck-note or click risk; core's P6 dial sweep and punch checks pass.
- Pure logic has tests: `size.test.ts` (opening panel, px/mm, arcs, reach), `f6desk.test.ts` (column widths, lanes box, `songLaneUnits`, every vibe reaches, column breakpoint).
- 9.6: no touch handler changed; the punch pads keep `PunchPads` and its pointer handling; core's finger walks pass.
- No control under 48 px in the 1280 x 800 Perform screens (punch 68 x 68, section pads 92 / 83 x 68, DROP 218 / 389 x 68, Morph 103 x 68 / 102 x 68, wide lanes 266 x 68).

## Findings

### Errors

None.

### Should-fix

- **S1. PERFORM_MM does not run in `tools/shots.py`.** Done-when says "(shots, a new `PERFORM_MM` check)" and "(shots)" for reach; the JS and `perform_mm_failures` live in `tools/shots.py` (320 to 410) but only `tools/smoke.py` 3331 `walk_perform_mm` calls them (core, 4211). The bundle's player runs `python3 tools/shots.py` (RUN 4b) and will not see it. Fix: move `walk_perform_mm` into `tools/shots.py`, call it from `main()` after `walk_tablet` (and keep the smoke importing it).
- **S2. Reach is checked for 15 controls, not for "nothing a thumb must hit while playing" (spec 10.6).** In the screenshots at 1280 x 800: Advanced Morph centre about (534, 703), 543 px from the bottom-left corner (arc 439 px); Advanced Harmony chips (Lead at about x 672, Arp, Synth) 450 to 610 px from the bottom-right corner; Simple Stop/Play at about (445, 757), 447 px; the grid's pads (instrument on/off per section) up to about 700 px. Fix: either bring Morph (at least) into the left arc and add `#morph` (or its selector) to `PERFORM_MM` with its count in `PERFORM_KINDS`, or record under Choices in `docs/reviews/F6.md` (and as a Decision for Pedro, see S4) which controls count as "hit while playing" (spec 10.6's 10 mm list: wide lanes, punch pads, section pads, DROP) and that Morph, transport, chips and grid pads are outside the reach rule.
- **S3. The opening on Harmony is not checked end to end.** `size.test.ts` 88 to 100 tests `openingPanel`; nothing fails if `App.tsx` 386 stops using it. Fix: in `walk_perform_mm` (or the tablet walk), open a fresh page at 1280 x 800 and assert `.shell .inst` shows Harmony (`dataset` panel `harmony`) before any rail click, and at 800 x 1280 Chords.
- **S4. Spec 9.2 and 10.6 edited without a Decision for Pedro.** The punch column replaces 9.2's settled "punch pads on top" and departs from `docs/design/look/groovebox-v3-tablet-1-landscape-advanced.jpg` (band over the grid). F5's spec edit got D14 under "Decisions for Pedro". Fix at close: add D17 to `docs/BACKLOG.md` ("The desk's punch pads as a column from 1280 px wide", decision; F6, `docs/reviews/F6.md` slice c; spec 9.2 and 10.6 edited; Pick: keep as built), plus the Advanced DROP-over-transport at 1280 px.
- **S5. Lanes over 17 units leave reach unrecorded in Carried.** `docs/reviews/F6.md` 43: a chord with two or more tones off the scale gives `deskLanes(...).reach === false` (wide lanes out of the right arc). No vibe does it, but a user chord edit can. Fix at close: put it in Carried with F6 (or make `deskLanes` shrink width to the arc and accept narrower lanes, with a test).

### Minor

- **M1. The 1280 px breakpoint is written twice.** `src/style.css` 3713 `@media (min-width: 1280px)` and `src/ui/size.ts` `DESK_PUNCH_COLUMN_MIN_W`; `tools/shots.py` 1099 a third time. Tests read them back (`f6desk.test.ts`, `perform_mm_selftest`), so drift fails `check`; keep, but say so in the CSS comment (it does: "Mirrors src/style.css"). No change needed beyond noting it; `--perform: 68px` (`src/style.css` 3677) is likewise tested.
- **M2. `PERFORM_KINDS` asks for at least one section pad and one wide lane** (`tools/shots.py` 332). A song with four sections where one strip tile vanished would pass. Fix: expect `n` section pads (the song's section count, read in the page) and at least 3 wide lanes (a triad).
- **M3. Source-string tests are brittle.** `src/ui/f6desk.test.ts` "the shell holds the desk's punch pads..." asserts exact JSX and CSS text (`toContain` with newlines and indentation). A reformat fails `check` with no behaviour change. Fix: assert the rendered tree (render `TabletShell`/`DeskPads` with a stub ctx) or a looser regex.
- **M4. `songLaneUnits` runs on every render of `HarmonyPad`** (`src/ui/harmony.tsx` 101), walking every chord of every section each frame the pad re-renders. Fix: `useMemo(() => deskLanes(songLaneUnits(song), WIDE_WEIGHT), [song])`.
- **M5. Empty half of the instrument panel over the harmony pad** at 1280 x 800 (`1280x800-simple-landscape-harmony.png`, `1280x800-advanced-landscape-harmony.png`): y 128 to 345 is blank because the lanes are pinned to the bottom right (by design, Choices). Not a defect against the Done-when; a look item for Pedro's hands test.
- **M6. Stray blank line** added in `tools/shots.py` 1800 (`walk_tablet`, after the harmony branch). Fix: delete it.

## Screens (1280 x 800 Perform)

Looked at `1280x800-simple-landscape-harmony.png` and `1280x800-advanced-landscape-harmony.png` (the Perform screens: pads left, Harmony right). No cut-off or wrapped text (punch labels at 12 px on one line, "Sections", DROP's word, Morph "On", lane labels, chips). No control under 48 px. The punch column and the stacked Advanced deck differ from `docs/design/look/groovebox-v3-tablet-1-landscape-advanced.jpg` (band over the grid, DROP beside the transport bar): the deliberate change of S4. Grid row labels now sit at the grid's right, also a deliberate change (Choices, slice b), also unlike the look.

## Verdict

**fix.** 0 errors, 5 should-fix, 6 minor. Every Done-when line is true at 3ba6e95 and backed by a failing-capable check; the fixes are to run PERFORM_MM where the row says (shots), settle the reach scope (Morph above all), check the Harmony opening end to end, and record the spec change and the over-17-unit lanes for Pedro and Carried.
