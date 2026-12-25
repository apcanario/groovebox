---
id: 162-the-page-hangs-when-the-tempo-is-set-again-to-wh
type: code
size: S
state: done
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model: opus
done_when: a test on Tone's own clock hangs without the repair and passes with it at each whole tempo, and the built app no longer hangs by the same keys
claim:
closed: 2026-12-25
---

# The page hangs when the tempo is set again to what it is

Found on 25 Dec 2026 in another app that runs this engine. When the tempo glides to the tempo it has but for a rounding error, Tone's clock loses ticks, throws, or finds the same tick again without end, and the page hangs. Here it needs a playing song: a step up and back in one moment of the audio clock hung the page at 145 and 153 bpm, and gave page errors at 132; the lab gave the errors at each second side of a vibe at 132. Repaired the same day (GRV-6): src/engine/tempo.ts.
