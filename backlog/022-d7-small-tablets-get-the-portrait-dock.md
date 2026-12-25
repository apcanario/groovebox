---
id: 022-d7-small-tablets-get-the-portrait-dock
type: code
size: S
state: done
blocked_by: [011-l4-look-6-becomes-the-app]
touches:
needs_pedro:
place: C-cloud
model: sonnet
done_when: a 700 x 700 screen gets the phone layout (tested), spec 9.1 says it, and npm run check passes
claim:
closed: 2026-12-25
---

# D7. Small tablets get the portrait dock

**D7. Small tablets get the portrait dock** (decision; C31, `docs/reviews/T1.md`). A tablet under 800 px wide and under 960 px tall (700 x 700, say) gets the portrait dock, which does not fit there. **Pick: such a screen gets the phone layout (a spec 9.1 edit).**
- The phone layout fits from 360 px wide.
- A layout that does not fit is worse than a narrower one.
- The Y700 is not in that range.
- Override if: you want the pad grid on a split-screen tablet.

Section: Decisions for Pedro

Pedro took this pick on 29 Nov 2026. Bundle 24 (L4) runs first: no retouch is spent on a look that is about to change.
