# GRV-4: four reds by chance, and their causes

25 Dec 2026, in Chromium in a cloud container of four cores. One was a fault of the app (item 159), three were faults of the check (item 042 two times, and item 003). **No sound was changed.** The old and the new check functions played on the same build.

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

| Reads of the clap's gain just after a clap | Audio clock per wall clock | Old check red |
|---|---|---|
| Idle, two browsers | about 1 | 0 of 246 |
| Six CPU loops beside it | not read | 0 of 160 |
| Six browsers that play beside it | 0.42 to 0.46 | 20 of 25 |
| The same, once more | 0.28 to 0.32 | 16 of 19 |

The whole old walk on an idle machine: 0 red of 18.

**The ear:** when the clap's dial goes to 0 between two claps, the first clap after it stood at -88 dB or lower, five times of five. A clap at 0.68 stands at -24 dB. The way back up was not measured.

The repair, in `tools/smoke.py` alone (`wait_for_gain`): the gain must be at its value within 0.1 s of the voice's next hit, by the audio clock. On a full machine, at 0.2 to 0.3 of the wall clock, it was red in 0 of 45 good reads; in the nine where the old check read beside it, that was red in 4.

A gain made late on purpose, just the clap, idle machine:

| Late by | Old check finds it | New check finds it |
|---|---|---|
| 0.3 s | 1 of 17 | 3 of 17 |
| 0.6 s | 7 of 17 | 10 of 17 |
| 0.9 s | 12 of 17 | 16 of 17 |
| 1.05 s and more | 51 of 51 | 51 of 51 |

A first form counted the old second from the next hit. It let a gain pass that came up to a bar late, so it was thrown away.

## 3. "ring Follow turned low to high: a click on layer1" (item 003, the check)
**The note that "clicks" is the arp's highest, 1397 or 1568 Hz (F6, G6), and the node is Ring's oscillator. It does not click.** With Follow full the carrier is a sine at the note. The largest step of a sine between two samples, over its peak, is 2 pi f / rate: 0.199 at 1397 Hz and 0.223 at 1568 Hz. The check read 0.1986 and 0.2229.

Layer 1's arp goes from 220 to 1568 Hz. When the turn had a high note and the half second after it only lower ones, the high note was judged against the low ones: up to 3.6 times, with a line of 2.5. In 120 readings on the five instruments no jump was more than 1.008 times what the note makes by itself.

The repair, in `tools/smoke.py` alone (`follow_turn`): this one knob is read in slices of 40 ms by the audio clock, and each slice is judged against its own notes and no others. The factor 2.5 is the same. Old and new judged the same turns:

| | Old check | New check |
|---|---|---|
| A good sound, the machine full of browsers that play: false reds in 235 readings | 10, all on Layer 1 | 0, the largest 1.28 |
| A real click planted (the oscillator cut and started again), five instruments: found | 313 of 400 | 319 of 400 |
| The same click on Layer 1 alone: found | 38 of 80 | 43 of 80 |

The clicks that neither finds are cuts that fell where the wave hardly jumped. Two forms before this one were thrown away. One judged the whole turn against its highest note, and hid small clicks on Layer 1. The other cut its slices by the wall clock; on a full machine they were too short to hold the crest of the wave, and gave false reds. A turn in which the audio clock stands, or an instrument is silent, is red now; before, it passed with nothing measured.

## 4. "axes: Punch 1 adds -7 zero crossings to the first 30 ms" (item 042, the check)
Seen in December and on GitHub on 25 Dec 2026 ("18 -> 11"). A stall of the main thread hands a kick to the audio clock late, up to 27 ms in these runs. Until its wave starts, the drive's oversampler leaves a ripple of 1e-19 to 1e-14 of full scale, under -270 dB. The check counted each sign of that ripple as a crossing, up to 30 in one hit, and its window of 30 ms cut the end of the late wave. Every hit with such a count was a late one. The click of the kick was the first suspect, and it was not the cause.

The repair, in `tools/kickcheck.py` alone: the window starts where the wave starts (over -60 dB of its peak), and a crossing counts when the wave goes from over that floor on one side to over it on the other. The line of 2 crossings is the same. A clean count finds a Punch that is only too weak less often than the scatter of the old one did, so there is a second line: at Punch 1 the wave must go from its first to its fourth crossing 1.8 times as fast as at Punch 0. Measured on 244 hits: 1.88 to 1.99.

| All pairs of the same captured hits, Punch 1 plays as | 0 | 0.1 | 0.2 | 0.3 | 0.5 | 0.75 | 1 (good) |
|---|---|---|---|---|---|---|---|
| Red with the old check | 98.0 % | 28.9 % | 75.0 % | 16.9 % | 10.9 % | 20.9 % | 1.9 % |
| Red with the new check | 100 % | 100 % | 100 % | 100 % | 100 % | 100 % | 0 % |

The real check, played: good app 0 red of 12 (old 1 of 12); Punch 1 planted as 0.1, 0.5 and 0.75, 24 red of 24 (old, at 0.75, 3 of 8).

## Not verified
The three green runs of part `clicks` on GitHub that item 003 asks for. A real phone with larger text. WebKit.
