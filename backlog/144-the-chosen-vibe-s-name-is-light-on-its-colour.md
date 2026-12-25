---
id: 144-the-chosen-vibe-s-name-is-light-on-its-colour
type: code
size: S
state: done
blocked_by: []
touches:
needs_pedro:
place:
model:
done_when: the words of the chosen vibe (in the vibe picker and in the borrow picker) and of the Root switch when on are ink on their colour, 4.5 to 1 or more on each colour; tools/lookuse.py reads this contrast and is red on the build before; Pedro has seen docs/reviews/GRV-7-ink/old-new.jpg and said yes
claim:
closed: 2026-12-25
---

# The chosen vibe's name is light on its colour

L4, 22 Dec 2026. In the vibe picker the chosen tile's name is drawn in --body on the vibe's colour (coral: 1.8 to 1). Spec 8.12 says text on a colour fill is ink. It was so in look 6 as Pedro approved it, and L4 changed no picture, so it stays. Fix: .vibe.on takes color: var(--ink) in src/style.css (base layer), and tools/lookuse.py reads the colour of a chosen item's text.

The same light text is in two more places, also from before L4: `.rootsw.on` (the kick's Root switch, on its instrument's colour) and `.err` ("recording failed", 13 px coral on the body, 1.84 to 1). `color-scheme: dark` on `:root` is also older than L4: the look is light, so `light` is right, but a phone that forces dark pages may then recolour the app; try it on the phone first.

**Picture, 25 Dec 2026 (GRV-7).** `docs/reviews/GRV-7-ink/old-new.jpg`: the vibe picker and the Kick page, old and new, 412 x 915. The change is not in the app; it waits for Pedro's yes. It is three lines in `src/style.css`: `var(--body)` becomes `var(--ink)` in `.vibe.on`, `.rootsw.on` and `.rootsw.on span`. Measured: the vibe on violet 1.78 to 1, then 5.07; Root on coral 1.84, then 4.91. `.err` and `color-scheme` are not in the picture and not in the done_when.

**In the app, 25 Dec 2026 (GRV-7).** Pedro said yes to the picture; the conductor of the run passed it on. `tools/lookuse.py` shows the chosen vibe in both pickers and the Root switch on, and reads the contrast of the words on each chosen colour: four texts red on the build before (1.78 and 1.84 to 1), none after. `.err` and `color-scheme` are item 163.
