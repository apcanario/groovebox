---
id: 147-the-gate-takes-18-minutes-when-a-change-touches
type: code
size: S
state: ready
blocked_by: []
touches:
needs_pedro:
place:
model:
done_when: a change of package.json, which runs every row step, takes under 12 minutes on GitHub with no check dropped
claim:
---

# The gate takes 18 minutes when a change touches everything

Measured on 23 Dec 2026 (pull request 13): unit about 3 min, then pages 305 s, play 257 s, sound 163 s, low 81 s, lab 56 s, one after the other: 1,054 s. The guard stops at 20 minutes. A normal change starts one row step and takes 6 to 9 minutes. The steps wait for music most of the time, so two at a time may be the way; the timing checks must stay steady.
