# Spec 8.12 as it stood at `d794cf7`, word for word

The signature look in dark mode (V4, 6 Dec 2026; edited by U3), with "Relaxed for use" (V5, 7 Dec 2026) and the nine lines it marked. Withdrawn 7 Dec 2026 (R2). Not a rule.

### 8.12 The look

**The signature look, in dark mode.** Set by row V4 on 6 Dec 2026 from Pedro's request of that day: the look built for ram becomes his signature UI on every app, grv in dark mode, as a one-to-one conversion of what the app has.

- **Built on 7 Dec 2026, bundle 15** (U1 to U3; records `docs/reviews/U1.md`, `U2.md`, `U3.md`). The look approved on 23 Nov 2026 (the `v3` set) is kept word for word in `docs/archive/spec-8.12-v3.md`, and as screenshots of the build before bundle 15 in `docs/archive/look-before-signature/`; the same twelve screens after are in `docs/archive/look-signature/`.
- **The source** is `docs/design/SIGNATURE-UI.md`, the same file in every app; it is never edited in this repo. This section is that file applied to grv. Where the two differ, this section says so and why (`docs/reviews/V4.md` lists each).
- **The reference** is the `v4` set in `docs/design/look/` (three phone screens at 390 x 844, the desk at 1280 x 800, tablet portrait at 800 x 1280, source `gen_v4.py`). The two mockups in `docs/design/signature/` are what Pedro saw first; where they differ from `v4` (a tab bar in two rows at 390 px, dials in four hues, Layer 1's rows merged, two other icons), `v4` and this section win. The `v3` set stays as the record of the look before. The older images in `docs/design/phase2/` remain the reference only for the layout of the screens not redrawn (section 8.6).
- **A reskin, one to one.** Every control keeps its place, its size, its behaviour and its 48 px floor (the source says 44; grv keeps 48). DROP and Morph keep their one place (8.6). The only layout change is the one the look forces: there is no side margin and no gap but the rule, so what was a 12 px margin or a 10 px gap between groups is given to the part of the screen that already stretches (the lanes, the grid, the dials, the XY pad), and a sheet fills the screen (below).

**Relaxed for use (V5, 7 Dec 2026).** Pedro, on the build of bundle 15 in the hand: the look was applied "so directly that there's no concern for usability": he cannot tell what can be pressed, where one area ends and the next begins, or which column of the Advanced grid is playing, and some buttons are not visible. This block changes the look only where it must for that. Where it and a line of this section differ, this block wins; those lines are marked. The record is `docs/reviews/V5.md`; his five screens are in `docs/archive/2026-12-07-v5-notes/`. Bundle 16 builds it.

*Eight more tokens*, in the token block of `src/style.css`, and no colour outside it still:

| Token | What it is | Value |
|---|---|---|
| `--ink-2` | Raised: every tile that can be pressed now and is not on, chosen or playing. | `#211f1c` |
| `--ink-3` | Lifted: the unlit pads of the playing column, a harmony lane that is a chord tone, a card of the progression row. | `#35322d` |
| `--line` | The rule inside a group, and the lanes' beat line. | `#5c574e` |
| `--salmon-dim`, `--mint-dim`, `--sky-dim`, `--violet-dim`, `--mustard-dim` | An instrument's hue, armed and not sounding. Text and notes on it are paper. | `#683d37`, `#1f5648`, `#294663`, `#473c62`, `#68511a` |

1. **Three grounds.** `--ink` is the canvas: a lane, the XY pad, a sheet's ground, empty space, and a tile that is disabled. `--ink-2` is a tile that can be pressed now. `--ink-3` is the three things its row names. So: **nothing that can be pressed sits on `--ink`** except the two drawing surfaces (a lane's label block is its control; the XY pad keeps its dot grid), and **nothing on `--ink-2` or `--ink-3` is dead.** A disabled tile is a canvas tile with its content at 55%, as before.
2. **Two rules.** Between two groups: 2 px in paper. Between two tiles of one group: 2 px in `--line`. Same 2 px, so nothing moves or changes size. A group is closed on every side it touches another group, vertical sides included. The groups of a screen: the header row (New jam, Songs, Simple, Advanced); the vibe control; the lanes block; each dial group; each chip or mode row; a step grid; the XY pad; the send bars; DROP's row (DROP and Morph are two tiles of it); the section row with Harmony's switch; the transport; the tab bar or rail. On Harmony: the chord strip, the lanes, the Colour column, the follow chips with Latch. On Advanced Chords: the degrees, the progression row, the four edit tools. On the desk: the header, each half, the rail, the punch column, the pad grid, the strip, the deck, each panel.
3. **A dim tone, for one meaning: armed, not sounding.** A lit pad of the Advanced grid in a column that is not playing; the notes of the lane of an instrument that is off (in place of paper at 55%: a lane always says whose it is). Nowhere else. A hue is otherwise at 100% as before.
4. **An instrument's icon is in its hue wherever it names the instrument on a ground:** the tab bar and the rail, the Advanced grid's row heads, the Levels names. The word beside it stays paper. On a paper fill (the tab in use) or on the hue the icon is ink, as before. Chords, Mix, Play and Harmony own no hue: their icons stay paper.
5. **The playing column** (Advanced Play on the phone, the pad grid on the desk and the dock). Every column carries its section's letter: a 16 px band inside the top of its first pad, Anton 11 px. The playing column's band is pistachio with the letter in ink, and the same pistachio closes the column as a 6 px band inside the foot of its last pad; a queued column's bands are the hatch in pistachio (this replaces the desk's pistachio outline on `nextcol`); every other column's band is `--line` with the letter in paper. In the playing column a lit pad is its hue and an unlit pad is `--ink-3`; in every other column a lit pad is the dim tone and an unlit pad is `--ink-2`. The bands are drawn inside the pads: no pad moves, shrinks or loses any of its tap area.
6. **Lanes.** A note turns paper under the playhead only if it is four steps long or less; a longer note keeps its hue from start to end (Layer 2's pad no longer reads as a white lane). The beat line is 1 px dashed in `--line` at full opacity: this settles C66's line on 35% against 0.55.
7. **Harmony.** A wide lane (a chord tone) is `--ink-3`, a narrow lane `--ink-2`, the rules between lanes `--line`, the touched lane paper as before. The Colour column's stops are raised tiles, the chosen one paper; a stop with no mood stays a canvas tile with a dash at 55%. A 2 px paper rule runs the full height between the lanes and the Colour column, and between the lanes and the chips under them.
8. **Advanced Chords.** The seven degrees are raised tiles on `--line` rules; the eighth cell of their grid is canvas. The progression's cards are `--ink-3` (sounding: pistachio; picked: paper, as before). The four edit tools are raised when a card is picked, and canvas with content at 55% when none is.
9. **Not relaxed.** No radius, shadow, glow, blur or gradient but the two patterns. Two faces. The hatch means next bar only; pistachio means playing now only; a hue means its instrument only, and DROP. Chosen-anywhere-else is still a paper fill. Opacity is still 0.55, 0 or 1. Every control keeps its place, size, behaviour and 48 px; DROP and Morph keep theirs (`PLAY_PLACE` unedited). `docs/design/SIGNATURE-UI.md` is not edited here (H12).


Every screen is a poster built from flat rectangular tiles. Two neutrals, seven hues, one heavy display face, one serif. One loud idea, everything else quiet.

**The loud idea: the music is visible.**
- Every instrument shows the bar it is playing as a lane: drum hits, bass notes, chord stabs, the lead's melody, the pad's long tones, drawn as flat rectangles in the instrument's hue on a 16-step grid, with a dashed line every beat (1 px, paper at 35%). *(Relaxed by V5, 7 Dec 2026: "Relaxed for use" below wins.)*
- One playhead line (2 px, paper) sweeps across all the lanes in time.
- On the Simple Play tab the five instruments are five lanes: a label block on the left (name and what it plays; tap to switch on or off at the next bar, hold to open its tab) and the lane to its right. This replaces the plain instrument buttons of section 8.6.
- On every instrument tab the instrument's own lane sits above its controls.
- On the tablet pad grid the pads of the playing section show their notes inside the pad, in ink on the hue, with the playhead in ink through that column.
- An instrument that is off still shows its lane, its notes in paper at 55%. *(Relaxed by V5, 7 Dec 2026: "Relaxed for use" below wins.)*
- The engine gives the screen each instrument's current bar as a list of notes (step, length, pitch or drum voice). Drawing them must never delay the audio.

**Colours**

The only colours in the app, as tokens at the top of `src/style.css`:

| Token | Value | What it is |
|---|---|---|
| `--ink` | `#0b0b0b` | The ground: every tile that is off or neutral. Text on any hue and on paper. |
| `--paper` | `#F1E9DA` | Text and icons on the ground, the rules between tiles, and the selected fill. |
| `--salmon` | `#FF8F80` | Drums |
| `--mint` | `#3FD0AC` | Bass |
| `--sky` | `#5AA7F2` | Synth |
| `--violet` | `#A98BF0` | Layer 1 |
| `--mustard` | `#FFC233` | Layer 2, and DROP |
| `--red` | `#F2503F` | The vibe's name, stop and play, record |
| `--pistachio` | `#B6DB3F` | What is playing now: the playing section, the progression card and the chord that are sounding, the chord strip's "Now" |

- Also `--rule: 2px`, `--outline: 2px` (1.5 px allowed on a thing under 28 px tall), `--hit: 48px`, `--rowhead: 76px`, the two faces, and the motion properties of `src/ui/motion.ts`. Nothing else: `--bg`, `--card`, `--line`, `--grid`, `--text`, `--dim`, `--mute`, `--coral`, `--orange`, `--teal`, `--blue`, `--purple`, `--yellow`, `--body`, `--pad`, `--r`, `--gap` and `--group` go. *(Relaxed by V5, 7 Dec 2026: "Relaxed for use" below wins.)*
- **A hue has one meaning and is never decoration.** Every control on an instrument's tab or panel that shows a colour shows that instrument's hue: its dials, its XY pad, its send bars, its step cells, its chosen mode, style, patch, beat and rhythm, its effect slots. The six colours a tab's dials had are gone, and so are the vibe families' colours in the picker, the punch pads' six colours and the tab bar's marker colours.
- **Chords, Mix, Harmony, Songs, the picker, the punch pads, Morph and `#lab` own no hue.** They are drawn in the two neutrals; the Mix tab's Levels page shows each instrument's dial or fader in that instrument's hue.
- A hue is used at 100% or not at all. Text on a hue is ink. Text in a hue on the ground is allowed for one thing: a live value tied to a hue control (the XY pad's readout). *(Relaxed by V5, 7 Dec 2026: "Relaxed for use" below wins.)*
- No grey and no third neutral. Lower emphasis is the same neutral at 55% opacity, used only for something disabled and for the lane of an instrument that is off. *(Relaxed by V5, 7 Dec 2026: "Relaxed for use" below wins.)*

**Shapes**
- No corner radius anywhere. The only round things are round by meaning: a dial's arc, the record dot.
- No gradient, shadow, glow, blur, tint or transparency layer. The stylesheet holds two patterns and no other gradient: the hatch (hard stops, one hue and ink) and the XY pad's dot grid (paper dots on ink).
- Tiles run edge to edge. There is no side margin and no gap between groups; between two tiles is a 2 px rule in paper, which is the gap showing, not a border. Where 8.6 names an exception (the pickers under 648 px of height) the rule is 1 px. *(Relaxed by V5, 7 Dec 2026: "Relaxed for use" below wins.)*
- A group heading (Sound, Wave, Notes, Feel, Slot 1, Beat, Rhythm) is a 20 px row of its own: its icon and its name. It is not a control.

**States**

| State | How it looks |
|---|---|
| On (an instrument, an effect slot, anything that owns a hue) | Filled with its hue, text and icon in ink. |
| Off | A ground tile, text and icon in paper. No coloured edge. *(Relaxed by V5, 7 Dec 2026: "Relaxed for use" below wins.)* |
| Chosen, among options that belong to an instrument (Lead, Hook, a patch, a beat, a drum voice) | Filled with the instrument's hue. |
| Chosen, anywhere else (Simple or Advanced, the tab bar and the rail, page chips, a feel, a vibe, a song, a Colour stop, a follow chip, Latch, Harmony's switch, Morph, a held punch pad) | Filled with paper, text and icon in ink. No tick, outline, underline or marker. |
| Starts on the next bar | The hatch in its hue (stripes of 5 px, 6 px apart, at 135 degrees). A tile that carries words keeps them on a ground centre inside a 7 px hatched frame, with the words "Next bar"; a tile with no words (a pad of the grid) is hatched whole. In grv the hatch means only this. |
| Playing section | Filled pistachio, the word "Playing". |
| Editing without playing | Filled with paper, the word "Editing". |
| Disabled, or not available now | Its content at 55%, the tile unchanged. |
| Empty, to add to | A ground tile with a 2 px dashed outline in paper and "+ ...". |

**Dials**
- A 270 degree arc: a 2 px track in paper, the value as an 11 px square-cut arc in the instrument's hue (in paper on the Mix tab's own dials), the value in Anton in the centre, the name in Anton under it. No ticks and no pointer.
- A dial being moved by something other than a finger (9.5) shows where that puts it as a short 2 px paper line across the track.

**Type**
- Two faces and no third: **Anton** (400, capitals, line height 0.92) and **Newsreader** (400, and 500 for every size under 14 px; sentence case). Both ship with the app. DM Sans goes.
- Anton names things; Newsreader says what they are set to.

| Use | Face | Size at 360 px wide |
|---|---|---|
| The vibe's name, DROP | Anton | 30 to 40 px; DROP spaced +0.16em, the only wide spacing on a screen |
| Instrument names, section letters, a sheet's name | Anton | 22 to 30 px |
| Numbers: bpm, bar, a dial's value, a send's value | Anton | 20 to 30 px (a dial's value shrinks with its dial) |
| New jam, Songs, Simple, Advanced, Lead, Arp, Pad, Drone, On, Off, Morph, a vibe in the picker, a chord's numeral | Anton | 15 to 19 px |
| Tab and rail labels, dial names, group headings, XY axis names, send names, punch pads, Harmony | Anton | 10.5 to 15 px, spaced +0.03 to +0.05em |
| Options and items: a lead style, a patch, a beat, a rhythm, a wave, an effect, a feel, a progression's name, a song, a page chip, Back, New idea | Newsreader 400 | 13 to 16 px |
| Sub-labels, units and words: what an instrument plays, bpm, bar, "Playing", "Next bar", "All 25 vibes", a hint | Newsreader 500 | 11 to 13.5 px |

- Capitals are set by the stylesheet only where the face is Anton. Nothing in Newsreader is set in capitals.
- Numbers that change while playing must not shift: each digit sits in a fixed-width box (Anton's figures are not all one width).
- The text-fit rule of 8.6 holds: one line, never cut, drawn smaller until it fits, down to 10 px.

**Icons**
- Material Symbols, Sharp, weight 400, in the text colour of their tile, 15 to 26 px, shipped with the app as SVG.
- An icon always sits beside its word, never in place of it. The exceptions are the vibe arrows and dice, play and stop, and record.
- Where they go: the tab bar, instrument names, mode switches (Lead, Arp, Pad, Drone), page chips (Notes, Feel, Sound, FX, and every other page chip), effect buttons, punch pads, New jam, Back, New idea, Morph, DROP, and group headings. A dial's name carries no icon.

| Thing | Icon |
|---|---|
| Play, Chords, Drums, Bass, Synth, Layer 1, Layer 2, Mix | grid_view, piano, adjust, graphic_eq, airwave, layers, stacks, tune |
| Lead, Arp, Pad, Drone | show_chart, stairs, cloud, horizontal_rule |
| Notes, Feel, Sound, FX | music_note, gesture, tune, bolt |
| New jam, Back, New idea, Morph, DROP | add, undo, casino, all_inclusive, keyboard_double_arrow_down |
| Cut, Filter, Stutter, Echo, Wash, Riser, Chorus | content_cut, filter_alt, fast_rewind, repeat, water, trending_up, blur_on |
| Beat, Kick · Clap, Hats, Rhythm, Key, Master, Levels, Audio | apps, radio_button_checked, grain, timeline, key, speaker, equalizer, headphones |
| Wave, Sequencer, Motion, Direction, Rate, Octaves | waves, view_week, motion_blur, swap_vert, speed, height |
| Pulse | timeline |
| Harmony | height |
| Punch | apps |
| Kit, Steps, Mod, Space | adjust, view_week, speed, water |
| Phaser, Flanger, Fuzz, Crush, Tremolo, Pan | cyclone, flight, local_fire_department, texture, earthquake, swap_horiz |
| Gate, Ring, Vowel, Shifter | fence, notifications, record_voice_over, moving |
| Drop, Build, Cliffhanger, Wind-down | keyboard_double_arrow_down, trending_up, content_cut, undo |

- The names in the table do not change with the look; only the cut does (Sharp 400 for Outlined 300). The set has no drum icon; `adjust` (a pad seen from above) stands in. A row that builds a new effect or feature picks its icon from the same set and adds it to this table.
- An icon may be drawn by hand only where the set has nothing usable, in the same cut.

**Motion**

Movement shows where things are and what is about to happen. Every movement is tied to the clock or to a touch, and every change of state is a cut. Nothing fades, glows or travels across a tile.

| What | How it moves |
|---|---|
| Anything sounding (the playing section, an instrument that is on, the tablet pads of the playing column) | It does not move: a solid fill. The playhead and the beat marks carry the time. |
| Anything queued for the next bar | The hatch marches, one stripe a beat. On the bar line the tile cuts to its fill. |
| Lanes | The playhead sweeps. A note is drawn in paper while the playhead is on it. *(Relaxed by V5, 7 Dec 2026: "Relaxed for use" below wins.)* |
| An instrument's label | Nothing. |
| Dials | The arc follows the value; a dial moved by a macro, Morph, the wobble or a punch pad shows that movement (the paper line, above). |
| Beat marks | Four squares that fill in turn and empty on the bar line, so a full row is beat four. |
| DROP | Idle: mustard. Build: the mustard hatch marching, a paper fill growing from the left a bar at a time, the segments counting down. On: paper, its word in ink. Wind-down: the paper fill shrinks back a bar at a time over the hatch, then the tile cuts to mustard. |
| Morph, when on | Filled paper; its icon turns slowly. |
| Record, when recording | The tile is red with an ink dot; the dot is cut out and back on each beat. |
| Tab bar | A cut. There is no marker. |
| A pad whose instrument sounds (9.5) | A 4 px ink bar on the pad's right edge, as tall as the instrument's level. |

- Only transforms, the hatch's background position and whole-step changes are animated, in one loop, so it stays cheap. Opacity is never animated.
- With the system's reduce-motion setting, or the app's own switch on the Mix tab, movement stops: the hatch stands still, the playhead jumps from step to step, and every state stays readable by fill and hatch alone.
- Audio comes first: under load the animation drops frames.

**Screen by screen**

What the `v4` images do not show. Each keeps the layout it has today.

- **Header.** Four ground tiles; the mode in use is filled paper. On a tablet the vibe control sits in it.
- **Vibe control.** The dice and the arrows are ground tiles. The name is a red tile, in Anton, with "All 25 vibes" in Newsreader where it fits. A vibe waiting for the bar line shows the red hatched frame.
- **Advanced Play (the grid).** Row heads are ground tiles with the icon and the name in Anton, shrunk to fit 76 px. A cell is the instrument's hue when on, ground when off, hatched whole when queued. The strip under the grid names its columns. *(Relaxed by V5, 7 Dec 2026: "Relaxed for use" below wins.)*
- **Chords, Simple.** Feel chips: ground, the chosen one paper. A progression card: its name in Newsreader, its chords as paper blocks at their heights (no colour per chord). The card that is playing is pistachio, its blocks in ink, with the word "Playing"; a card waiting for the bar line shows the pistachio hatched frame. Lower, More chords, Higher and Every vibe are ground buttons.
- **Chords, Advanced.** Page chips: the open page paper. A chord tile: the numeral in Anton, the chord's name in Newsreader under it. In the progression row the chord sounding now is pistachio and the chord picked for editing is paper. Left, Right, Length and Remove are ground buttons, at 55% when they cannot act; Remove is not red.
- **Drums, Bass, Synth, Layer 2.** As Layer 1 in the `v4` images, in salmon, mint, sky and mustard. The kick quadrant and every XY pad: the dot grid, two 2 px lines and a square handle in the instrument's hue, the axis names in Anton, the readout in the hue.
- **Step grids** (the drum sequencer, an arp's pattern, Pulse). A step that is on is filled with the instrument's hue; off is ground; the number is in Anton. The step playing now carries a 4 px paper bar along its top edge. Range chips (8 steps, 1 to 8, 9 to 16): the chosen one in the hue.
- **Send bars and faders.** The bar fills with the instrument's hue from the left (a fader from the bottom), the name in Anton in ink on the fill, the value in Anton on the ground at the right with 10 px of space before the edge. The fill never runs under the value. A fader's meter is a 4 px ink bar on its fill.
- **Effect slots.** A slot that is on is filled with the instrument's hue; off is ground. In the effect picker the chosen effect is filled with the hue.
- **Mix.** No hue of its own. The master meter is a paper fill on the ground with "Master" in ink on it, the reading in Anton, the peak a 2 px paper line. Master, Space and Audio dials have paper arcs. Levels shows each instrument in its own hue. Switches (motion, Root, Sections) are paper when on. The Drop and Morph pages are neutral, the chosen option paper.
- **The picker.** A sheet. Tiles are ground with the vibe's name in Anton and no coloured edge; the vibe loaded now is paper. Signature is the first tile, full width, the same tile at a larger size (22 px against 17): its place and its width set it apart, not a colour. The line under the top vibes is a heading row, "More vibes", which carries the More switch as a 48 px tile where both groups do not fit. Surprise me and Continue last jam are ground buttons.
- **Songs.** A sheet. Rows: the song's name in Newsreader with its date as a sub-label; the open song is paper. The name field is a ground tile with a 2 px paper outline. Rename, New song, Delete song and Close are ground buttons; Delete is not red.
- **Sheets** (the picker, Songs, a section's sheet, the effect picker). A sheet fills the screen; nothing dimmed shows behind it. A sheet that has a title row today gets a band across the top with its name in Anton: in the owner's hue (the effect picker in its instrument's, the picker in red, a playing section's in pistachio), in paper where there is no owner. Its rows stay at the bottom of the screen, where they are today, in thumb reach; the tile between the band and the rows is ground.
- **Toasts and notes.** A paper tile with ink Newsreader text, where it shows today, cut in and cut out.
- **The harmony pad.** Lanes are ground tiles separated by rules, wide and thin as built; a wide lane's note is in Anton and its role in Newsreader ("F" and "root"). The lane under a finger, or latched, is paper. Left to right shows nothing: no shading. The chord strip: "Now" and its chord on a pistachio tile, "Next" on a ground tile. Colour: five ground tiles, the mood in use paper; a stop the vibe has no mood for is a tile with a dash at 55%. Follow chips and Latch: paper when on, ground when off, Bass at 55%. Harmony's switch in the strip is paper while the pad is open.
- **Punch pads.** Ground tiles, the icon over the name in Anton; paper while held, and for the bar a tapped Echo or Wash runs.
- **The desk and tablet portrait.** As the two `v4` tablet images. The rail is the tab bar's tiles. The tile above the punch column is ground and empty. Panels not drawn follow their phone tab's line above.
- **`#lab`.** A plain page in the same tokens: ground, Newsreader text, headings and numbers in Anton, buttons as ground tiles on rules. The version playing is pistachio; a keep, kill or pick that is set is paper. The fallback box is a ground tile with a 2 px paper outline.

**Other**
- The beat indicator is four squares, 11 px, paper when filled, a 1.5 px paper outline when not.
- DROP is a full-width mustard tile (from P11 sharing its row with the Morph switch beside it, spec 8.6) with its icon and four bar segments in ink that count down.
- Stop is an ink square on a red tile and play an ink triangle on the same tile. Record is a red ring on a ground tile until it records.

