# GR-7: Ring's Follow, recorded (item 003)

27 Dec 2026, `main` at 66e293e, Chromium in a cloud container of four cores. **There is no click in the sound, so no sound was changed.** GRV-4 said so on 25 Dec from step sizes (`GRV-4-three-reds.md`, part 3). This is a second measure, on recordings, made without that check.

## The measure
`tools/ringcheck.py` plays the built app with Layer 1 as an arp and records the first effect slot sample by sample, before and after. Into the slot go two channels: the layer's own sound, and a constant of 1. Ring multiplies both by one carrier, so the second gives the carrier itself. Four figures for each recording:

- **Step:** the largest step between two samples, over that of a sine at the highest note told in that 60 ms. The line is the 2.5 of the smoke, not changed.
- **Splash:** the loudest moment of the carrier over 6 kHz. The carrier stays under 2 kHz; a cut in a wave goes over all frequencies. The line is -40 dB.
- **Rest:** the layer after Ring, less (layer before x carrier). It shows whether Ring adds anything else.
- **Old:** what the check of the smoke before 25 Dec would read from the same carrier.

## What was measured
Ring, all wet. 70, 122 and 174 bpm; a note each 1, 2 and 4 sixteenths; Follow at 0, 0.5 and 1, turned 0 to 1 and back, and 0 to 0.5 and back. 45 recordings in a run, 220 to 1568 Hz. Six runs on Layer 1: two with first forms of the script, two by the fresh reader, two with the script as it stands. The table is the last two.

| | Step (line 2.5) | Splash (line -40 dB) | Old check (line 2.5) |
|---|---|---|---|
| Today's `main`, 90 recordings | 1.00 in each | -73.4 dB at the worst | red in 2: **3.77** and **4.00**, both in the first run |
| The carrier cut on purpose, 132 times | 13 to 32 at the worst cut of a recording | about -8 dB at the worst cut; 131 of 132 found | not used |

- **There is no red of a true click on `main`, because there is no click.** The only red is that of the old check, on a clean carrier. It judged a turn that has a high note against half seconds that have low ones only. The reds move from run to run: the earlier four runs, which counted the turns down too, had them at 70 and at 174 bpm.
- **Cuts that are not found:** 2 of 396 in the six runs. The script allows one in ten. A cut can fall where the wave hardly jumps; that this was the cause was not looked at.
- The worst splash that was read in the earlier runs is -72.9 dB.
- **Rest is -146 dB or less:** what the numbers of a recording can hold. After Ring there is the layer times the carrier, and nothing else.
- With Follow at 0 the carrier holds still: the splash is -126 dB. With Follow it is -73 dB. That is the glide of the pitch to a new note (time constant 4 ms), not a cut.

The same run on the other instruments that tell Ring a note, once each, 45 recordings and 66 cuts for each (every cut found):

| | Step | Splash, worst | Rest, worst | Old check, worst |
|---|---|---|---|---|
| Synth (220 to 349 Hz) | 1.00 | -76.1 dB | -147.2 dB | 1.58 |
| Bass (41 to 73 Hz) | 1.00 | -74.0 dB | -147.1 dB | 1.00 |
| Layer 2, an arp | 1.00 | -76.1 dB | -148.3 dB | 1.47 |

Drums tell Ring no note, so Follow does nothing there.

## The causes that were tried
1. **The oscillator's wave is cut when its pitch changes.** Then step is over 1 and the splash is near that of the cuts. Not seen: `Ring.note` moves the frequency of one running oscillator, so the wave goes on.
2. **Ring adds something of its own (its gains, a note told late).** Then the rest is over the floor. Not seen.
3. **The check judges a high note against low ones.** Then the old check is red on a carrier that has no fault, and only where the notes differ. Seen.

## The sound is the same
No file under `src/` differs from `main`, and the build gives the same files, byte for byte (`diff -r` of the two `dist` folders).

## Not proved
- Item 003 asks for part `clicks` three nights in a row on GitHub. With the repaired check it has one: 26 Dec (run 51934957716, green in `clicks`, red in the front end proof: item 168). It also passed once here, beside this work. Item 003 stays open for two more nights.
- The first red, of 22 Dec, has no recording. `Ring` in `src/engine/fx.ts` has not changed since that commit, f605349.
- A phone, and an ear. No note of Pedro names this click; the nightly check did.
