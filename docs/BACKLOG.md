# Backlog

The next open bundle is the first numbered bundle below with a row not in Done. `docs/RUN.md` says how a chat works it. One chat works one whole bundle; a chat that stops early is resumed with the same starter and picks up at the first row not Done.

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
| 11d | M5, M6, M7, M8 | Melody: version 4 profiles for the fourteen top vibes, the lab's round 2 and Copy results |
| 12 | F5, F6, F7 | Phase 4: the harmony pad, Perform on the Y700, Signature |
| 13 | G7, M9 | Retouch from notes; new jams on lead version 4, vibe by vibe, from the lab tally |

## Carried

Fixes waiting for the next chat. The first builder of the next bundle clears them.

- **C35. Known flakes: K2** (29 Nov 2026, K1). A pointer, not an open fix: it stays in Carried because `docs/RUN.md` §3 looks for known flakes here. Every open timing flake and weak check is an item of K2 in Later, with its numbers. A failure that matches one is a known flake (`docs/RUN.md` §3): rerun the part once and record it; a second failure is a finding. The decisions found so far are under "Decisions for Pedro". The full text of C35 and every Carried item before K1 is in `docs/archive/backlog-carried-k1.md`.
- **C12, C31, C32, C34, C38, C39, C40, C41, C42: decision, D1 to D13** (29 Nov 2026, K1). Each choice these items held is an entry under "Decisions for Pedro". The full text of every Carried item K1 closed, as it stood before K1, is in `docs/archive/backlog-carried-k1.md`.
- **C47. Desk Reverb send label and value touch** (29 Nov 2026, bundle 11b player pass M5; for G7 with D1). At 1280 x 800 Advanced, landscape desk, the Drums column's Reverb send bar reads "Reverb15", "Reverb10" (`shots/1280x800-advanced-landscape-drums.png` and the kick screen; `src/ui/tabs/InstrumentTab.tsx` 505). Same on the build before K1. D1 rebuilds that column, so G7 fixes both together.

- **C48. M2's open lines** (29 Nov 2026, M2, `docs/reviews/M2.md`). (a) **Drift gives fewer than 16 motifs over 16 seeds** (for Pedro): Hook, Phrase and Roll give 16; Drift's four cells hold only 20 motifs at default knobs under the rules of MELODY-SPEC 4.2, so 16 different draws happen about 1.5 times in 10,000 (measured 10 of 16 seeds, 15 of 64). Its test is marked `it.fails` in `src/music/leadMotif.test.ts` and goes red if Drift ever draws 16. Decide: more onsets, a larger reach or a smaller claim for Drift. (b) **For M3:** the plain restatement is used on 38% of units in the leap test (Hook 41%, Phrase 44%, Roll 55%, Drift 11%); a fourth on a triad counts as a leap that must turn back. M3 reads this before its fallback counter. (c) **For M4:** at Busy 0, Hook and Phrase fall back to the plain shape on 64 of 64 seeds (too few onsets for 3 and 4 distinct pitches); Roll and Drift on none.

- **C49. M3's open lines** (30 Nov 2026, M3, `docs/reviews/M3.md`). (a) **Restatements drift on a small ladder** (for Pedro, a spec question for a Fable chat; **Hook's half was cured by M4's Hook lean and its `it.fails` released, only Phrase's line below stays open; the Hook counts are as M3 left them**): Hook's "only the last unit differs" fails 8 of 192 (dark 5, major 3; six at U = 8, unit 4 against unit 0; two at U = 4, seed 414789 unit 2) and Phrase's "units one and three the same" 7 of 132 (dark 3, major 4: 185138, 391032, 406870 in both, 272247 in major; 11 before the fix). Cause: a reach-2 motif clamps on Hook's 4-rung ladder, 4.3's redo toward the note before makes later units sink (or A′ climb), and no third or fifth of the half's last chord lies within a fifth of both neighbours. Decide reach against the window, or the redo's direction. Both tests are `it.fails` in `src/music/leadMotifPhrase.test.ts`. (b) **For M4, Shape:** Hook ignores Shape at every U (its units hold one height, spec 8.5; section 5 puts Hook's contour "inside the motif"), and 4.6's lean of the motif's walk at U = 1 is not built: no rule is invented here; M4's "every knob audible" needs both. (c) **For M4, Variation:** at Variation 1, 4 and 8 bars, three moods, 64 seeds, the developed slots that still play `repeat` after the slot's other moves are tried: Hook 44 of 384 (11.5%), Phrase 159 of 876 (18.2%), Roll 129 of 576 (22.4%), Drift 132 of 576 (22.9%). (d) **For M4 and M5 to M7, fallbacks away from the default knobs:** at Range 0 version 4 falls back to version 3 on every seed for Hook at 8 bars, Phrase at 4 and 8 bars (1344 and 1234 of 1344, seven shapes, three moods), Roll at 4 and 8, Drift at 4 (896 of 1344), as before the fix; at Range 1 and 8 bars Phrase on 20 of 1344 (21 before; seed 446465 under every shape, 493979, 169300, 367275, 430627). M4 (Range audible) and M5 to M7 (0 of 64 per profile) need these at 0. (e) **For M5, `back` breaks:** a restatement may arrive by a leap up to a fifth with no step back, so A is heard as A; at default knobs, 192 phrases each, `lineBreaks(...).back` is Hook 53 (44 phrases), Phrase 60 (48), Roll 31 (31), Drift 45 (41). Kept as a choice; M5's kept Steps band reads it. (f) **Spec inconsistency, Hook U = 2:** 4.5's table says "a, a cad", section 5 (Deep house, 2-step, Breakbeat) "a, a′"; the code keeps section 5's. (g) **For M6:** `bigLeapBars` (4.3, last bullet) is not placed; `ctx.bigAt` is cleared and big leaps only counted; Drum and bass's "one leap of a sixth or an octave per 8 bars" needs it. (h) **With Roll's generic profile:** 4.5's "`sequence` on every chord change" for Roll is not built; Roll's `a` slots are `repeat`.

- **C50. M4: a song storing 4 does not save** (30 Nov 2026, M4, `docs/reviews/M4.md` E1; for a Fable chat or M8's starter, before M8's round 2). Two F4 assertions that row M4 keeps unedited contradict its "`Lead` accepts 4" and "`validateSong` accepts 4": `src/music/f4v2.test.ts` 39 (a bare `new Lead(1, 0, { version: 4 })` plays 1) and `src/music/leadV2.test.ts` 271-272 (`validateSong` refuses 4, message `leadVersion: one of 1, 2, 3`). M4 therefore keeps `SAVED_LEAD_VERSIONS` (1 to 3) in `src/engine/song.ts` and the `versions` option on `Lead` (default `PRE_M4`, 1 to 3; the sequencer and `playLead` pass `LEAD_VERSIONS`). Unmet until released: M4's Done-when "a song storing 4 validates, survives a save and a load, and plays version 4" in its validate, save and load clauses (the sequencer plays an in-memory song storing 4 on version 4), marked `it.fails` at `src/music/leadV4.test.ts` "a song storing 4 validates and survives a save and a load". M8 needs it first: `src/lab/lab.test.ts` 81 validates every lab song, and round 2 builds songs storing 4. Release: `f4v2.test.ts` 39 becomes "version 5 plays 1", `leadV2.test.ts` 271-272 become "5 is refused" with `one of 1, 2, 3, 4`; then `validateSong` reads `LEAD_VERSIONS`, `SAVED_LEAD_VERSIONS`, `PRE_M4` and `LeadOptions.versions` go, and the `it.fails` becomes `it`.

- **C51. Knobs not audible on the generic profile** (30 Nov 2026, M4, `docs/reviews/M4.md` E2; for M5 to M7 and Pedro). Version 4 is wired, but four of the 48 knob cases of the row's "every one of the twelve knobs" line are not met and stay `it.fails` in `src/music/leadV4.test.ts` with 64-seed counts: Hook Tension (the same notes on 43 of 64 seeds) and Roll Tension (24 of 64), because the generic profile's figure values leave few figures to move (M5 to M7 set per-vibe values; no band changed); Drift Busy (30 of 64: the one-onset cells give the same two notes at Busy 0 and 1, and fixing it breaks seven M2 and M3 tests) and Drift Tension (59 of 64: its cells have no tone over a bar line). Decide for Drift: more onsets in its cells, or a smaller claim. One Roll phrase (seed 42596, Tension 1) keeps an unresolved figure after a Lock change (no pitch within a fifth).

## By hand (Pedro)

- **H4. Install the APK and play it** (27 Nov 2026): once the `apk.yml` run on `main` is green, download `groovebox-debug.apk` from https://github.com/apcanario/groovebox/releases/tag/latest and follow `docs/INSTALL.md` (uninstall any earlier APK once). Check: first tap starts the sound, the screen stays on while playing, backing out of the app stops the jam, a take saves to Downloads and shares, a phone stays portrait, a tablet rotates. Say in the next `Notes:` what breaks. Open until Pedro says done.
- **H8. The listen list** (27 Nov 2026; replaces H3 and the listen items of C1 to C30, whose full text is in `docs/archive/backlog-to-phase-4.md`). Play on the phone at https://apcanario.github.io/groovebox/ or in the APK and send what you hear in a `Notes:` line; G7 works it. Open until Pedro says done.
  - **Sound:** is the treble crackle gone, on a jam of ten minutes or more (C1); if not, say whether it is on a saw bass with Env amt high (C2). Default bass and drum levels (C3). Every bass patch was rebuilt in F0 (oscillators now run for the life of a voice set): hear each again, above all the FM and noise basses and a wave change in mid-note; whether the FM bass's wave and sub sit well together, and a gap at a note's start where a blocked sub enters 7 to 24 ms late (C36). The kick: Length's tail from 0.07 to 0.57 s, the drive 9 to 13 cents flat of the body, the drum filter topping at 18 kHz, not 10 kHz (C38).
  - **Leads:** clicks on Drift, and on Ring's Follow turned from low to high (C13, C20). F3 replaces how Drift plans notes, so its sparseness (C11) is judged after bundle 11. The fourteen top vibes' lines in `#lab` (C40); 2-step's lead, narrowed for the drop to C, D, F and sometimes B flat with notes nearly twice as long (C41); Drone over B flat, where 6 of 8 seeds leap 2 to 4 scale steps (C41).
  - **Pads and space:** the long reverb tail, the Drone mode, Swoop glide, the air layer, the lo-fi master (C14).
  - **Vibes:** does each sound like its name (C19); the fourteen top vibes are reworked in bundle 11, so judge the other ten now.
  - **The Drop:** does each vibe's drop land, is the balance of the extra layers right, do Ambient and Drone hold steady through it (C20); does the wind-down feel like a calm-down (C25). A bass that drops out after switching vibes is C24.
  - **Morph:** Ambient and Drone for ten minutes with Morph on, the instrument dropouts, the Voicing dial, Morph's speed (C22). Ambient's first chord measures 2 dB under the next three and Drone steps down 1.2 dB at its chord change (C30): audible or not.
  - **Screen:** is the drum lane readable at 32 px (C7); does the UI feel heavy while playing, and if so switch Motion to Still and say so (C6); does Play show the right state after a first tap (C28); the Filter pad's ghost pointer and the LFO ghost only approximate the sound (C33); how the app feels to open: a top vibe on a cold start, the dice beside the arrows, the picker as a sheet with the top vibes first (C37, F1).
  - **Recording:** record, stop, save or share, play the MP3 back and listen for dropouts or clicks at its start and end; reload and check the song and mix return (C5).

- **H5. Reach test on the Y700** (27 Nov 2026). After bundle 11 lands, open `https://apcanario.github.io/groovebox/#lab` on the tablet in landscape, run the reach test and put the four numbers it shows (viewport width and height, left reach, right reach) in the `Notes:` line of bundle 12. Without them F6 assumes 1280 x 800 and 65 mm.
- **H6. Reference tracks for Signature** (27 Nov 2026). One track each by Natascha Polké, Jon Hopkins and Lane 8, named in the `Notes:` line of bundle 12. Optional: without them F7 builds from spec 10.2.

- **H9. The lab, round 2** (29 Nov 2026). After bundle 11d lands, open `#lab`, go through round 2 (versions 1, 3 and 4 as A, B and C) for the vibes you care about: Keep or Kill each side, tap Best on one, tap Same where you cannot tell them apart; try Lead forward where the lead is too quiet to judge. Then tap Copy results and paste it into the next `Notes:` line. M9 runs on it.

## Decisions for Pedro

A chat takes the Pick of every entry Pedro does not veto: G7 applies them, vetoed or not, the next time it runs (D10 after H4 passes); he vetoes, he does not confirm. Every entry is marked "decision". Until G7 takes one, the app stays as built. Gathered by K1 from the Carried items and the reviews.

**Answered by Pedro, 29 Nov 2026:** every Pick taken (D1 to D5, D7 to D13). D6 differs: keep as built, and the phone floor is a Samsung S25+ class screen and up, so 360 x 640 is not a target and C12 is closed (G7 may drop its 360 x 640 checks only where a row says so). G7 applies D1, D2, D3, D5, D7, D9, D13 and the spec edits they name; D4, D6, D8, D11, D12 need no change; D10 waits for H4.

- **D1. The desk kick quadrant** (decision; C39, `docs/reviews/bundle-10.md` S1). At 1280 x 800 Advanced the quadrant is 74 x 106 px beside the drum filter pad, its 30 px handle over its labels; 120 px needs the filter pad or the FX slots off the desk. **Pick: the drum filter pad goes back into the Sound sheet; the quadrant takes the column's foot (a spec 9.2 edit; undoes F2 S4).**
  - The quadrant is the main way to shape the kick.
  - The filter pad is set once; FX slots are played live.
  - Phone and portrait already keep it off the main pad.
  - Override if: you sweep the drum filter on the desk while playing.
- **D2. Ambient's 8-bar lead loop** (decision; C41, `docs/reviews/F4.md`). Ambient's lead rhythm repeats every 8 bars; only 7, 11 and 13-beat cells as parallel loops stay apart past 64 bars, which breaks "a phrase loops unchanged" for Ambient. **Pick: drop F4's 64-bar line for Ambient; one loop kept.**
  - Ambient plays no lead in any section; heard only through Layer 1.
  - One loop rule for every vibe keeps Lock simple.
  - M7 keeps version 3's chain anyway.
  - Override if: you hear Ambient's lead repeat every 8 bars and mind it.
- **D3. Drone's Groove beat** (decision; C41, C38). Drone's Groove plays Slow pulse, spec 10.3's table says None; `styles.test.ts` requires every vibe's Groove to sound every instrument. **Pick: keep Slow pulse and edit the table.**
  - The every-instrument rule guards all 24 vibes' Grooves.
  - None is one table cell; the rule covers every vibe.
  - Override if: the pulse spoils Drone's stillness to your ear.
- **D4. 2-step's mood** (decision; C41). 2-step is House (minor), so its lead plays only notes minor and dorian share; a bright lead needs a mood change that moves its chords and bass. **Pick: keep House (minor).**
  - A mood change rewrites the whole vibe, not the lead.
  - The lead was just narrowed so the drop widens (C41).
  - Override if: 2-step sounds too dark to you in a jam or the lab.
- **D5. Dub techno's lead rest** (decision; C41, C40). The lead rests about half its phrase (0.49 to 0.55), not nearly all of it as the spec says; sparser breaks the every-knob-audible rule. **Pick: keep about half and edit the spec's words.**
  - Every knob audible is a rule for every lead.
  - Dub techno plays no lead in any section anyway.
  - Override if: Dub techno's line sounds busy in the lab.
- **D6. The Advanced lead lane on short phones** (decision; C12, `docs/reviews/P6.md` S1). At 360 x 640 the lane sits beside Back and New idea, 171 px wide; full width needs about 44 px more height than the dial rows free (full width at 412 x 915). **Pick: keep it as built; no layout change.**
  - At 412 x 915 the lane is already full width (P6).
  - A full-width lane means a spec 8.6 layout change.
  - Override if: you edit leads in Advanced on a short screen.
- **D7. Small tablets get the portrait dock** (decision; C31, `docs/reviews/T1.md`). A tablet under 800 px wide and under 960 px tall (700 x 700, say) gets the portrait dock, which does not fit there. **Pick: such a screen gets the phone layout (a spec 9.1 edit).**
  - The phone layout fits from 360 px wide.
  - A layout that does not fit is worse than a narrower one.
  - The Y700 is not in that range.
  - Override if: you want the pad grid on a split-screen tablet.
- **D8. Drums on the whole Advanced panel** (decision; C32, `docs/reviews/T2.md`). Drums keeps two rows of eight steps per voice, not one row of 16: one row needs 798 px, 649 px are there. **Pick: keep two rows of eight.**
  - Sixteen steps at 48 px do not fit.
  - Two rows read as the bar's two halves.
  - Override if: you would give up the drum lane for one row of 16.
- **D9. The kick's Length range** (decision; C38, `docs/reviews/F2.md` M1). Length runs the tail 0.07 to 0.57 s before a beat's cap, not spec 10.5's 0.15 to 0.5. **Pick: keep 0.07 to 0.57 s and edit spec 10.5.**
  - The ten other vibes need the old curve unchanged.
  - The range covers the spec's at both ends.
  - Override if: Length's ends sound too clicky or too boomy.
- **D10. The APK's INTERNET permission** (decision; C34, `docs/reviews/G6.md` M2). Kept because a WebView without it was not tried on a device; the app loads nothing from the network. **Pick: drop it in the first chat after H4 passes, with one install check.**
  - The offline check is already clean.
  - Dropped, "works offline" becomes a fact of the manifest.
  - Override if: you do not want a second install test.
- **D11. The public debug keystore** (decision; C34, `docs/reviews/G6.md`). `android/app/debug.keystore` is committed so every APK installs over the last. **Pick: keep it committed.**
  - Updates install over each other with songs kept.
  - Debug only; a Play release needs its own key.
  - Override if: you plan a Play Store release.
- **D12. Melody before the harmony pad** (decision; C42, `docs/MELODY-SPEC.md` section 10, choice 3). Bundles 11c and 11d run before bundle 12. **Pick: keep that order.**
  - H9's round 2 needs version 4 built first.
  - The harmony pad moves the lead window; a settled planner helps.
  - Override if: you want the harmony pad on the tablet first.
- **D13. What Root's switch says** (decision; C38, `docs/reviews/F2.md` M6, K1 review E2). The Advanced kick's Root switch reads Root over On or Off; with Root on, Tune turns and does nothing. **Pick: the sub-label names what sets the pitch: "Key" on, "Tune" off.**
  - On or Off does not say that Tune is dead (F2 M6).
  - The screen reader label already says it this way.
  - Override if: you read On and Off faster.

## Bundle 11: phase 4, leads

Read spec 8.5 and 10.3 in full before any row of this bundle. `docs/reviews/P5-patterns.md` shows what the old planner prints.

## Bundle 11b: housekeeping

K1 is in Done. Its open fixes are K2 in Later; its decisions are under "Decisions for Pedro".

## Bundle 11c: melody, the planner

Runs after bundle 11b. Read `docs/MELODY-SPEC.md` in full, with spec 8.5 and 10.3, before any row of this bundle. Each row is one slice for one builder (60 minutes), then a reviewer and a fixer as RUN.md says. No row of this bundle changes what the app plays: `LEAD_VERSION` stays 3 and nothing stores `leadVersion` 4. No existing test, band or threshold is edited or loosened; versions 1 to 3 are not edited.

## Bundle 11d: melody, the fourteen vibes and the lab

Runs after bundle 11c. Read `docs/MELODY-SPEC.md` sections 5 to 8 in full. Each row is one slice for one builder. No row changes what the app plays outside `#lab`. The rules of MELODY-SPEC 7.1 bind M5 to M7: the two hard floors, version 3 must fail, a band moves only inside its row and every move is listed, no band is widened for a 64-seed miss.

### M5. Version 4 profiles: Deep techno, Melodic techno, Minimal techno, Deep house, 2-step

- A `melody` block in each of the five style files, from MELODY-SPEC section 5's table and section 7's starting bands. No other field of a style file changes: not `lead`, not a knob, not a beat.
- `docs/reviews/M5-after.md`: each vibe beside its `bands4` for 8 seeds and for 64, every band the builder moved with the number before and after, and the kept spec 10.3 bands beside what version 4 measures.
- No smoke part (data and tests; nothing plays version 4 outside tests).

**Done when:** for each of the five, 8 seeds' first phrase and the phrase after four change points at the style file's Lock sit inside every `bands4` band and inside the vibe's kept steps, chord tones, range and rest bands (tested); version 3 on the same seeds falls outside at least one `bands4` band for each (tested); no `motifShape` band starts under 0.6 and no `distinct` band under 3, Minimal techno 2 (tested on the style files); the fallback to version 3's planner is used on 0 of 64 seeds for each (tested); every knob's minimum and maximum give different notes under each profile (tested); Deep techno's Lock changes notes only and Minimal techno's never an onset (tested); Melodic techno's highest note first sounds between bar 4 and bar 8 and in one unit (tested); 2-step's Range and Note length are still 0.05 and 0.65 (tested); the version 1 to 3 fixtures of M4 still replay note for note and `git diff` of the five style files shows only the added `melody` block; `M5-after.md` lists every 64-seed miss; `check` passes. A kept band version 4 cannot meet is carried with its numbers, not moved. Whether any of the five now has a melody is Pedro's ear, in the lab after M8.

### M6. Version 4 profiles: Progressive, Drum and bass, Breakbeat, Lo-fi, Synthwave

- As M5 for these five; `docs/reviews/M6-after.md`.
- No smoke part.

**Done when:** the first six lines of M5's Done-when hold for these five (bands for 8 seeds at the first phrase and after four change points, version 3 outside at least one band, the two floors, 0 of 64 fallbacks, every knob audible, only the `melody` block added, each tested or shown as there); Progressive's last quarter sits higher than its first on all 8 seeds and its highest note first sounds after the phrase's middle (tested); Drum and bass keeps exactly one leap of a sixth or an octave per 8 bars and the note after it steps back (tested); Lo-fi's `direction` is negative on all 8 seeds (tested); Synthwave's four bars hold the motif in bars 1 to 3 note for note in rhythm (tested); `M6-after.md` lists every 64-seed miss; `check` passes. Whether a line is good is Pedro's ear.

### M7. Version 4 profiles: Dub techno, Ambient, Downtempo; Drone on version 3

- As M5 for Dub techno, Ambient and Downtempo; `melody: "v3"` on Drone; `docs/reviews/M7-after.md`, with one table of all fourteen at version 4 that a test keeps true.
- Ambient keeps version 3's chain for its rhythm; C41's open decisions (D2, D3) are not touched.
- No smoke part.

**Done when:** Dub techno and Downtempo meet the first six lines of M5's Done-when; Ambient sits inside its `bands4` bands and its kept bands for 8 seeds, and its onsets are those of version 3 on the same seeds, step for step (tested: only pitches differ); Drone at version 4 plays version 3's notes note for note (tested) and has no `bands4`; Downtempo's Lock never changes an onset (tested); all fourteen style files validate (`checkLeadProfile` extended to the `melody` block, tested on a broken block); the ten other vibes' style files are unchanged (git diff, and `otherVibes.test.ts` and `kickVibes.test.ts` pass unedited); `M7-after.md` holds the table of fourteen and every 64-seed miss; `check` passes. Dub techno, Ambient and Drone, with Progressive, are heard only in the lab (C41; D2, D3, D5).

### M8. The lab: round 2 and Copy results

- `src/lab/lab.ts` and `LabPage.tsx` as MELODY-SPEC section 8. First, before any change: a fixture of `labSeeds` for the fourteen vibes and of `tallyLine` on a stored round 1 result, taken from the commit before this row.
- Round 1 pinned to version 3. Round 2: versions 1, 3 and 4 as A, B and C in an order from `LAB_STREAM2`, on round 1's seeds; Keep, Kill, Best, Same; entries under `vibe:index:r2` in the same store; a second tally line; the Lead forward switch; the round switch; Drone's note. The Copy results button and its fallback box.
- `walk_lab` in `tools/smoke.py` checks the new page. One smoke part, core, once.

**Done when:** `LAB_KEY`, `LAB_SEEDS` and `labSeeds` are unchanged: the fixture of `labSeeds` matches for all fourteen vibes (tested); a store holding only round 1 entries parses to the same store and `tallyLine` returns the same string as before the row (tested on the fixture); round 1's new side plays version 3 whatever `LEAD_VERSION` is (tested by setting it to 4 in the test); round 2's order is the same on every visit, uses all six orders across the page, and each side's song differs from the others only in `leadVersion` (tested); Best holds one side per seed and tapping it again clears it; Same is stored apart from the verdicts (tested); a round 2 entry survives a reload and the round 2 tally unmasks it by its stored order, giving kept, killed and best for each of versions 1, 3 and 4 and the count of Same (tested); `parseStore` keeps both key shapes and drops a malformed entry of either (tested); with Lead forward on, every side's song has the Synth and the other layer off in the lab's section and no level or patch field differs from the song with it off (tested); `copyText` returns the stored string verbatim, and `{}` for an empty store (tested); in the browser, versions 1, 3 and 4 each sound on Deep techno's first seed, Best and Same survive a reload, Copy results puts the stored string on the clipboard, the fallback box appears when the clipboard refuses, only `groovebox.lab` is written, and no control is under 48 px at 360 x 640 and 1280 x 800 (smoke core, `walk_lab`); the lab imports nothing from Tone.js (grep); `check` and smoke core pass. This is where Pedro hears version 4 for the first time: H9.

## Bundle 12: phase 4, the harmony pad, Perform and Signature

Read spec 10.2, 10.4 and 10.6, with 9.2 and 9.6, in full before any row of this bundle. A `Notes:` line may carry H5's four numbers and H6's three tracks.

### F5. The harmony pad

- `engine.harmony({ height, expression } | null)` behind the engine layer: the lead window, the arp range, the synth's top voice and, when switched in, pad and drone voicing follow; the bass never. At once, with a glide and no retrigger; expression as a filter and level offset taken off on release.
- The pad UI: lanes from the chord sounding now and the scale, redrawn on the chord change with the finger's height kept; the chord strip; follow chips; Latch; release returns home over one beat; a latched position stored with the section and saved with the song.
- Phone: the Harmony control on the Play tab swaps the lanes area for the pad. Tablet: an eighth rail button, first, its panel the pad at full height. Simple and Advanced the same.
- Colour: the five-stop strip, landing on the bar line, `colour` clamp in the style files of the top vibes; spec section 3's mood line edited as 10.4 says.
- Many fingers (9.6): the pad with a punch pad, a section and DROP.
- Last slice: a recorded take of a slide across every lane in three vibes passes the continuity check.

**Done when:** every lane's pitch is in the song's scale and every wide lane is a tone of the chord sounding then, across a full progression in three vibes (tested); a held height gives a new pitch at the chord change with no new attack (tested on the event log); with the pad held the bass's notes are identical to a run without it (tested); release brings every followed value back to its own setting within one beat, and a latched position survives a section switch and a save and reload (tested); a slide across all lanes makes no jump above the continuity threshold (smoke, nearest part plus one drop group); pad plus Cut plus DROP held together all act (shots walk with three pointers); wide lanes are at least 48 px tall on every size, DROP and Morph have not moved (shots, `PLAY_PLACE`); Colour lands on the bar line and old songs load with their mood (tested); `check` and `smoke` pass.

### F6. Perform on the Y700

- Tablet landscape opens with the right half on Harmony.
- Millimetre sizing from H5's numbers in `Notes:` (spec 10.6): pixels per millimetre for this viewport in `src/ui/size.ts`, wide lanes, punch pads, section pads and DROP at least 10 mm on the short side, everything a thumb hits while playing inside the measured reach. Without the numbers: 1280 x 800 and 65 mm, recorded under Choices.
- No change to the phone or to tablet portrait. Panels that were whole at 1280 x 800 (C32) stay whole.

**Done when:** at the Y700 viewport every performing control measures at least 10 mm on its short side by the stored pixels per millimetre (shots, a new `PERFORM_MM` check); each control's centre lies inside the reach arc of its side (shots); the seven instrument panels are still whole at 1280 x 800 (the `full` tests); rotation still changes layout with no audio gap (core); `check` and `smoke` pass. Whether it plays well in the hands is Pedro's test.

### F7. Signature

- `src/styles/signature.ts`, `top: true`, `signature: true`, built to the table in spec 10.2: beat `signature`, its progressions tagged in the library, its lead profile and cells, its drop recipe, its Morph limits, its `colour` clamp.
- First in the picker on its own full-width tile, first in the bag's order, in the lab.
- If `Notes:` names H6's tracks, tune toward their mood within the table. Copy nothing from them.
- The 25th vibe joins a drop smoke group and the vibes part; `tools/smoke_parts.py` must still place every check.

**Done when:** Signature loads from the picker and from the bag and plays every section (vibes part); its lead sits inside its bands for 8 seeds (tested); its drop measures wider and within the level rule of 8.9 (its drop group); Morph runs ten minutes on it with no repeat by the morph check; the picker still fits every size with its tile added (shots); the README lists 25 vibes; `check` and `smoke` pass. Whether it sounds like him is Pedro's ear.

## Bundle 13: retouch

### G7. Retouch

Runs only when the starter carries a `Notes:` line. After phases 2, 3 and 4 and the install (P1 to P11, T1 to T3, G6, F1 to F7) Pedro plays it and sends notes on the interface, the instruments and the sounds. This row works those notes and nothing else: each note is a fix, grouped by tab. Where a note changes the spec, the spec is edited in the same commit. The row reopens for every new set of notes; it is never Done.

Waiting for this row whether or not a note names them: H8, the listen list, and any pick under "Decisions for Pedro" he vetoes (D6 is the Advanced lead lane at 360 x 640).

**Done when:** every note in the `Notes:` line is either fixed or answered in the reply with the reason it was not; `check` and `smoke` pass.

### M9. New jams on lead version 4, vibe by vibe

Runs only when the starter's `Notes:` line carries the lab's Copy results text with round 2 verdicts (H9). Read `docs/MELODY-SPEC.md` sections 3.1, 8 and 10. One slice.

- Read the pasted store with `parseStore` and the round 2 tally. A vibe moves to version 4 when, over its seeds with a Best, version 4 is Best more often than version 3 and is killed no more often than version 3. Every other top vibe stays on 3. A vibe with no round 2 verdict stays on 3. Where Pedro's note says otherwise for a vibe, his note wins.
- A per-vibe default: `styleSong` stores `leadVersion` 4 for the vibes that moved, 3 for the rest; the default song of `library.ts` stays 3. Jams already saved keep the version they stored.
- The tally and the list of vibes moved go into `docs/reviews/M9.md`. README's "What it does today" and Status say which vibes play which planner; spec 10.3 gains one line pointing to `docs/MELODY-SPEC.md`.
- This changes what new jams play: smoke part vibes, and the drop group of every vibe that moved (2-step is in drop-3), at most two parts in the slice; the close's full smoke covers the rest.

**Done when:** `docs/reviews/M9.md` holds the tally as parsed and, per vibe, the count behind its move or its stay (shown); a new jam of each moved vibe stores `leadVersion` 4 and of each other top vibe 3 (tested); a jam saved with 1, 2 or 3 loads and replays its M4 fixture note for note (tested); the ten other vibes' songs are as before (`otherVibes.test.ts` unedited); the lab's round 1 still plays versions 1 and 3 (tested); if 2-step moved, its drop still measures wider by `WIDER` with no threshold changed (drop-3); README and spec 10.3 are updated; `check` and `smoke` pass. A vibe whose drop group fails only on version 4 goes back to 3 in the same row and is carried with the numbers. Whether the moved vibes sound better in a jam than they did is Pedro's ear.

## Later

Not scheduled. Each becomes a row when Pedro asks for it.

- **L1.** Advanced chord mode: 7ths, 9ths, borrowed chords, inversions.
- **L6.** Knob snapshots per section.
- **L9.** Automatic transitions on a section switch (drum fill, filter drop), chosen per style.
- **L11.** Take one part from another style (only its drums, only its chords, only its sounds).
- **K2. Timing flakes and weak checks** (29 Nov 2026, from K1; `docs/reviews/K1-checks.md`). Each needs a diagnosis run, which K1 could not run. No threshold loosened in any.
  - **The kick sweep's late onsets** (C38, C39, C41): kick 10 or 12 read 5 to 7 ms late against `ONSET_LATE_S` 3 ms, though scheduled 43 to 58 ms ahead; `t0` or the onset finder may be off. One run with `KICK_DEBUG=1` that catches a late hit and prints its profile.
  - **drop-3, twoStep's drop width** 0.256 to 0.292 once at the F3 close, no output kept (C40).
  - **drop-3, the drop's last bar not as wide as the drop** (0.252, C41): a dropped Draw bar line may merge two bars; `judge_wind` now prints it. Put the bar reads on the audio clock, as `wind_controls` does.
  - **drop-4, Lo-fi's wind-down last bar** 51 % against `WIND_LAST_SHARE` 50 % (C37).
  - **The probe's wind-down click** 3.1x against 2.5 (Minimal techno, rep 1), printed, not counted, not seen again (C36).
  - **drop-6 P10b edm wind-down bar line** (C41): fixed by K1 on the conductor's clock; one green run at the K1 close (18:25Z, 460 s), so a second failure is a finding; the P10b print names a lag.
  - **effects, P9 knob-turn click check** (K1 close, 29 Nov 2026): since the check judges every turn it read 2.52 once against the 2.5 line (one clicking turn the old any-of-three pass could hide); the rerun read 1.38 and the fixer's run 1.19, so about one run in three shows a turn near the line. Not diagnosed: which effect and knob; line 2.5 unchanged. A second failure on it is a finding.
  - **The punch grid under a tempo change** (C33, `docs/reviews/T3.md` M6): `walk_punch` to check Cut's end falls on a whole bar of the transport's ticks.
  - **C35's rest:** the cost part's Tail-dial load (70.7 % to 86.1 %, 64.8 % to 83.1 %); core's section long-press and layer 1 accent click, once each under load; the rare Tone error (a drum hit on its own stop); Ambient and Drone's extra layers at -120 dB in the last wind-down bar with about three voices counted; Tone's Draw dropping callbacks later than 0.25 s.

### Later rows closed or moved

Kept here so no row disappears without a record.

- **L3.** Sampled break one-shots for drum and bass. Dropped: Pedro decided on 22 Nov 2026 that every sound is synthesized, with no samples ever.
- **L5.** Stutter and beat-repeat on the Mix tab. Moved into T3 as the Stutter punch pad.
- **L8.** One effect slot per instrument and a lo-fi master. Moved into P9 (two slots per instrument, twelve effects) and P7 (the lo-fi master).
- **L12.** Autopilot. Moved into P11 as Morph.
- **L10.** A play pad: an XY surface that plays in-key notes on a layer by touch. Moved into F5 as the harmony pad (spec 10.4), 27 Nov 2026.
- **L2.** Patch polish pass, driven by Pedro's notes. Closed on 27 Nov 2026: that is what G7 does.
- **L4.** Offline re-render of the event log, in chunks. Archived on 27 Nov 2026: nobody asked for it since G5 made recording work.
- **L7.** Morph between two saved generative patterns. Archived on 27 Nov 2026: Morph (P11) and the one-change-at-a-time rule of spec 10.3 cover what it was for.

## Done

- **M4. Lead version 4 wired in** (30 Nov 2026). Built in one slice, reviewed (fix: `docs/reviews/M4.md`, 3 errors, 3 should-fix, 4 minor), applied except S3 and the rename of the `versions` option (kept as built). Fixtures of versions 1 to 3 for the fourteen top vibes (`src/music/fixtures/m4-v123-leads-7e0c701.json`) were committed first and replay note for note. `LEAD_VERSIONS` is 1 to 4, `LEAD_VERSION` stays 3, `planMotifPhrase` plans at version 4 through `stepPlanned`, Lock (4.8) is in `src/music/leadMotifLock.ts`, `melody: "v3"` plays version 3's planner, the audit and `playLead` take 4. A new jam and every vibe song still store 3; nothing the app plays changed. Unmet and carried: a song storing 4 does not validate, save or load, because `f4v2.test.ts:39` and `leadV2.test.ts:271` forbid it (C50, M8 needs it first); four knob cases (C51). Hook's Shape lean restored; five `it.fails` marks released because their lines became true (M3's Hook last unit and Hook Shape, and the Variation of Hook, Roll and Drift). Bundle 11c is done.
- **M3. A whole phrase: moves, forms, contour, cadence** (30 Nov 2026). Built in one slice, reviewed (fix: `docs/reviews/M3.md`, 3 errors, 6 should-fix, 4 minor), applied except M2 (Roll's sequence on chord changes, carried) and the choices named in C49. Two Done-when lines are unmet and carried as C49a, both marked `it.fails` with their numbers: Hook's "only the last unit differs" (8 of 192 same-chord comparisons) and Phrase at U = 4 "units one and three the same" (7 of 132). `src/music/leadMotif.ts` has the ten moves with `guardMove`, the forms for U = 1, 2, 4 and 8 in the four styles, the anchor path with `stride` and the one-peak rule, the endings and `planMotifPhrase` with its fallback ladder to version 3 (counter 0 at default knobs over 64 seeds, 3 moods, 4 styles). Nothing calls it; nothing the app plays changed.
- **M2. The motif and its realisation** (29 Nov 2026). Built in one slice, reviewed (fix: `docs/reviews/M2.md`: 3 errors, 4 should-fix, 6 minor), all applied; one Done-when line is unmet and carried: 16 different motifs over 16 seeds holds for Hook, Phrase and Roll, not Drift (C48a). `src/music/leadMotif.ts` has `drawMotif`, `realizeUnit`, `ladder`, `stair` and `GENERIC_MELODY` for the four planned styles on seed streams 41 to 49; `data.ts` gains the `MelodyDef` type only. Nothing calls it; nothing the app plays changed.
- **M1. The melody measures and the before table** (29 Nov 2026). Built in one slice, reviewed (fix: 0 errors, 2 should-fix, 3 minor, all applied except M1, kept with its reason: the audit pins the first phrase at two decimals, as MELODY-SPEC 1.2 says). Report in `docs/reviews/M1.md`. `src/music/melodyMeasure.ts` holds the fourteen measures of MELODY-SPEC 6; `npm run melody-audit` prints versions 1 and 3 for the fourteen top vibes on 8 seeds into `docs/reviews/M1-before.md`, and a test fails when a planner's notes change that table. Nothing the app plays changed. Choices: one onset per sixteenth (the higher note kept); direction needs 3 or more notes; syncopation wraps the beat after the phrase's end to its top; cadencePair is 0 when the first half has no onset; a shorter last unit is compared only at positions it can hold; Ambient's unit is the first cell of its chain (so its motifRhythm 0.10 and motifShape 1.00 over one seed differ from the spec 1.2 scratch table).
- **K1. Housekeeping and the decision list** (29 Nov 2026). Built in three slices (a README through M9 with its Status rows, H7 closed, RUN.md's part list with kick, `shots/` ignored anywhere but `portfolio/shots/`: C43 to C46; b three check races fixed on the same thresholds, Detune read before a handed-over chord sounds, a pad tap beside an open panel read late in a bar, drop-6's wind-down end judged on the conductor's clock, report in `docs/reviews/K1-checks.md`; c Carried closed). Every choice-only item (C31 to C34, C37, C38, C40, C42 and the choices of C39 and C41) left Carried: the choices stand as built (full text of every closed item in `docs/archive/backlog-carried-k1.md`), what Pedro must still hear went to H8, and what needs his decision is D1 to D13 under "Decisions for Pedro". The open timing flakes and weak checks, which need a diagnosis run, are K2 in Later; C35 in Carried points there, and one Carried line marks the decision items. Done-when's first line (every Carried item fixed or marked decision) reads C35 as met: it is a pointer, not a fix, and stays in Carried by design because `docs/RUN.md` §3 lists known flakes there (bundle 11b player pass S1). H7's round 1 kills (7 new and 11 old seeds) are not reworked seed by seed: `docs/MELODY-SPEC.md` §1 takes them as the case for version 4. F1's dead `keeper.scratch` (F1 review M4) was already fixed in `src/main.tsx`. Review: fix (`docs/reviews/K1.md`: 2 errors, 6 should-fix, 5 minor), findings applied, among them the held-chord Detune read kept in the turn's bar and the P9 knob-turn check judging every turn. Close: `npm run check` and the full `npm run smoke` passed (CHANGELOG).
- **A1 and A4 of the portfolio repo: the case study folder** (29 Nov 2026). Not a row of this backlog: rows A1 and A4 of `apcanario/portfolio`, worked here as its case prompt asks. `portfolio/` (case.toml, case.md, notes.md, diagrams, shots) moved from the portfolio repo and refreshed against the record at 5df76e7; every change and its source is in `portfolio/notes.md`. `docs/RUN.md` §4 step 3 gains the run-rule line; `.gitignore` ignores `/shots/` at the root only, so `portfolio/shots/` is committed. No source file changed. Found and carried: C43.
- **Bundle 11 player pass** (29 Nov 2026). Every Done-when line of F3 and F4 held on the final build except the two named in C41 (`docs/reviews/bundle-11.md`: 0 errors, 1 should-fix, 3 minor; the should-fix and two minors were README lines, applied; the third minor, the lab's tally line wrapping to two lines, needs no change). Full smoke 13 of 13 and shots 845 screens on 4454ef6; #lab opens at 360 x 640 with no control under 48 px.
- **F4. The other ten top vibes** (29 Nov 2026). Built in two slices (a Melodic techno, Minimal techno, Dub techno, Progressive and 2-step; b Breakbeat, Lo-fi, Drone, Downtempo and Synthwave with the drum direction and the lab for fourteen), reviewed (fix: 2 errors, 2 should-fix, 3 minor, applied or recorded; both errors are unmet or partly met Done-when lines, below), pushed. Reports in `docs/reviews/F4.md` and `F4-after.md`. Six cells and a lead profile with bands per vibe (lead version 3; versions 1 and 2 play note for note, fixtures from 9cfa2da and 003e196), all fourteen inside their bands for 8 seeds (tested), the ten non-top style files untouched. Done-when: Ambient's layers do not realign within 64 bars is UNMET (C41); Drone moves by step only over the first chord, met in part (C41). Carried and choices in C41.
- **F3. The lead planner, the measures and the lab** (29 Nov 2026). Built in six slices (a to f, the last the after table and the Drift measurement), reviewed (fix: 0 errors, 2 should-fix, 3 minor, all applied; M3 stays with its reason), pushed. Reports in `docs/reviews/F3.md`, `F3-before.md`, `F3-bands.md`, `F3-after.md`, `F3-smoke.md`. Deep techno, Deep house, Ambient and Drum and bass plan from 26 rhythm cells; songs saved before this play the old planner note for note (`leadVersion`, fixture tested); the lab at `#lab` is not linked from the UI. C13's 0.43 on Drift was a measuring artifact of P6's watch, not a sound. Full smoke result in CHANGELOG. Carried and choices in C40.
- **G0. Sound spike** (22 Nov 2026). Built, deployed and heard by Pedro: it works, with a slight treble crackle carried as C1.
- **G1. Engine** (22 Nov 2026). Built, reviewed (fix: 0 errors, 7 should-fix, 10 minor, all applied), pushed. Report in `docs/reviews/G1.md`.
- **G2. Shell** (22 Nov 2026). Built, reviewed (fix: 1 error, 5 should-fix, 5 minor, all applied), pushed. Report in `docs/reviews/G2.md`. Bundle 1 is done.
- **G3. Drums, Bass, Synth and Mix tabs** (23 Nov 2026). Built, reviewed (fix: 1 error, 2 should-fix, 9 minor, all applied), pushed. Report in `docs/reviews/G3.md`. Bundle 2 is done.
- **G4. Layer 1 and Layer 2** (23 Nov 2026). Built, reviewed (fix: 0 errors, 1 should-fix, 6 minor, 5 minor and the should-fix applied, loudness minor carried as C4 as a listen item), pushed. Report in `docs/reviews/G4.md`. Bundle 3 is done.
- **G5. Save and record** (23 Nov 2026). Built, reviewed (fix: 1 error, 2 should-fix, 8 minor, all applied; the error was a Tone oscillator leak), pushed. Report in `docs/reviews/G5.md`. Ten-minute take: valid MP3, 600.11 s for 600.01 s, heap +0.6 MB.
- **P1. The frame** (23 Nov 2026). Built, reviewed (fix: 2 errors, 4 should-fix, 5 minor, all applied except M1 and M2, which belong to P3 and P2 and stay in those rows), pushed. Report in `docs/reviews/P1.md`.
- **P1b. The look** (23 Nov 2026). Built, reviewed (fix: 1 error, 4 should-fix, 11 minor, all applied), pushed. Report in `docs/reviews/P1b.md`. Whether it has the wow is Pedro's call.
- **P2. Simple and Advanced** (23 Nov 2026). Built, reviewed (fix: 2 errors, 4 should-fix, 8 minor, all applied except Busy silent in Pad and bass Punch without drive, kept as choices), pushed. Report in `docs/reviews/P2.md`. C4 cleared. Bundle 4 is done.
- **P3. Styles** (23 Nov 2026). Built, reviewed (fix: 1 error, 2 should-fix, 8 minor, all applied; the error was a vibe's sounds and mix landing 0.1 s before the bar line), pushed. Report in `docs/reviews/P3.md`.
- **P4. Simple chords** (23 Nov 2026). Built, reviewed (fix: 0 errors, 5 should-fix, 6 minor, all applied except M2, carried as C10 for P8), pushed. Report in `docs/reviews/P4.md`.
- **P5. Lead styles** (23 Nov 2026). Built, reviewed (fix: 1 error, 3 should-fix, 5 minor, all applied), pushed. Report in `docs/reviews/P5.md`, printed patterns in `docs/reviews/P5-patterns.md`.
- **P6. Lead screens** (23 Nov 2026). Built, reviewed (fix: 0 errors, 3 should-fix, 7 minor, all applied except S1, carried as C12, and S2 applied in part, see C13), pushed. Report in `docs/reviews/P6.md`.
- **P7. Sound additions** (24 Nov 2026). Built, reviewed (fix: 2 errors, 5 should-fix, 9 minor, all applied; the errors were a drone or pad going silent after two wave or patch changes, and the Tail dial stacking a reverb per move). Report in `docs/reviews/P7.md`. C8 cleared. Cost with everything on: about 55% load before, about 59% after (median of 5), worst stall 13.6 ms before and 18.9 ms after.
- **P9. Effects** (24 Nov 2026). Built, reviewed (fix: 3 errors, 4 should-fix, 10 minor, all applied; the errors were Crush and Shifter processors never stopping, and click checks too weak to prove no click). Report in `docs/reviews/P9.md`. Six-slot active cap applied on measured cost.
- **P8. Sixteen more vibes and the full lists** (24 Nov 2026). Built, reviewed (fix: 1 error, 7 should-fix, 6 minor, all applied; the error was 1- and 2-bar chord cards padding Drone and Ambient against spec 8.10). Report in `docs/reviews/P8.md`, fix log in `docs/reviews/P8-fix-progress.md`. C9, C10 and C18 cleared.
- **P10. The Drop** (25 Nov 2026). Built, reviewed (fix: 1 error, 10 should-fix, 7 minor, all applied; the error was the Filter knob doing nothing while the drop is on). Report in `docs/reviews/P10.md`. Conductor and overlay in `src/engine/drop.ts` with its own 48-voice cap, a recipe in each of the 24 style files, DROP on the Play tab in both modes and the Drop page on the Advanced Mix tab.
- **P11. Morph** (25 Nov 2026). Built, reviewed (fix: 1 error, 2 should-fix, 5 minor, all applied, M5 (R1 says seven-part) at close; the error was Morph losing track of an instrument it had taken out or a Lock it had eased on Stop, a load, a new seed or a drop). Report in `docs/reviews/P11.md`. Planner in `src/music/morph.ts`, a Morph switch beside DROP, Morph speed on the Simple Mix tab, a Morph page in Advanced Mix and a Voicing dial on the Pad page; the smoke gained a seventh part, morph. Listen items and changed checks in C22. Bundle 7 is done.
- **R1. A leaner build cycle** (25 Nov 2026). Built in two slices (R1a tools, R1b docs), reviewed (fix: 1 error, 3 should-fix, 5 minor, all applied; the error was a tab file named in no part's fingerprint). Report in `docs/reviews/R1.md`. Per-part smoke fingerprints, the drop part in six groups (twelve parts), one full smoke per row, slices, the watchdog.
- **P10b. The Drop's wind-down** (26 Nov 2026). Built in two slices, reviewed (fix: 3 errors, 5 should-fix, 5 minor), then fixed four times. The second press now eases the extra layers, level, width and overlay voices down bar by bar over the 2 or 4 wind-down bars (`windSteps` in `src/music/drop.ts`, `DropOverlay.wind` in `src/engine/drop.ts`); the Filter value kept during the drop is applied at the end; a press during the wind-down does nothing; the song is unchanged. The smoke's drop parts judge the descent bar by bar. Pushed with drop-5 and drop-6 red on a known defect, C24 (Pedro's decision, 26 Nov). Report in `docs/reviews/P10b.md`.
- **P10c. Bundle 7 player findings** (26 Nov 2026). Built, reviewed (pass: 0 errors, 0 should-fix, 0 minor), pushed. S1 (six Advanced Mix chips one size, icon over the word, inside the padding), M3 (Morph help text true for Sections on and off), M4 (Simple Master dials two by two), M5 (`tools/shots.py` walk of 22 live screens: Morph on, the Drop page, the three DROP states) done, each with a check that fails on the old layout. M1 moved to P10d (closing the band by growing the grid would move DROP up). M2 kept (the spec wins). Report in `docs/reviews/P10c.md`.
- **P10d. Play button state and DROP and Morph position** (26 Nov 2026). Built, reviewed (pass: 0 errors, 0 should-fix, 3 minor, all applied), pushed. The button reads the engine's run state, told at once by Play and Stop, and a run counter drops stale Draw callbacks; a tap decides on what the button shows, and a Stop tap in the first 50 ms is no longer lost (`tapPlay`, five tests, `sample_play` and `walk_play_button` in `tools/shots.py`). DROP and Morph keep one place in Simple and Advanced: Advanced's DROP row sits under the grid, the grid fills the tab, the Play strip is 64 px (52 px under 700 px of height), and the band above DROP (C23 M1) is closed (spec 8.6 and 8.9, `PLAY_PLACE` check). Pushed with drop-6 red on drone and EDM (C27, C24). Report in `docs/reviews/P10d.md`.
- **Bundle 7b player pass** (26 Nov 2026). Every Done-when line of R1, P10b, P10c and P10d true on the final build. 1 error (C24's remaining cause, measured, carried for Pedro's decision), 2 should-fix (page chips on every tab inside their padding, README), 4 minor (the section hold waits for its sheet; three recorded). C24 probed before and after `42d9aad` (8 of 24 runs failing a level line before, 1 of 24 after), C29 not reproduced. C26, C27 and C29 closed, C24 updated, C30 carried. Report in `docs/reviews/bundle-7b.md`. Bundle 7b is done.
- **T1. Three layouts and the docked pads** (27 Nov 2026). Built in three slices, reviewed (fix: 2 errors, 2 should-fix, 5 minor, all applied; the errors were a shots check that failed on Ambient sections that start no note, and the panel cut off at 600 x 960), pushed. Report in `docs/reviews/T1.md`. Size classes in `src/ui/size.ts` (phone, tablet portrait dock, tablet landscape desk, by fit), the labelled pad grid with notes in `src/ui/tabs/DeskPads.tsx`, rotation with no engine call, four-size and edge-size walks in smoke core and `tools/shots.py`. Choices in C31.
- **T2. Advanced without pages** (27 Nov 2026). Built in three slices, reviewed (fix: 2 errors, 3 should-fix, 5 minor, all applied), pushed. Report in `docs/reviews/T2.md`. Every instrument panel shows all its controls at once where it measurably fits (`useFull` in `src/ui/tabs/full.ts`, by screen size only), with pages kept elsewhere; Mix as faders with meters from the one motion loop, Chords as editor and library side by side, Drums with a lane and grouped voice rows. The walk checks whole panels at 1024 x 768 and 8 px of slack, and that every phone control is in the whole panel; a unit test fails if the decision follows the jam's content. Spec 9.1 and 9.2 edited. Full smoke 12 of 12. Carried and choices in C32.
- **T3. Punch pads, movement and many fingers** (27 Nov 2026). Built in three slices (engine, pads, motion and many fingers), reviewed (fix: 2 errors, 3 should-fix, 9 minor, 14 findings applied except parts of M2, M6 and M8), pushed. Report in `docs/reviews/T3.md`. Six punch pads (`src/music/punch.ts`, `src/engine/punch.ts`, `src/ui/punch.tsx`) on the phone's Punch page of Mix and in the tablet band beside DROP, each starting and ending on the beat, bar or sixteenth its rule names, tested on a fake audio clock and in the browser; pads pulse from their instrument's meter and a ghost pointer shows the Filter sweep and the filter LFO, all in the one motion loop (`src/ui/motion.ts`, a test fails on a second loop), all off under Still; `walk_fingers` moves two dials, the XY pad with a pad and three pads with real touch points and fails when only the first finger is handled. Full smoke 12 of 12. Carried and choices in C33.
- **G6. APK** (27 Nov 2026). Built in two slices (a the Capacitor project, b the background stop, workflow and INSTALL.md), reviewed (fix: 2 errors, 3 should-fix, 6 minor, all applied except M2, INTERNET kept, and M6; the errors were Take Save and Share dead in the WebView, and a debug key that differed per runner so updates would not install), pushed. Report in `docs/reviews/G6.md`, notes in `docs/G6-notes.md`. Capacitor 8.6.3 shell (`android/`), portrait on phones and free rotation from 600 dp, native keep-awake and Take plugins, original icon, offline check in `check`, `.github/workflows/apk.yml` to the prerelease `latest`, `tools/release_check.py`. Full smoke 12 of 12. Gradle ran in the workflow (apk.yml run 2 green, release `latest`, per C34); a device not run. Carried and choices in C34. Bundle 9 is done.
- **F0. The rubber-bass fix (C24)** (28 Nov 2026). Built in two slices (a the oscillators run for the life of their voice set, started together once, `src/engine/bassRun.ts`; b the sub's pitch follows the wave's frequency signal, `tools/basscheck.py` with stall, levels and probe), reviewed (fix: 1 error, 3 should-fix, 5 minor, all applied; the error was a wave change in mid-note freeing the wave's set while its sub still sounded, a DC click), pushed. Report in `docs/reviews/F0.md`. Stall test: 0.83 or more on the new build, down to -0.80 on 059fc3b. All nine bass patches within 0.29 dB of the old build. Probe: 0 of 24 runs failed a level line (8 of 24 before). drop-5 and drop-6 three times in a row each. Full smoke 12 of 12. Carried in C36.
- **Bundle 10 player pass** (28 Nov 2026). Every Done-when line of F0, F1 and F2 held on the final build; verdict fix: 0 errors, 2 should-fix, 5 minor, all applied except that S1 (the desk quadrant at 74 x 106 px) was applied in part (C39). README updated (rows to F2, desk filter pad, F0 bullet, thirteen smoke parts, spec section 10), picker line reads "Top vibes" with a "Back" button when switched on, the Kick pages' empty bands filled. Full smoke 13 of 13 and shots 845 screens on a6870b4. Carried in C39.
- **F2. The kick and Thump** (28 Nov 2026). Built in three slices (a the four-part kick voice with Root, `src/engine/kick.ts`, `src/music/kick.ts`, `tools/kickcheck.py`; b the quadrant, the Advanced Kick page, kick fields in the fourteen top vibes, Thump; c the smoke's `kick` part, the sweep check and the click fix), reviewed (fix: 1 error, 5 should-fix, 10 minor, all applied or named; the error was the other vibes' "length" measuring the gap to the next kick, fixture re-recorded from a build of d6052fd). Report in `docs/reviews/F2.md`. Full smoke 13 of 13 (result in CHANGELOG). Carried and choices in C38.
- **F1. Straight in** (28 Nov 2026). Built in three slices (a top flags, the bag and the launch jam; b the cold start, dice and picker sheet; c the smoke's cold-start check, the picker walk at four sizes, the fingerprint report), reviewed (fix: 1 error, 6 should-fix, 4 minor, all applied except S5, S6 and M3, which were the close's; the error was `tools/shots.py` drawing a clock-dependent opening vibe). Report in `docs/reviews/F1.md`. The app opens on the Play tab with a top vibe from a seeded shuffle bag (`src/store/vibeBag.ts`), key and bpm rolled in range, nothing sounding until Play; dice and "Surprise me" land on the bar line; the picker is a sheet with the fourteen top vibes first, a line, the other ten, and a More switch where both do not fit at 48 px (`src/ui/picker.ts`); an untouched launch jam adds nothing to Songs. `walk_cold_start`, `walk_launch_draws` and `walk_picker` in core. Full smoke 12 of 12 after one drop-4 rerun. Carried and choices in C37.
