# K1 slice b: flaky and weak checks

29 Nov 2026, on `main` from 96960a4. Fresh agent, Opus 5.5. Diagnosed from the check code and the review reports already in the repo; no threshold, line or test loosened or edited; no source under `src/` changed. A check was changed only where the cause is plain from the code. Paired runs: none (the cap is two; none was spent). Smoke: `npm run check` passes; one part, `core` (the nearest to two of the three changes), result at the end.

## Fixed (cause plain, same threshold)

### C35 / F3-smoke: "Detune on a held chord did not land" (core, `walk_held_synth`)
- **Cause:** a race in the check. It turns Detune, sleeps 0.25 s and reads `detunes('synth')` wherever the bar happens to be. A chord the scheduler has already handed over for the next bar line is among PolySynth's active voices, but its sub-oscillators' detunes are set for its start, a lookahead later. Read before it sounds, they read 0. This is the signature `F3-smoke.md` recorded on both e61db2d and 5c5cae4: 18 or 12 readings at +-11.1 cents and the last 2 or 8 at 0, the newest voices.
- **Change:** `tools/smoke.py` `walk_held_synth`, after the 0.25 s sleep (about line 517): wait for step 2 to 8 of the bar (`position().step`, 0-based) before the read. A Held chord starts only on a bar line, so every voice read is sounding. The 0.05 cent line and the "did not change" check are unchanged.

### C37 / C40: "a pad tap beside an open panel did not queue" (core, the tablet walk, `tools/shots.py` `beside`)
- **Cause:** a race in the check. `beside` tapped at any point in the bar and counted `.pending` at once. A tap just before a bar line lands before the read (the toggle has played, so the pad is no longer pending). The frame also only shows after the next render. `walk_tablet`'s own pad tap in the same walk avoids both: it taps at step 2 or earlier and waits up to 0.5 s for the frame.
- **Change:** `tools/shots.py` `beside` (about lines 1452 to 1462): tap once `position().step <= 2`, and `_wait` up to 0.5 s for `.pending`, the same as `walk_tablet`. It judges the same thing: the tap shows as waiting for the next bar.

### C41: drop-6 "P10b edm wind-down bar-line check" (`tools/dropcheck.py` `judge_wind`)
- **Cause:** the check mixes two clocks. `w0` is `position().bar`, read when the button first shows the wind-down; `end` is the conductor's own end mark (`dropMarks`, audio clock). The position update and the button's phase are both Tone Draw callbacks at the bar line. A stall over 0.25 s makes Draw drop both of them (C35: "Tone's Draw drops callbacks later than 0.25 s"). The position then catches up on the next step, but the phase waits a whole bar. `w0` then reads a bar late, and a wind-down that ended on time fails "did not end on its bar line n bars on".
- **Change:** `tools/dropcheck.py` `one_drop` (about line 522) keeps `w0_heard`, the bar of the conductor's first wind-down mark (index 0), the same mark `wind_controls` already aligns to. `judge_wind` (about line 764) judges the end against it. It fails if the mark is missing, and prints the bars when the button lagged it. **Not confirmed on the edm failure itself:** that run's output was not kept, so this is the cause the code allows, not one the run showed.

## Open, for slice c (cause not plain from the code or the reports; nothing changed)

- **C38, C39, C41: the kick sweep's "kick N started X ms late (main thread)".** Numbers from `F4.md`: kick 12 at 5 ms (Tune), kick 10 at 6 ms (Click), kick 12 at 7 ms (Root), kick 10 at 7 ms on 9cfa2da. In those same runs the same axes were scheduled 43 to 58 ms ahead of `ctx.currentTime` at their least. A kick handed over 43 ms or more early should not start late in the audio. So the "main thread" reading in the message is doubtful: the capture's `t0` (`RAW_START`, latest `currentFrame`) or the onset finder (first sample over 0.3 of the hit's peak) may be off by 5 to 7 ms on some hits. The way to tell is one run with `KICK_DEBUG=1` that catches a late hit and prints its per-ms profile. That is past this slice's run cap: **a new backlog row**. `ONSET_LATE_S` 3 ms and the one retake are unchanged.
- **C40: drop-3's twoStep drop width, 0.256 to 0.292 once at the F3 close.** Only those numbers were recorded, with no output kept. Not plain. Open.
- **C41: drop-3's "the drop's last bar is not as wide as the drop" (0.252).** A cause the code allows: the same dropped Draw bar line as above. The first wind read (`wind[0]`, which runs until the button shows the wind-down) would then span the drop's last bar and wind-down bar 1, a narrower bar. The new print in `judge_wind` names this when it happens. Unconfirmed. The bar reads remain wall-clock windows between `position()` changes. Putting them on the audio clock (as `wind_controls` does for the controls) is a rework of the reads: a new row.
- **C37: drop-4's Lo-fi wind-down last bar at 51 % against the 50 % line (`WIND_LAST_SHARE`).** Not plain. A late bar read ends after the end bar line, which adds narrower sound and moves the figure down, not up. The margin of 1 % may be the app's own: open for slice c with these numbers.
- **C36: the probe's one wind-down click of 3.1x against 2.5 (Minimal techno, rep 1).** Printed and not counted by design (`basscheck.py` lines 18 to 20), and never seen again. No cause. Open: a chat that sees it again reports it.
- **C35, the rest:**
  - The cost part's Tail-dial load (70.7 % to 86.1 %, 64.8 % to 83.1 %): no cause in the code.
  - Core's section long-press and layer 1 accent click: no output kept.
  - The rare Tone error (a drum hit on its own stop): app, no cause.
  - Ambient and Drone's -120 dB last wind-down bar with about three voices counted: app or ledger, open.
  - The P9 knob-turn check passes a knob on any one of its three turns (`smoke.py` about line 2780). Its retakes are counted and printed (`KNOB_RETRIES`), so nothing is retaken without a record. Making it fail on a click in any turn changes the test, so that is for slice c to decide.
- **Older reports naming a weak check** (P1b S4, P3 S2, P8 S2, P9 E3 and S4, G1): their rows' fixers applied every finding as RUN.md requires. They were not re-verified here. F2 S3 and `kick-others.md` were traced and are in `tools/kickcheck.py` as described (onsets from the audio, `t0` from the latest read, the still rise judged on its own).

## Smoke

`npm run check` passed. `python3 tools/smoke.py dist --part core` on aa87a3f passed in about 15 minutes, with nothing else running. It read the held chord's detune as 20.6 -> 11.1 cents each way, and the tablet walk covered 531 screens at six sizes with no failure. drop-3, drop-4 and drop-6 were not run because of the one-part cap; their `judge_wind` change is covered by `py_compile` only, and the close's full smoke judges it.
