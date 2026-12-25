---
id: 154-grv-2c-dial-tempo-and-fader-on-the-library-s-dia
type: code
size: M
state: done
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model: opus
done_when: step 8 of part 8 of the map is done and a finger feels no difference: the three dial cases, the fader cases and the tempo case of tests/front/cases.mjs are equal
claim:
closed: 2026-12-25
---

# GRV-2c. Dial, tempo and fader on the library's dial

As it is, the library's dial changes three things under a finger (3 px of dead way, a fine drag at 72 px to the side, two taps set the standard value) and its touch area is smaller. The map says where grv's touch is better: part 7.

GRV-2 (24 Dec 2026) wrote the options as a patch with tests (`data-plain`, `data-last`, `data-way="surface"`) and tried them on a copy of grv: each call of the engine in the cases of dial, fader, tempo, two and five fingers is equal. What the app must still do: docs/plans/grv-2/toolkit/README.md.

The record is of main 692565b, after item 157, and known.json is empty (24 Dec 2026). The throw of a stroke is stopped for the whole shell (`noThrows` in src/ui/tap.ts), so the library's dial needs nothing for it.

Done on 25 Dec 2026 with toolkit 18bdd58. The five cases that done_when names are equal; what is meant to differ stands in tests/front/known.json.
