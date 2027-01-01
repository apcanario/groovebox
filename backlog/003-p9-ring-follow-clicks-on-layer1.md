---
id: 003-p9-ring-follow-clicks-on-layer1
type: code
size: S
state: done
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model: opus
done_when: the note or the node that clicks is named in docs/reviews/, and smoke part `clicks` passes three times in a row on GitHub with the 2.5 line unchanged
claim:
closed: 2027-01-01
---

# P9: ring Follow clicks on layer1

Found by the first nightly run, 22 Dec 2026 (run 51036530547, commit f605349). From its log:

```
- P9: ring Follow turned low to high: a click on layer1 in 1 of 3 turns (1.0, 0.5, 3.0 times the steady sound's)
```

The line is 2.5. K2 holds the older failures, about one run in three. Smoke part `clicks`.

**25 Dec 2026 (GRV-4, `docs/reviews/GRV-4-three-reds.md`):** the note and the node are named: the arp's highest notes, 1397 and 1568 Hz, in Ring's oscillator. It does not click; the check judged a high note against lower ones. The check reads the turn in slices now, each against its own notes, with the line of 2.5 unchanged: 0 false reds in 235 readings on a full machine, before 10, and more of the same planted clicks found (319 of 400, before 313). **What is left:** part `clicks` three times in a row on GitHub, where it plays at night, after the merge.

**27 Dec 2026 (GR-7, `docs/reviews/GR-7-ring-follow.md`):** recorded sample by sample (`tools/ringcheck.py`), at three tempos, three rates of the arp and five uses of Follow, on four instruments: no click. The old check is red on the same clean carrier (3.77 and 4.00, line 2.5). No sound was changed. **What is left:** two more green nights of part `clicks`. With the repaired check it has one, 26 Dec 2026 (run 51934957716). If a night is red, run `tools/ringcheck.py` first.

**Done, 1 January 2027.** The note and the node are named (`docs/reviews/GRV-4-three-reds.md`), and part `clicks` passed on GitHub in all seven nightly runs from 26 to 31 December, with the line of 2.5 unchanged (the last: run 52956321304). The night as a whole was red four times since the 28th, for other parts: items 183 and 042.
