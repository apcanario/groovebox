---
id: 031-c63-what-f7-left
type: code
size:
state: inbox
blocked_by: []
touches:
needs_pedro:
place:
model:
done_when:
claim:
---

# C63. What F7 left

**C63. What F7 left** (6 Dec 2026, F7 close; `docs/reviews/F7.md`, `docs/reviews/F7-review.md`). (a) Owner M9 or V3 (review S3): Signature's lead has no "highest note around bar 6" (spec 10.2, Layer 1): it plays `"v3"`, whose Hook has no peak placement. Version 4 has one (`peak`, `peakAt`); when M9 moves Signature to version 4 from Pedro's taps, or V3 works it, set its peak at bar 6 of the 8-bar phrase and test that the phrase's highest note falls within a bar of it on 8 seeds. (b) Owner M9 or V3 (review N5): the bands were set on the 8 seeds the test runs; at 64 seeds (one-off `auditVibe("signature", 64)`) 63 of 64 sit inside every band, the one outside under `chordTones`' floor 0.6. The margin is thin; no threshold moved. (c) For the bundle 12 player pass: the full `tools/shots.py` was not run in F7 (the picker, the borrowing picker and the lab were, at four sizes); since F7 a 740 px tall screen shows the picker's More switch (both groups need 777 px). (d) Signature's ten minutes of Morph are a dry run (`__morphDry`, in `p11.test.ts` and the morph part), not ten minutes of audio; the live-equals-dry proof is Ambient's. (e) For K2, two first-run failures of the close's full smoke that passed on the rerun and are not listed flakes (`docs/reviews/F7.md` "Close"): `core` harmony fingers, DROP not on with the pad and Cut (`'drop': 'none'`); `drop-3` drum and bass's master peak -0.41 dBFS in the build against -0.5 (-1.0 on the rerun).

Section: Carried
