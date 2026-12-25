# Options of the dial for the toolkit, from GRV-2 (24 Dec 2026)

**Done.** The options are in the toolkit since 25 Dec 2026 (18bdd58), and grv takes the dial from there (item 154). This folder is history.

A patch for `apcanario/toolkit`, made on ea899ad. With it the dial, the tempo and the fader of grv can go to the library and a finger feels no difference. Without it it does (`docs/plans/grv-1/map.md`, part 4), so grv keeps its own code for these three today.

| File | What |
|---|---|
| `dial-plain.patch` | `dial`: `data-plain` (the first px counts, no fine drag, a tap changes nothing), `data-last` (a second finger on the same dial takes it), `data-way="surface"` (a fader with no thumb: the way is its height). Two tests, six planted faults |
| `groovebox-dial.patch` | the proof, not for a merge: grv with the patched library on these controls |

Nothing changes for an app that does not write one of these attributes.

In the toolkit: `git apply <file>`, then `npx playwright test lib-dial` in `ui/` and `node docs/plans/i5/faults.mjs`.

## What was run
- The toolkit with the patch: all tests of `lib-dial` (Chromium), `ui/check.mjs` ok. Each of the six new faults, and the three old ones that the patch touches, is found.
- grv with the second patch and the patched library: the cases `dial`, `fader`, `tempo`, `two fingers` and `five fingers` of `tests/front/cases.mjs` against the record. Each call of the engine has the same value at the same time. The lines `dials` and `focus` have another text: the proof reads `[role=slider]`, and the value is on a native range then.

## What the app must still do then
- `take.py choice sheet touch-pad step-grid dial --into src/lib`. The role and the values stand on the range alone; `motion.ts` reads `aria-valuenow` of a dial for its ghosts, so it needs another place for that number (`data-value`).
- A mark for the focus on dial, fader and tempo (`data-focus`), as the XY pad has.
- Not run: WebKit. Not known: how it feels on a phone.
