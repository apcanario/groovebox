---
id: 018-d15-colour-beside-the-lanes
type: code
size: S
state: ready
blocked_by: [010-l4-look-6-becomes-the-app]
touches:
needs_pedro:
place: C-cloud
model: sonnet
done_when: F4's 64-bar line is gone from the spec and its test for Ambient, and npm run check passes
claim:
---

# D15. Colour beside the lanes

**D15. Colour beside the lanes** (decision; F5 slices d and e, review S9; spec 10.4 edited). A column of five stops at the lanes' right, darkest at the bottom, not a row under the pad. **Pick: keep as built.**
- A row under the pad took the wide lanes under 48 px at 600 x 960 and 768 x 1024.
- The stops share the lanes' height (85 px each at 412 x 915).
- Override if: you want Colour under the pad and accept fewer lane pixels.

Section: Bundle 11g: melody, settled

Built as the pick says. No answer is needed: Pedro can veto it in a `Notes:` line, and G7 works that.

Pedro took this pick on 29 Nov 2026. Bundle 24 (L4) runs first: no retouch is spent on a look that is about to change.
