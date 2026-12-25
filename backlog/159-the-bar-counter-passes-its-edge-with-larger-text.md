---
id: 159-the-bar-counter-passes-its-edge-with-larger-text
type: code
size: S
state: done
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model: opus
done_when: at 1.3 times larger text the bar counter stays inside its field from bar 1 to bar 100 at each phone width of tools/textroom.py, and the check reads it at a two-digit bar each time
claim:
closed: 2026-12-25
---

# The bar counter passes its edge with larger text

Found on 25 Dec 2026, on main too, with the same numbers. At 1.3 times larger text the counter in the transport bar (.pill.bar in src/style.css) passes the edge of its field from bar 10 on: by up to 9.3 px at 360 and 412 px wide, 7.3 at 390, 2.4 at 375. At normal text and at 1.15 it fits. The smoke part text sees it only when it reads the header at such a bar, so it is red by chance: once in three runs that day ("24.2bar", 375x812). The repair changes what a person sees with larger text: a picture goes to Pedro first.

**Repaired 25 Dec 2026 (GRV-4).** The counter is fitted for its widest text and keeps one size for all bars; `tools/textroom.py` reads it at every bar from 1 to 100. The picture for Pedro, before above and after below: `docs/reviews/159-bar-counter/larger-text-360.jpg` and `-412.jpg`. From bar 1000 on: item 160.
