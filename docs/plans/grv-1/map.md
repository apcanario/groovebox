# GRV-1 map: the controls of grv and the shared library

This map is for the next session, which moves controls of grv to the shared behaviour library. It says what each control does under a finger today, what the library part does, and where a person would feel a difference. Date: 24 Dec 2026. Toolkit commit: `10a90682a304d4afcc79332aa9f5776b09f9de2b`. groovebox: `main` 762b969. All groovebox lines are those of 762b969 (`src/` of the branch `restructure/GRV-1` was equal when this was read; a working tree in change can differ). No test ran for this map: it is from the code, a survey of the running app and `tests/front/record/behaviour.txt`. The faults have the numbers of the record of `main`: 1 a second finger, 2 a slide over steps, 3 the mode radios, 4 no key for a slider, 5 the section sheet by a key, 6 Escape, 7 the focus behind a sheet, 8 Tab leaves a sheet, 9 a key behind a sheet. **GRV-1 itself repaired 6 to 9 for the five sheets of `Sheet`** (`src/ui/components.tsx`, on the library's `sheet` with `data-controlled`); what is left of that step is in part 8.

Short paths: `C` = `src/ui/components.tsx`, `A` = `src/ui/App.tsx`, `T/` = `src/ui/tabs/`, `L/` = `ui/lib/` of the toolkit, `I/` = `ui/lib/instruments/`.

**What GRV-2 did (24 Dec 2026).** Steps 1 to 5 and 7 of part 8 are done; the parts below say how it was before.
- Fault 1: one listener for all buttons (`src/ui/tap.ts`), not a hook on each. Two thumbs that overlap lost the first tap too; that is repaired with it.
- The XY pad is on `touch-pad`, and a second finger still takes a pad that is held: with `data-controlled` and more than one `finger` element the library says which finger moves, and the app takes the last one. So question 4 of part 9 is gone. Question 6: yes, the `.js` alone works, the `.css` is taken and not loaded.
- Step 6 is done: Pedro chose touch and paint, so the library's `step-grid` fits as it is (`src/ui/steps.ts`). Fault 2 is gone; questions 3 and 4 of part 9 are answered.
- Step 8 waits: the library's dial needs options so that a finger feels no difference. They are a patch with tests in `docs/plans/grv-2/toolkit/`, tried on a copy of grv: each call of the engine is equal.

## 1. The rule of grv, and of the library

- grv: a control that is played acts on pointer events, with capture and one pointer id for each finger (SPEC 9.6: "No control cancels another's touch"). A plain button acts on `click`. Three kinds of button also act for a finger that is not the first: `useOtherFingerTap` (C:61) acts on its `pointerup`.
- The library: each standard part acts on `click` (`L/button.json`: the library never "acts on pointerdown"). Only the instruments `dial`, `touch-pad` and `step-grid` use pointer events.

## 2. Every control of grv

| Control | Where | Component, and where used | How many | Acts on | State it draws |
|---|---|---|---|---|---|
| Dial | all tabs but Play and Chords | `Dial` C:193 (drag: `useVerticalDrag` C:13). Used: T/LayerTab 82, 124, 136, 166, 194; T/lead 43; T/MixTab 122, 180-182, 258, 267, 302-304, 312; T/fx 103; T/kick 36; T/InstrumentTab 49, 275, 385; T/SimpleTab 28; morph.tsx 47, 73 | 24 places; 1 to 29 on a screen; 49x49 to 249x120 px | pointerdown (capture, C:29), pointermove, pointerup, pointercancel; one id (C:34) | `role=slider`, `aria-valuenow`, `aria-valuetext`, `data-dial`, class `dim`; motion.ts:101 reads `.dial[data-dial]` |
| Tempo | transport, all screens | A:617, drag A:483 (span 400, step 1) | 1; 64x52 | as the dial | `role=slider`, `aria-valuenow` |
| Fader | desk, Advanced Mix | `Fader` C:360; T/MixTab 223 | 5; 54x151 | pointerdown (capture C:375), pointermove with id (C:380); pointerup of any finger ends it (C:384) | `role=slider`, `aria-valuenow`, `data-fader`; fill by `height` |
| Send bar | instrument and layer tabs | `SendBar` C:316; T/InstrumentTab 103-104, 362-363, 502-503; T/LayerTab 272-273 | 2 on a screen; 74x48 to 178x48 | pointerdown sets the value (C:332-335), capture, pointermove with id; pointerup of any finger ends it (C:340) | `role=slider`, `aria-valuenow`, `data-send` |
| XY pad | Drums, Bass, Synth, layers, kick page | `XYPad` C:259; T/InstrumentTab 80; T/SimpleTab 51; T/kick 16 | 1 or 2; 74x82 to 505x164 | pointerdown sets both values (C:277-281), capture, one active id; a second finger takes the pad | `role=group`, `data-xy`, `data-value`, `--fx`, `--fy` |
| Harmony pad | Play (phone), Harmony (desk) | `HarmonyPad` harmony.tsx:49, lanes :123-151; logic harmonyPad.ts | 1; 266x363 on the desk | pointerdown (capture :82), one finger only (:80), pointermove, pointerup and pointercancel as lift (:133-134); empty `onClick` (:137) | `role=slider`, `aria-valuenow`, lane class `hit`, `data-lane`, `data-wide`, the dot |
| Follow chips, Latch | under the harmony pad | harmony.tsx:156-186 | 4 + 1 (+ Bass, off) | pointerdown (:164, :179) | `role=switch`, `aria-checked`, `data-follow`, `data-latch` |
| Colour stops | beside the harmony pad | harmony.tsx:23-43 | 5 | click | `role=radio` in `radiogroup`, `aria-checked`, class `pending` |
| Punch pads | Mix page Punch (phone), band (tablet) | punch.tsx:99-116; fingers `PadPointers` logic.ts:877 | 6 | pointerdown (capture :80), pointerup, pointercancel, lostpointercapture (:108-111); any number of fingers | `aria-pressed`, `data-look`, classes `on`, `pending`, `held` |
| DROP | Play | drop.tsx:18-29 (`useTap` C:94) | 1 | click; a tap by another finger on pointerup | `aria-pressed`, `data-drop`, `data-intent`, `data-left` |
| Section tile | strip, all screens | `StripTile` A:86, used A:594 (`useLongPress` C:107) | one for each section | click; another finger on pointerup; hold 500 ms, slop 12 px | classes `playing`, `edit`, `pending`; `data-strip` |
| Tile of Play | Simple Play | `NowTile` T/PlayTab 19-42 | 5 | as the section tile; the hold opens the tab | `aria-pressed`, class `pending`, `data-now` |
| Grid cell | Advanced Play, desk | T/PlayTab 77-85; T/DeskPads 87-99 | 5 for each section | click | `aria-pressed`, classes `on`, `pending`, `live`, `data-cell` |
| Row head | Advanced Play, desk | T/PlayTab 71; T/DeskPads 40-51 | 5 | click | none |
| Drum step | Advanced Drums, page Steps; desk | T/InstrumentTab 253-262 (`data-step`), 238-247 and 458-467 (`data-step16`) | 8 (86x48); 16; 96 on the desk (48x49) | click | `aria-pressed`, classes `on`, `now`, `beat` |
| Instrument switch ("Next bar") | each instrument tab | `Toggle` C:398; T/InstrumentTab 116 | 1 on a screen; 56x48 to 72x48 | click | `role=switch`, `aria-checked`, class `pending`, words On, Off, Next bar |
| Plain switches | Play, Mix, FX, kick, Morph | Harmony A:575-589; Morph morph.tsx:16-24, :59-65; Lo-fi T/MixTab 271-278; FX T/fx 26-32; kick root T/kick 54-58 | 1 to 5 | click | `role=switch`, `aria-checked`, classes `on`, `off` |
| Tabs, rail | foot (phone), rail (tablet) | A:700-712; `Rail` A:250-264 | 8 | click | `aria-current`, class `on`; in a `nav`; no roles, no arrows |
| Mode radios | header | A:542-558 | 2 | click | `role=radio`, `aria-checked`, class `on`; two tab stops |
| Layer mode radios | layer tabs | T/LayerTab 220-228 | 2 to 4 | click | `role=radio`, `aria-checked` |
| Chips | most tabs | `Chips` C:442 (8 uses); by hand: T/InstrumentTab 209, 216; T/ChordsTab 95, 108, 148; T/SimpleChords 132; T/MixTab 36, 98, 106, 116, 162; T/fx 66, 131; vibes.tsx 103, 236 | 2 to 12 in a row | click | `aria-pressed`, class `on`, `data-<name>` |
| Paged chips, More | pickers | `PagedChips` C:482; T/InstrumentTab 180, 316, 326, 440; T/SimpleTab 83, 97, 117 | 5 in a row | click | as chips; `data-more`, `data-page-of` |
| Page chips | top of a tab | `Pager` C:550; T/ChordsTab 85; T/InstrumentTab 527; T/LayerTab 373; T/MixTab 299 | 2 to 6 | click | `aria-pressed`, class `on`, `data-page` |
| Play, Rec | transport | A:608-616, A:630-644 | 1 each | click | Play: class `on`, the label; Rec: `aria-pressed`, class of the state |
| Vibe control | Play, tablet header | vibes.tsx:264-280 | 4 buttons | click | `disabled` |
| Sheet | 5 sheets, 2 pickers | `Sheet` C:429; A:217; sheets.tsx 35, 139; T/fx 58; T/InstrumentTab 410; own shade vibes.tsx:172; vibes.tsx:224 | 7 | click on the shade (C:431) | `role=dialog` on a `div`; no name (but vibes.tsx 173, 224) |
| Meters | Mix | `Meter` C:578, T/MixTab 198, 298; fader meter C:388 | 1 + 5 | none; drawn in motion.ts:186-191 | `data-master`, `data-meter`, `transform` |
| Lane, beat lights | Play, transport | lanes.tsx:50; A:625-629 | 5; 4 | none | `role=img`; class `on` |

## 3. What the library has

| Part | Acts on (library file:line) | Fingers, capture | `data-controlled` leaves to the app | `partchange` detail |
|---|---|---|---|---|
| dial | pointerdown on the surface only (`I/dial.js`:147-155); pointermove :156-174; pointerup :175; pointercancel :176; lostpointercapture :177. Relative: the value goes on from where it is (:169). Way 220 px, or `data-way` (:12, :80-83). Slop 3 px (:13, :162). Fine drag 72 px to the side, a fifth (:14, :167). Two taps in 350 ms and 24 px give the standard value (:96-97) | a Map of pointer ids (:18); capture (:154); a second finger on the same dial is not heard (:150) | `input.value`, `--at`, the words, `data-down` (`I/dial.json`). The library still sends each change, the double tap too (`by: 'home'`) | `{value, at, by, fine, item}`; `by`: hand, home, key, wheel, type, click |
| number (`data-form="number"`) | the same code; way 400 px (:12); one tap types (:99; not with `data-controlled`) | as the dial | as the dial | as the dial |
| fader (`data-form="fader"`) | the same code; way = the track less the thumb when `[data-thumb]` is there (:81-82), else `data-way`, else 220 | as the dial | as the dial | as the dial |
| meter | no event. `level(part, v, words)` (`I/meter.js`:43); a frame loop of its own (:25-41, :51); the peak stays 1 s, then falls (:8, :34-35) | none | all: `level()` does nothing (:44) | none |
| touch pad | pointerdown on the surface sets both values (`I/touch-pad.js`:195-202); pointermove :203-209; pointerup, pointercancel, lostpointercapture lift (:210-212). Absolute | a Map of pointer ids (:15); capture (:201); as many fingers as `finger` elements, one more is not heard (:125) | the drawing and the values; `place()` shows a value of the app (:147) | `{phase, finger, x, y, at, lane, crossed, by, item}`; `phase`: down, move, up |
| harmony pad | the touch pad with `lane` elements; the lane is the box under the finger (:52-60); a lane with `data-wide` is as high as 3 (:40); new lanes tell a held finger (:190) | as the touch pad | as the touch pad | as the touch pad; `lane`, `crossed` |
| step grid | pointerdown turns the step (`I/step-grid.js`:82-89); pointermove turns each step that the stroke comes to, found by `elementFromPoint` each 12 px (:10, :43-50, :90-100); a click with no touch before it turns too (:104-110) | a Map of strokes, one for each pointer (:12); no capture | `aria-pressed`, names, `tabindex`, `data-down`. `now(part, step)` marks the step that plays (:26) | `{on, row, step, value, by, item}`; `by`: hand, draw, key, click |
| queued switch | click (`I/queued-switch.js`:55-59); the app calls `bar(part)` at its bar line (:26-34) | the first finger only (click) | `aria-checked`, `data-waiting`, the words | `{phase, on, value, item}`; `phase`: wait, back, turn |
| tabs | click (`L/tabs.js`:30); arrows (:31). A tap on the chosen tab sends nothing (`L/core.js`:61) | the first finger only | roles, `aria-selected`, `tabindex`, the panel. No sync runs (`L/core.js`:80) | `{value, on, item}` |
| choice | click (`L/choice.js`:16); arrows (:17, `L/core.js`:68-78). One of many: `aria-checked`. `data-many`: `aria-pressed`, and the arrows only move | the first finger only | roles, the state, `tabindex` | `{value, on, item}` |

- switch: click (`L/switch.js`:6); sends `{on}`. button: click, and only with `aria-pressed` (`L/button.js`:5). pager: click on a button with `data-step`; it is "page 2 of 5" with back and next (`L/pager.js`:18), not a row of page chips. slider: a native range; the library handles no pointer (`L/slider.js`:20). sheet: a native `dialog`; pointerdown and click find a tap on the scrim (`L/sheet.js`:33-36), Escape (:44), Tab stays inside (:45-52), the focus goes back (:54-57).
- `frames.js`: `drawings()` runs one frame request for each part that wears a drawing (`I/frames.js`:8-27); `still()` reads `prefers-reduced-motion` or `data-still` (:4).
- Layout: `take.py` copies `<part>.css` with each instrument (`ui/take.py`:62). `dial.css` gives a dial a square of 96 px or more, with name and value over it. `queued-switch.css` gives a row of 56 px or more.

## 4. Where a finger would feel a difference

| Control | Today | With the library part as it is | Felt? | Why |
|---|---|---|---|---|
| Dial | drag from anywhere on the tile, also on value and name; the first px counts; a tap changes nothing | drag on the surface only; 3 px dead; 72 px to the side slows it to a fifth; two taps set the standard value | yes | a dial of 55 px has its value and name in the touch area today. A drift to the side is common with a thumb. With no `value` attribute, the standard value is the middle (`I/dial.js`:32) |
| Dial, second finger on the same dial | the second finger takes the drag (C:30) | the second finger is not heard | only with two fingers | the library is safer here |
| Dial, span and ends | 220 px (`DRAG_SPAN_PX`, logic.ts:15); past the end is a way back | 220 px; the same | no | the library copied it |
| Dial, drag leaves the control, pointercancel | capture; the value stays | capture; the value stays; lostpointercapture ends it too | no | |
| Tempo | 400 px, step 1; a tap does nothing | 400 px; a tap opens the keyboard (not with `data-controlled`) | yes, when not controlled | `I/dial.js`:99 |
| Fader | relative; way = the track (151 px); a touch changes nothing | relative; way 220, or the track less the thumb | yes, but for `data-way` | grv has no thumb. With `data-way` = the height of the track: no |
| Send bar | a touch sets it, absolute | no part. A native range (slider) also jumps to the finger | not verified | two native ranges under two fingers on Android: not verified |
| XY pad | a touch sets both; a second finger takes the pad | a touch sets both; a second finger is not heard (one `finger` element); a tap gives the range the focus | only with two fingers | record: "two fingers: the second one on a pad that is held" |
| Harmony pad | one finger; the lane comes from the engine's bands (harmonyPad.ts:47, :59); lift at once when the pad goes away (harmony.tsx:62-70) | one finger (one `finger` element); the lane comes from the boxes; a pad that goes away lifts at the next pointer event (`I/touch-pad.js`:206) | no, if the boxes equal the bands | not verified that the boxes of `touch-pad.css` equal `laneBands` to the pixel |
| Follow, Latch | pointerdown | switch: click | yes | later, and a second finger does nothing |
| Punch pads | each finger, hold | no part | - | |
| DROP, section tile, tile of Play | click; another finger on pointerup; hold 500 ms, 12 px | button: click; no hold | only with two fingers; the hold is lost | |
| Drum step | a click turns one step, when the finger lifts | pointerdown turns it; a stroke turns each step it comes to; each finger has a stroke | yes | sooner (on the way down). A slide now writes steps: fault 2 is repaired |
| Instrument switch | click; the engine queues; "Next bar" | click; the same idea; `bar()` from the app | no | both act on click. Fault 1 stays |
| Tabs, rail, chips, page chips, plain switches, Play, Rec, cells | click | click | no | the same event. Fault 1 stays |
| Tabs: a tap on the chosen tab | `setTab` runs again | nothing is sent | not verified | on a phone with `tab = "harmony"`, a tap on Play changes the tab (A:668) |
| Mode radios | click; two tab stops | click; one tab stop; arrows choose | no (keys only) | fault 3 is repaired |
| Sheet | a tap on the shade closes | a tap on the scrim closes; Escape; Android's back closes it | no for a finger; yes for back | `L/parts/sheet.json`, `browser.back` |
| Meters | 15 draws a second in the one loop (motion.ts:184-191) | each frame, in a loop of its own; a peak that falls | no finger; the eye sees it | |

## 5. What the library lacks for grv

1. A tap by any finger for a plain control. Each standard part, and the queued switch, acts on `click`. So no part repairs fault 1, but the step grid for a step.
2. A hold (500 ms, 12 px slop). The toolkit plan names the long press as a helper beside `core.js`; no file has it.
3. A control that is held by many fingers (the punch pads): no part.
4. A switch that acts on pointerdown (Follow, Latch): no part.
5. A dial with no dead zone and no fine drag: `SLOP`, `ASIDE` and `FINE` are constants (`I/dial.js`:13-14). An app can drop the double tap only with `data-controlled` (it ignores `by: 'home'`).
6. A dial that a finger holds on its whole tile, value and name too, at 49 px: `dial.css` has the name and the value outside the surface, and a square of 96 px or more.
7. A vertical drag on a pill of 64x52 px for the tempo: the code is there (`data-form="number"`), the layout of `dial.css` is not for a pill.
8. A send bar (horizontal, a touch sets it): no part. The slider is a native range.
9. A paged chip row ("More" turns the page): no part. `pager` is another thing.
10. A row of one-of-many chips that keeps `aria-pressed`: choice has `aria-checked` radios, or `data-many`.
11. A queued switch as one button of 56x48 px with the word in it: the part needs `channel`, `switch`, `words`, `label`, `state`, and a row of 56 px.
12. A step grid with another control in a row (the desk has a dial at the end of each row, T/InstrumentTab 470): not verified that `step-grid.css` allows it.
13. A meter that the app's one loop draws: `level()` asks for its own frames.

## 6. The verdict for each control

| Control | Verdict | Size | Reason |
|---|---|---|---|
| Sheet (5 of `Sheet`) | done in GRV-1: taken as it is, with `data-controlled` | - | faults 6 to 9 are repaired. `closedby="none"` keeps Android's back as it was; `lib.css` is taken and not loaded (its rule for text fields would change their size); the sheet later in the page stays on top |
| Vibe picker, borrow picker (their own markup) | take the sheet as it is, as `Sheet` has it | S | faults 6 to 9 stand there still. The vibe picker draws its own shade and size (`.sheet.vpick`); the borrow picker has `useEscape` already |
| Mode radios; layer mode radios; colour stops | take choice as it is, with `data-controlled` | S | repairs fault 3. The app writes `tabindex` and draws `pending` |
| Drum steps (3 grids) | take the step grid, with `data-controlled`; grv keeps its own layout | M | repairs fault 2, and fault 1 for a step. `on` maps to `toggleDrumStep` |
| Tabs, rail, chips, page chips, plain switches, cells, row heads, Play, Rec, vibe control | leave it in grv; give them `useTap` | S | the library part acts on click too and gives a finger nothing. `useTap` repairs fault 1 |
| `useTap`, `useLongPress` | give it to the library, as helpers beside `core.js` | M | the library has neither; three apps hold a long press |
| Instrument switch | leave it in grv; give it `useTap` | S | the part came from grv, acts on click, and needs other markup |
| Dial (24 places), tempo, fader | change the library: a setting for no slop and no fine drag; then take `dial.js` with `data-controlled` and grv's own layout | L | gains the keys (fault 4). As it is, a finger feels three changes |
| The keys of dial, fader, send, tempo, before that | leave it in grv: `tabindex` and a `keydown` on the four | S | repairs fault 4 with no change for a finger |
| Send bar | leave it in grv; repair C:340 (the id) | S | no part |
| XY pad | take the touch pad, with `data-controlled`; one meant difference (the second finger) | M | gains keys and words for the two values |
| Harmony pad | leave it in grv | L if moved | the engine owns the lanes, the latch and the dot; the part gives keys only |
| Follow, Latch, punch pads, DROP, section tile, tile of Play | leave it in grv | - | no part; grv's touch is right |
| Fault 5 (the sheet of a section by a key) | leave it in grv: a key on the tile | S | no part |
| Meters, lanes, beat lights | leave it in grv | - | one loop (SPEC 8.12); nothing for a finger |
| Paged chips | leave it in grv | - | no part |

## 7. Where grv's touch is better than the library's

1. **A tap by any finger.** C:61-105: a pointer that is not primary acts on its pointerup, with 12 px of slop, and the click that follows is dropped for 700 ms. The library has only click: `L/tabs.js`:30, `L/choice.js`:16, `L/switch.js`:6, `L/button.js`:5, `L/pager.js`:18, `I/queued-switch.js`:55.
2. **A hold that does not also tap.** C:107-159: 500 ms, 12 px, `onContextMenu` stopped, `fired` keeps the click away.
3. **Many fingers on one pad.** `PadPointers` (logic.ts:877): a pad is pressed by its first finger and let go by its last. punch.tsx:60-74 lets all go when the page is hidden. punch.tsx:111 hears lostpointercapture.
4. **A switch on the press.** harmony.tsx:164, :179: Follow and Latch act on pointerdown, so a second finger works while the first plays.
5. **One loop.** motion.ts:172-235 draws playhead, flashes, meters and ghosts in one frame request, at most about 30 writes a second (logic.ts:426), meters 15 (logic.ts:419). The library has a loop in `meter.js` and one for each drawing (`frames.js`).
6. **A dial with nothing hidden.** C:28-39: no dead zone, no fine drag, no double tap. A tap can never change a value on stage. The whole tile takes the finger.
7. **The lane that is drawn is the lane that plays.** harmonyPad.ts:47 takes the bands of the engine. harmony.tsx:62-70 lifts the finger when the pad goes away, with no wait for a pointer event.

Where the library is better: keys and a native input on each value; lostpointercapture on dial and pad; a second finger cannot take a dial that is held (`I/dial.js`:150); the stroke over steps. And two faults of grv: any pointerup ends the drag of a send or a fader (C:340, C:384).

## 8. The order for the next session

1. **The two pickers on the sheet** (faults 6 to 9 there; the five sheets are done). First add a case for each fault on the vibe picker, with `fault`. Cases that guard it: "sheet: the vibes, a vibe, Surprise me, the shade", "keys: Tab over the header, Enter and Space press", "next bar: the next vibe", and the states "sheet vibes".
2. **Choice for the mode radios** (fault 3). Cases: "keys: the arrows in the Simple and Advanced switch", "mode: Advanced and Simple, stored, there after a new start", "layer: a mode, a style, a new idea and back", "harmony pad: colour stops, follow and latch".
3. **`useTap` on each plain control**, in grv (fault 1). Cases: "any finger: a tab, a chip, a switch and Play by the second finger", "any finger: DROP, a section and a tile of Play by the second finger", "tabs: a tap on each, and on the chosen one", "rail: a tap on each tab of the desk", "chips: a beat, More, a beat of page 2", "play: two taps in 0.1 s", "next bar: a switch waits for the bar, then turns", "click: with no finger and no key, as a screen reader does it", "keys: Tab over the header, Enter and Space press".
4. **Keys for dial, fader, send and tempo**, in grv (fault 4). Case: "keys: a dial, a fader, a send, a pad and the tempo". The drag cases must stay equal: "dial: a drag up, down, past both ends; a tap alone changes nothing", "fader: a touch alone changes nothing, a drag moves it from where it was", "send: a tap sets it, a drag follows, the ends hold", "tempo: a drag up, a drag down, past the end".
5. **A key for the sheet of a section**, in grv (fault 5). Cases: "keys: Space on a section tile, and the long press that a key cannot make", "hold: a section tile opens its sheet after 0.5 s; a short tap and a hold that moves do not".
6. **Step grid** (fault 2). Cases: "steps: a finger that slides over the steps", "steps: a tap turns a step, a second tap turns it back", "steps: the grid of the desk", "click: with no finger and no key, as a screen reader does it".
7. **Touch pad for the XY pad.** Cases: "pad: a tap sets both values, a drag follows, out of the box holds the edge", "pad: the kick pad of Drums", "two fingers: a pad and a dial", "two fingers: the second one on a pad that is held".
8. **Dial, tempo, fader on `dial.js`**, only after the library has the setting. Cases: the three "dial:" cases, "two fingers: two dials at the same time", "fader: two faders with two fingers", "five fingers: a punch pad, a dial, DROP, a section and the tempo". The ghosts of motion.ts:101 read the dial's markup: they move with it.

Not in the order: harmony pad, punch pads, meters. They stay.

## 9. Open questions

1. Phone: on a dial of 55 px, does a thumb feel 3 px of dead way, and the fine drag at 72 px to the side?
2. Owner: may Android's back close a sheet? GRV-1 wrote `closedby="none"`, so it does not, as before. Not verified: that the WebView of the APK knows `closedby` (Chrome knows it from 134); where it does not, back can close a sheet.
3. Owner: may a drum step turn when the finger comes down, and may a slide write steps, while one plays live?
4. Owner: a second finger on a held XY pad: take the pad (today) or do nothing (library)?
5. Phone: the lift after a hold makes no click on a phone; the proof does not measure it. It matters when a tile with a hold changes.
6. Not verified: that an app may take an instrument's `.js` and not load its `.css` (`take.py` copies both; the lock names both).
