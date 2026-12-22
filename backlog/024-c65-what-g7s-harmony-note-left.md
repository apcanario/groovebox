---
id: 024-c65-what-g7s-harmony-note-left
type: code
size: S
state: ready
blocked_by: [017-d14-the-harmony-pads-lanes-span-one-octave]
touches:
needs_pedro:
place: C-cloud
model: sonnet
done_when: the Drums column's Reverb send bar shows its label and its value with a gap at 1280 x 800 Advanced (tools/shots.py picture), and npm run check passes
claim:
---

# C65. What G7's harmony note left

**C65. What G7's harmony note left** (6 Dec 2026, G7 pass on "The harmony isn't doing anything. I can't listen to melodies or tones shifting at all."; `docs/reviews/G7.md`). (a) For Pedro's veto: D18 (lanes an octave higher), D19 (Pad chip on), D20 (the lead about +3 dB, bounded by C4). (b) Deep house's, Minimal techno's and Deep techno's leads sit mostly under 500 Hz; if still lost, the fix is their register or patch, not level; not done. (c) Signature's lead was silent through two 4 s windows after a slide (a 2-bar hook in an 8-bar phrase, same before G7); for M9 or V3 with C63 a. (d) The look-only items stay open, not worked by this note: C47, C61 b, C64 a to c. (e) Not judged by any script: whether the pad's moves and the louder lead are heard and musical (H8). (f) A louder lead for "can't listen to melodies" needs C4 changed (P2: each layer's Lead, Arp and Pad within 6 dB of their median): a V row, Pedro's call. Measured at `LEAD_TRIM = 1.4` (+2.9 dB), the lead against the pad during its notes: Signature -2.5 dB, Lo-fi -7.0, Downtempo -7.5, Synthwave -1.7, Drum and bass +7.7, Deep house +1.3; at +9 dB it was +4.2, -0.9, -1.6, +4.6, +14.2, +7.1, and C4 failed. (g) C4's margin at 1.4 is thin in the smoke: its three core runs read the worst lead at +5.5, +5.5 and +5.8 dB from the median (line 6); a C4 failure at that size is the lead's run-to-run spread, not a new fault. **S2 close (8 Dec 2026):** `core` failed once on C4 with layer1 generative at -27.5 dB, +7.5 dB from the median, and passed on the rerun (`docs/reviews/S2.md`); a second kind of spread on the same line, for K2. Lowering `LEAD_TRIM` to about 1.3 would widen it; not done.

Section: Carried
