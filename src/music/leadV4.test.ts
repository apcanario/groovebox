/**
 * Row M4 (MELODY-SPEC 3.1, 4.8 to 4.10): lead version 4 wired in. A lead accepts 4 and plans with planMotifPhrase,
 * Lock changes one thing at a time on stream 6000 plus the loop (leadMotifLock.ts), leadProfile at version 4 carries
 * the melody block, every knob of spec 8.5 is audible on the generic profiles. Nothing stores 4: a new jam and every
 * vibe song store 3.
 */
import { describe, expect, it } from "vitest";
import { buildChord } from "./chords.ts";
import { LEAD_SHAPES, PHRASE_BARS, nextSeed, type LeadParams } from "./lead.ts";
import { leadKnobs, lineBreaks, lineDiff, type Line } from "./leadKit.ts";
import { GENERIC_MELODY, planMotifPhrase, type MotifPhrase } from "./leadMotif.ts";
import { changeMotifOne, lockChangeMotif, LOCK_STREAM, peakUnits, unresolvedFigures } from "./leadMotifLock.ts";
import { LEAD_VERSION, LEAD_VERSIONS, changeLoops, leadProfile, plannedBars, type PlannedStyle } from "./leadPlanned.ts";
import { PRINT_BASE, playLead, type Playback, type PlayedNote } from "./leadPrint.ts";
import { auditVibe } from "./leadAudit.ts";
import { Lead } from "./leadStyles.ts";
import { createRng, deriveSeed } from "./random.ts";
import { scalePitchClasses } from "./scales.ts";
import { STYLES, STYLE_IDS, TOP_IDS, vibeSong } from "./styles.ts";
import { Sequencer } from "../engine/sequencer.ts";
import { SAVED_LEAD_VERSIONS, parseSong, serializeSong, validateSong } from "../engine/song.ts";
import { Library, MemoryKv } from "../store/library.ts";
import type { MelodyDef } from "./data.ts";

const PLANNED: PlannedStyle[] = ["hook", "phrase", "roll", "drift"];
const BASE: LeadParams = { ...PRINT_BASE, variation: 0.5 };
const SONG: Playback = { key: "A", mood: "house", degrees: [0, 5, 3, 4] };
const SEEDS = [1, 77, 1234, 90210];
const SEEDS64 = [...SEEDS, ...Array.from({ length: 60 }, (_, i) => 3001 + i * 7919)];
const V4 = { version: 4 };
const play = (p: LeadParams, bars: number, song: Playback = SONG, vibe?: string): PlayedNote[] => playLead(p, bars, song, { ...V4, vibe });
const full = (ns: PlayedNote[]): string =>
  ns.map((n) => `${n.at}:${n.midi}:${n.vel.toFixed(4)}:${n.len.toFixed(4)}:${n.accent ?? ""}:${n.repeat ?? ""}:${n.glideFrom ?? ""}`).join(" ");
const scale = scalePitchClasses(SONG.key, SONG.mood);
const tonesAt = (song: Playback, step: number) => buildChord(song.key, song.mood, song.degrees[Math.floor(step / 16) % song.degrees.length]).tones;

function loopLine(ns: PlayedNote[], steps: number, l: number): Line {
  return { steps, notes: ns.filter((n) => Math.floor(n.at / steps) === l).map((n) => ({ at: n.at % steps, len: Math.round(n.len), accent: false, midi: n.midi })) };
}

/** A version 4 phrase on the generic profile of a style, over chords that come round with it. */
function plan4(style: PlannedStyle, seed: number, over: Partial<LeadParams> = {}): { ph: MotifPhrase; song: Playback } {
  const k = leadKnobs({ ...BASE, style, ...over });
  const profile = leadProfile(undefined, style, undefined, undefined, 4);
  const steps = 16 * plannedBars(k, profile);
  const song = { ...SONG, degrees: SONG.degrees.slice(0, Math.max(1, steps / 16)) };
  const ph = planMotifPhrase(k, profile, { scale, tonic: scale[0], chordAt: (s) => tonesAt(song, s) }, seed);
  return { ph, song };
}

/** One onset change as lineDiff counts it: one added or dropped (split, merge), or one moved (displace: one out, one in). */
const oneChange = (d: { notes: number; onsets: number; ending: number }): boolean =>
  (d.notes === 1 && d.onsets === 0 && d.ending === 0) || (d.notes === 0 && d.ending === 0 && (d.onsets === 1 || d.onsets === 2)) || (d.notes === 0 && d.onsets === 0 && d.ending === 1);

describe("lead version 4 on the song (M4, MELODY-SPEC 4.9)", () => {
  it("LEAD_VERSIONS holds 4; a new jam and every vibe song still store 3", async () => {
    expect([...LEAD_VERSIONS]).toEqual([1, 2, 3, 4]);
    expect(LEAD_VERSION).toBe(3);
    for (const id of STYLE_IDS) expect(vibeSong(id)!.leadVersion, id).toBe(TOP_IDS.includes(id) ? 3 : undefined);
    const lib = new Library(new MemoryKv());
    expect((await lib.fresh()).doc.leadVersion).toBe(3);
  });

  it("a lead accepts 4 where its caller plays LEAD_VERSIONS; the sequencer plays a song storing 4 on version 4", () => {
    expect(new Lead(1, 0, { version: 4, versions: LEAD_VERSIONS }).leadVersion).toBe(4);
    const lead = new Lead(1, 0, { version: 4, versions: LEAD_VERSIONS });
    lead.reset();
    expect(lead.leadVersion).toBe(4);
    const song = vibeSong("deepHouse")!;
    const notes = (v: 3 | 4): string[] => {
      const seq = new Sequencer({ ...song, leadVersion: v });
      seq.switchSection(1);
      seq.start();
      const out: string[] = [];
      for (let i = 0; i < 16 * 16; i++) for (const e of seq.next().events) if (e.inst === "layer1" && e.mode === "generative") out.push(`${i}:${e.notes.join(",")}`);
      return out;
    };
    const v4 = notes(4);
    expect(v4.length).toBeGreaterThan(8);
    expect(v4).not.toEqual(notes(3));
  });

  it("a song storing 5 is refused", () => {
    const s = vibeSong("deepHouse")!;
    expect(validateSong({ ...s, leadVersion: 5 }).some((e) => e.startsWith("leadVersion"))).toBe(true);
    expect(validateSong({ ...s, leadVersion: 3 })).toEqual([]);
  });

  // Unmet (M4, Carried): leadV2.test.ts line 271, which M4 keeps unedited, asserts validateSong refuses a song storing
  // 4 ("leadVersion: one of 1, 2, 3"), so a saved song keeps SAVED_LEAD_VERSIONS (1 to 3) and a song storing 4 does
  // not validate or load. Goes red when it does.
  it.fails("a song storing 4 validates and survives a save and a load", () => {
    const s = vibeSong("deepHouse")!;
    expect(SAVED_LEAD_VERSIONS).toContain(4);
    expect(validateSong({ ...s, leadVersion: 4 })).toEqual([]);
    expect(parseSong(serializeSong({ ...s, leadVersion: 4 })).leadVersion).toBe(4);
  });

  it("leadProfile at version 4 reads the vibe's melody block, else GENERIC_MELODY; below 4 there is none", () => {
    for (const style of PLANNED) {
      expect(leadProfile(undefined, style, undefined, undefined, 4).melody).toBe(GENERIC_MELODY[style]);
      expect(leadProfile(undefined, style, undefined, undefined, 3).melody).toBeUndefined();
    }
    const def = STYLES.deepTechno.lead!;
    const own: MelodyDef = { ...GENERIC_MELODY.hook, pitches: [3, 4] };
    expect(leadProfile("deepTechno", def.style, undefined, def, 4, own).melody).toBe(own);
    // A lead in another style than the profile's plays the generic block.
    expect(leadProfile("deepTechno", "drift", undefined, def, 4, own).melody).toBe(GENERIC_MELODY.drift);
    // The rest of the profile is version 3's.
    const { melody: _m, ...rest } = leadProfile("deepTechno", def.style, undefined, def, 4, own);
    expect(rest).toEqual(leadProfile("deepTechno", def.style, undefined, def, 3));
  });

  it('melody "v3" plays version 3\'s planner, note for note', () => {
    const def = STYLES.drone;
    const was = def.melody;
    try {
      def.melody = "v3";
      const gen = { ...BASE, style: def.lead!.style, seed: 99 };
      expect(full(play(gen, 32, SONG, "drone"))).toEqual(full(playLead(gen, 32, SONG, { version: 3, vibe: "drone" })));
      def.melody = GENERIC_MELODY.drift;
      expect(full(play(gen, 32, SONG, "drone"))).not.toEqual(full(playLead(gen, 32, SONG, { version: 3, vibe: "drone" })));
    } finally {
      if (was === undefined) delete def.melody;
      else def.melody = was;
    }
  });

  it("the audit takes version 4", () => {
    const v3 = auditVibe("deepHouse", 2, { version: 3 });
    const v4 = auditVibe("deepHouse", 2, { version: 4 });
    expect(v4.notes.every((n) => n > 0)).toBe(true);
    expect(JSON.stringify(v4.measures)).not.toEqual(JSON.stringify(v3.measures));
  });

  it("plays planMotifPhrase's line at version 4", () => {
    for (const style of PLANNED)
      for (const seed of SEEDS) {
        const { ph, song } = plan4(style, seed, { lock: 1 });
        const ns = play({ ...BASE, style, seed, lock: 1, slide: 0, repeats: 0 }, ph.line.steps / 16, song);
        expect(
          ns.map((n) => `${n.at}:${n.midi}`),
          `${style} ${seed}`,
        ).toEqual(ph.line.notes.map((n) => `${n.at}:${n.midi}`));
      }
  });
});

const KNOBS: [keyof LeadParams, unknown, unknown][] = [
  ["density", 0, 1],
  ["lock", 0, 1],
  ["shape", LEAD_SHAPES[0], LEAD_SHAPES[LEAD_SHAPES.length - 1]],
  ["range", 0, 1],
  ["register", 0, 1],
  ["tension", 0, 1],
  ["noteLength", 0, 1],
  ["phrase", PHRASE_BARS[0], PHRASE_BARS[PHRASE_BARS.length - 1]],
  ["variation", 0, 1],
  ["repeats", 0, 1],
  ["slide", 0, 1],
  ["accent", 0, 1],
];

/**
 * Knob cases version 4 does not make audible on the four test seeds within the spec's rules (M4 report, Carried), each
 * `it.fails`, so it goes red once the knob is heard. Seeds of 64 (the four below and 3001 + i x 7919, i < 60) where the
 * minimum and maximum play the same 32 bars, measured at M4:
 * - Hook, Shape: 64 of 64. Hook's units hold one height (spec 8.5) and 4.6 leans the motif's walk only at U = 1; the
 *   lean at every U (MELODY-SPEC 5, "inside the motif") turns M3's Hook `it.fails` green, which M4 may not edit.
 * - Hook, Tension: 40 of 64 (test seeds 77, 1234). Figures fall only on a weak onset before a tone (4.2 step 4), with
 *   GENERIC_MELODY.hook's chances; Hook allows no accented figure.
 * - Hook, Variation: 13 of 64 (1, 77, 90210): the last unit's `tail` (and `displace`) redraws to the same notes.
 * - Roll, Tension: 25 of 64 (90210). Roll, Variation: 13 of 64 (90210): `sequence` of the last unit clamps to the same notes.
 * - Drift, Busy: 30 of 64 (1, 77, 1234): its cells hold one or two long notes, which busyCell leaves as they are.
 * - Drift, Tension: 64 of 64. A Drift unit has no weak onset between two tones, and the held-over tone that steps down
 *   (4.5, Drift) is not built.
 * - Drift, Variation: 41 of 64 (1).
 * Other cases off the test seeds (not marked): Hook Range 1, Phrase Shape 14, Tension 1, Variation 3, Drift Shape 11,
 * Range 28 of 64.
 */
const UNMET = new Set<string>(["hook:tension", "roll:tension", "drift:density", "drift:tension"]);

describe("every knob is audible on version 4's generic profiles (spec 8.5, MELODY-SPEC 4.10)", () => {
  for (const style of PLANNED)
    for (const [key, min, max] of KNOBS) {
      const name = `${style}, ${key === "density" ? "Busy" : key}: its minimum and maximum give different notes`;
      const body = () => {
        const p: LeadParams = { ...BASE, style };
        for (const seed of SEEDS) expect(full(play({ ...p, seed, [key]: min }, 32)), `seed ${seed}`).not.toEqual(full(play({ ...p, seed, [key]: max }, 32)));
      };
      if (UNMET.has(`${style}:${key}`)) it.fails(name, body);
      else it(name, body);
    }
});

describe("Lock on version 4 (MELODY-SPEC 4.8)", () => {
  for (const style of PLANNED)
    describe(style, () => {
      const p: LeadParams = { ...BASE, style, slide: 0, repeats: 0 };
      const steps = 16 * plannedBars(leadKnobs(p));
      const LOOP: Playback = { ...SONG, degrees: SONG.degrees.slice(0, steps / 16) };

      it("frozen, a phrase loops unchanged over 8 loops", () => {
        for (const seed of SEEDS) {
          const ns = play({ ...p, seed, lock: 1 }, (8 * steps) / 16, LOOP);
          for (let l = 1; l < 8; l++) expect(lineDiff(loopLine(ns, steps, 0), loopLine(ns, steps, l)), `seed ${seed} loop ${l}`).toEqual({ notes: 0, onsets: 0, ending: 0 });
        }
      });

      it("at Lock 0 exactly one note, one onset or the ending differs at each change point", () => {
        for (const seed of SEEDS) {
          const ns = play({ ...p, seed, lock: 0 }, (9 * steps) / 16, LOOP);
          for (let l = 1; l < 9; l++) {
            const d = lineDiff(loopLine(ns, steps, l - 1), loopLine(ns, steps, l));
            expect(oneChange(d), `seed ${seed} loop ${l}: ${JSON.stringify(d)}`).toBe(true);
          }
        }
      });

      it("with two or more units the first unit is note for note the same after 16 change points at Lock 0", () => {
        let checked = 0;
        for (const seed of [...SEEDS, 3, 4, 5, 6]) {
          const { ph } = plan4(style, seed, { lock: 0 });
          if (!ph.plan || ph.plan.units < 2) continue;
          const us = ph.plan.unitSteps;
          const first = (l: Line) => l.notes.filter((n) => n.at < us);
          let line = ph.line;
          let changed = 0;
          for (let loop = 1; loop <= 16; loop++) {
            const next = lockChangeMotif(line, { plan: ph.plan, ctx: ph.ctx }, 0, seed, loop);
            if (next !== line) changed++;
            line = next;
          }
          expect(changed, `seed ${seed}`).toBe(16);
          expect(first(line), `seed ${seed}`).toEqual(first(ph.line));
          checked++;
        }
        expect(checked).toBeGreaterThan(0);
      });

      it("after a Lock change every figure is still resolved, the peak sounds in one unit (Phrase) or no more units, no rule breaks more", () => {
        // At the default Tension and at 0.5 and 1, where the plans hold figures, 64 seeds, 16 change points at Lock 0.
        let figured = 0;
        for (const tension of [BASE.tension, 0.5, 1])
        for (const seed of SEEDS64) {
          const { ph, song } = plan4(style, seed, { tension });
          if (!ph.plan) continue;
          const input = { plan: ph.plan, ctx: ph.ctx };
          const unres = unresolvedFigures(ph.line, ph.ctx);
          const peaks = peakUnits(ph.line, ph.plan.unitSteps);
          const once = GENERIC_MELODY[style].peak === "once" && ph.plan.units >= 2 && peaks === 1;
          const pc = (m: number) => ((m % 12) + 12) % 12;
          if (ph.line.notes.some((n) => !tonesAt(song, n.at).map(pc).includes(pc(n.midi)))) figured++;
          let line = ph.line;
          for (let loop = 1; loop <= 16; loop++) {
            line = lockChangeMotif(line, input, 0, seed, loop);
            expect(unresolvedFigures(line, ph.ctx), `T${tension} seed ${seed} loop ${loop}`).toBeLessThanOrEqual(unres);
            if (once) expect(peakUnits(line, ph.plan.unitSteps), `T${tension} seed ${seed} loop ${loop}`).toBe(1);
            expect(peakUnits(line, ph.plan.unitSteps), `seed ${seed} loop ${loop}`).toBeLessThanOrEqual(peaks);
            const b = lineBreaks(line, ph.ctx);
            const a = lineBreaks(ph.line, ph.ctx);
            for (const k of Object.keys(a) as (keyof typeof a)[]) expect(b[k], `${k} seed ${seed} loop ${loop}`).toBeLessThanOrEqual(a[k]);
          }
        }
        expect(figured, "plans holding a non-chord tone").toBeGreaterThan(0);
      });

      it("clones and a rewind keep a version 4 lead's line", () => {
        const sc = scalePitchClasses(LOOP.key, LOOP.mood);
        const ctx = (i: number) => ({ chordTones: tonesAt(LOOP, i), scale: sc, ahead: (d: number) => tonesAt(LOOP, i + d) });
        const q = { ...p, seed: 42, lock: 0 };
        const lead = new Lead(42, 0, { ...V4, versions: LEAD_VERSIONS });
        for (let i = 0; i < 3 * steps + 5; i++) lead.step(i % 16, q, ctx(i));
        const copy = lead.clone();
        for (let i = 3 * steps + 5; i < 6 * steps; i++) expect(copy.step(i % 16, q, ctx(i)), `step ${i}`).toEqual(lead.step(i % 16, q, ctx(i)));
        // Rewound at a phrase's top: the phrase as Lock left it, frozen from there.
        const frozen = { ...q, lock: 1 };
        const before: (number | null)[] = [];
        const probe = lead.clone();
        for (let i = 0; i < steps; i++) before.push(probe.step(i % 16, frozen, ctx(6 * steps + i))?.midi ?? null);
        lead.rewind();
        const after: (number | null)[] = [];
        for (let i = 0; i < steps; i++) after.push(lead.step(i % 16, frozen, ctx(i))?.midi ?? null);
        expect(after).toEqual(before);
      });

      it("New idea gives a new motif", () => {
        for (const seed of SEEDS) {
          const a = plan4(style, seed).ph.plan!;
          const b = plan4(style, nextSeed(seed)).ph.plan!;
          expect(JSON.stringify(b.motif.notes), `seed ${seed}`).not.toEqual(JSON.stringify(a.motif.notes));
        }
      });
    });

  it("draws from stream 6000 plus the loop, and leaves the line unchanged when Lock does not let it change", () => {
    const { ph } = plan4("phrase", 1234);
    const input = { plan: ph.plan!, ctx: ph.ctx };
    for (let loop = 1; loop <= 8; loop++) {
      const rng = createRng(deriveSeed(1234, LOCK_STREAM + loop));
      rng.next(); // mayChange at Lock 0 always lets it
      expect(lockChangeMotif(ph.line, input, 0, 1234, loop)).toEqual(changeMotifOne(ph.line, input, rng).line);
      expect(lockChangeMotif(ph.line, input, 1, 1234, loop)).toBe(ph.line);
    }
  });

  it("a profile's changes and changeBars are honoured as in version 3 (Deep techno: one note every 8 bars)", () => {
    const def = STYLES.deepTechno.lead!;
    const gen = { ...BASE, style: def.style, phrase: def.phrase, lock: 0, slide: 0, repeats: 0 };
    const profile = leadProfile("deepTechno", def.style, undefined, def, 4);
    const steps = 16 * plannedBars(leadKnobs(gen), profile);
    const every = changeLoops(profile, steps / 16);
    expect(every).toBe(2);
    const LOOP: Playback = { ...SONG, degrees: SONG.degrees.slice(0, steps / 16) };
    for (const seed of SEEDS) {
      const ns = playLead({ ...gen, seed }, (9 * steps) / 16, LOOP, { version: 4, vibe: "deepTechno" });
      let points = 0;
      for (let l = 1; l < 9; l++) {
        const d = lineDiff(loopLine(ns, steps, l - 1), loopLine(ns, steps, l));
        if (l % every !== 0) expect(d, `seed ${seed} loop ${l}`).toEqual({ notes: 0, onsets: 0, ending: 0 });
        else {
          expect(d, `seed ${seed} loop ${l}`).toEqual({ notes: 1, onsets: 0, ending: 0 });
          points++;
        }
      }
      expect(points).toBe(4);
    }
  });
});

