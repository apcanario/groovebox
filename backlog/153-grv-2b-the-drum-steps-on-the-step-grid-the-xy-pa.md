---
id: 153-grv-2b-the-drum-steps-on-the-step-grid-the-xy-pa
type: code
size: M
state: waiting
blocked_by: []
touches:
needs_pedro: May a drum step turn when the finger comes down, and may a slide write steps?
place: C-cloud
model: opus
done_when: steps 6 and 7 of part 8 of the map are done, fault 2 is repaired, npm run front is equal but for what known.json names
claim:
---

# GRV-2b. The drum steps on the step grid, the XY pad on the touch pad

The XY pad is done (GRV-2, 24 Dec 2026): it is on the touch pad and a finger feels no difference, also with two fingers.

The drum steps wait for one answer. The step grid of the library turns a step when the finger comes down, and a slide writes each step that it comes to. Today a step turns when the finger goes up, and a slide writes nothing.
1. Down and slide, as the library does it (recommended): the step comes sooner while you play, and it needs no change of the library. A wrong touch writes at once; a second tap takes it back.
2. As today: when the finger goes up, no slide. It needs `docs/plans/grv-2/toolkit/step-grid-lift.patch` in the toolkit.
3. Down, but a slide writes nothing: a small change in the app.

## For Pedro
Device: any
App: a chat on apcanario/groovebox
Button: write the answer
Paste: Item 153: 1, 2 or 3
You see: the next session moves the steps
Minutes: 1
