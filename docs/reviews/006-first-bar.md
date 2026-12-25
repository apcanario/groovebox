# Item 006: why the drop's first bar read 3 dB louder right after the Drop walk

24 Dec 2026, on `main` 692565b, in headless Chromium in a cloud container. **The app is right. The check read the bar of the impact as the first bar of the drop.** No sound was changed.

## The chain
1. The Drop walk plays Deep house, and `check_peak` loads Deep house again. It waited for "the style is deepHouse", which was true at once, for the old song has it too.
2. So Pump at full, Punch 1, Click 1 and the build of 2 bars went to the old song, and the new song took them away on the next bar line. Heard after the walk: Pump 0.6, Punch 0.45, Click 0.1, a build of 4 bars, in each of the 12 runs that wrote it down. The check did not measure what it says.
3. `one_drop` waited 4 bars and 2 seconds for the drop: 9.87 s at 122 bpm. With a build of 4 bars the drop comes up to 5 bars after the press: 9.84 s. When it came later than the limit, each read stood one bar early, and the impact's bar was read as the drop's first.

## The numbers (`check_peak`, first bar of the drop against the section)
| What came before | Runs | First bar |
|---|---|---|
| Nothing, or one plain drop | 2 | +0.13, -0.02 dB |
| The walk, old check | 13 | 2 red: +2.46, +2.80 dB; the others -0.06 to +0.15 dB |
| Nothing, a build of 4 bars, the limit 0.2 s shorter | 2 | both red: +2.28, +2.70 dB |
| Nothing, a build of 2 bars, the limit 0.2 s shorter | 2 | +0.17, +0.04 dB |
| The walk, the check of today | 4 | -0.49 to +0.12 dB, Pump, Punch and Click at full |
| The walk, the check of today, the limit 0.2 s shorter | 2 | +0.14, -0.44 dB |

**Not the cause:** the follower's gain that the engine keeps for each style (`compSteady`). After the walk it was 0.98 to 1.00, and with it cleared the reading was the same. Pump or the kick's settings lost alone also changed nothing.

## The repair, in the tools alone
- `song_landed` (`tools/dropcheck.py`): wait until no song is queued and the style is the new one. All loads in `dropcheck.py`, `check_peak` and the probe of `basscheck.py` use it.
- The limit of the wait goes with the length of the build. A drop that does not come, by the conductor's own marks, is a failure with its own line. When it came and only the button shows it late (C35), that is said and is no failure. Both were tried with a planted case.

## The probe of `basscheck.py`
24 drops, the six vibes in three browsers side by side. One level line failed: Drum and bass rep 0, the two bars after the wind-down at -1.02 dB, limit 1.0. Not from this change: five drops of it read -0.76 to -0.84 dB with the tools of today, and -0.09 to -0.85 with those of c40bb4d. So this vibe always stands near that limit. One width line failed too, Minimal techno rep 0 (0.175 to 0.086 in the first bar of the wind-down), a line that this row did not touch.

One time (IDM, the first drop of a fresh browser) the wait for the drop ran out, 10.7 s after the press, and the drop was on when it was asked again. In 33 more first drops, traced, it came after 6.1 to 6.7 s. The cause is not known; the line that it prints now has the marks.
