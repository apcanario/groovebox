# L4: texts and padding, before and after (23 Dec 2026)

Pedro, 22 Dec 2026: "Make sure that texts and paddings are ok thought. The advanced toggle text was overflowing."

Before is the L4 build a84051c (its look is equal to look 6 on main). Measured by `tools/textroom.py`.

| Picture | What changed for the eye |
|---|---|
| `header-simple-text-x1.jpg`, `header-advanced-text-x1.jpg`, and `-x1.15`, `-x1.3` | New jam, Songs, Simple and Advanced stand clear of their edges at 320 to 430 px. No icon in New jam and Songs under 412 px, or with larger text. The two words of the switch have one size. At 320 and 360 px with much larger text the wordmark gives way |
| `modes-412.jpg` | Lead, Arp, Pad, Drone beside the On switch: 14 px, not 15; the icon 16 px, not 18, and closer |
| `bass-chips-360.jpg`, `synth-chips-412.jpg`, `patch-chips-360.jpg` | A long name in a picker chip is a little smaller and stands in the middle, not against the right edge |
| `arp-page-390x844.jpg` | The delay and reverb sliders were over the section row, out of reach. They are back; Gate lies flat, the heading "direction" is not drawn |
| `desk-layer2-1280x800.jpg`, `desk-drums-1280x800.jpg` | "tremolo", "square", "tape pad" and "reset" stand clear of their edges; the sliders' thumbs stand clear of their words |

**Stays, with its reason:** tabs, dials and sliders draw no box, so the next word is their edge (4 px or more). DROP's word stands at the left and its LEDs at the right. A picker chip narrower than its word keeps 4 px, so that its letters stay readable: 10 px is the floor, 10.5 px the smallest seen ("progressive", "long notes").

**Not covered:** the lab page; names that a user types are held by the frame walk (`tools/shots.py`).
