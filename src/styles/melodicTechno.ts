import type { StyleDef } from "../music/data.ts";

/** Melodic techno: minor chords two bars each, rolling bass, a held pad chord, a running arp and a saw lead. */
export default {
  order: 2,
  name: "Melodic techno",
  family: "techno",
  bpm: 123,
  top: true,
  key: "A",
  mood: "minor",
  // F2 (spec 10.3's Drums, 10.5): Thump or Techno, offbeat hat: a firm kick with some click;
  // Root tunes the kick to the song's key.
  patches: {
    drums: { patch: "punchy", kick: { kickPunch: 0.6, kickClick: 0.3, kickRoot: 1 } },
    bass: "pluckBass",
    synth: "padSwell",
    layer1: "bell",
    layer2: "sawLead",
  },
  mix: { sweep: 0, pump: 0.55, saturation: 0.1 },
  // P6: the saw lead rolls in sixteenths with slides and accents; the arp layer, switched to Lead, plays a high hook.
  leads: {
    layer1: { style: "hook", phrase: 2, register: 0.7, range: 0.3, noteLength: 0.35 },
    layer2: { style: "phrase", phrase: 8, density: 0.7, shape: "arch", range: 0.35, register: 0.5, noteLength: 0.4, slide: 0.2, accent: 0.35, repeats: 0.08 },
  },
  // F4 (spec 10.3, docs/reviews/F4-after.md): Phrase over 8 bars, minor, climbing to one peak.
  lead: {
    style: "phrase",
    cells: ["melodicTechno"],
    phrase: 8,
    changeBars: 8,
    bands: { steps: [0.6, 1], chordTones: [0.6, 1], barReuse: [0.4, 0.6], range: [4, 12], rest: [0.15, 0.5] },
  },
  // M5 (MELODY-SPEC 5, 7): version 4's profile, read only by version 4. A two-bar motif of 5 to 8 pitches: A, A′
  // (sequence up), A, B (fragment, then the cadence); arch, one peak; weak passing and neighbour figures, one accented
  // allowed; open on the fifth at bar 4, closed on the root at bar 8. cadencePair's band is the share of the 8 seeds.
  melody: {
    motifBars: 2,
    pitches: [5, 8],
    // N3: B is mostly `fragment` (section 5), `answer` a quarter of the time (4.5 allows it), so Variation is audible.
    moves: { sequence: 1, fragment: 3, answer: 1 },
    contours: { arch: 1 },
    peak: "once",
    figures: { passing: 1, neighbour: 1, anticipation: 0 },
    accented: true,
    closed: "root",
    bands4: {
      motifRhythm: [0.6, 0.95], motifShape: [0.6, 0.95], distinct: [6, 10], nctShare: [0.2, 0.45], nctResolved: [0.85, 1], nctStrong: [0, 0.34],
      density: [3.5, 5.5], syncopation: [0.05, 0.4], endLong: [1, 4], peakCount: [1, 2], peakAt: [0.4, 0.9], cadencePair: [0.75, 1],
    },
  },
  // P9: the chords phased and echoed, the lead in dotted eighths, the pad chorused.
  fx: {
    drums: [{ effect: "gate" }, { effect: "echo" }],
    bass: [{ effect: "fuzz" }, { effect: "chorus" }],
    synth: [{ effect: "phaser", on: true, knobs: [0.6, 0.85, 0.6] }, { effect: "echo", on: true, knobs: [0.35, 0.4, 0.45] }],
    layer1: [{ effect: "echo", on: true, knobs: [0.35, 0.4, 0.5] }, { effect: "flanger" }],
    layer2: [{ effect: "chorus", on: true }, { effect: "pan" }],
  },
  // P10 (spec 8.9): a long build, the lead climbing, the arp doubled wide.
  drop: {
    build: 8,
    parts: { sweep: "high", roll: true, riser: true, reverb: true, climb: true, hatsOut: false, kickOut: true },
    cliff: "gap",
    cliffLength: "beat",
    impact: { sweep: true, sub: true, burst: false },
    layers: { synth: 0.8, bass: 0.5, drums: 0.6, leads: 0.9 },
    width: 0.9,
    pump: 0.15,
    wind: 4,
    bloom: false,
  },
  sections: [
    {
      name: "Intro",
      on: ["drums", "bass", "layer1"],
      chords: [[0, 2], [5, 2], [3, 2], [4, 2]],
      beat: "thump",
      bass: "rolling",
      synth: "sustained",
      layer1: { mode: "arp", arp: { direction: "up", rate: 1, octaves: 2, gate: 0.5 } },
      layer2: { mode: "generative" },
    },
    {
      name: "Groove",
      on: ["drums", "bass", "synth", "layer1", "layer2"],
      chords: [[0, 2], [5, 2], [3, 2], [4, 2]],
      // F4 (spec 10.3's Drums: Thump or Techno, offbeat hat): Techno, its open hat on every offbeat; was Progressive.
      beat: "techno",
      bass: "rolling",
      synth: "sustained",
      layer1: { mode: "arp", arp: { direction: "up", rate: 1, octaves: 2, gate: 0.5 } },
      layer2: { mode: "generative", gen: { lock: 0.9, tension: 0.4, density: 0.55 } },
    },
    {
      name: "Break",
      on: ["synth", "layer1"],
      chords: [[5, 2], [3, 2], [0, 2], [4, 2]],
      beat: "techno",
      bass: "long",
      synth: "sustained",
      layer1: { mode: "arp", arp: { direction: "updown", rate: 2, octaves: 3, gate: 0.7 } },
      layer2: { mode: "generative" },
    },
    {
      name: "Outro",
      on: ["drums", "bass", "layer1"],
      chords: [[0, 2], [5, 2]],
      beat: "techno",
      bass: "rolling",
      synth: "sustained",
      layer1: { mode: "arp", arp: { direction: "up", rate: 1, octaves: 1, gate: 0.5 } },
      layer2: { mode: "generative" },
    },
  ],
} satisfies StyleDef;
