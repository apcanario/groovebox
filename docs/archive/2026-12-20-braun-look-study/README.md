# UI study: grv as Braun or teenage engineering would draw it

20 Dec 2026, one Fable 5.2 chat in the Learning Project, 17:00 to 17:40 Lisbon. Four rounds of JPG mockups, each answered by Pedro in a few lines. It ended with a look he chose (D, flat) and a plan to build it behind a switch. Nothing here is a rule: the look of the app is spec 8.12 until row L4 closes; the look being built is spec 8.13.

Every mockup is 412 x 915 at 2x, drawn in HTML and CSS by hand (not from the build), of two screens: Simple Play and Advanced Layer 1 on the Sound page. The content is a one-to-one copy of `docs/archive/look-before-signature/01` and `04`.

## The rounds

| Round | Files | What it was | Pedro |
|---|---|---|---|
| 1 | `grv-A-braun-play.jpg`, `grv-A-braun-layer.jpg`, `grv-B-te-play.jpg`, `grv-B-te-layer.jpg` | His ask: "What would it look like if we restyled the UI to look like Braun or teenage engineering designed it? Give me a few jpgs to see if that's worthwile?" A: off-white body, black windows, round caps, lowercase Inter, colour as function. B: grey body, one black screen, white keys, DM Mono, the app's layer colours. The chat recommended B | "Somewhere in the middle. I prefer the braun direction but lacks the finess and subtle metal sheen and organic flatness pf their product design, even though things are 3d. Also the mix of round, pill and rounded cornered shapes seems like there's no real consistency. And we're missing icons. The mix of black and white also doesn't help, creates a very harsh interface on the eyes" |
| 2 | `grv-C-play.jpg`, `grv-C-layer.jpg` | A, softened: one shape rule (a rounded rectangle for every key and window; a circle only for what turns or lights), graphite windows on a warm grey body, no black and no white, a brushed body with a sheen, low bevelled keys, line icons, B's full layer tiles and single transport display | "The pressed and unpressed states look like early 2000s skeuemorphic designs. We can do better to either achieve a more flat design, or a more realistic looks with some grain, scratches, reflections, loght, bokeh, etc. Run both simulations" |
| 3 | `grv-D-flat-play.jpg`, `grv-D-flat-layer.jpg`, `grv-E-real-play.jpg`, `grv-E-real-layer.jpg` | C's layout in two finishes. D: no gradient, no shadow, a chosen key is a colour fill. E: brushed metal, grain, scratches, a light from the top left, glass windows with bokeh, LEDs that glow. The chat recommended D: the state reads at once, nothing looks like 2000s skeuomorphism, no texture images; E's pressed key is hard to see and it is still a CSS rendering | "I agree, D is better. Let's add this brainstorm to the changelog and portfolio use case and plan the implementation sonnet+opus bundles" |
| 4 | `../../design/look/groovebox-v6-phone-1-simple-play.jpg`, `-2-advanced-layer.jpg` | D redrawn by the same chat in the tokens of spec 8.13, in DM Sans, with the app's own instrument hues. The reference set `v6` | Not yet seen by him when this was written |

## What was decided

- **The look is D**: flat, a warm grey body, light keys, graphite windows, one corner radius, a chosen key filled with a colour, line icons, lowercase labels. Written as spec 8.13.
- **It is built behind a switch**, the old look untouched and the default, and Pedro uses it on the phone after the first bundle (H13) and again before the old look is removed (H14). This is the chat's answer to the signature study next door (`../2026-12-07-ui-study-signature-look/README.md`: "The first look in the hand came after the build").

## What changed between D as he saw it and `v6`

Each is a choice of the chat, open to his veto (`docs/reviews/V6.md`).

- **Hues.** D drew Layer 1 yellow and Layer 2 off-white, and the off-white stripe vanished on a light key. `v6` keeps the app's own order (Drums coral, Bass teal, Synth blue, Layer 1 purple, Layer 2 yellow), so no instrument changes colour family in the restyle.
- **Contrast.** Every colour was moved until ink on it reads at 4.5 to 1 or more; the small grey text was darkened (3.5 to 1 in D, 5.3 to 1 in `v6`); the body was darkened so that a key stands off it at 1.3 to 1 (1.21 in D).
- **Text on a fill is ink**, never white (white on the green of D was 3.3 to 1).
- **Typeface.** D was drawn in Inter; `v6` is DM Sans, the face the app ships (his decision of 23 Nov 2026).

## What was rejected, and why

- **B, the teenage engineering direction**: he preferred Braun. Kept from it: the full layer tiles, the single transport display.
- **Round caps and pills** (A): three shape families with no rule.
- **Black windows on an off-white body** (A): "a very harsh interface on the eyes".
- **Bevels, inset pressed keys, a brushed body** (C): "early 2000s skeuemorphic".
- **The realistic finish** (E): a pressed key shows only by its LED and a smaller shadow; a true photographic look needs rendered or photographed textures, not CSS.

## Sources

`src/gen.py` (A and B), `src/gen2.py` (C; imports `gen.py`), `src/gen3.py` (D and E; imports `gen2.py`), `src/gen_v6.py` (the `v6` set; imports both), `src/shoot.py` (renders the HTML to JPG; edit `NAMES` for the set wanted). They need Python 3, Playwright with Chrome, and the system fonts Inter and DM Sans; B also needs DM Mono from the npm package `@fontsource/dm-mono` in `fonts/` beside the scripts (outside the repo). The icons in the mockups are drawn by hand; the app keeps Material Symbols (spec 8.13).
