# Row V4 as written (6 Dec 2026)

Bundle 14 of `docs/BACKLOG.md` as it stood at `60328a3`, before V4 ran and closed it. What V4 did with each letter is in `docs/reviews/V4.md`.

## Bundle 14: the signature look, designed

- **V4. The signature look (Fable chat).** Added 6 Dec 2026 from Pedro's request in a claude.ai chat that day: the look built for ram becomes his signature UI across his apps, grv in dark mode, "a one-to-one conversion of what they have". Docs only, nothing built, no file under `src/` changed. Pedro may run it before bundle 13 closes; it touches no row of bundle 13.
  **Reads:** `docs/design/SIGNATURE-UI.md` (the single source for every app; never edited in this repo), `docs/design/signature/` (two phone mockups Pedro saw on 6 Dec: Simple Play and Simple Layer 1, with their source), spec 8.12 and every section that cites it, spec 9 and 10 (tablet, Perform), `src/style.css` (tokens at the top), `src/ui/look.test.ts`, `src/ui/motion.ts`, the `v3` set in `docs/design/look/`.
  **Does:**
  (a) Replaces spec 8.12 with the signature look in dark mode: the two neutrals and seven hues as the only colours, radius 0, no gradient, shadow, tint or grey, tiles edge to edge on 2px rules (so `--pad`, `--group`, `--r`, `--card`, `--line`, `--dim` and `--mute` go), Anton and Newsreader bundled and DM Sans dropped, one selection rule (the opposite neutral's fill). Hue ownership: drums salmon, bass mint, synth sky, layer 1 violet, layer 2 mustard; the style name, stop and record red; the playing section pistachio; DROP mustard. Every sentence of the spec the look overrides is found and rewritten in the same commit, each with its flat replacement: one typeface and sentence case, the moving band in a Playing section, the label that brightens on a note, the hatched frame that marches and pulses, the yellow Editing inset line, the moving gradients in playing pads.
  (b) Decides every screen and state the two mockups do not show, one line each: Chords, Drums, Bass, Synth, Layer 2 and Mix in Simple and Advanced, the picker (the Signature tile, the line under the top vibes), Songs, the harmony pad with its lanes and chips, punch pads, the Perform desk at 1280 x 800, tablet portrait, `#lab`, sheets and toasts, the three section states, disabled and unavailable.
  (c) One to one: the same controls, positions, sizes and behaviour. DROP and Morph keep their place in both modes. grv's 48 px floor stays (the source says 44). No text wraps or overflows a tile at the phone floor (D6); the font shrinks to fit.
  (d) Before committing to Newsreader for small labels, renders the densest Advanced screen and the desk with it at 12 to 13 px and looks. If it does not read, the chat picks the nearest reading the source allows, says so under Choices, and writes the change wanted in `SIGNATURE-UI.md` as a request to Pedro; it does not edit the source.
  (e) Draws a `v4` reference set in `docs/design/look/` (the same five views as `v3`: three phone, two tablet), sources committed, `v3` kept; adds the rows to `docs/archive/README.md`.
  (f) Keeps `npm run check` green: `look.test.ts` reads the icon table of spec 8.12, so the table stays where and how the test reads it. What the test must assert after the build (two faces and no third, capitals only where Anton is set, no radius, no gradient, the token list) is written as Done-when lines, not as test code.
  (g) Writes bundle 15 as build rows with Done-when lines, after bundle 13: tokens and type with the rewritten `look.test.ts`; the phone screens; tablet, `#lab`, a player pass at the phone floor and on the Y700, and a new APK. Carried items the new look settles or moves (C47, C61 b, C64 where it applies) are named in the row that takes them.
  **Closes with** `npm run check`, one changelog line, the archive rows, Choices for Pedro to veto, and a Next by `docs/RUN.md` 5.
  Its prompt:

  ```
  Clone apcanario/groovebox (shallow, push access).
  RULE: Record everything: this session gets a docs/CHANGELOG.md line (what was done, decided, rejected and why, the model that ran), and every artifact it produces (mockups, sources, reviews) is committed under docs/ and listed in docs/archive/README.md, in the same commit as its work. Nothing lives only in a chat.
  Groovebox, V4. Fable chat, no agents. Read docs/RUN.md and CLAUDE.md, then work row V4 of docs/BACKLOG.md in full, unattended: the signature look. Docs only, build nothing, change no file under src/.
  ```

