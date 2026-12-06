# Bundle 12 player pass: F5, F6, F7

Head `f285ba6` (main, clean). Player: Opus 5.5, fresh, 6 Dec 2026. Read: `CLAUDE.md`, `docs/RUN.md` 4b, `docs/BACKLOG.md` (bundle 12, C58 to C63, D14 to D17, H4 to H9), `docs/reviews/F5*.md`, `F6*.md`, `F7*.md`, the three rows' Done entries.

**Verdict: pass.** No blocker. Every Done-when line of F5, F6 and F7 holds on this build or is already listed as not met with an owner (F6's grid pads out of reach, C62 b and D17; F7's peak around bar 6, C63 a; F5's 360 x 640 lanes, below the phone floor, D6). 0 blockers, 1 should-fix (fixed), 3 nits (carried, C64).

## Runs

- `npm run check`: passed (tsc, vitest, build, offline check).
- `npm run smoke`: `SMOKE PASSED: all 13 parts green on their fingerprints`; every part skipped as green in the ledger (the F7 close's second invocation ran them on these fingerprints; nothing under the hashed files changed since). No part ran, so no known flake met and nothing rerun; the C63 e first-run failures (core harmony fingers, drop-3 drum and bass peak) were not met again here because neither part ran.
- `python3 tools/shots.py dist shots`: SHOTS PASSED, 844 screens, the full run F7's close left (frame walk, live walk, kick quadrant, tablet walk at six sizes, picker, harmony pad at every size, lab). `PERFORM_MM` at 1280 x 800 printed 15 grid pads out of reach in both modes (C62 b), not failed.
- A player script (scratch, `/tmp`, not committed): headless Chrome with touch, the app opened cold at 412 x 915, Play, the picker, Signature, the Harmony cell, a slide up the lanes, a held finger over a chord change, Latch on and off, Colour, DROP pressed from the pad view, Advanced, 390 x 844, every tab while playing, the picker at 360 x 740 and 412 x 740, then two fresh 1280 x 800 landscape loads (Simple, Advanced) with a slide, DROP and a turn to portrait and back. No page error or console error.

## Played, as on the phone

- Cold open: Play tab, a top vibe (Breakbeat from the bag), stopped; one tap plays.
- Signature from its full-width tile: 123 bpm, Intro, Groove, Break, Outro; Morph on.
- Harmony at 412 x 915 Simple: 8 lanes, the four wide 81 px, thin 27 px (thin lanes are not controls; D14); strip "Now Am / Next F in 3 beats"; a slide from bottom to top reads height 0.01 to 0.99 in 13 even steps; release clears the position; a finger held over a chord change keeps its height (0.70) and the lanes redraw (Am to C); Latch keeps the position after the finger lifts, off clears it. No control under 48 px, nothing cut off, no scroll, no label overflowing, in Simple and Advanced at 412 x 915 and 390 x 844.
- DROP from the pad view: pending at the press, building on the bar line (4 bars left after 9 s at 123 bpm), the pad still on screen.
- Every tab visited while playing: still playing; the pad's on state kept for the session.
- The picker at 360 x 740 and 412 x 740 (C63 c): More shows; the top group first (Signature, then the fourteen, 15 tiles); More swaps in the other ten and reads Back; no scroll, no tile under 48 px, nothing wrapped. The More switch at 740 px works.
- Y700 1280 x 800, fresh load: opens on Harmony in both modes; wide lanes 68 px (10 mm); a slide reads 0.01 to 0.99; DROP builds; a turn to 800 x 1280 keeps playing and shows the portrait dock, and back.

## Done-when lines, again

**F5, the harmony pad.** Lanes in the scale, wide lanes chord tones, held height across a chord change with no new attack, bass identical, release home within a beat, latch through a section switch and a save (tested): hold, `check`; height kept across a chord and release seen in play. Slide take worst 1.25 times (line 2.5), 8 lanes lit in every vibe of core and drop-1: holds (smoke ledger, F7 close). Pad plus Cut plus DROP together: holds (core green; first-run miss carried as C63 e). Colour on the bar line, old songs keep their mood (tested): holds. 360 x 640 wide lanes 32 / 40 px: as recorded, below the floor (D6, C61 a). Tablet Harmony screens at 880 x 620, 768 x 1024 and 600 x 960 (C61 e): looked at now; four wide lanes, 68, 54 and 50 px, chord strip, Colour and chips whole, nothing cut off. C61 e is closed.

**F6, Perform on the Y700.** Every performing control at least 10 mm at 1280 x 800 by the stored px/mm (`PERFORM_MM`, 43 controls a mode): holds. Seven panels whole at 1280 x 800: holds (tablet walk). Rotation with no audio gap: holds (core's rotate walk; seen playing through a turn). Tablet landscape opens on Harmony: holds (seen, both modes). Phone and tablet portrait unchanged: holds (frame and tablet walks). Each control inside its arc: not true for 15 of 20 grid pads, as recorded (C62 b, D17).

**F7, Signature.** Loads from the picker and the bag and plays every section: holds (vibes part; seen from the picker). Lead inside its bands on 8 seeds: holds (`check`). Drop 2.7 times wider, within 0.06 dB, peak -1.2 dBFS: holds (drop-1). Ten minutes of Morph dry: holds (`p11.test.ts`, morph part; dry only, C63 d). Picker fits every size with its tile: holds (core picker walk, the shots' picker walk at four sizes, 740 px above). README lists 25 vibes: holds. Highest note around bar 6: not built, as recorded (C63 a).

**README.** "What it does today" and Status describe F5, F6 and F7 as built. "Where it is going" still named the player pass as what remains of bundle 12: S1.

## Findings

### Blocker

None.

### Should-fix

- **S1. README's "Where it is going" is stale** (fixed). Its heading reads "Next, H9 for Pedro, then bundle 12" and its last lines say the player pass remains. Fixed: the heading names H9 then bundle 13, and the player pass is recorded as done.

### Nits (carried, C64)

- **N1. Signature's Colour column is mostly empty.** Its clamp [-1, 0] leaves two moods (Sad, Dark) of five stops: three cells are dim and empty, two above and one below, so the two that work float mid-column (412 x 915, `/tmp` shot 04). C61 b already names the empty-cell look; Signature is where it shows most. Look only, for G7.
- **N2. The Y700 Harmony panel is mostly empty space.** At 1280 x 800 the lanes sit in the bottom-right corner, 266 px wide, with about 220 px of blank panel above the chord strip and about 320 px to the lanes' left. It is F6's reach model (lanes inside the right arc), not a bug, but it reads unfinished against `docs/design/look/`. For Pedro's eye with H5's real numbers; for G7.
- **N3. Chord names use sharps in flat keys.** The strip and lanes read "A#m", "F#", "C#" in Dub techno (B flat minor), where a player reads B flat minor. Display only, the same names the Chords tab uses; for G7.

## For Pedro's ears and the Y700 only

- How the glides and bends sound when a held height crosses a chord change; whether the release home over a beat feels right; whether pitch a sixteenth after the finger feels late (D16).
- Whether the pad plays well under a thumb on the phone and two thumbs on the Y700; whether the grid pads out of the left arc matter in the hands (D17); H5's four numbers.
- Whether Signature sounds like him, its drop bigger by width, and Morph on it over ten real minutes (the proof is dry).
- Colour's moods, darker and brighter, in a jam.
