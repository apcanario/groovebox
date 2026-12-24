---
id: 154-grv-2c-dial-tempo-and-fader-on-the-library-s-dia
type: code
size: M
state: waiting
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model: opus
done_when: step 8 of part 8 of the map is done and a finger feels no difference: the three dial cases, the fader cases and the tempo case of tests/front/cases.mjs are equal
claim:
waits_for: toolkit: docs/plans/grv-2/toolkit/dial-plain.patch of this repo is on its main
---

# GRV-2c. Dial, tempo and fader on the library's dial

As it is, the library's dial changes three things under a finger (3 px of dead way, a fine drag at 72 px to the side, two taps set the standard value) and its touch area is smaller. The map says where grv's touch is better: part 7.

GRV-2 (24 Dec 2026) wrote the options as a patch with tests (`data-plain`, `data-last`, `data-way="surface"`) and tried them on a copy of grv: each call of the engine in the cases of dial, fader, tempo, two and five fingers is equal. What the app must still do: docs/plans/grv-2/toolkit/README.md.

The record is of main c40bb4d since GRV-3 (24 Dec 2026). When GRV-3 is merged, it comes again from the new main and known.json is emptied, first of all. The dial, the tempo and the fader have `drawnOn` (src/ui/components.tsx): with the library's dial look if its noThrow() has the repairs of item 156.
