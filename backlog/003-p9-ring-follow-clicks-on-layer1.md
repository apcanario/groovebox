---
id: 003-p9-ring-follow-clicks-on-layer1
type: code
size: S
state: ready
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model: opus
done_when: the note or the node that clicks is named in docs/reviews/, and smoke part `clicks` passes three times in a row on GitHub with the 2.5 line unchanged
claim:
---

# P9: ring Follow clicks on layer1

Found by the first nightly run, 22 Dec 2026 (run 51036530547, commit f605349). From its log:

```
- P9: ring Follow turned low to high: a click on layer1 in 1 of 3 turns (1.0, 0.5, 3.0 times the steady sound's)
```

The line is 2.5. K2 holds the older failures, about one run in three. Smoke part `clicks`.

**25 Dec 2026 (GRV-4, `docs/reviews/GRV-4-three-reds.md`):** the note and the node are named: the arp's highest notes, 1397 and 1568 Hz, in Ring's oscillator. It does not click; the check judged a high note against lower ones. The check now also counts the notes of the turn itself, with the line of 2.5 unchanged: the old one was red in 5 of 6 runs, the new one in 0 of 6, and both find a planted click. The whole part passed once in a cloud container, with 1.12 as the largest jump. **What is left:** part `clicks` three times in a row on GitHub, where it plays at night, after the merge.
