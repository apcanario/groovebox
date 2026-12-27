---
id: 176-two-questions-about-the-panels-from-gr-12
type: code
size: S
state: done
blocked_by: []
touches:
needs_pedro: May the two proposals stand: the numbers of the XY pad move to its top right corner, and note names keep their sharps?
place: phone
model:
done_when: Pedro's answer is built or written here
claim:
closed: 2026-12-27
---

# Two questions about the panels (from GR-12)

From items 032 and 036, GR-12.

1. **The numbers of the XY pad lie over the dot.** On a phone at 390 x 844, Advanced, Layer 1, the readout ("4.0 kHz · 20%") covers the lower half of the dot at the pad's first position. Proposed answer: the readout goes to the top right corner, where the dot is seldom. It is a choice of look, so it is not built.
2. **Chord names use sharps only,** also in flat keys: "A#m", not "Bbm". Proposed answer: keep it. The key picker says the same names, so there is one system.

## For Pedro (as asked by GR-12; closed by the ruling below)
Device: phone
App: Chrome
Button: Open https://apcanario.github.io/groovebox/, tap advanced, then layer 1, and look at the dark pad.
Paste: Notes: readout top right <yes or no>, keep sharps <yes or no> (send it in a chat on apcanario/groovebox)
You see: An orange dot with the numbers over it.
Minutes: 2

**Ruling, GR-21, 27 Dec 2026.** Both proposals stand, under the authorization reported by Conductor 16. No answer from Pedro himself is known for either.

1. The readout is at the top right of the pad on the Advanced Layer tabs. Layer 2 is the same component, so it goes with layer 1; every other pad keeps its readout at the bottom right. To turn it back: delete the rule `.layertab.adv .xy .rv` in `src/style.css`, its test in `src/ui/lookStyle.test.ts`, its check in `XY_CLEAR` of `tools/shots.py`, its two rules in `tests/front/known.json` and its words in `docs/SPEC.md` 8.12. Pictures: `docs/reviews/GR-21/`.
2. Chord names keep sharps only. Nothing was built.
