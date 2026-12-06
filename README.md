# Groovebox

A groovebox that runs in a phone browser or as an Android APK (`docs/INSTALL.md`): pick a groove, shape the synths, switch sections, bring layers in and out, and turn knobs while it plays. It is built for jamming deep house, chill techno, simple drum and bass and their neighbours, on headphones, with one thumb.

Every sound is synthesized in the app. There are no samples, no accounts and no server.

**Play it:** https://apcanario.github.io/groovebox/ (Chrome on Android, headphones on), or install the Android APK from the prerelease `latest` (`docs/INSTALL.md`).

## What a jam is

- **One song at a time,** in one key and at one tempo.
- **Five instruments, always the same five:**

| Instrument | What it does |
|---|---|
| Drums | A preset beat or a step sequencer you edit. |
| Bass | Automatic. It follows the root of the current chord in a rhythm you choose. |
| Synth | Plays the chord sequence as stabs, offbeats or sustained chords. |
| Layer 1 | A lead, an arpeggio or a pad. |
| Layer 2 | The same choices, independent of Layer 1. |

- **Up to four sections** (A to D: intro, groove, break, outro). Each section decides which instruments play and what they play.
- **Sound lives with the instrument, pattern lives with the section.** A synth's knobs are the same in every section; its notes and whether it is on can differ per section.
- **Everything you switch lands on the next bar line.** Tap two instruments and a section inside one bar and all three change together, in time. A tap can be cancelled by tapping again before the bar ends. Knobs act at once.
- **Everything stays in key.** Chords, bass, arpeggios and generated leads all follow the song's scale and the current chord.

## What it does today

Built and live on the link above, and in the APK (rows G0 to G5, P1, P1b, P2, P3, P4, P5, P6, P7, P9, P8, P10, P11, R1, P10b, P10c, P10d, T1 to T3, G6 and the bundle 7b player pass, F0, F1, F2, F3 and F4, 22 to 29 Nov 2026; F5, 2 Dec 2026; F6, 6 Dec 2026):

- **Perform on the Y700 (F6):** tablet landscape now opens with the right half on Harmony (tablet portrait still opens on Chords). At 1280 x 800, the Legion Y700's assumed landscape viewport (6.75 px per millimetre, `src/ui/size.ts`), the wide lanes, punch pads, section pads and DROP are at least 10 mm (68 px) on their short side, and each sits inside a 65 mm reach arc from its side's bottom corner, as do Morph, Play and the follow chips. From 1280 px wide the six punch pads stand as a column at the desk's left edge, from the bottom up (Cut on top), instead of a band over the grid; Morph stands first in DROP's row; in Advanced DROP and Morph sit over the transport bar; the harmony lanes and chips sit in the bottom-right corner. Not met: 15 of the grid's 20 pads are outside the left arc. The 1280 x 800 and 65 mm are assumed until the reach test (H5) is run on the tablet. Whether it plays well in the hands is Pedro's test.
- **The harmony pad (F5):** a touch surface that moves the pitch of the whole piece inside the chord sounding now. Its lanes run an octave from the chord's root, every one a note of the song's scale; the chord's three tones are wide lanes, labelled with note and role ("E · 3rd"), and the lanes are redrawn at each chord change with the finger's height kept. Height moves the lead window, the arp's range and the Synth's top voice, and, with their chips on, the pad and drone voicing; notes already sounding glide to the new pitch (about 60 ms) with no new attack; the bass never follows. Left to right is expression: a filter and level offset. Lifting the finger takes everything home over one beat; Latch keeps the position with the section and saves it with the song. A chord strip on top shows the chord now and the next one. On a phone the Harmony cell, first in the section strip of the Play tab, swaps the lanes or the grid for the pad; on a tablet it is the first of eight rail buttons, its panel the pad at full height. Simple and Advanced the same. The pad works with a punch pad, a section and DROP held at once. Whether the glides sound right is for the ear.
- **Colour (F5):** a column of five stops beside the pad's lanes, darkest at the bottom, that moves the song's mood a step darker or brighter (Phrygian, minor, Dorian, major) in the same key, landing on the next bar line; each top vibe limits how far it goes. One key per song, one mood at a time. Old songs load with their own mood.
- **Leads in all fourteen top vibes (F4):** Melodic techno, Minimal techno, Dub techno, Progressive, 2-step, Breakbeat, Lo-fi, Drone, Downtempo and Synthwave plan their leads from six rhythm cells each with a profile and bands, as the four of F3 do, and `#lab` lists all fourteen. New jams store lead version 3; older songs play their planner note for note. Melodic techno's beats are now Techno and Dub techno's intro is Dub. 2-step's lead is narrower (about 2 to 4 semitones) with longer notes, so its drop widens. Not met: Ambient's lead repeats every 8 bars, and Drone steps only over its first chord (decision D2; Drone's leaps are on the listen list, H8). Whether the lines are good is for the ear.
- **The lead planner (F3):** Deep techno, Deep house, Ambient and Drum and bass plan their leads rhythm first, from cells: strong notes on chord tones, mostly steps, a phrase ending, and under Lock one change at a time. Songs saved before keep the old planner note for note (`leadVersion`). A page at `#lab` plays the old and the new planner in random order per seed with keep and kill and a tally; it is not linked from the app. Whether the lines are good is for the ear (H8).
- **The lab, three rounds (F3, M8, W5):** `#lab` (not linked from the app) has three rounds, chosen at the top. The short round, the one it opens on and the one H9 asks Pedro to do: lead versions 3 and 4 as A and B in a stored order, on the ten banded vibes, three seeds each, so 30 pairs at most; each side plays 8 bars and stops (Play again allowed), one tap per pair answers "Which one has a theme?" with A, B, Same or Neither and is stored at once, a vibe whose first two answers agree skips its third pair, each pair reads "pair n of 30", and the page opens at the first pair with no answer. Round 1: the old planner against version 3 (pinned), Keep or Kill, eight seeds a vibe. Round 2: versions 1, 3 and 4 as A, B and C, Keep, Kill, Best or Same. Two switches, the same on both sides and never stored: Lead forward (the Synth and the other layer off) and Bright lead (the lead's filter opened and its level raised by a fixed amount in the lab's copy of the song only), both on in the short round and off in rounds 1 and 2. Three tally lines, one per round, and a Copy results button. A song storing lead version 4 now validates, saves and loads, but a new jam and every vibe still store 3, so nothing outside `#lab` plays version 4.
- **Lead version 4, settled (bundle 11g, W1 to W4; heard only in `#lab`):** twelve vibes have a `melody` block. Version 4 draws a motif of chord-tone pillars and free links (Tension, times the block's `tension`, sets how many leave the chord: about half on most vibes at the style file's Tension; nearly all on Synthwave, Drum and bass and 2-step, W2's floor), states it, develops it (sequence, tail, fragment, answer, displace) and closes the phrase on a cadence; Lock changes one thing at a time. Every knob is audible over 64 seeds on all twelve but Minimal techno's Busy. The ten banded vibes are held to bands set once from the measured 64-seed table (`docs/reviews/melody-table.md`, the final table) and version 3 falls outside them on every vibe. 28 lines are still false and listed as open (C60), mostly the floor on a motif that recurs: Deep techno, Minimal techno, Breakbeat, Downtempo, 2-step and Lo-fi restate the motif's shape under 0.6 on 63, 60, 58, 35, 22 and 17 of 64 seeds; Deep house 6, Melodic techno 6 and Drum and bass 4; Synthwave on none. Also open: Drum and bass's range (13 of 64; 6 before its `peak` "any", the price of Register and Variation being audible), Downtempo's rest (10), 2-step's and Lo-fi's rest after Lock, Minimal techno's closed ending (0 of 64: it ends on the fifth, the only one of root, third and fifth its pool holds over the last chord), range and Busy, and W3's nine (Phrase at U = 4, Roll's `repeat` share, Variation's ends, Shape in a Hook, U = 16, Deep techno's Lock 0, B's first bar on Lo-fi and Downtempo, Downtempo's floor). New jams still store version 3.
- **The kick quadrant and Thump (F2):** the Drums tab's pad is now the kick quadrant in both modes, phone and tablet: up is Punch (the sweep's depth and the click), right is Length (the tail); it acts from the next kick. Advanced's Kick page holds the kick's level, Length, Tune (it reads Root while Root is on), drive, Click and a Root switch (on, the kick is tuned to the song's root) beside the quadrant; the clap moved to the Hats page and Swing to the Kit page. The drums' filter pad (Tone and Edge in Simple) is in Advanced: the Filter page or under the pages on a phone; on the desk, beside the kick quadrant at the foot of the Drums column. A new beat, Thump, puts the kick on every beat and nothing else, beside Four floor. The fourteen top vibes carry their own kick from spec 10.3 (Deep techno's long dark kick, Minimal techno's short dry one, soft round kicks in Dub techno, Lo-fi and Ambient), all tuned to the root; Deep techno, Melodic techno, Deep house and Ambient play Thump in some sections (Ambient's very soft, in its groove). The ten other vibes are unchanged.
- **The bass holds (F0):** the bass's wave and sub run for the life of the voice, so a busy phone no longer thins the bass; every bass patch is to be heard again (H8).
- **Straight in (F1):** the app opens on the Play tab with a top vibe already loaded, drawn from a shuffle bag of the fourteen top vibes (each once before any repeats, never the last launch's), with its key and a bpm inside its range rolled in the same draw. Nothing sounds until Play: one tap. The jam from last time stays first in Songs; a launch jam never played or edited is not saved. The vibe control has a dice that draws the next vibe from the bag; its name opens the picker as a sheet: "Surprise me", the top vibes in two columns, a line, the other ten. Where both groups do not fit at 48 px a tile (a 640 px screen), the line carries a "More" switch that swaps them (while the others show, the line reads "Top vibes" and the switch "Back"). While playing, the dice, the arrows and a tile land on the next bar line.
- **Morph (P11):** a Morph switch beside DROP on the Play tab, a Morph speed dial on the Simple Mix tab and a Morph page in Advanced Mix. With it on, a seeded plan slowly drifts Bright and Space, eases Lock, moves pad and drone voicing at the end of a phrase (a new Voicing dial on the Pad page) and takes one instrument out for a phrase and gives it back, all within limits each vibe sets. Ambient and Drone have it on by default; the other vibes start with it off. Moves are logged like a hand's. A hand on a control holds it for 16 bars; a drop holds all of Morph and Morph gives back anything it had out when it stops. Section moves are built but off. Measured in ten minutes of Ambient: no note out of key, the same seed gives the same journey, no 16-bar stretch repeats counting every value Morph moves; by the notes alone 12 stretches repeat. Whether it is good to coast on is for the ear.
- **The Drop (P10):** a DROP button on the Play tab in both modes, with the same button and a Drop page (build length, cliffhanger, wind-down, Width) on the Advanced Mix tab. A press builds on the bar lines, hangs (a gap, a held chord or nothing), then lands wider with extra layers on top of the section, and stays on until the second press, which winds down over two or four bars (easing the extra layers, level, width and voices down a bar at a time, row P10b) into the same section or the one you tapped during the drop. A press during the build cancels it; a press during the wind-down does nothing. The extra layers are an overlay that never touches the song, with its own cap of 48 voices; the tempo never changes. Each of the 24 vibes has its own recipe in its style file. A level follower keeps the drop within about 1 dB of the section it came from. Measured: wider by at least 1.23 times in all 24, highest peak -0.7 dBFS. Whether it goes BAM is for the ear.
- **All 24 vibes (P8):** the sixteen others join the eight: Progressive, Acid house, Afro house, Minimal techno, Dub techno, Breakbeat, Dubstep, Future garage, Drone, Downtempo, Synthwave, IDM, EDM, Trance, Electro and Trap, in five families (since F1 the picker shows the top vibes first and the others under a line). Each sets its beat, rhythms, five sounds, lead styles, mix and two effects per instrument. Drone holds one chord for eight bars on a Drone layer with Swoop glide, attacks and releases of up to twenty seconds, the air layer and a 16-second reverb; Lo-fi now plays through the lo-fi master and Ambient has a Shimmer pad. The pickers hold the full lists: 26 beats (Minimal, Acid, Garage, Breakbeat, DnB roller, Dubstep, Electro, Trance, EDM, Downtempo, Synthwave, Glitch, Slow pulse among the new), 14 bass rhythms (Octaves, Acid line, Reese hold, Wobble, 808 glide, Arp bass and Walking play chord tones and octaves), 10 synth rhythms (Gate, Skank, Swell, Broken) and 9 to 17 sounds per instrument (Boom, Machine, Big room, Dusty; Acid, Reese, 808, Rubber; Supersaw, Brass; Square, Acid, Pluck, Strings, Shimmer, Choir, Glass pad, Tape pad). The chord library's cards are chosen per vibe, at least seven per feel; Ambient's and Drone's cards hold every chord for four or eight bars. Whether each vibe sounds like its name is for the ear.
- **Effects (P9):** two effect slots on every instrument, each holding one of twelve (Chorus, Phaser, Flanger, Fuzz, Crush, Tremolo, Pan, Gate, Ring, Vowel, Shifter, Echo), all synthesized; Tremolo, Pan, Gate, Vowel's movement and Echo's time follow the tempo, and Phaser and Flanger do at a note value. In Simple each instrument tab has two on/off buttons named after its effects, and the Mix tab's Space page has the lo-fi master as one on/off. In Advanced each instrument tab has an FX page: per slot the on/off, the effect (picked from a sheet of the twelve) and its three knobs. Switching, changing an effect or turning a knob while playing crossfades, with no click; Echo switched off lets its repeats ring out. Each vibe sets two effects per instrument and arrives with a few on (Lo-fi with Crush and Chorus on the keys). At most six slots play at once: switching on a seventh turns off the one switched on longest ago (all ten measured too heavy for a phone).
- **New sounds (P7):** Perc and Shaker drum voices, Afro and Trap beats (Trap has hat rolls) and 16-step beats with a 16-step view on the Advanced Steps page; noise and two-operator FM waves, a tempo-synced filter LFO and a slow drift on filter, pitch, pan and sends; a lo-fi master (wobble, crush, hiss); a Sound picker on every instrument that lists its patch files (four new: Glass, Wobble, Breath, Drift pad). For ambient and drone work: attack, release and reverb decay up to 20 seconds, chords of 4 and 8 bars, a Drone layer mode in both modes, Swoop glide between chords on pads and drones, and an air layer. Ambient and Drone are built on them. Each can be switched off.
- **Lead screens (P6):** the Advanced Layer tab has a style row (Hook, Phrase, Roll, Drift, Pulse), the Notes and Feel pages of six knobs each, a Pulse page with its own three knobs (shown only for Pulse), and the lane with a phrase bar showing which bar of the phrase is playing. Simple Layer has a style picker beside Busy, Evolve, Bright and Space. Every vibe sets a fitting lead style on both layers (Hook in Deep house, Tropical house and 2-step; Phrase in Melodic techno; Phrase in Drum and bass and Lo-fi; Hook in Deep techno; Drift in Ambient and on the pads). The Shape dial reads Dip and Zig for Valley and Zigzag, which do not fit a dial at 360 px.

- **Lead styles (P5):** Hook, Phrase, Roll and Drift beside Pulse, seeded and always in key, shaped by twelve shared knobs, with varied velocity and per-note glide, accent and quick repeats in the layer voice. Screens for them are P6, above.

- **Simple chords (P4):** pick a feel (Bright, Warm, Dreamy, Dark, Tense, Uplifting), then one of four cards, each a progression shown as colour blocks with a name; a tapped card plays from the next bar and sets the mood for the song. More chords brings the next four, Lower and Higher move the pitch, and the vibe button borrows another vibe's progressions without loading it. A library of 172 progressions, one data file each, tagged by feel and vibe. No scale or chord names in Simple; Advanced is the chord editor.

- **Vibes (P3):** eight complete starting grooves, one data file each (Deep house, Tropical house, Deep techno, Melodic techno, Drum and bass, 2-step, Lo-fi, Ambient), each with four arranged sections. A tap in the vibe picker loads the vibe as a new song and plays, landing on the next bar with its sounds, mix and tempo. On the Simple Play tab the vibe control steps with an arrow each side, the middle opens the picker. New jam opens the picker, also while playing. Tempo runs 60 to 180. Beats, bass and synth rhythms, moods and patches are data files too, and pickers list whatever exists.
- **One frame on every tab (P1):** header (New jam, Songs, Simple/Advanced), content, one row of sections, a transport bar with four beat lights and the bar counter, then the tab bar. Tapping a section plays it from the next bar; holding one opens its sheet. Nothing scrolls, and text shrinks to fit its tile.
- **Simple and Advanced (P2):** one switch in the header, remembered, Simple on first launch. Simple instrument tabs have one picker, four macro dials and the XY pad, in plain words; Simple Layer tabs have Busy, Evolve, Bright and Space. Advanced has every control, and every Simple move shows there. Switching changes nothing you hear. New idea and Back on both layers keep the last eight seeds, and Back restores the earlier lead note for note.
- **The look (P1b):** flat, 3 px corners, a hatched frame on anything queued for the next bar, square-cut dials with ticks, a dot-grid XY pad, DM Sans only, Material line icons beside the words. Each instrument shows the bar it is playing as a lane of notes under one playhead, five lanes together in Simple's Now view and one above the controls on each instrument tab. Motion marks what sounds and what is queued; it stops with the phone's reduce-motion setting or the Moving/Still switch on the Mix tab, and every state still reads by fill and hatching.

- **Play tab:** in Advanced, a grid of instruments by sections on top of the section row: tap a cell to turn an instrument on or off in that section, hold a section to rename, copy, add or delete it or edit it without playing. In Simple, the five instrument lanes: tap a label to switch it at the next bar, hold to open its tab.
- **Chords tab:** in Advanced, choose a key and a mood (Major, Minor, House, Deep, Dark), then build a sequence of up to eight chords from seven in-key degree buttons, with lengths of half a bar to eight bars. In Simple, the feel and card screen of P4 above: no key, scale or chord names.
- **Drums tab:** 27 beats (data files, None and Thump among them), an 8- or 16-step sequencer for six voices (Perc and Shaker on the Kit page), level and decay per voice, the kick's Tune, drive, Click and Root, the kick quadrant, and an FX page.
- **Bass and Synth tabs:** rhythm, sound and wave pickers, envelope, filter, drive, sub level and glide for the bass; detune, attack, decay, release and filter envelope for the synth; and an FX page.
- **Layer tabs:** four modes each.
  - *Arp:* direction, rate, octaves, gate.
  - *Pad:* attack, release, brightness, slow filter motion, Swoop glide, Voicing.
  - *Lead:* five styles (Hook, Phrase, Roll, Drift, Pulse) written from a stored seed, always in key, shaped on the Notes and Feel pages (six knobs each) and, for Pulse, its own Pulse page; shown in the layer's lane as it plays; New idea and Back change the seed.
  - *Drone:* root, or root and fifth, held and gliding between chords (Swoop); attack, release, brightness, motion, Voicing.
- **An XY pad on every instrument** for filter cutoff and resonance, and delay and reverb sends into one shared delay and one shared reverb.
- **Mix tab:** a one-knob filter sweep over the whole mix, sidechain pump on the kick, saturation, a level per instrument, reverb tail, air and the lo-fi switch, and a master meter; in Advanced also a Drop page and a Morph page, and in Simple the Morph speed dial.
- **The screen stays awake while playing.**
- **Android APK:** the same app in a Capacitor shell, built by GitHub Actions on each push to `main` and put on the prerelease `latest` (`docs/INSTALL.md`). Portrait only on phones, free rotation on tablets (600 px or more on the short side), works offline, no service and no background audio: the jam stops when the app goes to the background. Save and Share of a take use a native hand-off in the APK. It is a debug APK (about 4.4 MB); the workflow has built it on `main` and no device has run it yet.
- **Songs:** jams are saved on the phone automatically; the jam from last time is first in Songs, and a launch opens on a top vibe (Straight in, above). A Songs sheet, opened from the header, opens, renames, creates and deletes them.
- **Record:** the record button arms with Play or starts a take at once, shows the elapsed time, and logs every knob move, mute and section switch with the song.
- **MP3 export:** a take is encoded while you play (160 kbps) and saved or shared from the phone. A ten-minute take was measured with memory flat.
- **Tablet layouts:** the layout follows the screen. On a wide tablet the pads (a large labelled grid showing the playing section's notes, the strip as column labels, DROP and Morph, the transport) and one instrument panel share the screen; on a tall tablet the panel sits on top and the pads dock at the bottom. Rotating while you play does not touch the audio. A phone keeps its layout.
- **Advanced without pages:** where a panel measurably fits the screen, Advanced shows every control at once: all seven panels on a wide tablet, Chords and Mix at 1024 x 768, Chords, Bass, Synth and Mix on a tall tablet. Elsewhere the pages stay. Which one is decided by screen size only, so a panel never changes while you play.
- **Punch pads:** six momentary effects, Cut, Filter (Sweep in Simple), Stutter, Echo, Wash and Riser, that land on the beat, bar or sixteenth they are built for, several at once. A Punch page of the Mix tab on the phone; on a tablet a row over the pads, and from 1280 px wide (F6) a column at the desk's left edge. Pads pulse with their instrument, the Filter sweep shows on its dial, and the movement can be turned off with Still. Two or three fingers at once work on dials, the XY pad and the pads.

## Where it is going

**Next, H9 for Pedro, then bundle 12** (`docs/MELODY-SPEC.md`, `docs/reviews/V1.md`, `V2.md`, `W4.md`): bundle 11g settled lead version 4 (W1 the audit, W2 links, W3 statements and endings, W4 the ten profiles and their bands, set once from the 64-seed table). What version 4 is held to: a shape that recurs (`motifShape` from 0.6), more than two notes, every knob audible, Tension's two ends as the test that the line leaves the chord. What it does not meet is listed as open, owner V3, in C60 of `docs/BACKLOG.md`, per vibe: **Deep techno** the motif's shape (63 of 64) and Lock 0; **Melodic techno** the shape after Lock on 3 loops; **Minimal techno** the shape (60), the closed ending, range and Busy; **Deep house** the shape (6); **2-step** the shape (22) and rest after Lock; **Drum and bass** range (13) and the shape after Lock; **Breakbeat** the shape (58); **Lo-fi** the shape (17), rest after Lock and B's first bar; **Downtempo** the shape (35), rest (10), B's first bar and its floor; **Synthwave** the shape on 1 loop after Lock. The numbers do not say whether any of it sounds good. W5 built the lab's short round (versions 3 and 4, 30 pairs at most, one tap, a Bright lead); **H9 is next for Pedro**: open `#lab`, play the short round, listen hardest on the vibes above, Copy results into `Notes:`. M9 moves new jams to version 4 vibe by vibe from his taps; V3 works the open lines only if he asks. Then the rest of bundle 12 (F5, the harmony pad, and F6, Perform on the Y700, are done): Signature, a 25th vibe (F7), and the bundle's player pass. Bundle 13 runs on Pedro's notes: Retouch (row G7). Bundles 7b, 8 (tablet) and 9 (the APK) are done.

The full plan is `docs/SPEC.md` sections 8 to 10 and `docs/BACKLOG.md`.

**Install:** `docs/INSTALL.md`. The MP3 encoder is LGPL; its licence ships in `LICENSES.txt`.

## What it will not do

- **No samples.** Nothing that needs a recording: no real piano, no vocals, no chopped breaks.
- **No playing with the screen off.** It is for jamming with the phone in your hand.
- **No finger drumming.** The sequencer plays every note; you shape what it plays.
- **No accounts, cloud or sync.**


## Status

| Row | What | State |
|---|---|---|
| G0 to G5, P1, P1b, P2, P3, P4, P5, P6, P7, P9, P8, P10, P11, P10b, P10c, P10d, T1, T2, T3 | Sound spike, engine, shell, instrument tabs, layers, save and record, the new frame, the look, Simple and Advanced, eight vibes and the picker, Simple chords, lead styles and their screens, new sounds, effects, all 24 vibes and the full lists, the Drop, Morph, the tablet layouts, Advanced without pages, punch pads, movement and many fingers | Done |
| G6 | APK: Capacitor shell, workflow that builds a debug APK to the release `latest`, `docs/INSTALL.md` | Done: the workflow built and released the APK on `main` (27 Nov 2026); not yet run on a device |
| F0 | The rubber-bass fix (C24, `docs/archive/backlog-to-phase-4.md`): the bass's wave and sub oscillators run for the life of their voice set, so a stalled main thread no longer shifts the sub against the wave | Done (28 Nov 2026); how it sounds is for the ear (H8) |
| F1 | Straight in: a top vibe from the bag on a cold start, the dice, the picker as a sheet with the top vibes first | Done (28 Nov 2026); how it feels to open is for the ear and the thumb (H8) |
| F2 | The kick and Thump: a four-part kick tuned to the root, the kick quadrant, Thump, kick settings in the fourteen top vibes | Done (28 Nov 2026); how it thumps is for the ear (H8) |
| F3 | The lead planner, the measures and the lab: four vibes plan leads from rhythm cells; `#lab` | Done (29 Nov 2026); how the lines sound is for the ear (H8) |
| F4 | Leads for the other ten top vibes, the drum direction, the lab for fourteen | Done (29 Nov 2026), Ambient's 64-bar line unmet and Drone's steps met in part (decisions D2, D3); for the ear (H8) |
| K1 | Housekeeping and the list of decisions for Pedro | Done |
| M1 | Lead version 4: the melody measures and the before table (`src/music/melodyMeasure.ts`, `npm run melody-audit`) | Done; nothing plays differently |
| M2 | Lead version 4: the motif and its realisation (`src/music/leadMotif.ts`, not called by any lead yet) | Done, one line carried (C48); nothing plays differently |
| M3 | Lead version 4: moves, forms, contour and cadence, `planMotifPhrase` (`src/music/leadMotif.ts`, not called by any lead yet) | Done, one line carried (C49a, Phrase at U = 4); nothing plays differently |
| M4 | Lead version 4 wired in: `planMotifPhrase` plans at version 4, Lock, `melody: "v3"` (`LEAD_VERSION` stays 3, nothing plays it) | Done, two things carried (C50, C51); nothing plays differently |
| M5 | Lead version 4 profiles: Deep techno, Melodic techno, Minimal techno, Deep house, 2-step (a `melody` block each) | Done, most Done-when lines unmet and carried (C52); nothing plays differently |
| M6 | Lead version 4 profiles: Progressive, Drum and bass, Breakbeat, Lo-fi, Synthwave (a `melody` block each) | Done, most Done-when lines unmet and carried (C53); nothing plays differently |
| M7 | Lead version 4 profiles: Dub techno, Ambient, Downtempo; Drone stays on version 3; all fourteen style files validate | Done, most Done-when lines unmet and carried (C54); nothing plays differently |
| M8 | The lab's round 2 and Copy results; C50 released (a song storing lead version 4 validates, saves and loads) | Done (30 Nov 2026); versions 1, 3 and 4 side by side, heard only in `#lab` |
| N1 | Melody fixes: the planner's missing features (Minimal techno's endings, Drum and bass's big leap, Ambient's chain, Roll's sequence, non-chord-tone figures) | Done (30 Nov 2026), most unmet lines carried (C56); heard only in `#lab` |
| N2 | The spec's conflicts settled (seven lines of `docs/MELODY-SPEC.md`) | Done (30 Nov 2026); no app code changed |
| N3 | The fourteen profiles retuned; `docs/reviews/N3-after.md` is the table of fourteen | Done (1 Dec 2026), most Done-when lines still unmet and carried (C57); heard only in `#lab` |
| V1 | A Fable chat that settled what bundle 11e left: `docs/MELODY-SPEC.md` revised (its section 12), bundle 11g written | Done (1 Dec 2026); built nothing, `docs/reviews/V1.md` |
| W1 | Melody, settled: an audit that can fail (`floorShape`, the fixed-shape count, one knob harness at 64 seeds, every loop after Lock, the fixture guard, owners), `docs/reviews/melody-table.md` | Done (1 Dec 2026); nothing plays differently |
| W2 | Melody, settled: links, a motif that leaves the chord, Tension counting how many; `melody.tension` on four vibes | Done (1 Dec 2026), stopped by its own stop rule (2 of 10 vibes, 8 needed), lines carried (C59); heard only in `#lab` |
| V2 | A Fable chat that settled what W2 left (C59): `docs/MELODY-SPEC.md` revised (its section 13), W3 and W4 rewritten, no stop rule left | Done (1 Dec 2026); built nothing, `docs/reviews/V2.md` |
| W3 | Melody, settled: V2's lines (Ambient on version 3, Deep techno's Tension exempt), statements and the step back, Drift's held tone, endings in a small window, a developed slot always differs, B keeps A's first half | Done (1 Dec 2026); eight lines still false are listed as open (C60); heard only in `#lab` |
| W4 | Melody, settled: ten profiles retuned (`tension` at about half the links), every `bands4` band set once from the 64-seed table, the final table pinned | Done (2 Dec 2026); 28 lines still false listed as open (C60), owner V3; heard only in `#lab` |
| W5 | The lab's short round (versions 3 and 4, 30 pairs at most, one tap a pair) and a Bright lead switch | Done (2 Dec 2026); only `#lab`; H9 is next, Pedro's ears |
| F5 | The harmony pad: lanes from the chord and the scale, the lead, arp, Synth and (by chip) pad and drone follow, the bass never; Latch; Colour, five mood stops on the bar line | Done (2 Dec 2026); 360 x 640 wide lanes under 48 px (below the phone floor); how it sounds and plays is for the ear and the thumb (H8) |
| F6 | Perform on the Y700: tablet landscape opens on Harmony; at 1280 x 800 the performing controls 10 mm and inside a 65 mm reach; the punch pads a column at the desk's left edge | Done (6 Dec 2026); 15 of 20 grid pads out of reach (C62, D17); 1280 x 800 and 65 mm assumed until H5; how it plays is for the thumbs |
| F7 | Phase 4: Signature | Planned (spec 10.2) |
| G7 | Retouch from Pedro's notes | Always open |
| M9 | New jams on lead version 4, vibe by vibe, from Pedro's short round tally | Planned, waits for the tally (H9) |

`docs/BACKLOG.md` is the live version of this table.

## Run it

```
npm ci
npm run dev      # local server
npm run check    # type-check, unit tests, build
npm run knobs    # every version 4 knob line through the harness at 64 seeds (not in check)
npm run table    # docs/reviews/melody-table.md against the code, knob column included (not in check)
npm run smoke    # build, then play it in headless Chrome in thirteen resumable parts (a ledger skips green ones; --fresh runs all)
npm run record-test   # a ten-minute take: checks the MP3 and that memory stays flat
```

A push to `main` deploys to GitHub Pages. The smoke test needs Python with Playwright and Chrome.

## How it is made

- **Stack:** TypeScript, Vite, Preact for the screens, Tone.js for audio.
- **`src/music/`** is pure logic with no audio: scales, moods, chords, rhythms, the arpeggiator, the generative lead, the seeded random generator. It is unit-tested.
- **`src/engine/`** is the only code that touches Tone.js: the song document, the step sequencer, the queue that lands switches on the bar line, the instruments, sends and master chain.
- **`src/store/`** keeps songs on the phone (IndexedDB) and autosaves.
- **`src/ui/`** is the screens. They call the engine and never import Tone.js.
- **Every random choice is seeded,** so a saved jam reloads note for note.
- **The smoke test proves sound comes out.** It cannot judge how it sounds; that is done by ear on the phone.

## How it is built

Each row of the backlog is built by a thin Sonnet chat that launches three fresh Opus agents: a builder, a reviewer that never saw the build, and a fixer. Design chats, which change the spec, run on Fable and build nothing. `docs/RUN.md` has the rules and the two-line prompt that starts every build chat.

## Documents

| File | What it is |
|---|---|
| `docs/SPEC.md` | What the app is. Sections 1 to 7 are phase 1, section 8 phase 2, section 9 phase 3, section 10 phase 4. |
| `docs/MELODY-SPEC.md` | Lead version 4, the motif planner of bundles 11c and 11d; `docs/SPEC.md` wins where the two differ. |
| `docs/BACKLOG.md` | The queue: bundles of rows, fixes carried forward, tasks for Pedro. |
| `docs/CHANGELOG.md` | One line per row built, newest first. |
| `docs/RUN.md` | How a build chat works a row. |
| `docs/design/` | Mockups the screens are built from. |
| `docs/reviews/` | Each row's review report. |
| `docs/archive/` | Plans and mockups as they were when each phase was designed. |
| `CLAUDE.md` | Standing rules for any chat working in this repo. |

Landed: plan
