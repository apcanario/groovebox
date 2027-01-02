---
id: 170-an-effect-that-fades-out-while-the-page-changes
type: code
size: S
state: doing
blocked_by: []
touches: src/engine/fx.ts
needs_pedro:
place: C-cloud
model:
done_when: an engine with Echo that still rings is dropped and a second one starts in the same page: no page error, and the second one sounds; red before, green after
claim: main 2027-01-02T00:34:05Z
---

# An effect that fades out while the page changes its audio context

Found with item 169, in headless Chrome. This app never does it: it loads its page again after a change of Audio. When an effect goes off, FxSlotNode builds a fresh one at the end of the fade (setOn, its function done). If another engine started in between, that fresh one is made in the new context and connected to the old slot: InvalidAccessError, again and again, and in the test the second engine fell silent. The suite stops the clock of the old engine for this (its item 09, point 2), so it is not open there. A repair here: the slot keeps the context it was made in.
