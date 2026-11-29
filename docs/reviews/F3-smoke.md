# F3 smoke triage: core's detune and tablet-queue failures after slice d

28 to 29 Nov 2026, between slices d and e, at 5c5cae4 (F3 build) against e61db2d (the commit before F3). Nothing else ran beside any run.

## Finding

After slice d the core part failed twice in a row (the caller's runs, logs kept outside the repo) on the same two checks:
- `walk_held_synth`: "Detune on a held chord did not land on +-11.1 cents". In both runs the list held twenty sub-oscillator readings, every one at +-11.1 except the last two (first run) or eight (second run), which read 0.
- `beside` in the tablet walk: "a pad tap beside an open panel did not queue", once at 880 x 620 Advanced and once at 1280 x 800 Advanced.

## Method

1. **The two checks alone.** A driver outside the repo opened the app as `run_part` does (seeded bag, `open_app`, Play), went to Advanced, ran `walk_held_synth` five times in a row on the Synth tab, then ran `walk_tablet` once (12 pad taps beside an open panel: six sizes, two modes). Each run had its own browser. The smoke tools are the same at both commits (`git diff e61db2d 5c5cae4 -- tools/` is empty), and both builds were served from their own `vite build` output.
   - Default: the default song as core opens it. Its leads are Pulse (no `gen.style`), so the new planner does not plan at all.
   - Stress: the same, with the song's style set to Drum and bass and both layers on the generative lead in every section (Layer 1 Phrase, Layer 2 Hook). At 5c5cae4 this runs the new planner with Drum and bass's own profile (8-bar phrase) on two layers; at e61db2d it runs the old planner.
   - The order alternated head and base.
2. **Full core part.** `python3 tools/smoke.py <dist> --part core`, alternating base, head, base, head. The coordinator stopped the series after four runs.
3. **Planner cost.** A vitest benchmark outside the repo called `Lead.step` for 128 bars over A minor i VI III VII, one bar per chord. `ahead` builds the chord on each call, as the sequencer's `chordAt` does. There were 6 repetitions per case and the first was dropped as warm-up. The cases were four profiled vibes and the generic profiles. The new planner (version 2) at 5c5cae4 was compared with the old planner (version 1) at 5c5cae4 and at e61db2d.

## Figures

### The two checks alone (0 failures in 14 runs)

| Variant | Commit | Runs | Detune failures | Pad-tap queue failures |
|---|---|---|---|---|
| Default | 5c5cae4 | 4 | 0 / 20 | 0 / 48 |
| Default | e61db2d | 4 | 0 / 20 | 0 / 48 |
| Stress (new planner on both layers) | 5c5cae4 | 3 | 0 / 15 | 0 / 36 |
| Stress | e61db2d | 3 | 0 / 15 | 0 / 36 |

The tablet walk took 303 to 369 s at both commits, with no trend between them. The driver's other tablet failures ("no phone panel ... to compare the whole one with") come from running `walk_tablet` without the frame walk before it. They appear at both commits and are not a finding.

### Full core part

| Run | Commit | Result | Failed checks |
|---|---|---|---|
| caller 1 | 5c5cae4 | FAILED | detune (2 of 20 readings 0); pad tap at 880 x 620 Advanced |
| caller 2 | 5c5cae4 | FAILED | detune (8 of 20 readings 0); pad tap at 1280 x 800 Advanced |
| 1 | e61db2d | FAILED | detune: the same signature, 18 at +-11.1 and the last 2 at 0 |
| 2 | 5c5cae4 | passed | none |
| 3 | e61db2d | passed | none |
| 4 | 5c5cae4 | passed | none |

Each of these runs took 15 to 17 min. Over this triage's four runs: e61db2d failed 1 of 2, and 5c5cae4 failed 0 of 2. Counting the caller's two runs, 5c5cae4 failed 2 of 4. The pad-tap failure did not come back in any of my runs at either commit, so its rate cannot be compared. C37 already records it once under load before F3.

### Planner cost per phrase (node, ms)

| Style / vibe, phrase bars | New planner, 5c5cae4 | Old planner, 5c5cae4 | Old planner, e61db2d |
|---|---|---|---|
| Hook / Deep techno, 4 | 0.69 | 0.49 | 0.63 |
| Hook / Deep house, 4 | 0.31 | 0.35 | 0.33 |
| Phrase / Drum and bass, 8 | 1.15 | 0.70 | 0.76 |
| Drift / Ambient, 8 | 0.83 | 0.69 | 0.76 |
| Roll / Deep techno, 8 | 1.16 | 2.39 | 1.73 |
| Hook / generic, 8 | 0.87 | 0.71 | 0.46 |
| Phrase / generic, 8 | 0.91 | 0.36 | 0.36 |
| Roll / generic, 8 | 0.72 | 1.81 | 1.59 |
| Drift / generic, 8 | 0.91 | 0.69 | 0.66 |

- **Per step, new planner:** the mean is 4 to 9 µs on a step that plans nothing and the p99 is 34 to 137 µs. The phrase's top step, where the line for the chords under it is planned or taken from its cache, has a mean of 0.06 to 0.27 ms.
- **Per step, old planner:** the mean is 2 to 17 µs and the p99 is 19 to 254 µs.
- **Single-call maxima:** these reach 1 to 4.5 ms in the new planner and 0.4 to 9.2 ms in the old one. The worst case varies from case to case and between repetitions, and it is just as large in the old planner, so it reads as JIT or GC noise, not planning.
- **Scale:** a sixteenth at 120 bpm is 125 ms.

**Where it runs.** All of it runs on the scheduler path. `Lead.step` is called from `Sequencer.next()` in the engine's `tick` (Tone's `scheduleRepeat`, main thread). A phrase's top step, or a changed knob that shapes the line, runs `planPhrase` there unless the line for that chord signature is cached. The lanes (`Sequencer.lanes`, called from the UI) also step cloned leads through a bar, and they plan again when a phrase's top falls in that bar. Two smaller per-step costs are also new: `leadProfile` rebuilds the vibe's profile on every step, and at a phrase's top the sequencer builds `steps` chord look-ups. At under 0.3 ms per phrase top and microseconds per step, neither is large enough to delay a tick or a tap.

## Verdict

The new planner is not the cause.
- The detune failure occurred at e61db2d, before any F3 code, in the full core part, with the same signature: the last sub-oscillator readings are 0, which looks like a voice that has just started, read before its detune is set.
- The F3 build passed core twice in this triage.
- With the new planner on both layers, the two checks alone never failed at either commit (0 of 30 detune checks and 0 of 72 pad taps per commit).
- The planner costs under 1.2 ms per phrase, about as much as the old one.

Both failures are the known flakes: C35 (synth detune, timing under load) and C37 (the tablet walk's pad tap). No source, threshold or check was changed. The two caller failures in a row are consistent with these flakes' rate in the full core: 3 failing runs of 6 across both commits, all on these checks.
