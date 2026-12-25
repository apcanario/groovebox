# Item 002: C4, layer1 generative 7.9 dB over the median

25 Dec 2026, on `main` 31fe9d8 (the app of 692565b), headless Chromium in a cloud container, three browsers side by side. The check alone, a fresh page each time, on the default song. **The cause is the reading, and a level that stands near the line on purpose.** No sound was changed, and the line of 6 dB is unchanged.

## Fourteen readings of the check as it was (dB)
| Page | L1 lead | L1 arp | L1 pad | L2 lead | L2 arp | L2 pad | Median | Farthest |
|---|---|---|---|---|---|---|---|---|
| 1 | -33.5 | -37.2 | -33.2 | -29.3 | -33.4 | -37.2 | -33.4 | +4.1 |
| 2 | -30.5 | -35.3 | -33.5 | -29.6 | -34.1 | -36.1 | -33.5 | +3.9 |
| 3 | -29.9 | -36.0 | -34.7 | -28.7 | -33.4 | -36.2 | -33.4 | +4.7 |
| 4 | -31.2 | -32.7 | -33.4 | -30.9 | -33.9 | -35.6 | -32.7 | -2.9 |
| 5 | -31.5 | -35.6 | -34.0 | -30.4 | -35.5 | -35.8 | -34.0 | +3.6 |
| 6 | -29.9 | -36.2 | -34.3 | -28.2 | -33.7 | -36.6 | -33.7 | +5.5 |
| 7 | -32.7 | -38.9 | -33.9 | -28.9 | -31.2 | -36.8 | -32.7 | -6.2 (red) |
| 8 | -30.7 | -34.8 | -32.6 | -29.1 | -34.8 | -36.8 | -32.6 | -4.2 |
| 9 | -31.7 | -35.3 | -33.3 | -28.2 | -34.5 | -35.7 | -33.3 | +5.1 |
| 10 | -32.6 | -36.0 | -32.9 | -29.1 | -35.3 | -36.6 | -32.9 | +3.8 |
| 11 | -30.6 | -33.6 | -33.0 | -30.7 | -35.3 | -36.1 | -33.0 | -3.1 |
| 12 | -30.2 | -32.7 | -33.5 | -28.3 | -34.3 | -36.0 | -32.7 | +4.4 |
| 13 | -31.7 | -37.4 | -33.8 | -29.4 | -37.2 | -37.0 | -33.8 | +4.4 |
| 14 | -31.5 | -38.2 | -33.4 | -31.2 | -34.8 | -35.7 | -33.4 | -4.8 |

## What it is
1. **The reading jumps.** `solo_level` takes the loudest 5 ms that it meets in one window of 3 s, read ten times in a second. The music is the same each time: the mean energy over 24 s was equal within 0.1 dB in two fresh pages, for each of the six sounds. The reading of one window still moved by 2 to 6 dB from window to window.
2. **Layer 2's lead stands 5.0 dB over the median** by this measure (Layer 1's 3.3), 1 dB under the line. That is the lead's `LEAD_TRIM` of 1.4, which the G7 pass set to the largest value that C4 allows. So a small jump is enough for a red.

## One window or more, on the same good sound (21 fresh pages)
| Windows, the middle one counts | Red | Farthest | Scatter of Layer 2's lead |
|---|---|---|---|
| 1 (the old check) | 8 | 7.4 dB | 1.4 dB |
| 3 | 3 | 6.6 dB | 1.2 dB |
| 5 | 1 | 6.5 dB | 0.7 dB |
| 7 | 1 | 6.6 dB | 0.8 dB |
| 9 (the check now) | 0 | 6.0 dB | 0.6 dB |

The old check was red in 10 of 43 fresh pages in all. The new one can still be red by chance, but rarely: its farthest reading was at the line.

**It still finds a fault.** With the lead 3 dB louder (`LEAD_TRIM` 2) nine windows were red in 6 of 6 pages; with 6 dB louder five windows were red in 4 of 4.

## What is left
- The part `levels` takes 3:22 now. It passed here.
- It is still in the quarantine of `.agent/gate.toml` (runs at night, stops no pull request). Take it out after a week of green nights: that file is guarded and needs Pedro's yes.
- A louder lead has no room under C4. That is a question for the ear, and open since G7 (C65 f).
