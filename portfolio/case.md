## Problem

I wanted to replace doomscrolling with making something. The thing I reach for is a groovebox: pick chords, shape a synth, switch sections, mute layers. I could not find one for Android I wanted to play.

So the brief was personal and narrow: **an instrument for me, for the phone in my hand, that sounds good within a minute of opening it.**

## Strategy

I made touch latency irrelevant instead of fighting it: **the sequencer plays every note, and my hands only steer.**

### Three cuts and one rule

- **No finger drumming.** The sequencer plays every note, so touch latency stops mattering.
- **No playing with the screen off.** The plan named it as a risk. I did not need it, so the risk disappeared.
- **No samples, ever.** Every sound is synthesized. The app stays tiny and the sound stays mine to shape.

**The rule: everything you switch lands on the next bar.** I can queue three changes and they hit together, in time. It went into the spec on the first night, in the same changelog entry that records me hearing the spike, and the whole app is built to it.

```diagram
next-bar
```

### Riskiest thing first

Before any feature, one throwaway page answered one question: can a phone browser make this thump? It could, with a slight treble crackle. Less than sixteen minutes after the first commit, the changelog says I heard the spike on Pages, and everything after it was built on a known answer. Whether the crackle is gone is still on my listen list.

## Product

![Play tab, Simple](shots/play.jpg "Play | Each instrument shows the bar it is playing. One playhead sweeps all five.")
![Vibe picker](shots/picker.jpg "24 vibes | One tap loads a complete groove on the next bar.")
![Layer 1, Simple](shots/layer.jpg "Simple | A lead style, four dials, two effects.")
![Layer 1, Advanced, Notes page](shots/layer-advanced.jpg "Advanced | The same lead with every control.")
![Chords tab, Simple](shots/chords.jpg "Chords by feel | No scales or chord names needed.")
![Play tab during a drop's build](shots/drop.jpg "The Drop | Builds on the bar lines, lands wider at the same level, stays on until the second press.")
![Mix tab, Punch page](shots/punch.jpg "Punch pads | Six momentary effects that land on the beat they are built for.")

![Tablet landscape, Advanced, the desk](shots/desk.jpg "The desk | Tablet landscape: the pads on the left, one panel with every control on the right.")

Captured headless from the app as it is on 29 Nov 2026, a Deep house and a Melodic techno jam playing.

```diagram
ia
```

```diagram
fx-cap
```

## Leadership

### Four hours in, I had something to criticise

I played the first build at two in the morning and wrote down what was wrong. That list replaced the roadmap.

| What I found | What it became |
|---|---|
| Melodies lacked variety | Five lead styles (Hook, Phrase, Roll, Drift, Pulse) sharing twelve controls |
| Choosing chords assumed music theory | Chords by feel: Bright, Warm, Dreamy, Dark, Tense, Uplifting. 172 progressions, no note names |
| Scrolling fought the controls | A rule: Simple mode never scrolls or swipes, in any direction |
| The main screen confused me | One row of sections everywhere. A tap always means: play it from the next bar |
| Too much to think about | One app-wide switch between Simple and Advanced. It changes what is shown, never what is heard |

Phase 2 was written from that list the same night. It opened on a picker of vibes: one tap and it played.

### One screen, four passes

The look I approved on 23 Nov has one loud idea: **the music is visible**. Every instrument shows the bar it is playing. On 7 Dec it was reskinned, one to one, to my signature look: an ink ground with paper rules between flat tiles, Anton and Newsreader, a hatch for what starts on the next bar, and a hue for each instrument. The mockups below are the look before it.

![First mockup of the Layer tab](shots/m-first.jpg "1. First mockup | The first night. Enough to say yes.")
![Simple mode mockup](shots/m-simple.jpg "2. Simple mode, mockup | Fewer, bigger controls. Still rounded.")
![Approved look, mockup](shots/m-look.jpg "3. Approved, mockup | Square-cut, icons, one typeface, the melody above its controls.")
![Layer 1 as built](shots/layer.jpg "4. Built | The live app.")

## Orchestration

| Tier | Job |
|---|---|
| Design | The most capable model works with me on the spec, the plans and the mockups. It builds nothing in volume. |
| Run | A cheaper model runs each build chat and stays thin: it reads the backlog, launches agents and lets scripts judge. |
| Build | Three fresh agents per feature: a builder, a reviewer that never saw the build, and a fixer. A fourth plays each work package on the final build. |

An AI chat forgets. The repo does not. **Four files carry the product between chats**: a spec, a backlog, a changelog and a run model. Every build chat starts from the same lines and ends by printing them again:

    Clone apcanario/groovebox (shallow, push access).
    Groovebox, next bundle. Thin main chat on Sonnet 5.5; every agent a fresh Opus 5.5 agent. Read docs/RUN.md and work the next open bundle of docs/BACKLOG.md in full, unattended.
    Notes:

The Notes line is where I put what I heard on the phone. Scripts check what scripts can check. My ears check the rest.

```diagram
loop
```

```diagram
review-gate
```

```diagram
smoke
```

## Where it went wrong

- **Export by offline render, dropped at the start.** Exporting a recording by re-rendering it offline: an hour of stereo would have needed about 1.3 GB of memory on a phone. Export records live instead, and a ten-minute take measured flat.
- **It pushed to the main branch while a build was running.** It was undone three minutes later, and planning moved to a side branch.
- **Thirty-six errors in the code,** among them a memory leak in the audio library and sounds arriving a tenth of a second before their bar line. All caught by a second agent, none by me.
- **A known failure, pushed.** A bass that dropped the master 0.5 to 1.5 dB after a stall failed two parts of the smoke now and then. I let a row go out red and put the fix after the APK. It was fixed two days later, first in the work package after the APK.
- **A check loosened.** A click test that failed once in about 24 runs now gets three tries. The record says it can hide a click on one turn in three.
- **An APK no phone has run.** It builds on every push. Installing it is still on my list.

**What I took from it:** the AI reports its own mistakes when the process makes it check. The guardrails were mine to ask for. What got through was what only I can check: by ear, on the phone, and I fell behind.
