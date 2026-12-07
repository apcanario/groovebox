# Groovebox spec

Settled on 22 Nov 2026. A builder follows this; a reviewer checks against it. Where it is silent, take the most reasonable reading and record the choice in the changelog.

## 1. What it is

A groovebox for jamming on a phone: pick chords, shape synths, switch sections, mute and unmute layers, turn knobs while it plays. The fun is in the synth settings and the layering.

- **Genres:** deep house, chill melodic techno, simple drum and bass, 2-step.
- **User:** Pedro only. Android phone, portrait, headphones.
- **Form:** a web app on GitHub Pages, later the same code in a Capacitor APK.

## 2. What it is not

- **No screen-off playback.** The screen stays awake while playing. Audio may stop when the phone locks.
- **No finger drumming.** The sequencer plays every note. Touch latency is not a design constraint.
- **No Suno or any generated audio.** Everything is synthesized in the app.
- **No samples.** Every sound is synthesized in code; no audio files ship with the app.
- **No realism.** Drums and synths should thump and groove, not imitate real instruments.
- **No accounts, no server, no sync.** Everything lives on the phone.

## 3. Music model

- **One key per song, and one mood at a time.** Everything stays in that scale. The Colour strip of the harmony pad (10.4) moves the mood darker or brighter around the vibe's own, the root unchanged, on the next bar line.
- **Bpm:** 80 to 180, one value per song.
- **Bar:** 16 steps of a sixteenth note. All patterns are 16 steps unless a loop length says otherwise.
- **Sections:** 1 to 4 per song (A to D), each with a name such as Intro, Groove, Break, Outro.
- **Everything that is switched lands on the next bar line, never immediately:** a section switch, and an instrument turned on or off. Several switches tapped within one bar all take effect together on that bar line. A switch tapped again before the bar line is cancelled. Knobs, the XY pad and sends are the opposite: they act at once.
- **Instruments:** five, fixed.

| Instrument | Role |
|---|---|
| Drums | Preset beat or 8-step sequencer |
| Bass | Automatic, follows the chord root |
| Synth | Plays the chord sequence |
| Layer 1 | Lead, arp or pad |
| Layer 2 | Lead, arp or pad |

**Sound lives with the instrument. Pattern lives with the section.** A patch (every knob of an instrument) is shared by all sections. A section holds, per instrument: on or off, and its pattern (chord sequence, drum pattern, layer mode settings and seed).

### Chords

- **Easy mode:** pick a mood, then build a sequence from seven buttons, the triads on each degree of the scale. Every button is in key.
- **Moods** set a scale and a voicing:

| Mood | Scale | Voicing |
|---|---|---|
| Major | major | triads |
| Minor | natural minor | triads |
| House | natural minor | 7ths and 9ths |
| Deep | dorian | 7ths and 9ths |
| Dark | phrygian | triads, low |

- **Advanced mode (row L1, later):** per chord, choose 7th or 9th, borrowed chords such as iv in a major key, and inversions.
- **Sequence:** 1 to 8 chords per section, each lasting 1 bar by default (half a bar and 2 bars allowed).

### Bass

Automatic. It plays the root of the current chord in a rhythm chosen from a few presets (offbeat, rolling sixteenths, long notes, DnB sub). The user changes only the rhythm preset and the synth patch.

### Drums

- **Presets:** four on the floor, house shuffle, techno, 2-step, drum and bass.
- **Sequencer:** 8 steps per bar for kick, snare or clap, closed hat, open hat. A preset can be opened in the sequencer and edited.
- All drum sounds are synthesized.

### Layers

Each layer has a mode.

- **Arp:** plays the current chord's notes. Controls: direction, rate, octaves, gate.
- **Pad:** holds the chord. Controls: attack, release, brightness, motion (slow filter movement).
- **Generative:** a lead built from knobs, always in key. Core knobs:

| Knob | What it does |
|---|---|
| Lock | Right: the loop is frozen. Middle: a note changes now and then. Left: new notes all the time. |
| Hits | Number of notes spread evenly over the bar (Euclidean rhythm). |
| Rotate | Shifts that rhythm by steps. |
| Length | Note loop of 2 to 16 steps. A length such as 5 or 7 drifts against the 16-step bar. |
| Tension | Left: chord tones only. Middle: scale tones. Right: passing notes. |
| Density | Chance that each hit actually plays. |

Every generative pattern comes from a stored seed, so a saved jam reloads note for note.

## 4. Sound

- **Per instrument:** oscillator choice, amp envelope, filter with resonance, filter envelope, drive, delay send, reverb send. The XY pad on each instrument tab is filter cutoff (x) and resonance (y).
- **Shared sends:** one delay and one reverb for the whole app. Never one per instrument.
- **Mix tab:** one-knob filter sweep (left of centre low-pass, right of centre high-pass), sidechain pump amount (bass, synth and layers duck on each kick), saturation, limiter. Level per instrument.
- **Phone CPU is the budget.** Cap polyphony. Prefer fewer, better voices.

## 5. Screens

Vertical, flat, one thumb. Colours and type come from `src/style.css` tokens, and section 8.12 says what they are. `docs/design/layer1-tab.jpg` is phase 1's mockup, kept as a record; it is no longer the reference for the look.

**Always visible**
- **Transport bar:** play/stop, bpm, key and mood, bar counter, record.
- **Section strip:** one button per section. It shows which section is playing and which is being edited. By default the edited section follows the playing one. Tapping another section edits it silently while the current one keeps playing.
- **Tab bar:** icons for Play, Chords, Drums, Bass, Synth, Layer 1, Layer 2, Mix.

**Play tab**
- A grid: rows are instruments, columns are sections.
- Tap a column header: switch to that section on the next bar.
- Tap a cell: turn that instrument on or off in that section. For the playing section it lands on the next bar.
- A queued switch shows as pending (hatched in its hue, section 8.12) until the bar line, so it is clear what is about to change.
- Tap a row label: open that instrument's tab.
- Long-press a column header: rename, copy, delete, add a section.

**Instrument tabs**
- At most six dials on screen, plus one XY pad and two send bars.
- Dials are large and are turned by dragging up and down from anywhere on the dial, never by tracing a circle.
- Every knob is safe to move while playing: no clicks, no stuck notes, no out-of-key notes.

## 6. Saving and recording

- **Song document:** one JSON object holding key, mood, bpm, the five patches, and each section's patterns and seeds. Saved on the phone. Several songs can be kept.
- **Event log:** when record is armed, every knob move, mute and section switch is logged with its time in beats. The log is saved with the song.
- **MP3 export:** records the live master output and encodes while playing, so memory stays flat for long jams. Rendering the event log offline is row L4, later, and must work in chunks: an hour of stereo held in memory is about 1.3 GB.

## 7. Engine rules

- UI never touches Tone.js. It calls the engine: load song, play, stop, set parameter, switch section, toggle instrument.
- Parameter changes are ramped, never stepped.
- Section switches and instrument on/off are queued in the engine and applied together at the next bar line. The engine reports pending switches so the UI can show them.
- All scheduling is done ahead of time on the audio clock, never from UI timers.
- All randomness comes from a seeded generator.
- Pure logic (scales, chords, voicings, Euclidean rhythm, the generative lead, the song schema) has unit tests and no audio dependency.

## 8. Phase 2: Simple and Advanced

Settled on 23 Nov 2026 after Pedro played bundles 1 to 3. Where this section differs from sections 2, 3 and 5, this section wins. What he said: chords and pads sound great; the lead lacks variety; chords still feel like an advanced mode; scrolling is hard because the screen is all controls; the Play tab's two rows of sections are confusing; there must be a plain Simple mode and an Advanced mode, switched app-wide. The outcome he wants: pick a style and it plays, tweak it with a few simple controls, switch to Advanced to go deeper.

### 8.1 Two modes, one song

- **One toggle, app-wide,** in the header: Simple or Advanced. It is remembered between launches. A new install starts in Simple.
- **The mode changes what is shown, never what is heard.** Same song document, same engine. Switching mode mid-jam makes no sound change and loses nothing.
- **Simple** uses plain words only. No scale names, chord degrees, Euclidean, envelope or any term a non-musician would have to look up.
- **Advanced** is every control the app has: all of sections 3 to 5, plus what this section adds.
- **Nothing is hidden state.** A Simple control writes ordinary song and patch values, so Advanced shows the result of every Simple move.

### 8.2 Styles

A style is a complete starting point: one tap gives a full groove.

- **Launch set (24), in five families:**

| Family | Styles |
|---|---|
| House | Deep house, Tropical house, Progressive, Acid house, Afro house |
| Techno | Deep techno, Melodic techno, Minimal techno, Dub techno |
| Breaks | Drum and bass, 2-step, Breakbeat, Dubstep, Future garage |
| Slow | Lo-fi, Ambient, Drone, Downtempo, Synthwave |
| Other | IDM, EDM, Trance, Electro, Trap |

- **A style's name is at most 14 characters,** so it fits a tile on one line. In Simple the word on screen is "Vibe".
- **A style sets everything:** bpm, swing, key and mood, its chord progression, drum beat, bass rhythm, synth rhythm, the five patches, each layer's mode and lead style, send and mix settings, and four sections arranged as intro, groove, break and outro with different instruments on in each.
- **A style is one data file** under `src/styles/`. Adding a style, a drum beat, a bass rhythm, a patch or a progression needs no engine or UI code; pickers list whatever exists.
- **A style's section chords are library progressions tagged with it** (spec 8.4). New chords for a style mean a new progression file next to the style file.
- **Opening the app:** see 10.1 (it replaces this line).
- **New jam from style** is always one tap away, in the header. Loading a style while playing lands on the next bar line. A vibe loads as a new song, so the jam it replaces is kept in Songs.
- **Bpm range becomes 60 to 180** so Lo-fi and Ambient fit.
- **No samples, ever** (replaces the mention of sampled breaks in section 3). Every sound and effect is synthesized in code. No audio files ship with the app.

### 8.3 Simple controls

Each instrument tab in Simple shows one picker and four large dials, on one screen.

| Instrument | Picker | Dials |
|---|---|---|
| Drums | Beat | Punch, Hats, Swing, Level |
| Bass | Rhythm | Bright, Weight, Punch, Level |
| Synth | Sound | Bright, Punch, Space, Level |
| Layer 1 and 2 | Mode (Lead, Arp, Pad, Drone), and the lead style when the mode is Lead | Busy, Evolve, Bright, Space |

- **A macro dial moves several ordinary values at once** (Bright: cutoff and filter envelope; Space: both sends; Punch: attack, decay and drive; Weight: sub and low drive; Evolve: the inverse of Lock). The mapping is data, next to the patch definitions.
- **Each macro's position is stored in the song** so the dial shows where it was left. Editing the underlying values in Advanced does not move the macro dial.
- **The XY pad stays** on every instrument tab in both modes.
- **Two effect buttons** sit on every Simple instrument tab: on or off, nothing else (section 8.8).
- **Layers also get two buttons in both modes:** New idea (a new seed) and Back (the previous seed). The last eight seeds per layer per section are kept.

### 8.4 Chords

- **Simple:** no scales, no degrees. Pick a feel (Bright, Warm, Dreamy, Dark, Tense, Uplifting), then tap one of four progression cards. A "More chords" button shows the next four; nothing scrolls. Each card has a plain name and shows its chords as blocks, each at its chord's height, in paper (section 8.12: a chord has no colour of its own). A tapped card plays from the next bar line. The cards are those that suit the song's vibe; a button in the tab's title opens the vibe picker to borrow another vibe's chords. "Lower" and "Higher" transpose the song by a semitone, with no note names shown.
- **The library:** at least 120 progressions, each tagged with one or more feels and the vibes it suits, so that every vibe has at least four for every feel. Each is stored as degrees, mood and voicing, so it transposes and stays in key. Names are neutral. No artist, song or label names, and no claim that a progression comes from any track.
- **Advanced:** the degree editor built in G2 (what section 3 calls easy mode), unchanged. Row L1 still adds 7ths, 9ths, borrowed chords and inversions later.
- A Simple progression opens in the Advanced editor as ordinary chords.

### 8.5 Lead styles

The generative mode gets a style selector. Each style is its own pure, seeded generator in `src/music/`. All of them stay in key and follow the chords.

| Style | What it plays |
|---|---|
| Hook | A short motif of 3 to 6 notes with a clear shape, one or two bars long, repeated. It changes only at the end of a phrase. |
| Phrase | A line over 4 or 8 bars in call and response (A, A varied, A, B). It rests between phrases and ends on a chord tone. |
| Roll | Driving sixteenths with slides, accents and octave jumps. |
| Drift | Sparse long notes, half a bar to two bars, moving by step, with long rests. |
| Pulse | The Euclidean generator built in G4, unchanged, with its Hits, Rotate and Length knobs. |

**Knobs shared by every style** (Advanced, two pages of six):

| Page | Knob | What it does |
|---|---|---|
| Notes | Busy | How many notes play. |
| Notes | Lock | As built: frozen at right, always changing at left. |
| Notes | Shape | Selector: Rise, Fall, Arch, Valley, Zigzag, Flat, Free. The contour the line follows. |
| Notes | Range | Half an octave to three octaves. |
| Notes | Register | Low, middle or high: where the line sits. |
| Notes | Tension | As built: chord tones, scale tones, passing notes. |
| Feel | Note length | Short and clipped to long and overlapping. |
| Feel | Phrase | 1, 2, 4 or 8 bars before the line repeats or answers itself. |
| Feel | Variation | How much the last bar of a phrase differs from the first. |
| Feel | Repeats | Chance a note retriggers as a quick double or triple. |
| Feel | Slide | Chance a note glides into the next. |
| Feel | Accent | Chance a note is louder and brighter. |

- Slide and Accent need the layer voice to support per-note glide and a per-note filter and level boost.
- Notes get varied velocity; no style plays every note at the same level.
- **Every knob must be audible:** for each style, the notes at a knob's minimum and maximum differ (tested).
- The step row shows the current phrase's bar and marks long notes by their length.

### 8.6 Screens

The `v4` images in `docs/design/look/` are the reference for how screens look (section 8.12) and, with the `v3` images beside them, for the layout of Simple Play, Simple Layer, Advanced Layer and both tablet layouts. The older images in `docs/design/phase2/` are the reference only for the layout of Simple Chords (`groovebox-3`), the vibe picker (`groovebox-6`) and Advanced Play on a phone (`groovebox-4`); their colours, rounded corners, dashed outlines, plain instrument buttons and typefaces are superseded. Names and values in all of them are placeholders.

**Simple never scrolls and never swipes, in any direction.**
- Every Simple screen shows everything it has at 360 x 640 CSS px and up. Where there is more than fits (progressions), a visible button pages to the next set.
- Simple is complete on its own: a whole jam, from picking a vibe to changing chords, beats, sounds and leads, without opening Advanced.

**Advanced never scrolls vertically.**
- Every tab fits the screen at 360 x 640 and up. The page itself never scrolls.
- A tab with more controls than fit uses pages, switched by large page chips at the top of the tab. Advanced is where the fine control lives.
- The saved-jams list is the one thing that scrolls. It contains only tappable rows.

**The vibe picker fits its tiles at 360 x 640** (P8, from the P3 review's C9; 25 tiles since F7). It has no title row and no Close: "Continue last jam" is the way back, and on a first launch a tile is the way in. It has no padding above or below at any height (section 8.12: tiles run edge to edge); under 720 px of screen height it has no note line; under 648 px its rules go to 1 px (12 rows of 48 px, 11 rules of 1 px, then 1 px and the 48 px Continue: 636 px), the one exception to the 2 px rule of section 8.12. Every tile stays at least 48 px tall. The same holds for the picker that borrows chords (section 8.4), with "This jam's vibe" in Continue's place. With Signature (F7, 25 vibes) "This jam's vibe" is the first cell of the grid, beside Signature: 13 rows of 48 px and 12 rules of 1 px, 636 px.

**Text always fits its tile.** On a tile, chip, button, dial or pill, at 360 px wide and up, text never wraps, is never cut off and never overflows the edge. Text that is too wide is drawn smaller until it fits, down to 10 px. A label that still does not fit at 10 px is shortened in the source. Help text goes under a control or in a sheet, never inside a tile.

**The controls used most sit at the bottom, in thumb reach.** Every screen is laid out in this order, top to bottom:

1. Header: New jam, Songs and the Simple / Advanced switch.
2. The tab's own content. Within it, the control touched most (the XY pad, the instrument buttons, the grid) sits lowest.
3. The section strip.
4. The transport bar: play and stop, bpm, the bar counter, the four beat marks, record. The vibe is shown in the vibe control; key and mood are on the Chords tab.
5. The tab bar.

The transport bar is in the same place on every tab, and so is the strip's bottom edge. On the Play tab the strip is the taller one in both modes, 64 px against 52 px on every other tab (under 700 px of screen height it is 52 px on the Play tab too), so at 700 px of height and up the strip's top edge moves 12 px when leaving the Play tab; DROP and Morph keep one place (below). On the Advanced Play tab the strip is indented to line up under the grid's four columns, so the strip is the grid's column labels. On a phone's Play tab (and its Harmony page) the strip starts with the Harmony switch (10.4) in both modes, a cell as wide as the grid's row heads (76 px), so in Simple too the section pads there are narrower than on the other tabs and sit to the right of it; leaving the Play tab they widen into its place. The strip's bottom edge and the place of DROP and Morph do not change with it.

**One row of sections.**
- The section strip appears once on every screen, above the transport bar. On the Advanced Play tab the grid sits over it, with only DROP's row between them, and uses it as its column labels; there is no second row.
- Tapping a section always means the same thing: play it from the next bar line. The edited section follows the playing one.
- Editing a section that is not playing is Advanced only: hold a section and choose "Edit without playing". It then shows as Editing until it is played or released.
- Three states, each with its own look and a word under the letter: Playing (filled pistachio, nothing moving on it), Next bar (a pistachio hatched frame, marching), Editing (filled paper). Section 8.12 has the detail.
- Four square beat marks sit in the transport bar and fill in turn, so it is visible when "next bar" arrives.

**Play tab.**
- **Simple, "Now":** the vibe control at the top, then the five instrument lanes for the playing section (section 8.12), then the DROP button (section 8.9) with the Morph switch (section 8.11) beside it, directly above a taller section strip. Tap an instrument to turn it on or off at the next bar. Hold an instrument to open its tab.
- P10: under 700 px of screen height the vibe control and DROP are 48 px tall and the strip is not taller, so the five lanes keep 48 px at 360 x 640. (Before the signature look this was the one exception to a 10 px gap between groups; section 8.12 has no such gap at any height, every tile sits one 2 px rule from the next, and the body has no padding.)
- **The vibe control** sits at the top of the Simple Play tab: the current vibe as one large button with an arrow button on each side. An arrow loads the previous or next vibe from the next bar line; the middle button opens the vibe picker. The replaced jam is kept in Songs.
- **Advanced, "Song":** the instruments-by-sections grid built in G2, filling the tab from the header down to the DROP button and the Morph switch, which sit directly above the strip as on Simple Play (P10d, from Pedro's note).
- **DROP and Morph keep one place** (P10d, from Pedro's note: muscle memory). On every phone size their top edge is the same on Simple and Advanced Play and on every visit to the tab: their row sits directly on the strip, the strip on the Play tab is the taller one in both modes (64 px; under 700 px of height 52 px, not taller), and DROP is 48 px tall under 700 px of height in both modes. What the tab has above them (the lanes, the grid) takes the height that is left; no empty band sits above or below DROP's row.

**The last jam survives a reload.** G5 built this: the song is saved automatically and reopens on launch.

### 8.7 Sounds, beats and rhythms

Everything here is data that pickers list, apart from the engine additions at the end. All of it is synthesized.

- **Beats (at least 24):** Four on the floor, House shuffle, Techno, Minimal, Dub, Acid, Afro, Tropical, Progressive, 2-step, Garage shuffle, Breakbeat, DnB two-step, DnB roller, Halftime, Dubstep, Boom bap, Trap, Electro, Trance, EDM, Downtempo, Synthwave, Glitch, and None.
- **Bass rhythms (at least 14):** Offbeat, Rolling, Long notes, DnB sub, Octave bounce, Acid line, Dub, Reese hold, Wobble, 808 glide, Arp bass, Pedal, Garage skip, Walking.
- **Synth rhythms (at least 10):** Stabs, Offbeat, Sustained, Dub chord, Pluck eighths, Gate, Skank, Swell, Broken chord, Push.
- **Patches (at least 8 per instrument):** for example Sub, Round, Acid, Reese, Wobble, 808, Pluck and Rubber for bass; Warm stab, Dub chord, Organ, Pluck, Supersaw, Soft keys, Glass and Brass for synth; Soft sine, Square, Acid, Pluck, Bell, Saw, Whistle and Airy for leads; Warm, Dark, Airy, Strings, Shimmer, Choir-like, Glass and Tape for pads.
- **Names:** at most 14 characters, plain, one line.

**Engine additions these need:**
- Two more drum voices, Perc (a tuned tom or conga-like hit) and Shaker, in presets and in the Advanced sequencer.
- Drum presets on 16 steps with repeats (hat rolls), and a 16-step switch on the Advanced sequencer. Simple shows only the beat picker.
- A noise oscillator and a two-operator FM wave for patches (airy pads, bells, glassy keys).
- A tempo-synced LFO on the filter, for Wobble bass and pad motion.
- A lo-fi master option (bit-crush, slow pitch wobble, a noise layer), switchable off. Chorus and the other effects are section 8.8.
- All within the phone CPU budget of section 4: voice cap unchanged, every addition switchable off.

### 8.8 Effects

Things that make a sound weird and fun. All synthesized, all switchable while playing without a click.

**Two effect slots per instrument.** Each slot holds one effect from this list:

| Effect | What it does | Advanced knobs |
|---|---|---|
| Chorus | Thickens and widens. | Mix, Rate, Depth |
| Phaser | A slow sweeping whoosh. | Mix, Rate, Depth |
| Flanger | A metallic jet sweep. | Mix, Rate, Feedback |
| Fuzz | Hard distortion, beyond the patch's Drive. | Amount, Tone, Mix |
| Crush | Bit-crush and sample-rate reduction: gritty, digital. | Bits, Rate, Mix |
| Tremolo | Volume pulsing in time. | Depth, Rate, Shape |
| Pan | Moves the sound left and right in time. | Depth, Rate, Shape |
| Gate | Chops the sound into a rhythm, in time. | Pattern, Depth, Smooth |
| Ring | Ring modulation: bell-like, robotic. | Mix, Pitch, Follow |
| Vowel | A formant filter that makes it talk. | Mix, Vowel, Rate |
| Shifter | Frequency shift: detuned, alien. | Mix, Shift, Feedback |
| Echo | A ping-pong delay of the instrument's own. | Mix, Time, Feedback |

- **Simple:** each instrument tab shows its two slots as two large on/off buttons carrying the effect's name. The vibe decides which two effects are in the slots and how they are set. Nothing else to adjust. P9: on a short phone (360 x 640) they sit stacked beside the XY pad, and on the layers in the row of Back and New idea, so nothing scrolls.
- **Advanced:** an FX page on each instrument tab: per slot, a picker for the effect, an on/off, and its three knobs. P9: two slot chips choose the slot shown; the picker opens as a sheet of the twelve, so the page fits a short phone.
- **Rates are tempo-synced** where the effect moves in time (Tremolo, Pan, Gate, and Phaser and Flanger when set to a note value).
- **Master effects** stay on the Mix tab: the filter sweep, pump, saturation, and the lo-fi master of 8.7. Simple shows the lo-fi master as one on/off.
- **Cost:** a slot that is off is disconnected and costs nothing. At most two effects per instrument. P9 measured all ten slots on against all off, with everything else on (24 Nov 2026, `tools/cost.py`, median of 5, repeated): audio load 72 to 78% against 64 to 65% with every slot off, worst stall 14 to 21 ms against 15 to 22 ms; six slots on, 69%. Ten takes the load past the top of P7's 54 to 71%, too much for a phone, so **at most six slots are active at once across the app** (Pedro's decision, 24 Nov 2026). Every effect and both slots of every instrument stay to choose from; switching on a seventh slot turns off the slot switched on longest ago, with the same crossfade as any switch (no click) and no menu. A vibe arrives with six slots on at most. P9 review S1: one effect at a time, each adds 0 to 1.5 points, inside the measure's spread; the six with the highest medians (Shifter, Flanger, Tremolo, Vowel, Crush, Pan, `tools/cost.py dist 5 all,fx6max`) measured 71.5% (70.4 to 76.5), against 69.4% for the six of the `fx` scene and 64.2% with every slot off (median of 5, 24 Nov 2026): a heavy six sits at the top of P7's 54 to 71%.
- **Each vibe sets its slots,** so Lo-fi can arrive with Crush and Chorus on the keys and Dub techno with Echo on the chords.
- P9 review notes. A loaded song or vibe counts its active slots in instrument order (Drums first, slot 1 before slot 2), not in the order they were switched on before it was saved: the slot the cap turns off next is the first in that order. Crush and Shifter run their worklet only while on, so an off slot holds none. Echo switched off closes its input and lets its repeats ring out (to 40 dB down, at most 4 s) before it is disconnected. Gate opens and closes in no less than 3 ms.

### 8.9 The Drop

One large button, DROP, that turns whatever section is playing into its biggest moment and keeps it there until it is switched off.

**Switching it on.** A press is never immediate: the track gets a few bars to prepare and deliver. Everything runs on the audio clock and starts on the next bar line.

1. **Build** (2, 4 or 8 bars, set by the vibe). The bass is filtered out, the drums thin and a snare or clap roll speeds up, a noise riser sweeps upward, the reverb grows, the lead climbs.
2. **Cliffhanger** (the last beat or half bar of the build). Gap (silence) or Hold (a single filtered chord hangs). The tempo never changes.
3. **Swoosh and impact** on the bar line: a falling noise sweep, a sub hit and a bright noise burst.
4. **The drop:** every instrument of the section, plus extra layers. It stays on.

**Switching it off.** A second press runs the reverse, a calm-down that mirrors the build: over 2 or 4 bars (set by the vibe), from the next bar line, every part of the drop eases back in steps, bar by bar, and on the last bar line the music is back at its normal size. Each bar takes an even share: the extra layers' level (on the share to the power 1.5, between an even step in amplitude and one in loudness, so the first bar takes least and the last, ending in silence, most; the level follower comes back to the section's level with them), their width (the spread on the share's square root, so the width the layers add is not spent in the first bar), a bloom's reverb and the deeper pump; and fewer of the extra voices sound each bar, counted on the audio clock from a voice's start until it is let go: each bar allows fewer than sounded in the bar before, a voice still sounding across a bar line past that bar's allowance is let go there with its release, and none sounds across the last bar line; the held notes' doubles leave at least one instrument a bar (layers first, bass last), the fewest remaining in the last bar. Nothing jumps: each step is a ramp on the audio clock. The Filter knob's own value comes back on the last bar line (P10b, from Pedro's report C21 that the wind-down was heard as everything stopping at once).
- If another section was tapped during the drop, the wind-down lands in that section. Otherwise it lands in the same one.
- A section tapped during the drop does not switch at once; it waits for the wind-down. This is the one exception to the next-bar rule, and the section shows as queued until then.
- A press during the build cancels it, back to normal on the next bar line.
- A press during the wind-down does nothing; press again once it ends.

**Bigger means wider, not louder.**
- The drop sits at the same loudness as the section it came from, within 1 dB (measured). Nothing gets turned up.
- The size comes from layers that are added automatically and spread across the stereo field:
  - Synth: extra detuned voices panned wide, and a second layer an octave up.
  - Bass: the centre stays as it was; a wide, filtered upper layer is added around it.
  - Drums: open hats, a ride or shaker layer and extra percussion, panned out; the kick is unchanged.
  - Layers: the lead doubled an octave up with a short stereo delay; the pad wider and brighter.
  - Mix: deeper pump and a fully open filter.
- The build makes room for it: with the low end filtered out beforehand, the full range coming back is what reads as big.

**Rules**
- **The extra layers are an overlay.** They sit on top of the song while the drop is on and change nothing in the song document. After the wind-down, every knob is where it was. Knobs still work during a drop.
- **The button shows where it is:** a countdown of bars during the build and the wind-down, and filled paper while the drop is on (section 8.12, Motion).
- **Each vibe has its own recipe,** as data in its style file: build length and parts, the cliffhanger, the impact, which extra layers and how wide, the wind-down length. Deep techno's is restrained (hats out, filter down, kick back in, wider chords). Ambient's and Drone's are a slow bloom with no impact. Lo-fi's is a filter-down and the beat falling back in. EDM's and Trance's are the full thing.
- **Where it is:** on the Play tab between the instruments and the section strip, full width (from P11 sharing its row with the Morph switch beside it, spec 8.6). Advanced shows the same button in the same place, between the grid and the strip, at the same screen position as on Simple (P10d, spec 8.6 "DROP and Morph keep one place"), and adds a Drop page on the Mix tab: build length, cliffhanger, wind-down length and one Width knob.
- **Recorded as events** (on, off), so a saved jam replays it identically.
- **Cost** (P10 review S4, 25 Nov 2026, `tools/cost.py dist 3 dropheavy`, median of 3): the drop on the heaviest scene (everything on, the six heaviest effects) measured 66.2% (64.6 to 66.4) against 61.1% before it, worst stall 17.5 ms against 12.7 ms, at most 35 overlay voices of the 48 and none over the cap; under 8.8's 71%.

### 8.10 Ambient and Drone

Two vibes for coasting: drones, swooping pads, weird and slow, changing by themselves. Ambient is soft and tonal; Drone is darker and stays on one note or chord for a long time. They need things the dance vibes do not.

- **Long everything:** attack and release up to 20 seconds on pads and layers; reverb decay up to 20 seconds; chords that last 4 or 8 bars (the other vibes keep half a bar to 2).
- **A Drone mode on the layers,** beside Arp, Pad and the lead styles: one or two held notes (root, or root and fifth) that never retrigger and glide slowly when the chord changes.
- **Swoop:** pads and drones glide in pitch between chords, with the glide time as a knob.
- **Free-running slow movement:** a second kind of LFO, not tied to the tempo, with a period of up to two minutes, on filter, pitch (a few cents), width and send levels.
- **An air layer:** filtered noise that breathes slowly.
- **Tempo from 60 bpm; the beat picker's None,** or a sparse pulse.
- **Effects that suit them:** Shifter, Vowel, Echo and the long reverb.
- Their Drop is a bloom: no roll, no impact, the pads open and widen over 8 bars.

### 8.11 Morph

A switch that lets the jam change by itself, slowly, so it can be left playing.

- **Simple:** one on/off button, Morph, on the Play tab, and one Speed dial on the Mix tab. On by default in Ambient and Drone, off elsewhere.
- **What it moves,** all slowly and all within limits the vibe sets:
  - The Bright and Space macros of each instrument drift up and down.
  - Leads evolve: Lock eases off for a few bars now and then, so a note or two changes, then holds again.
  - Pads and drones change voicing and register at phrase ends.
  - Instruments drop out and return at section-length intervals.
  - Optionally, the section moves on by itself every 16 or 32 bars.
- **Advanced:** a Morph page on the Mix tab with a switch per thing it may move, the speed and the depth.
- **It is seeded and recorded,** so a saved jam replays the same journey.
- **Touching a control takes it back:** Morph leaves a control alone for 16 bars after it is moved by hand.
- **It never writes to the song document** except through the same recorded events a hand would make.
- P11, as built (25 Nov 2026). Each vibe sets the limits in its style file (`morph`: the Bright and Space ranges, how far Lock eases, the voicing range, the instruments that may drop out, 16 or 32 bars between section moves); a vibe without them takes moderate ones and never drops the drums or the bass. Bright and Space move one hundredth of the dial a bar at Speed 50 (half to twice that over the dial); a value that stands away from its dial (a vibe's own sends) is brought to it a step a bar before the dial moves it. Voicing is a new pad and drone dial on the Advanced Pad page: each step an inversion up or down (same notes, another register), changed at the end of the section's chord loop. One instrument at a time drops out, for one chord loop, never leaving fewer than two sounding. Sections stay off unless switched on. Depth scales every range within the vibe's limits. A drop holds Morph from the press to its end. The journey's seed comes from the vibe (or the song's name); it starts again on Play and when a song loads. Its moves are logged marked as Morph's.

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

## 9. Phase 3: tablet

Settled on 23 Nov 2026. On a tablet the app should feel like a synth and pad controller you want to jam on for hours: more on screen at once, fewer taps, things that move with the music. Sections 1 to 8 still hold; this section says what changes when the screen is larger. `docs/design/look/groovebox-v3-tablet-1-landscape-advanced.jpg` and `groovebox-v3-tablet-2-portrait-simple.jpg` are the reference.

### 9.1 Three layouts

| Layout | When | Orientation |
|---|---|---|
| Phone | under 600 px wide | portrait only |
| Tablet portrait | 600 px wide or more, taller than wide, 960 px tall or more | free |
| Tablet landscape | 800 px wide or more, where tablet portrait does not fit (wider than tall, square, or under 960 px tall) | free |

- A tablet that fits neither (under 800 px wide and under 960 px tall) gets tablet portrait.

- **Rotating mid-jam** changes the layout with no gap in the audio and nothing lost.
- **Extra space shows more at once.** It is not used to make the phone layout bigger.
- **Nothing scrolls on a tablet in either mode,** the saved-jams list excepted. Advanced uses pages only where a panel cannot fit at 1024 x 768.
- Whether an Advanced panel is whole or paged depends on the screen size alone, never on what the jam holds (a chord added, a layer's mode, the section shown), so it never changes in the middle of a jam.
- The text-fit rule and the thumb-reach order of section 8.6 apply. On a tablet held in two hands the bottom corners are the thumb zones: sections and transport bottom left, the XY pad bottom right in landscape.

### 9.2 Tablet landscape: the desk

Two halves, both always on screen.

- **Left: the pads.** The punch pads on top (from 1280 px wide, the Legion Y700's viewport, a column of six at the left edge instead, from the bottom up beside the grid, the strip and DROP, so the left thumb reaches them: 10.6); under them the instruments-by-sections grid as large pads, each row labelled with the instrument and what it is playing, the pads of the playing section showing their notes; then the section strip as the grid's column labels; then the DROP button and the transport bar side by side (under 960 px wide, where they do not fit side by side, DROP with Morph sits directly over the transport bar; so it does in Advanced from 1000 to 1199 px wide, where the instrument half takes 53 % so that more panels fit whole, and in Advanced from 1280 px wide, beside the punch pads' column; from 1280 px wide Morph stands first in DROP's row, at the left, so the left thumb reaches it and Play: 10.6).
- **Right: one instrument.** A rail of seven buttons (Chords, Drums, Bass, Synth, Layer 1, Layer 2, Mix) and the chosen one's panel under it.
- **Advanced panels show everything at once, with no pages:**
  - Layers: mode and lead style, the phrase row, the Notes and Feel groups of six knobs side by side, the XY pad and the Sound group.
  - Drums: every voice by 16 steps as one grid, with the voice controls beside it.
  - Bass and Synth: all patch knobs, the rhythm picker and the XY pad.
  - Every instrument panel also shows its two effect slots with their knobs.
  - Mix: a fader and meter per instrument, the master controls and the lo-fi master.
  - Chords: the editor and the progression library side by side.
- **Simple panels** are the picker, the four macro dials at a large size, and the XY pad.
- The header carries New jam, Songs, the vibe control and the mode switch.

### 9.3 Tablet portrait

- **Top:** the chosen instrument's panel, laid out as in landscape where it fits, otherwise in two rows.
- **Bottom dock, always on screen:** the punch pads; the five instrument lanes (Simple) or the pad grid (Advanced); the DROP button with Morph; the section strip; the transport bar; the tab bar.

### 9.4 Punch pads

Six momentary performance effects, all synthesized, all landing in time.

| Pad | While held or after a tap |
|---|---|
| Cut | Drums and bass go silent while held; they return on the next bar line after release. |
| Filter | The master filter sweeps down while held and opens again on the next beat after release. |
| Stutter | The last half beat repeats while held; normal play resumes on the next beat. |
| Echo | One tap throws the mix into the delay for a bar. |
| Wash | One tap throws the mix into the reverb for a bar. |
| Riser | A noise riser sweeps upward while held and falls away on release. |

- Several can be held at once.
- On a phone they are a page of the Mix tab.
- Stutter replaces row L5.
- The DROP button of section 8.9 is on both tablet layouts: beside the transport bar in landscape, above the section strip in portrait.

### 9.5 It moves with the music

- A pad shows when its instrument sounds: a 4 px ink bar on its right edge, as tall as the instrument's level, from a level meter per instrument (section 8.12; the pad itself does not pulse or change colour).
- Step rows and the drum grid show the playing step.
- A dial moved by a macro, the filter wobble or a punch pad shows that movement.
- One animation loop drives all of it. Audio comes first: under load the animation drops frames or switches off, and it can be switched off in the Mix tab.

### 9.6 Many fingers

- Any number of controls can be used at once: two dials, the XY pad and a pad, several pads together.
- No control cancels another's touch.

## 10. Phase 4: straight in, leads that hold together, the harmony pad, the kick

Settled on 27 Nov 2026. Sections 1 to 9 still hold except where a line here says it replaces one. `docs/design/phase4/` holds the screens Pedro approved as direction; they were drawn before the tablet desk was read, so where a screen and section 9 disagree on layout, section 9 and this section win.

### 10.1 Opening the app

Replaces the "Opening the app" line of 8.2.

- **The app opens on the Play tab with a vibe already loaded.** No picker first. Nothing sounds until Play: one tap from a cold start to sound, the same on Pages and in the APK.
- **The vibe is drawn from a shuffle bag of the top vibes (10.2):** each comes up once before any repeats, and never the one the last launch drew. The bag is kept in local storage; without storage the draw is plain seeded random. The same draw rolls the key and a bpm inside the vibe's range (`bpmRange` in the style file, default the vibe's bpm plus or minus 2), so one vibe does not open the same twice.
- **The jam from last time is not lost:** it is first in Songs. A launch jam that was never played or edited is not saved.
- **The vibe control in the header gains a dice.** Tapping the name opens the picker as a sheet; tapping the dice draws the next vibe from the bag. While playing, both land on the next bar line (8.2).
- **The picker:** Signature first on a tile of its own, full width; then the fourteen top vibes in two columns; then a line; then the ten other vibes. Where both groups fit at 48 px a tile with no scrolling, both show. Where they do not, the line carries a "More" switch that swaps the top group for the others and back. A "Surprise me" button draws from the bag. The text-fit rule of 8.6 applies.

### 10.2 Top vibes and Signature

- **Top vibes (14):** Deep techno, Melodic techno, Minimal techno, Dub techno, Deep house, Progressive, Drum and bass, 2-step, Breakbeat, Lo-fi, Ambient, Drone, Downtempo, Synthwave. A style file marks itself `top: true`. These get the work of 10.3 to 10.5. The other ten keep their sound: no row of this phase may change how they sound, and the smoke's fingerprints for them are the proof.
- **Signature** is a 25th style, Pedro's own, marked `top: true` and `signature: true`, first everywhere a vibe is listed. Brief: Natascha Polké, Jon Hopkins and Lane 8 reduced to what a synth-only groovebox does. Simple drums, whooshing pads, sharp melodies.

| Part | Signature |
|---|---|
| Tempo, key | 123 bpm (range 121 to 125), minor, mood dark-to-neutral |
| Drums | Beat "Signature": Thump (10.5) plus a quiet offbeat closed hat. No clap, no fills. Round tuned kick, medium tail. |
| Bass | Long notes on the root, Sub patch |
| Synth | Pluck eighths, quiet, filter mostly closed; the Drop opens it |
| Layer 1 | Lead, Hook: a bright Pluck or Bell patch, instant attack, short decay, a dotted-eighth echo, little reverb. A 2-bar hook of 4 or 5 notes in an 8-bar phrase, its highest note around bar 6. |
| Layer 2 | Pad: Airy patch, wide, Motion high (a filter sweep over 8 to 16 bars), the air layer on, long reverb |
| Mix | Pump high so the pad breathes around the kick |
| Sections | Intro: pad and lead, kick enters late. Groove: everything. Break: kick out, pad wide open, lead an octave lower and sparser. Outro: kick and pad. |
| Drop | Synth filter opens, hats up, pad widens, lead doubled an octave up. Bigger by width, not level. |
| Morph | On by default, slow |

- Built from written descriptions of the three artists, not from their audio. If the starter's `Notes:` names reference tracks, the row tunes toward their mood; it never copies a melody, a chord sequence or a sound.

### 10.3 Leads that hold together

The lead styles, their names and their twelve knobs (8.5) stay. What changes is how Hook, Phrase, Roll and Drift plan their notes. Pulse is unchanged.

- **Rhythm first.** A planned style picks a rhythm cell (one or two bars of onsets, lengths and accents) before any pitch. Cells are data in `src/data/cells/`, tagged by vibe and lead style, at least six per top vibe. Busy thins or fills a cell; it does not replace it with random hits.
- **Strong onsets take chord tones.** An onset on a beat, or the first or last onset of a bar, takes a tone of the chord sounding then. Other onsets take the scale notes between their neighbours. Tension loosens this toward the right, as built.
- **Mostly steps.** A leap is a fifth at most (an octave where the profile allows one) and the next move steps back the other way.
- **A phrase ends.** The last onset of a phrase is longer, lands on the root, third or fifth, and is followed by rest.
- **It repeats, then changes one thing.** A phrase loops unchanged; when Lock lets it change, one note, one onset or the ending changes, never the whole phrase. New idea still redraws everything.
- **A lead profile per top vibe** in its style file: lead style, cell tags, pitch pool, phrase length, how often it may change, target bands for the measures below. Directions:

| Vibe | Lead | Drums |
|---|---|---|
| Deep techno | Hook. A one-bar cell of 2 to 4 notes on root, flat third, fifth, flat seventh; one note changes every 8 bars. | Thump, long dark kick, sparse hats |
| Melodic techno | Phrase, 8 bars, minor, climbing to one peak | Thump or Techno, offbeat hat |
| Minimal techno | Hook. Two or three notes, mostly rest. | Minimal, short dry kick |
| Dub techno | Drift, nearly absent: the echoing chord is the melody | Dub, soft round kick |
| Deep house | Hook. Two-bar call and response, short notes, minor pentatonic, at least 40% rest. | Thump or House shuffle, round kick |
| Progressive | Phrase, 8 bars, slow rise | Progressive |
| Drum and bass | Phrase, half-time long notes, one leap of a sixth or an octave per 8 bars | DnB two-step |
| 2-step | Hook. Short syncopated, bright (major or dorian). | 2-step |
| Breakbeat | Hook. Pentatonic riff, call and response. | Breakbeat |
| Lo-fi | Phrase. Lazy, behind the beat, pentatonic. | Boom bap, soft kick |
| Ambient | Drift. Two or three cells of unequal length (7, 11, 13 beats) that never line up. | None, or Thump very soft |
| Drone | Drift. One or two held tones moving a step every several bars. | None |
| Downtempo | Phrase, 4 bars, long gaps | Downtempo |
| Synthwave | Hook, 4 bars, eighth notes, heavy repetition | Synthwave |

- **Measured, per phrase** (`src/music/leadMeasure.ts`, pure): share of moves that are steps; share of strong onsets on chord tones; share of bars that reuse the first bar's rhythm; range in scale steps; share of rest. Each profile sets a band for each; a unit test draws 8 seeds per top vibe and fails when a phrase falls outside its band.
- **Old jams keep their notes.** A song stores `leadVersion`. A song saved before this phase plays through the old planner, note for note; a new jam uses the new one.
- **The lab.** `#lab` on the built app is a plain page, not linked from the UI: per top vibe, 8 seeds, old planner against new on the same patch, shown as A and B in a random order, with keep and kill taps and a tally Pedro can read out. The measures say whether a line has a shape. Only his ears say whether it is good (CLAUDE.md).
- **The lab's rounds.** Round 1 above is one of three since W5: round 2 (versions 1, 3 and 4) and the short round (versions 3 and 4, the default) follow it. `docs/MELODY-SPEC.md` 8 says what each does.
- The numbers in this section are starting values.

### 10.4 The harmony pad

Replaces Later row L10. A theremin for the whole piece: the patterns keep their rhythm, the finger gives the pitch.

- **Lanes.** The pad is a stack of note lanes over an octave, from the chord's root to the root above, low at the bottom; the octave is the one over the chord as voiced (G7: from the voiced root's own octave the upper half of the pad sat at or under where the Synth and the pads already sound, and moved nothing). Wide lanes are the triad of the chord sounding now (root, 3rd, 5th and the root on top), three times as tall as a thin lane and at least 48 px on every size from a Samsung S25+ class phone up (F5 slice c: two octaves gave 11 wide lanes for a five-note chord, 13 to 44 px); thin lanes are the scale notes between, a 7th or 9th among them labelled with its role. When the chord changes the lanes redraw, and a held finger keeps its height, so its pitch follows the chord. A strip over the pad shows the chord now and the next one with beats to go.
- **What follows the finger,** each switchable by a chip under the pad:

| Instrument | Follows by | Default |
|---|---|---|
| Layer in Lead mode | Its pitch window centres on the touched note; rhythm and contour stay | on |
| Layer in Arp mode | Its octave range centres on the touched note | on |
| Synth | Re-voiced so its top note is the touched note or the nearest chord tone below | on |
| Layer in Pad or Drone mode | Voicing opens upward | on (G7; off before) |
| Bass | Never. It stays on the roots. | locked |

- **It acts at once,** like a knob (section 3), not on the bar line. Sliding glides sounding notes to the new pitch (about 60 ms); nothing is retriggered. A tap jumps.
- **Left to right is expression:** soft and dark at the left, open and bright at the right, as a filter and level offset on the instruments that follow. It adds to their own filter settings and is taken off on release.
- **Release returns home** over one beat. **Latch** holds the position instead; a latched position is stored with the section.
- **Colour.** A five-stop strip in a column beside the lanes, at their right, darkest at the bottom, moves the song's mood from darker to brighter around the vibe's own mood, the root unchanged. It changes the scale itself, so it lands on the next bar line. Each style may clamp its stops (`colour` in the style file). Section 3's "one mood per song" becomes: one mood at a time. (F5 slice d: beside the lanes, not under the pad: a row under the pad took the wide lanes under 48 px at 600 x 960 and 768 x 1024.)
- **Phone:** a Harmony control on the Play tab swaps the lanes area for the pad and back. DROP and Morph do not move (the `PLAY_PLACE` check stays). **Tablet:** Harmony is an eighth rail button, first in the rail, and its panel is the pad at full height.
- 9.6 applies: the pad, a punch pad, a section and DROP can all be touched together.
- The engine call is one: `engine.harmony({ height, expression } | null)`. UI never touches Tone.js (section 7).

### 10.5 The kick, and Thump

- **A kick with four parts,** replacing the membrane voice: a click of a few milliseconds; a pitch sweep from 150 to 200 Hz down to the body; a sine body at 45 to 60 Hz; a tail of 0.15 to 0.5 s. Then the drive as built. Tune follows the song's root by default in the top vibes (a Root switch; off gives the Pitch dial as built).
- **The other ten vibes must sound as before:** the new voice's defaults reproduce the old kick's level and length within what the smoke already measures.
- **Kick quadrant** on the Drums panel in both modes: up is Punch (sweep depth and click together), right is Length (tail). Advanced adds Click, Tune and the Root switch to the kick's voice controls. Pump stays where it is.
- **Thump** is a new beat: the kick on every beat and nothing else. It sits beside Four floor. Other voices can be added in the sequencer as with any beat.
- Level stays inside the C1 trims. No sample.

### 10.6 Perform on the Legion Y700

Pedro's tablet is a Lenovo Legion Y700: 8.8 inch, 16:10, a screen of about 189.5 by 118.5 mm, held in two hands like a controller. Which generation, and so its CSS viewport, is not known; the lab reports it.

- **The desk (9.2) is the performing surface and stays.** This section tunes it; it does not replace it.
- **In tablet landscape the right half opens on Harmony.** With the pads on the left and the pad on the right, both thumbs play.
- **Sized in millimetres on this device.** The lab page reports the viewport and has a reach test (Pedro drags each thumb as far as it goes from a normal grip). With those numbers: wide lanes are at least 10 mm tall, punch pads, section pads and DROP at least 10 mm on their short side, and nothing a thumb must hit while playing sits outside its reach. The punch pads cannot be over the grid and in reach at once, so from 1280 px wide they stand as a column at the desk's left edge, from the bottom up, and the grid, the strip and DROP move right of them (9.2); a narrower desk keeps the band over the grid. From 1280 px wide Morph stands left of DROP and the follow chips with Latch take the right of the panel's foot, inside the arcs; the grid's pads stay where 9.2 puts them, outside the left arc (recorded for Pedro). Without the numbers the row assumes 1280 x 800 and a 65 mm reach and records that as a choice.
- Other tablets keep the size rules of 9.1; the millimetre rule is applied by converting from this device's measured pixels per millimetre.
