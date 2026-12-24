---
id: 156-take-drawnon-off-the-pad-and-the-steps-when-the
type: code
size: S
state: waiting
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model: sonnet
done_when: src/lib is taken from that commit; drawnOn in src/ui/components.tsx is a call of the library's noThrow() or gone; the pad and the steps no longer call it; the cases "throw:" of tests/front/cases.mjs are equal
claim:
waits_for: toolkit: LIB-SWIPE is on its main (noThrow() for a part with data-controlled, for an element that leaves the page during the stroke, and for a stroke that comes back to where it began)
---

# The library's noThrow in the place of grv's own drawnOn, when it has the three repairs

GRV-3 (24 Dec 2026): noThrow() of toolkit 81103dd leaves three gaps, each measured in grv, each with the next tap lost each time:
- core.js does not call `sync` for a part with `data-controlled`, so the XY pad and the drum steps had no noThrow() at all.
- A stroke that goes out and comes back within 5 px of its start counted as no stroke.
- An element that leaves the page under the finger (a harmony lane at a chord change) takes its touches with it. grv gives each lane the listener.

So grv has its own `drawnOn` in src/ui/components.tsx, which does what noThrow() does without the second gap.
