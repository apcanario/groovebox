---
id: 059-d18-the-harmony-pads-lanes-an-octave-higher
type: code
size:
state: done
blocked_by: []
touches:
needs_pedro:
place:
model:
done_when:
claim:
---

# D18. The harmony pad's lanes an octave higher

**D18. The harmony pad's lanes an octave higher** (decision; G7, `docs/reviews/G7.md` choice 1; spec 10.4 edited). The lanes run from the chord's root an octave over the chord as voiced (A4..G#5 roots, `LANE_LIFT = 12`), not from the voiced root. **Pick: keep as built.**
- From the voiced root the top half of the pad moved the Synth and the pad little or nothing: the chord heard moved at 234 of 315 vibe-heights, 306 after.
- The lead's window centre (MIDI 72 to 77) sat above most of the old lanes, so it only went down.
- Override if: the pad now pulls everything too high. Veto: `LANE_LIFT = 0`.

Section: Bundle 11g: melody, settled

Built as the pick says. No answer is needed: Pedro can veto it in a `Notes:` line, and G7 works that.
