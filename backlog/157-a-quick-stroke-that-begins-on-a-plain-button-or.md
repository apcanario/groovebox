---
id: 157-a-quick-stroke-that-begins-on-a-plain-button-or
type: code
size: S
state: ready
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model: opus
done_when: a case like throw: of tests/front/cases.mjs for a tab, a section tile and the ground is red before and green after; the songs list and the lab scroll as before; a trembling tap still counts
claim:
---

# A quick stroke that begins on a plain button or on the empty ground takes the next tap away

GRV-3 (24 Dec 2026) repaired this for each place that a finger draws on (drawnOn in src/ui/components.tsx). A swipe that begins on a tab, a section tile, a lane of Play or the ground is still a throw for the browser: the next tap within about a second is lost (3 to 8 of 8 on main with one finger, 8 of 8 with two and five). A tap that slips more than 16 px is such a swipe, so the second try of a person is lost too. The way to try first: drawnOn on the parts of the shell that do not scroll, not on the document, or the lists would wait for the page before they scroll.
