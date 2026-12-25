---
id: 002-c4-layer1-generative-is-7-9-db-over-the-median
type: code
size: S
state: done
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model: opus
done_when: ten readings of the check are in docs/reviews/, the cause is named (spread of the reading, or level), and smoke part `core` passes with the 6 dB line unchanged or a question for Pedro is on this item
claim:
closed: 2026-12-25
---

# C4: layer1 generative is 7.9 dB over the median

Found by the first nightly run, 22 Dec 2026 (run 51036530547, commit f605349). From its log:

```
- C4: layer1 generative at -26.2 dB, +7.9 dB from the median of the layer modes
C4, solo levels (dB): layer1 generative -26.2, layer1 arp -35.5, layer1 pad -34.3, layer2 generative -29.2, layer2 arp -34.1, layer2 pad -35.2; median -34.1
```

The line is 6 dB. C65 (f, g) and C72 hold the older readings (+5.5 to +7.5 dB). A change of the lead's level is Pedro's call. Smoke part `core`.

Done: docs/reviews/002-c4-levels.md. The reading jumps, and the lead stands 1 dB under the line on purpose. The check takes nine windows now; the line is unchanged.
