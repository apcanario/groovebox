# Options for the toolkit, from GRV-2 (24 Dec 2026)

Two patches for `apcanario/toolkit`, made on ea899ad. With them the dial, the tempo, the fader and the drum steps of grv can go to the library and a finger feels no difference. Without them it does (`docs/plans/grv-1/map.md`, part 4), so grv keeps its own code for these controls today.

| File | What |
|---|---|
| `dial-plain.patch` | `dial`: `data-plain` (the first px counts, no fine drag, a tap changes nothing), `data-last` (a second finger on the same dial takes it), `data-way="surface"` (a fader with no thumb: the way is its height). Two tests, six planted faults |
| `step-grid-lift.patch` | `step-grid`: `data-turn="lift"` (a step turns when the finger goes up where it came down; a slide writes nothing). Two tests, three planted faults |
| `groovebox-dial-and-steps.patch` | the proof, not for a merge: grv with the two patches on these controls |

Nothing changes for an app that does not write one of these attributes.

In the toolkit: `git apply <file>`, then `npx playwright test lib-dial lib-steps` in `ui/`, and `node docs/plans/i5/faults.mjs`, `node docs/plans/i6/faults.mjs`.

## What was run
- The toolkit with both patches: 57 of 57 tests of `lib-dial` and `lib-steps` (Chromium), `ui/check.mjs` ok. Each of the nine new faults, and the three old ones that the patch touches, is found.
- grv with the third patch and the patched library: the cases `dial`, `fader`, `tempo`, `two fingers`, `five fingers`, `steps` and `click` of `tests/front/cases.mjs` against the record. Each call of the engine has the same value at the same time. The lines `dials` and `focus` are another text: the proof reads `[role=slider]`, and the value is on a native range then.

## What the app must still do then
- `take.py choice sheet touch-pad dial step-grid --into src/lib`; write the role and the values on the range alone; `motion.ts` reads `aria-valuenow` of a dial for its ghosts, so it needs another place for that number (`data-value`).
- A mark for the focus on dial, fader and tempo (`data-focus`), as the XY pad has.
- With the step grid, arrows go from step to step and a grid is one tab stop.
- Not run: WebKit. Not known: how it feels on a phone.
