---
id: 144-the-chosen-vibe-s-name-is-light-on-its-colour
type: code
size: S
state: inbox
blocked_by: []
touches:
needs_pedro:
place:
model:
done_when:
claim:
---

# The chosen vibe's name is light on its colour

L4, 22 Dec 2026. In the vibe picker the chosen tile's name is drawn in --body on the vibe's colour (coral: 1.8 to 1). Spec 8.12 says text on a colour fill is ink. It was so in look 6 as Pedro approved it, and L4 changed no picture, so it stays. Fix: .vibe.on takes color: var(--ink) in src/style.css (base layer), and tools/lookuse.py reads the colour of a chosen item's text.

The same light text is in two more places, also from before L4: `.rootsw.on` (the kick's Root switch, on its instrument's colour) and `.err` ("recording failed", 13 px coral on the body, 1.84 to 1). `color-scheme: dark` on `:root` is also older than L4: the look is light, so `light` is right, but a phone that forces dark pages may then recolour the app; try it on the phone first.
