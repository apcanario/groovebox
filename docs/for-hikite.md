# groove with the theme of another home

One app, more than one theme: the engine, the markup and the behaviour stand here, a theme stands in its own home. What a theme can say is one file, `src/look.ts`; an empty theme is grv.

## Build
```
node tools/build.mjs --theme <folder> --out <folder> --name groove [--over]
```
- **The folder:** `tokens.css`, `style.css`, `front/theme.js` (its default export is the theme), and what these load. The two sheets stand in the place of the app's own two. `front/parts.css` is not read: put its rules in `style.css`.
- **`--over`:** the sheets of the app stay under those of the theme, in the cascade layer `app`, and with them `src/theme/places.css`, a first form of the parts that only a theme has. Each rule of your sheet then wins, but for what the markup says itself: the columns of `.secs`, `.deskgrid` and the rows of choices with a fixed count are an inline style, so there you need `!important`. Without `--over` the theme lays out every view itself, and must hide the native ranges (`.axis`, `opacity: 0`). My advice: `--over`. The builder of hikite (`tools/apps.mjs`) does not pass it yet.
- **`--out`:** a new folder, an empty one or an earlier build (`index.html` and `assets/`, and no `.git`, `package.json` or `src`). Another folder is refused, for the build empties it.
- **From a package:** `files` in `package.json` holds what the build needs. The home has `vite` 8; `preact`, `tone` and `lamejs` come with the package.
- **The page:** `--name` gives the title and the word in the bar, and takes the two name tags of the installed app out. The page goes under the notch (`viewport-fit=cover`), so the theme keeps `env(safe-area-inset-*)` free.
- **`create/groove/build.js` in hikite is needed.** `tools/apps.mjs` stops when `index.html` has no link to the privacy page of the app and `build.js` has no `words`. There is no such link here: it is `links.privacy`, on the view Mix, page Audio. So: `words`, with the line that takes `<link rel="icon" href="data:,">` out, and `out: ['privacy.html']`.
- **Light and dark:** say `color-scheme: light dark` on `:root` in your sheet, or `light-dark()` stays on the dark side: the app's own sheet says `dark`. The build writes `light-dark()` in a form that a script cannot switch.

A small theme that uses every slot: `tests/theme/try`. Its test: `node tests/theme/theme.mjs`.

## The slots
| Name | grv | For the drawing | What it is |
|---|---|---|---|
| `key` | `groovebox` | `hikite.groove` | the first word of each name in the storage |
| `slots['bar-start']` | none | the way back, `../#create` | html at the start of the top bar |
| `slots['bar-end']`, `slots.foot` | none | none | html at the end of the top bar, and at the end of the page |
| `words` | none | `DROP: 'Drop'`, `Record: 'record'` | other words on the controls, see below |
| `icon(name)` | null | dice, arrows, drop, play, stop, record | the html of a picture; null leaves that of grv |
| `file(name)` | the same | as you like | the name of a saved take, `Deep House 2026-12-30 19-20.mp3`; it never has the name of the repo |
| `links.privacy` | the page of grv | `../privacy.html` | |
| `lab` | true | false | the maker's page `#lab` |
| `wordmark` | `phone` | `all` | the name in the bar, on which screens |
| `mode` | `pair` | `one` | one key, Advanced, on or off |
| `drop` | `play` | `foot` | DROP as the last thing of the page, on each view; on the desk under the panel |
| `morph` | `drop` | `transport` | Morph before Record |
| `harmony` | `strip` | `views` | the harmony pad is a view after Play, and the four sections have their row alone |
| `heads` | `end` | `start` | the desk: the names of the instruments at the left of the sections |
| `transport` | `pads` | `side` | the desk: the transport under the panel |
| `clips` | `live` | `all` | the desk: each section that is on shows its first bar |
| `dials` | `turn` | `line` | a name, a value and a line |
| `chips` | 5 | 0 | choices in a row before More; 0 is all of them (`.chips.all`): with `--over` the row scrolls, up to 28 beats |
| `scrolls` | none | `.tabs, ...` | a selector of what scrolls beside the songs and `.chips.all`. A list that is not named does not move under a finger. It needs `touch-action: pan-x` or `pan-y` too |
| `guard` | false | true | a double tap does one thing: the second tap is not heard when another control stands under it now. It covers the doors and links of the theme |
| `fit` | true | false | words are made smaller to fit their key |
| `size(w, h)` | null | your limits | `phone`, `portrait` or `landscape`; null: a phone under 600 px on its short side, the desk from 800 px of width |
| `start()` | | the edge colour, the offline shell | one time, after the first picture |
| `drawn({ size, view, advanced, running })` | | the edge, rooms | after each change; do nothing slow here |

**Words:** New jam, Songs, Simple, Advanced, DROP, Morph, Record, bpm, bar, Sections, Play, Harmony, Chords, Drums, Bass, Synth, Layer 1, Layer 2, Mix. Record has no word until a theme gives one.

**Pictures:** the names are those of `src/ui/icons.tsx` (`casino` the dice, `chevron_left`, `chevron_right`, `keyboard_double_arrow_down` for DROP, `all_inclusive` for Morph, `queue` for songs), and `play`, `stop`, `record`.

## The places in the page
Phone, top to bottom, all children of `.shell`: `.hdr`, `main.body`, `.secs`, `.top` (the transport), `nav.tabs`, `.droprow`. On Play in Simple: `.vibectl`, then `.nowlist` with five pairs of `.now-tile` and `.lane`; in Advanced `.grid.colheads`; with Harmony chosen `.hpad` in the place of either.
Desk, in `.shell.tablet.landscape`: `.hdr` (with `.vibectl`), then `.desk` with `.pads` (`.punchpads`; `main.body.padsbody` with `.deskpads` and in it `.deskgrid`; `.secs`) and `.inst` (`nav.rail`, `main.body`, `.top`, `.droprow`). Dock, in `.shell.tablet.portrait`: the same, `.pads.dock` under `.inst`, with the punch pads, the rail and DROP in it; in Simple it has the five lanes and no `.deskgrid`.
With `display: contents` on `.desk`, `.pads`, `.padsbody`, `.deskpads`, `.inst` and `.hdr`, one grid can place each part. Not on `.inst > main.body`, and not on the `main.body` of a phone: the app measures their height.
A phone on its side has the phone's layout, and the shell of the app is 480 px wide at most: lift `max-width`. There is no form for it here, and the harmony pad has no height there until you give it one.

With Morph in the transport, `places.css` hides the lights of the beat and the words "bpm" and "bar" on a phone, for want of room. The drawing has the two words: show `.top .pill span` again.

**The colours** are names that the markup uses, so a theme gives them: `--coral` drums, `--teal` bass and "on", `--blue` synth, `--purple` layer 1, `--yellow` layer 2, `--orange` drop, `--red`; with `--over` also `--body`, `--key`, `--win`, `--ink`, `--mut`, `--wtx`, `--wmut`, `--wline`, `--track`, `--led`. Each part has its own in `--c`. **Movement:** the app writes `--p` (0 to 1 in the bar), `--p16` and `--beat` on the lanes and the grid, and the class `still` on the root when nothing may move.
**A line** (`dials: 'line'`) is `.dialline`: `label`, `b.val`, `i.trk` with `.fill` and `.thumb`; `--at` is the place, 0 to 1. A native range in it has the value for the keys and for a screen reader. It needs `touch-action: none`. In high contrast the thumb needs a border: a background goes away.

## Addresses and storage
- The app reads two things in its address: `?hint=interactive|playback` (the audio buffer; Mix, page Audio, sets it and loads the page again) and `?size=phone|portrait|landscape` (for tests). All paths are relative.
- `localStorage`: `<key>.mode`, `<key>.motion`, `<key>.vibeBag`; `<key>.fixedSong` is for tests. The songs: the IndexedDB `<key>`, with `songs`, `logs` and `meta`. grv has the key `groovebox`; never change it. Songs do not go from one home to the other.
- The app has no service worker. A shell for a time with no network comes from the theme.

## What the drawing has that the app cannot give yet
1. **No way to some views on the desk.** The drawing has no row of views there. The names of the instruments open their panels, but Harmony, Chords and Mix are only in `nav.rail`. Keep the rail, or Pedro says where they go.
2. **One playhead through all lanes.** The app has one in each lane (`.ph`). With no gap between the lanes they join to one line; the box on it is a rule on the third lane alone.
3. **A vibe row on each phone screen.** On a phone it stands on Play in Simple only; in Advanced the vibe is chosen with New jam.

And what the app has that the drawing does not show: the XY pad and the On switch in each instrument's panel, the four lights of the beat in the transport, the word under the vibe's name ("All 25 vibes"), the count of bars while a drop runs, "section B" beside the panel's name, More under the sounds when `chips` is not 0. On a phone the six punch pads are on Mix, page Punch. All 25 vibes, the sheets for a section, for songs and for a take, and every page of Advanced need a look too.
