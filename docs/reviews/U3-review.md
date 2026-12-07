# U3 review

7 Dec 2026. Fresh Opus 5.5 reviewer, 45-minute budget. Reviewed `git diff ef071a3..HEAD` (HEAD `2bb0698`, slices a to c) against `CLAUDE.md`, spec 8.12 and 10.6, `docs/RUN.md` 3, row U3 and bundle 15's rules, and the `v4` tablet images. No source file changed.

## Runs

- `npm run check`: passes (90 files, 2,044 tests; `test_make_icon.py`, `test_perform_mm.py` and the offline check included).
- `python3 tools/shots.py dist <scratch>`: **SHOTS PASSED**, 893 screens; tablet walk 547 at six sizes in both modes; lab 10 at 360 x 640 and 10 at 1280 x 800; no control under 48 px, no wrap or overflow; PERFORM_MM printed its 15 grid pads out of the left arc, as recorded in F6.
- `python3 tools/test_perform_mm.py`: passes (4 tests), unedited (`git diff ef071a3..HEAD -- tools/test_perform_mm.py src/ui/size.ts` is empty).
- No smoke part (the close runs the full smoke).
- **The guard:** `git diff --name-only ef071a3..HEAD -- src` gives `src/style.css` and `src/ui/look.test.ts` only. Holds.

## Done-when, line by line

| Line | State |
|---|---|
| `tools/shots.py` passes at all six tablet sizes and in `#lab`; `test_perform_mm.py` passes unedited | True |
| Every hue on the desk's right half is the open instrument's, the left half's pads their rows' hues (tested at 1280 x 800) | **Not tested** (E1). By eye in the screenshots it holds. |
| The APK builds from `main` with the new icon; `release_check.py` passes | `release_check.py` passes; Gradle unverified (no SDK here, no push). Open for the close. |
| Before and after sets in `docs/archive/` with rows | True |
| README says what the app looks like now; 8.12's "Not built yet" replaced | True |
| Player pass in `docs/reviews/bundle-15.md`, every finding fixed or carried | Not yet: the file does not exist. Open for the close. |
| `check` and the full `smoke` pass | `check` true; full smoke not yet run. Open for the close. |

C67 by name: tablet side taken (rules on the rail panels, Advanced Chords on the desk and dock, `.menu`, the swapped picker group, `dropcheck.py`'s motion-off check, which reads `.dhatch` across a beat and was shown to fail). **The phone side is not taken** (E4).

## The tablet and `#lab` against `v4`

Desk 1280 x 800 (`v4` tablet 1): header, rail tiles on rules, row heads, pads on paper, punch column, strip and Morph-DROP row match in kind. Differences: the 12 px desk edge and 8 px foot (carried, 10.6); a 12 px ink gap between the punch column and the grid, and 8 to 10 px ink bands over the strip and over the deck (C66, C67, for Pedro); a paper band under the Simple transport (E2); the playhead through the playing column is paper, not ink (E3); a 12 px ink gap between the halves' rule and the rail (S2); the transport shares DROP's row in Simple (as built, F6; `v4` shows it on its own row); boxed outlines round dial, degree and feel groups (S3); "Effect Echo" and "Slot 1 · Echo" in Anton capitals where `v4` sets them in Newsreader (S4); the step playing now on the drum grid is a whole paper cell (S5).

Dock 800 x 1280 (`v4` tablet 2): header, punch row on rules, lanes, rail as the tab bar match. Differences: 12 px side margins on the panel, the lanes, DROP's row, the strip and the transport, where `v4` runs edge to edge (E5); ink bands between the cards and Lower, the lanes and DROP, DROP and the strip, the strip and the transport (C66/C67, for Pedro); feel chips and progression cards boxed by an outer paper edge (S3).

1024 x 768, 768 x 1024, 600 x 960, 880 x 620: as the desk or dock at their width; the band over the grid under 1280 px sits on rules. Same differences.

`#lab` at 360 x 640 and 1280 x 800: ground, Anton headings and seed numbers, buttons as ground tiles on paper rules, edge to edge, the fallback box outlined. Matches 8.12's line. Differences: the pair head reads "pair 1 of 30 · Deep techno", lower case first (M3); numbers inside sentences in Newsreader (carried by slice b).

## Findings

### Errors

- **E1. The desk's hue line is not tested.** `tools/shots.py` 1032 to 1037: `play_hues` and `tab_hues` run only when `size in SIZES` (line 45: 360 x 640 and 412 x 915), and `walk_tablet` (2574) checks no colour. The Done-when line says "(tested on the computed colours at 1280 x 800)". Fix: in `walk_tablet` at 1280 x 800, both modes, run `play_hues` on the left half (each pad its row's `--c`, pistachio and paper only where 8.12 allows) and `tab_hues` scoped to `.inst` on every rail panel; show it fails by giving one dial on the Layer 1 panel `--c: var(--salmon)` in a scratch build.
- **E2. A paper band under the Simple transport on the desk.** `src/style.css` 4297 (`.tablet .deck .top { background: var(--paper) }`) with 4205 (`.tablet.landscape:not(.adv) .deck .top { flex: 1 1 0 }`): `.top` stretches to DROP's 68 px row, its tiles do not, and about 16 px of paper shows below them across 392 to 729 px. In all 22 Simple screens at 1280 x 800 (`look-signature/11-desk-1280x800.png` shows it). Fix: `align-self: flex-start` on `.tablet.landscape:not(.adv) .deck .top` (nothing resized), or paint only its gaps; add a check that no paper area wider than the rule sits in the deck outside a tile.
- **E3. The playhead through the playing column's pads is paper.** 8.12, "The loud idea": "the pads of the playing section show their notes inside the pad, in ink on the hue, with the playhead in ink through that column"; the `v4` desk image draws it ink. `src/style.css` 684 (`.ph i { background: var(--paper) }`) has no override under `.padnotes` (2793). Fix: `.padnotes .ph i { background: var(--ink) }`, paper on `.cell.off` as its notes (2805), and a test on the computed colour.
- **E4. C67's phone items are not taken.** Every C67 rule is scoped `.shell.tablet` (`src/style.css` 4313, 4343, 4360). On the phone: the headingless groups on the instrument tabs still meet on ink (the send bars and the XY pad on Layer 1, `look-signature/04`); Advanced Chords' degree and progression rows have no rules (`412x915-advanced-chords-chords.png`); the Advanced Play grid's gaps are ink and its row heads are not tiles on rules (`look-signature/02`). U3.md slice (a) left them as "not this slice's", and no later slice took or carried them. The row says it takes them by name. Fix: apply the same rules without the `.shell.tablet` scope (the phone's group-on-paper way where a group fills its place), put the phone grid on paper as the desk's, and check `PLAY_PLACE` and the picker check still pass.
- **E5. The dock keeps its 12 px side margins.** 8.12 Shapes: "no side margin"; the `v4` portrait image runs edge to edge. U3.md carries the desk's edge for 10.6's millimetre rules, which do not apply to the dock (10.6 is the Y700 in landscape; `test_perform_mm.py` measures 1280 x 800). Seen in `look-signature/12-dock-800x1280.png` and `800x1280-advanced-portrait-chords.png`: panel, lanes, DROP's row, strip, transport inset 12 px. Fix: under `.tablet.portrait`, give the 12 px to what stretches (the panel body, the lanes, the grid; `.deck` padding at 2815), nothing resized but stretch.

### Should-fix

- **S1.** `capacitor.config.ts` 8: `android.backgroundColor: "#0a0a0c"`, not ink. Slice (b) carried it to the close; outside `src/`, so the guard holds. Fix: `#0b0b0b`, and a line in `test_make_icon.py` or `test_release_check.py` that reads it.
- **S2.** At 1280 x 800 the rail starts 12 px right of the halves' rule (ink 742 to 755 px), so the tab tiles do not touch it; `v4` has them meet. The 12 px is the panel's side padding, kept for the harmony pad's reach. Fix: take the padding off `.tablet.landscape .rail` alone (the rail is not a performing control), or record it with the desk-edge case for Pedro.
- **S3.** The outline technique draws an outer paper edge round whole groups (dials, feel chips, cards, degree rows, `.menu`), so they read boxed; 8.12 has rules only between tiles and `v4` shows none on the outer edge. U3.md records it for Pedro. Fix: where a group fills its place, put it on paper with `gap: var(--rule)` (the phone's way) instead of outlines; where it cannot, clip the outer edge (`clip-path: inset(0)` on the group container) so only inner rules show.
- **S4.** On the tablet panels the effect slot's effect name ("Effect / Echo") and the slot page chips ("Slot 1 · Echo") are Anton capitals (`1024x768-advanced-landscape-layer1-generative-fx.png`); 8.12 Type puts an effect and a page chip in Newsreader 400, and the `v4` desk image sets "Effect / Echo" in Newsreader. Fix: extend the U2 b rule at `src/style.css` 4223 to the slot's effect label and `.pager` chips on the tablet panels.
- **S5.** The step playing now on the desk's drum grid is a whole paper cell; 8.12 Step grids: a 4 px paper bar along its top edge. Carried by slice (a) to "U3 c or G7"; slice (c) did not take it. Fix it, or carry it by name in C67's successor.
- **S6.** Mix's panel on the desk (Audio buffers, Build, Cliffhanger, Wind-down, Morph's options) is not on rules. Carried by slice (a); carry by name at the close.

### Minor

- **M1.** The picker at 1280 x 800: Surprise me sits 13 px below the red band's top, not flush (`1280x800-simple-vibe-picker.png`). Fix: align it to the band's top and bottom.
- **M2.** `src/style.css` 4354: `.vpick .vibegrid[style] > *` keys on an inline style attribute being present; any future inline style on the top group breaks it. Fix: a class on the swapped-in group.
- **M3.** `#lab` pair heads start lower case ("pair 1 of 30 · Deep techno"), against sentence case (8.12 Type). In `src/lab/LabPage.tsx`, outside the guard; carry to G7.
- **M4.** No tablet screenshot of Songs, the section sheet or the take sheet in `tools/shots.py` (only the picker at 800 x 1280 and 1280 x 800), so "the sheets at the tablet sizes" (C67) can be looked at only by hand. Fix: add the three sheets at 1280 x 800 and 800 x 1280 to `TABLET_SCREENS`.
- **M5.** The U3 a tests in `src/ui/look.test.ts` 493 to 521 read the stylesheet's text; a later rule overriding `background: var(--paper)` would not fail them. Acceptable for a CSS-only row; E1's computed check would cover it.
- **M6.** `docs/archive/README.md`: the U3 record row describes slices (a) and (b) only; slice (c) (`dropcheck.py`, the docs, the after set) is missing from its text, and this file needs a row at the close.

## Verdict

**fix.** 5 errors, 6 should-fix, 6 minor. Three Done-when lines stay open for the close by design (full smoke, the APK build, `bundle-15.md`).
