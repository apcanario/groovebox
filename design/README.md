# design/

The design stage works here. `<toolkit>` is a clone of `apcanario/toolkit` at the tag in `package.json`; its `design/README.md` has the full rules.

1. A look from a short file: `python3 <toolkit>/design/new-system.py design/look.toml --into design/directions --letter A` (and B, C).
2. Three looks as pictures: `python3 <toolkit>/design/directions.py design/directions` (needs `directions.toml` and three screens).
3. The winner: `python3 <toolkit>/design/lock.py design/directions/out <A|B|C> --repo .`
4. After the lock: copy `design/tokens.css`, `fonts.css` and `fonts/` into the app's page folder (`www/` in a new product), link them in `index.html`, and add the check of `toolkit/design/README.md` part 3.

This file is from the template. The other files here are yours.

## The tokens of groovebox (step G4, 22 Dec 2026)

`design/tokens.json` is the source. `npm run tokens` writes `src/tokens.css`; `npm run check` fails when the two do not agree. `src/style.css` defines no custom property. Since L4 (22 Dec 2026) there is one look and one token file; the old look's file and both token reports are in `docs/archive/2026-12-22-old-look/`.

**Names.** The dotted names that the two reports proposed (`color.text.bg`, `color.background.mute` and the others) are refused: they name the property that happens to use a value, and the builder prints the last part of the path as the CSS name, which code, tests and `tools/` read. Each custom property keeps its name. The tier says what it is: `primitive` for a hue, white and black; `semantic` for every name with a role.

| New names | Meaning |
|---|---|
| `space-1` to `space-14` | Padding, margin and gap steps; the number is the px. |
| `type-11` to `type-24` | Font sizes used more than once; the number is the px (`11-5` is 11.5). |
| `weight-regular`, `-medium`, `-semibold`, `-bold`, `-heavy` | 400 to 800. |
| `stroke-hair`, `-line`, `-edge` | 1, 2 and 4 px borders, outlines and inset lines. |
| `shade` | The film behind a sheet. |
| `gap`, `group`, `pad` | Between keys, between groups, at the side. A small tablet, the performing desk and a phone under 384 px each set their own. |
| `key-gap`, `area-gap` | The same 6 and 12 px where a tablet's own `gap` and `group` must not reach. |

**What stays written out.** The sizes of one part (widths, heights, grid tracks, icon sizes); `top`, `left`, `inset` and other offsets; negative spacing and spacing of 7, 11, 18 px and more; the one 3 px inset line; font sizes used once; `font-weight: 900` (once) and `100 1000` of the face; radii of 1 and 2 px; times, opacities, percentages; the `#000` of a mask (it is coverage, not a colour); `DM Sans` (`--body` is a colour).

The proof that nothing changed is in `docs/archive/2026-12-22-g4-tokens/`.
