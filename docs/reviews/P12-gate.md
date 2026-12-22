# P12: what the gate runs, and how long it takes

22 Dec 2026. Seconds on GitHub (`ubuntu-26.04`, 4 cores), runs 51086058353 and 51090921201 of `gate`. Limits: under 10 minutes for a normal change, under 20 when every row step runs (`scripts/guard/` fails the job there).

## Before
A changed file of `src/` ran `check` and one smoke part. `core`, the default, took about 14 minutes alone and `morph` 16 (nightly run 51036530547), so a normal change took 17 to 20 minutes.

## Now
| What | Seconds | Runs for |
|---|---|---|
| Checkout, install, tools, verify | 45 | every pull request; a docs-only change stops here |
| `check` | 214 | each file that a test reads or the build takes |
| `pages`: controls 115 + layers 105, desk 225, dock 223 + screens 70 | 293 | `src/ui/`, the stylesheets |
| `play`: vibes 255, core 82 + songs 42 + harmony 112, morph 157 | 255 to 270 | songs, vibes, leads, sequencer, engine; the default of `src/` |
| `sound`: effects 135, additions 113 + hands 49, drop 87 | 162 | effects, patches, the Drop, punch pads, `audio.ts` |
| `low`: kick 39 + bass 42 | 81 | the kick and the bass voices |

- **A normal change** is 45 + 214 + one step: 340 s (`low`) to 550 s (`pages`).
- **Every row step** (`package.json`, the build files, or a branch that touches all): 1,065 and 1,075 s, 18 minutes. This branch is that case.
- `+` is one after the other in one lane; a comma is a lane beside it.

## At night only
clicks, kick-sweep, drop-1 to drop-6, morph-long and cost. In the first nightly run, before the cut, the jobs of the drop groups, `morph` and `cost` alone took 57 minutes. Two of them need a quiet machine (kick-sweep, cost). In the row gate's quarantine, because they fail on `main` too: `lab` (backlog 001) and `levels` (backlog 002). `tools/test_smoke_parts.py` (`GateSteps`) fails when a part is in no step, when one file starts two steps, or when a file of the app starts none.

## The map, tried with planted faults
Each in a scratch clone, one commit, `python3 .agent/gate.py run --base HEAD~1`:

| Fault | Step | Caught by |
|---|---|---|
| `src/engine/fx.ts`: Tremolo with no depth | `sound` | effects: "tremolo on drums is not audible", on all five instruments. `check` passed: 2,211 tests |
| `src/ui/tabs/ChordsTab.tsx`: "Move right" leaves the chord where it is | `pages` | controls: "move and remove failed". `check` passed |
| `src/ui/vibes.tsx`: a tap on a vibe loads nothing | `play` | vibes, songs. `check` passed |

## Not the same as before
- One read changed: "Morph is on by default in Ambient" read the switch in the same instant as the engine's song change. On GitHub it failed once. Measured: the engine is right at once, the screen follows 0 to 47 ms later. The check now waits for the switch as the tap check in the same walk does (2 s). A switch that stays off still fails (tried).
- `core` was one browser session of 14 minutes. Now each part starts from a fresh first launch, so a fault that shows only after ten minutes of use is for morph-long.
- A part that failed or passed only by its place in the old order: `check_peak` (backlog, "The drop's first bar is louder right after the Drop walk"). It stays where it was.
