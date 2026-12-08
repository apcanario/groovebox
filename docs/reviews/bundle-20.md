# Bundle 20 player: S2, a new track every time

Player: Opus 5.5, fresh agent. HEAD 72c0832 (S2 slices 40ccf94, 435112c, 03c6e5a; fix 6daa223; close 72c0832). 8 Dec 2026.

## Runs

- `npm run check`: passed (tsc, vitest, the tool tests, build, offline check).
- `npm run smoke` (ledger): **FAILED, part `core`, once** (16.7 min): `layer2: the pad filter's move was placed only -70 ms before its step time; read -70 ms after it` (tools/smoke.py:1633). Every other part green in the ledger on its fingerprint and skipped. This is the known scheduling-under-load check (C35; F3-before.md:42 saw `layer1 ... -130 ms` and passed on a rerun); S2 changes no engine file and no file under `src/engine/`. The player ran two short vitest runs (about 2 s each) in the first minutes of `core`, which adds load. Not rerun: a second `core` run (about 17 min) does not fit the 60-minute budget. The main chat reruns `core` once before any push; if it fails again on the same line it is a finding, not a flake.
- `python3 tools/shots.py`: SHOTS PASSED (9.9 min).
- One-off script (not committed, deleted): for each of the 25 vibes, 20 seeds, through the real paths (`launchTake` with a stored bag holding the vibe for the top vibes, `drawLaunch(ids=[vibe])` for the ten others; `drawNext` for the dice and Surprise me with a stubbed local storage; `loadVibe` for a tile and `stepTo` from the previous tile for the arrows, both with a fake ctx), switch off. Every path gave a song different from `vibeSong(id)` on **20 of 20** draws for every vibe, and different in chords or layer seeds (not only key and bpm) on 20 of 20.

## Done-when, line by line

| Line | True now | Evidence |
|---|---|---|
| 25 vibes, 20 draws give at least 15 different songs; same seed same song (tested) | Yes | src/music/drawVibe.test.ts:35, :39 |
| Every drawn song validates, keeps mood, beats, bass and synth rhythms, patches, lead style; bpm in range; every chord a degree of its key (tested) | Yes | drawVibe.test.ts:43-81 (gen minus seed, leadVersion, patches, fx, mix, degrees < scale length) |
| A vibe with progressions of its mood draws other chords on some seeds (tested, per vibe, the vibes without listed) | Yes | drawVibe.test.ts:96, :111 (none without) |
| Tile, arrows, dice, Surprise me, launch go through the draw (tested on the UI path) | Yes | src/ui/vibeDraw.test.ts:149 (the components' own handlers), :217, :231 (main.tsx pinned to `launchTake`); one-off above |
| `styleSong`, `vibeSong`, `rollVibe`'s callers outside the UI unchanged; `otherVibes.test.ts` unedited | Yes | no diff in src/lab, src/music/leadAudit.ts, otherVibes.test.ts since cc25add; drawVibe.test.ts:107, :118, :126 |
| The scripts' switch gives the fixed song, and the full smoke passes with no threshold changed | Partly | switch: yes (vibeDraw.test.ts:246, :331; every tool page sets `BAG_SEED`/`FIXED_SONG`); no threshold changed in the S2 diff; full smoke: `core` failed once on the timing line above, not yet rerun |
| A saved drawn jam reloads identical (tested) | Yes | vibeDraw.test.ts:270, :295, :308 |
| Spec 8.2, 10.1, 10.2 and README "What it does today" and Status updated | Yes | docs/SPEC.md:146, :558, :565; README.md:31, :137, Run it :156 |
| `check` and `smoke` pass | Partly | check yes; smoke see above |

Screens: S2 changes no screen. The 360 x 640 picker and Play shots match the pre-S2 look (docs/design/look/ v4): no cut-off or wrapped text, tiles and controls 48 px. Nothing to report.

## Findings

### Error

None in the code or the docs. The smoke's `core` failure is a run result, recorded above; it needs one rerun by the main chat.

### Should-fix

None.

### Minor

**M1. README Run it says the switch opens "its fixed song (the style file's, as `#lab` and the audits play it)" for every vibe; at the launch, the dice and Surprise me it is the file's song with key and bpm rolled (`rollVibe`).**
README.md:156. The code is right (that is what the scripts had before S2, so fingerprints hold); the line overstates. Fix: "every vibe opens its fixed song (the style file's, as `#lab` and the audits play it; at the launch, the dice and Surprise me with its key and bpm rolled, as before S2) instead of a fresh take." Spec 10.1 is not affected.

**M2. README.md:31 and docs/SPEC.md:558 say each draw takes "one seed from the clock"; with a stored bag (the normal case on the phone) the take of the launch, the dice and Surprise me is seeded by the bag's own generator (`drawFromBag` ignores `seed` when the bag is in storage: src/store/vibeBag.ts:107-108), which was seeded from the clock once.**
Every draw is still a new seed from the seeded generator, so the behaviour meets the row; only the wording is loose. Fix: "one seed per draw, from the clock (the dice, Surprise me and the launch: from the bag's generator, itself seeded from the clock)", or leave it.

## README and spec

README "What it does today" (line 31), Status (line 137) and Run it (line 156) describe what the app does now, the switch `groovebox.fixedSong` included; nothing for S2 remains in "Where it is going". Spec 8.2 (line 146), 10.1 (line 558) and 10.2 (line 565) match the code (`drawVibe`, src/music/styles.ts:321; `vibeTake`/`launchTake`/`tapSeed`, src/store/vibeBag.ts), apart from M2's wording. Morph's journey seed stays from the vibe's name (src/music/morph.ts:111), which is the row's "Morph recipes stay the style's".

## Verdict

**Pass, pending one `core` rerun.** No error or should-fix in the bundle's code, tests or docs; two minor wording findings (M1, M2). The full smoke failed once in `core` on the known pad-filter timing check (C35) under added load; the main chat reruns `core` before pushing.

Fixer: Opus 5.5, fresh agent. M1 applied (README Run it: tile and arrows give `vibeSong`, launch, dice and Surprise me `rollVibe` with key and bpm rolled; src/store/vibeBag.ts:41, :152). M2 applied in README.md:31 and docs/SPEC.md:558 (tile and arrows: `tapSeed`; launch, dice, Surprise me: the stored bag's generator, src/store/vibeBag.ts:107-108, or the clock's without storage). Docs only; `npm run check` passed.
