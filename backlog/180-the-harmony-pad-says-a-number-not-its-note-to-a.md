---
id: 180-the-harmony-pad-says-a-number-not-its-note-to-a
type: code
size: S
state: inbox
blocked_by: []
touches: src/ui/harmony.tsx, tests/front/known.json
needs_pedro:
place: C-cloud
model:
done_when: a screen reader says the note of the harmony pad, and the front end proof names the two cases that change
claim:
---

# The harmony pad says a number, not its note, to a screen reader

Found by the fresh reader of DT-5: the lanes are a slider with no `aria-valuetext`, so a screen reader says "0.3" and not the note. It is so on every screen, and the front end proof holds the phone's words to those of `main`, so it is a row of its own.
