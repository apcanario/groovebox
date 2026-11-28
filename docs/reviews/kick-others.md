# The kick part's "others" failures

28 Nov 2026, on `main` at ce27237. Fresh agent, Opus 5.5 (commit trailer as asked: Sonnet 5.5).

## Verdict

(b) a weak check, made to fail by (c) machine timing. The kick voice is fine for the ten other vibes: on every run here, all ten were within 0.9 ms and 0.06 dB of the d6052fd fixture once they were measured right.

The measure had two faults in `tools/kickcheck.py`, both in how hits are lined up with the captured audio:

1. **A late kick's lateness counted as tail.** `measure` read each hit's length from its logged time, the time the sequencer asked for. A main-thread stall can hand a kick to the audio clock late, and it then sounds late. A vibe's figure is its longest hit, so one kick 50 ms late in 9 bars read the whole vibe 50 ms long. This explains the close's "futureGarage +49.8 ms" and the rerun's "+60.2 ms".
2. **A lagging `t0` put every block in the wrong place.** The capture worklet took `t0` from `currentFrame` at its first render call. Under a stall Chrome's `currentFrame` lags the frame being rendered: the same frame is read twice, then it jumps two or three quanta. Lags of 5.8 to 63.9 ms were measured in these runs. When the first read lagged, every hit's segment sat that much late and ran into the next kick. One run here had 35 of 37 Tropical house hits "cut by the next kick", reading 0.5548 s.

Nothing else sounds in the window. The capture is `d.gains.kick`, the kick voice alone (body and click, after the drive), so no bass, hat or other layer reaches it. After the sweep, every other vibe loads `kickPunch 0.5, kickClick 0, kickRoot 0` and the 4.5x ratio.

## Measurements (alone, 2 cores, load about 1)

**Per-hit probe.** It read the same block maxima as `KICK_READ` and listed each hit's logged time, gap, level, onset in the audio, peak block and length.
- **On time:** the longest hit of each vibe is within 1 ms of the fixture. Onsets sit 0 to 2.2 ms after the logged time; EDM reaches 0.3 of its peak 3 to 6 ms in.
- **Late kicks:**
  - Trance, onset 18.1 ms late: read +16 ms.
  - EDM, 11.6 ms late: read +9 ms.
  - Dubstep after the sweep, 107.4 ms late: read 0.3989 s against 0.2930 s, +106 ms. Its peak came 0.7 ms after its own onset, as on every other hit, so the tail was the same.
- **Late kicks under the fixed measure:** Tropical house, 8 loads alone, had kicks 25 to 56 ms late. Every take read 0.1168 s.

**`t0` choice, same captures.**

| Vibe | Read lag | Latest read (kept) | Lagging read |
|---|---|---|---|
| Tropical house | 5.8 ms | 0.1168 s, 0 cut | 36 cut, 0.5548 s |
| Trance | 26.1 ms | 0.156 s, 0 cut | 36 cut |
| IDM | 43.5 ms | 0.0957 s, 0 cut | 25 cut |
| Dubstep | 8.7 ms | 0.293 s, 0 cut | 17 cut |

With the latest read kept, on-time onsets sit at 0 to 0.3 ms.

**Ruled out.** I first tried keeping each block's own `currentFrame` as its time. It read a Trance kick +280 ms, because the frame reads themselves are what jitter. The sample count is the reliable clock: the blocks cover exactly the span the frames do, 20.819 s.

## Fix (`tools/kickcheck.py`; no threshold, tolerance or vibe changed)

- **`t0` from the latest read.** `KICK_READ`, `RAW_READ` and `RAW_START` take `t0` as the largest `currentFrame` minus the samples already counted, never the first read alone. `RAW_READ` and `RAW_START` (tune, axes, sweep) had the same flaw. `KICK_READ` also resets its partial block on each read, and reports the worst read lag.
- **Length from the start in the audio.** `hit_figures` is new and pure. A hit whose sound starts in its logged time's block starts at that time, as the fixture was recorded, so on-time hits measure as before and the fixture was not re-recorded. A hit that starts later is read from its first block over the -30 dB floor. The end is unchanged: the last block over the floor, a guard block before the next kick. `measure` reports how many hits started over 3 ms late, and the latest.
- **One retake.** A vibe is measured again once only when every one of its cut hits started late. A cut hit that started on time fails at once.
- **`LENGTH_TOL_S`, `LOUD_DB` and `SATURATE_BLOCKS` are unchanged.** No vibe is skipped.

## Test

`tools/test_kickcheck.py` is new and runs in `npm run check`. Its cases:

- A kick 107 ms late measures the same as on time. This fails on the old measure.
- A tail 30 ms longer still reads 30 ms longer.
- A tail into the next kick is cut.
- A `t0` 5.8 ms early reads every hit as cut.
- Every capture worklet anchors `t0` on the latest read.

## Runs of the kick part (`--fresh`, nothing else running)

**Before the `t0` fix:**
- Two runs failed on the sweep's own known lateness (C35 and C38: "kick 4 started 11 ms late, in 2 captures"; "kick 10 started 8 ms late, in 2 captures").
- One run had the 35 of 37 Tropical house reading above.
- One run failed Trance at +280 ms. That was the per-block-frame attempt, since reverted.

**Final tree:** 3 runs in a row passed.
- `others`: all ten within 0.9 ms and 0.06 dB every time.
- Five captures had kicks start 3 to 16 ms late; they read their true length.
- Worst read lag per capture: 5.8 to 63.9 ms.
- The sweep took its one retake twice in run 3 and passed.
