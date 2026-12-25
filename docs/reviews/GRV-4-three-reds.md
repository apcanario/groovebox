# GRV-4: three reds by chance, and their causes

25 Dec 2026, in Chromium in a cloud container of four cores. One was a fault of the app (item 159), two were faults of the check (items 042 and 003). **No sound was changed.** The old and the new check functions played on the same build.

## 1. The bar counter passes its edge with larger text (item 159, the app)
The page makes the text of a control smaller when it does not fit (`src/ui/fit.ts`). The counter starts no such pass, because it changes on each beat. So it kept the size that fitted the text of the last pass. A pass at bar 8 left room for "8.4", and "24.2" passed the edge.

The repair: the counter is fitted for the widest text that it can show up to bar 999, "90.4", and keeps one size for all bars (`data-widest`).

| At 1.3 times larger text, fitted at bar 8 | 320 px | 360 | 375 | 390 | 412 | 430 |
|---|---|---|---|---|---|---|
| Before, "90.4" to the edge | -12.7 px | -10.6 | -3.7 | -8.7 | -10.8 | +5.5 |
| After | -0.5 px | +0.6 | +0.4 | +0.5 | +0.4 | +5.5 |

- At normal text nothing changes, to 0.1 px. At 1.15 it changes at 320 px only.
- What a person sees with larger text: the word "bar" is whole again, and the number is smaller, from bar 1 on (23.4 to 17.9 px at 360 px wide). `159-bar-counter/larger-text-360.jpg` and `-412.jpg`, before above, after below.
- `tools/textroom.py` reads every text from bar 1 to bar 100 at each width and size. Before: red each time. After: 746 readings, 0 controls.
- Not repaired: bar 1000 and later (item 160).

## 2. "clapLevel back to 0.68 left its gain at 0.369" (item 042, the check)
Chrome moves a gain only while sound runs through it. Between two claps, 983 ms at 122 bpm, the value stands. When a clap ends in the middle of the 30 ms ramp, the value stops half way: 0.3688 was seen in the part itself, the number of the red. The next clap takes it to its place.

The check gave 1 s from the turn of the dial, by the wall clock. On an idle machine up to 0.9 s of it was the wait for the clap. When other browsers play on the machine, the audio clock runs slower than the wall, and the second ends before the clap.

| Reads of the clap's gain just after a clap | Audio clock per wall clock | Old check red | New check red |
|---|---|---|---|
| Idle, two browsers | about 1 | 0 of 246 | 0 of 199 |
| Six CPU loops beside it | not read | 0 of 160 | 0 of 132 |
| Six browsers that play beside it | 0.42 to 0.46 | 20 of 25 | 0 of 20 |
| The same, once more | 0.28 to 0.32 | 16 of 19 | 0 of 26 |

In the first three rows the new check still waited for the hit by the wall clock; that wait came to 2.33 s of its 2.47 s, so it goes by the audio clock now. This last form: the fourth row, and 0 red of 66 on an idle machine.

The whole old walk on an idle machine: 0 red of 18.

**The ear:** when the clap's dial goes to 0 between two claps, the first clap after it stood at -88 dB or lower, five times of five. A clap at 0.68 stands at -24 dB. The way back up was not measured.

The repair, in `tools/smoke.py` alone: the same second, counted from the voice's next hit; the hit is waited for by the audio clock, one bar at most. **What the check no longer sees:** a gain that comes to its place up to one bar late. It cannot be told from the freeze while the voice is silent.

## 3. "ring Follow turned low to high: a click on layer1" (item 003, the check)
**The note that "clicks" is the arp's highest, 1397 or 1568 Hz (F6, G6), and the node is Ring's oscillator. It does not click.** With Follow full the carrier is a sine at the note. The largest step of a sine between two samples, over its peak, is 2 pi f / rate: 0.199 at 1397 Hz and 0.223 at 1568 Hz. The check read 0.1986 and 0.2229.

Layer 1's arp goes from 220 to 1568 Hz. When the turn had a high note and the half second after it only lower ones, the high note was judged against the low ones: up to 3.6 times, with a line of 2.5. In 120 readings on the five instruments no jump was more than 1.008 times what the note makes by itself.

The repair, in `tools/smoke.py` alone: for this one knob the reference also counts the notes of the turn's own stretch. The factor 2.5 is the same.

| `fx_click_checks` with Ring alone, three turns on five instruments | Red |
|---|---|
| Old check | 5 of 6 |
| New check | 0 of 6 |
| Old check, a real click planted (the oscillator cut and started again) | 2 of 2 |
| New check, the same click | 2 of 2 |

**What it costs:** on Layer 1, under a high note, a small click hides behind the note's own wave. The planted click was found there in 1 turn of 3, and in 2 of 3 with the old check. On the four other instruments the new check found it in 22 of 24 turns.

## Not verified
The three green runs of part `clicks` on GitHub that item 003 asks for. A real phone with larger text. WebKit.
