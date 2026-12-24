---
id: 156-take-drawnon-off-the-pad-and-the-steps-when-the
type: code
size: S
state: done
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model: sonnet
done_when: src/lib is taken from that commit; drawnOn in src/ui/components.tsx is a call of the library's noThrow() or gone; the pad and the steps no longer call it; the cases "throw:" of tests/front/cases.mjs are equal
claim:
closed: 2026-12-24
waits_for: toolkit: LIB-SWIPE is on its main (noThrow() for a part with data-controlled, for an element that leaves the page during the stroke, and with no rule of 5 px)
---

# The library's noThrow in the place of grv's own code

Closed on 24 Dec 2026 with item 157: `noThrows` on the shell (src/ui/tap.ts) stops the throw for each part, also for the parts of the library with `data-controlled`. So grv does not wait for the repair of noThrow() in the toolkit, and nothing is to be taken out when it comes.
