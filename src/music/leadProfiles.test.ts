/**
 * F3 slice d and F4 slices a and b (spec 10.3): the lead profiles of Deep techno, Deep house, Ambient and Drum and bass
 * (F3), of Melodic techno, Minimal techno, Dub techno, Progressive and 2-step (F4a), and of Breakbeat, Lo-fi, Drone,
 * Downtempo and Synthwave (F4b), in their style files.
 * Each vibe's lead (the audit's: the Groove's lead layer, or Layer 1 switched to Lead) plays its profile's style; 8
 * seeds' phrases sit inside the profile's bands on the new planner and not on the old one; every knob is audible under
 * the profile; a phrase loops until Lock lets one thing change, then exactly one note, onset or ending differs.
 * docs/reviews/F3-bands.md and docs/reviews/F4-after.md say why each band is where it is. The new planner is
 * LEAD_VERSION (3); for F3's four it plays what version 2 played (tested below).
 */
import { describe, expect, it } from "vitest";
import { CELL_LIST } from "./cells.ts";
import type { Band, LeadProfileDef } from "./data.ts";
import { LEAD_SHAPES, PHRASE_BARS, type LeadParams, type PhraseBars } from "./lead.ts";
import { AUDIT_SEEDS, auditLead, auditVibe } from "./leadAudit.ts";
import { BIG_LEAPS, leadKnobs, lineDiff, type Line } from "./leadKit.ts";
import { MEASURES, scaleHeight, type LeadMeasures } from "./leadMeasure.ts";
import { F3_PROFILED, LEAD_VERSION, chainCells, chainPick, changeLoops, leadProfile, plannedBars, profileCells, profileFrom } from "./leadPlanned.ts";
import { playLead, type Playback, type PlayedNote } from "./leadPrint.ts";
import { phraseBars } from "./leadStyles.ts";
import { NOTE_NAMES, scalePitchClasses } from "./scales.ts";
import { STYLES, TOP_IDS } from "./styles.ts";

const VIBES = ["deepTechno", "deepHouse", "ambient", "drumAndBass", "melodicTechno", "minimalTechno", "dubTechno", "progressive", "twoStep", "breakbeat", "loFi", "drone", "downtempo", "synthwave", "signature"] as const;
/** The new planner. */
const V = LEAD_VERSION;
const profileOf = (id: string): LeadProfileDef => STYLES[id].lead!;

/** The bands a phrase's measures break: none when it sits inside them all. A banded measure that is undefined breaks it. */
function outside(m: LeadMeasures, bands: LeadProfileDef["bands"]): string[] {
  const out: string[] = [];
  for (const k of MEASURES) {
    const b: Band | undefined = bands[k];
    if (!b) continue;
    const x = m[k];
    if (x === null || x < b[0] - 1e-9 || x > b[1] + 1e-9) out.push(`${k} ${x === null ? "none" : x.toFixed(2)} not in ${b[0]}..${b[1]}`);
  }
  return out;
}

const full = (ns: PlayedNote[]): string => ns.map((n) => `${n.at}:${n.midi}:${n.vel.toFixed(4)}:${n.len.toFixed(4)}:${n.accent ?? ""}:${n.repeat ?? ""}:${n.glideFrom ?? ""}`).join(" ");
const pc = (m: number) => ((m % 12) + 12) % 12;

/** The vibe's lead and its song, with chords cut to the phrase so every loop sits on the same chords. */
function looped(id: string): { gen: LeadParams; song: Playback; loop: Playback; steps: number } {
  const { gen, song } = auditLead(id);
  const steps = 16 * phraseBars(gen);
  return { gen, song, loop: { ...song, degrees: song.degrees.slice(0, steps / 16) }, steps };
}

function loopLine(ns: PlayedNote[], steps: number, l: number): Line {
  return { steps, notes: ns.filter((n) => Math.floor(n.at / steps) === l).map((n) => ({ at: n.at % steps, len: Math.round(n.len), accent: false, midi: n.midi })) };
}

describe("lead profiles (F3 slice d, F4 slices a and b, spec 10.3)", () => {
  for (const id of VIBES)
    describe(id, () => {
      const lp = profileOf(id);

      it("its style file's lead plays the profile's style, at the profile's phrase length, from at least six of its cells", () => {
        expect(lp).toBeDefined();
        const { gen } = auditLead(id);
        const k = leadKnobs(gen);
        expect(k.style).toBe(lp.style);
        expect(k.phrase).toBe(lp.phrase);
        expect(profileCells(lp).length).toBeGreaterThanOrEqual(6);
        const prof = leadProfile(id, lp.style, CELL_LIST, lp);
        expect(prof.cells.every((c) => c.styles.includes(lp.style) && c.vibes.some((v) => lp.cells.includes(v)))).toBe(true);
        // In another style the vibe plays that style's generic profile.
        for (const s of (["hook", "phrase", "roll", "drift"] as const).filter((s) => s !== lp.style)) expect(leadProfile(id, s, CELL_LIST, lp).style).toBe(s);
      });

      it(`${AUDIT_SEEDS} seeds' phrases sit inside the profile's bands on the new planner`, () => {
        const a = auditVibe(id, AUDIT_SEEDS, { version: V });
        expect(a.measures.length).toBe(AUDIT_SEEDS);
        a.measures.forEach((m, i) => expect(outside(m, lp.bands), `${id} seed ${a.seeds[i]}`).toEqual([]));
      });

      it("the last of four loops' change points still sits inside the bands, at the style file's Lock (F3 review M2)", () => {
        const every = changeLoops(profileFrom(lp), phraseBars(auditLead(id).gen));
        const a = auditVibe(id, AUDIT_SEEDS, { version: V, loop: 4 * every });
        expect(a.measures.length).toBe(AUDIT_SEEDS);
        a.measures.forEach((m, i) => expect(outside(m, lp.bands), `${id} seed ${a.seeds[i]} loop ${4 * every}`).toEqual([]));
      });

      it("over chords twice the phrase at Lock 0, each run of chords changes exactly one thing at each of its own change points (F3 review S1, M1)", () => {
        const { gen, song } = auditLead(id);
        // Deep techno changes a note only; a one-bar line may hold no note it can change (its only note is the
        // ending, or every note is a strong onset on the one pool note in the chord), so Phrase 1 is left out for it.
        const phrases: PhraseBars[] = id === "deepTechno" ? [2, 4, 8] : [1, 2, 4, 8];
        for (const phrase of phrases) {
          const g: LeadParams = { ...gen, phrase, lock: 0, slide: 0, repeats: 0 };
          const steps = 16 * phraseBars(g);
          const bars = steps / 16;
          const first = Array.from({ length: bars }, (_, i) => song.degrees[i % song.degrees.length]);
          const degrees = [...first, ...first.map((d) => (d + 2) % 7)];
          const every = changeLoops(profileFrom(lp), bars);
          const visits = 1 + 3 * every;
          for (const seed of [gen.seed, 1, 2, 3, 4, 5, 6, 7]) {
            const ns = playLead({ ...g, seed }, 2 * visits * bars, { ...song, degrees }, { version: V, vibe: id });
            const perRun = [0, 0];
            for (let l = 2; l < 2 * visits; l++) {
              const d = lineDiff(loopLine(ns, steps, l - 2), loopLine(ns, steps, l));
              const total = d.notes + d.onsets + d.ending;
              expect(total, `phrase ${phrase} seed ${seed} loop ${l}`).toBe(Math.floor(l / 2) % every === 0 ? 1 : 0);
              perRun[l % 2] += total;
            }
            expect(perRun, `phrase ${phrase} seed ${seed}`).toEqual([3, 3]);
          }
        }
      });

      it("the old planner (lead version 1) breaks at least one band on the same seeds", () => {
        const a = auditVibe(id, AUDIT_SEEDS, { version: 1 });
        const broken = a.measures.flatMap((m) => outside(m, lp.bands));
        expect(broken.length, id).toBeGreaterThan(0);
      });

      it("every band can fail: each lies inside what its measure can read, and is narrower than it", () => {
        for (const [m, b] of Object.entries(lp.bands) as [string, Band][]) {
          const span = m === "range" ? 21 : 1;
          expect(b[0] >= 0 && b[1] <= span, `${m}`).toBe(true);
          expect(b[0] > 0 || b[1] < span, `${m} ${b}`).toBe(true);
        }
        // Ambient's unequal cells and Drone's held tones are checked by their own measures, with no bar-repeat band.
        if (id === "ambient" || id === "drone") expect(lp.bands.barReuse).toBeUndefined();
        else expect(lp.bands.barReuse).toBeDefined();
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
      for (const [key, min, max] of KNOBS)
        it(`under the profile, ${key === "density" ? "Busy" : key}: its minimum and maximum give different notes (spec 8.5)`, () => {
          const { gen, song } = auditLead(id);
          for (const seed of [gen.seed, 77, 1234, 90210]) {
            const at = (v: unknown) => full(playLead({ ...gen, seed, [key]: v }, 32, song, { version: V, vibe: id }));
            expect(at(min), `seed ${seed}`).not.toEqual(at(max));
          }
        });

      it("loops unchanged while Lock is frozen", () => {
        const { gen, loop, steps } = looped(id);
        for (const seed of [gen.seed, 3, 4, 5]) {
          const ns = playLead({ ...gen, seed, lock: 1, slide: 0 }, (6 * steps) / 16, loop, { version: V, vibe: id });
          for (let l = 1; l < 6; l++) expect(lineDiff(loopLine(ns, steps, 0), loopLine(ns, steps, l)), `seed ${seed} loop ${l}`).toEqual({ notes: 0, onsets: 0, ending: 0 });
        }
      });

      it("when Lock lets it, exactly one note, onset or ending changes, only at the profile's change points", () => {
        const { gen, loop, steps } = looped(id);
        const every = changeLoops(profileFrom(lp), steps / 16);
        expect(every * (steps / 16)).toBe(Math.max(steps / 16, lp.changeBars));
        for (const seed of [gen.seed, 3, 4, 5, 6, 7]) {
          const loops = 1 + 4 * every;
          const ns = playLead({ ...gen, seed, lock: 0, slide: 0, repeats: 0 }, (loops * steps) / 16, loop, { version: V, vibe: id });
          for (let l = 1; l < loops; l++) {
            const d = lineDiff(loopLine(ns, steps, l - 1), loopLine(ns, steps, l));
            const total = d.notes + d.onsets + d.ending;
            expect(total, `seed ${seed} loop ${l}`).toBe(l % every === 0 ? 1 : 0);
            if (lp.changes) {
              // Deep techno: a note, never an onset or the ending. Minimal techno: a note or the ending, never an onset.
              if (!lp.changes.includes("onset")) expect(d.onsets, `seed ${seed} loop ${l}`).toBe(0);
              if (!lp.changes.includes("ending")) expect(d.ending, `seed ${seed} loop ${l}`).toBe(0);
            }
          }
        }
      });
    });

  it("Deep techno: a one-bar hook of 2 to 4 notes a bar on root, flat third, fifth and flat seventh", () => {
    const { gen, song } = auditLead("deepTechno");
    const tonic = NOTE_NAMES.indexOf(STYLES.deepTechno.key);
    const pool = profileOf("deepTechno").pool!.map((p) => (p + tonic) % 12);
    expect(profileOf("deepTechno").pool).toEqual([0, 3, 7, 10]);
    expect(profileCells(profileOf("deepTechno")).every((c) => c.beats === 4)).toBe(true);
    for (const seed of auditVibe("deepTechno").seeds) {
      const bars = phraseBars(gen);
      const ns = playLead({ ...gen, seed }, bars, song, { version: V, vibe: "deepTechno" });
      for (const n of ns) expect(pool, `seed ${seed}`).toContain(pc(n.midi));
      // The ending's bar may hold fewer: its last note is longer, with rest after it.
      for (let b = 0; b < bars - 1; b++) {
        const inBar = ns.filter((n) => Math.floor(n.at / 16) === b).length;
        expect(inBar >= 2 && inBar <= 4, `seed ${seed} bar ${b}: ${inBar}`).toBe(true);
      }
    }
  });

  it("Deep house: a two-bar call and response in minor pentatonic, at least 40% rest", () => {
    const { gen, song } = auditLead("deepHouse");
    const tonic = NOTE_NAMES.indexOf(STYLES.deepHouse.key);
    expect(profileOf("deepHouse").pool).toEqual([0, 3, 5, 7, 10]);
    expect(profileOf("deepHouse").bands.rest![0]).toBeGreaterThanOrEqual(0.4);
    expect(profileCells(profileOf("deepHouse")).every((c) => c.beats === 8)).toBe(true);
    const pool = profileOf("deepHouse").pool!.map((p) => (p + tonic) % 12);
    for (const seed of auditVibe("deepHouse").seeds)
      for (const n of playLead({ ...gen, seed }, phraseBars(gen), song, { version: V, vibe: "deepHouse" })) expect(pool, `seed ${seed}`).toContain(pc(n.midi));
  });

  it("Ambient: two or three cells of unequal length (7, 11, 13 beats) laid end to end, drifting against the bar", () => {
    const cells = profileCells(profileOf("ambient"));
    expect(new Set(cells.map((c) => c.beats))).toEqual(new Set([7, 11, 13]));
    const steps = 16 * profileOf("ambient").phrase;
    const sizes = new Set<number>();
    for (const seed of [...auditVibe("ambient").seeds, ...Array.from({ length: 24 }, (_, i) => i + 1)]) {
      const picked = chainPick(cells, seed);
      sizes.add(picked.length);
      expect(picked.length === 2 || picked.length === 3, `seed ${seed}`).toBe(true);
      expect(new Set(picked.map((c) => c.beats)).size, `seed ${seed}`).toBe(picked.length);
      // The chain's cycle is not a whole number of bars, so its cells never fall back into step with the bar.
      expect(picked.reduce((a, c) => a + c.beats, 0) % 4, `seed ${seed}`).not.toBe(0);
      // As written (Busy 0.5), the onsets are the picked cells' own, laid end to end from the top.
      const want: number[] = [];
      for (let top = 0, i = 0; top < steps; i++) {
        const c = picked[i % picked.length];
        for (const o of c.onsets) if (top + o.at < steps) want.push(top + o.at);
        top += c.beats * 4;
      }
      expect(chainCells(cells, 0.5, steps, seed).map((o) => o.at), `seed ${seed}`).toEqual(want);
    }
    expect(sizes).toEqual(new Set([2, 3]));
  });

  it("Drum and bass: one leap of a sixth or an octave in each 8 bars, the move after it stepping back", () => {
    const { gen, song } = auditLead("drumAndBass");
    expect(profileOf("drumAndBass").phrase).toBe(8);
    for (const seed of [...auditVibe("drumAndBass").seeds, 1, 2, 3, 4]) {
      const ns = playLead({ ...gen, seed, lock: 1 }, 8, song, { version: V, vibe: "drumAndBass" });
      const bigs: number[] = [];
      for (let i = 1; i < ns.length; i++) if (BIG_LEAPS.includes(Math.abs(ns[i].midi - ns[i - 1].midi))) bigs.push(i);
      expect(bigs.length, `seed ${seed}`).toBe(1);
      const i = bigs[0];
      expect(i + 1 < ns.length, `seed ${seed}`).toBe(true);
      expect(Math.sign(ns[i + 1].midi - ns[i].midi), `seed ${seed}`).toBe(-Math.sign(ns[i].midi - ns[i - 1].midi));
      // No other move is wider than a fifth.
      for (let j = 1; j < ns.length; j++) if (j !== i) expect(Math.abs(ns[j].midi - ns[j - 1].midi), `seed ${seed} move ${j}`).toBeLessThanOrEqual(7);
    }
  });

  const firstPhrase = (id: string, seed: number): PlayedNote[] => {
    const { gen, song } = auditLead(id);
    return playLead({ ...gen, seed }, phraseBars(gen), song, { version: V, vibe: id });
  };

  it("Melodic techno: an 8-bar minor phrase whose highest note first sounds between bar 3 and bar 7 (climbing to one peak)", () => {
    expect(STYLES.melodicTechno.mood).toBe("minor");
    expect(profileOf("melodicTechno").phrase).toBe(8);
    for (const seed of auditVibe("melodicTechno").seeds) {
      const ns = firstPhrase("melodicTechno", seed);
      const top = Math.max(...ns.map((n) => n.midi));
      const at = ns.find((n) => n.midi === top)!.at;
      expect(at >= 32 && at < 112, `seed ${seed}: peak at ${at}`).toBe(true);
    }
  });

  it("Minimal techno: a hook of two or three short notes a bar on root, flat third and fifth, mostly rest", () => {
    const tonic = NOTE_NAMES.indexOf(STYLES.minimalTechno.key);
    const lp = profileOf("minimalTechno");
    expect(lp.pool).toEqual([0, 3, 7]);
    expect(lp.bands.rest![0]).toBeGreaterThanOrEqual(0.6);
    expect(profileCells(lp).every((c) => c.beats === 4 && c.onsets.length >= 2 && c.onsets.length <= 3 && c.onsets.every((o) => o.len <= 2))).toBe(true);
    const pool = lp.pool!.map((p) => (p + tonic) % 12);
    const { gen } = auditLead("minimalTechno");
    for (const seed of auditVibe("minimalTechno").seeds) {
      const ns = firstPhrase("minimalTechno", seed);
      for (const n of ns) expect(pool, `seed ${seed}`).toContain(pc(n.midi));
      for (let b = 0; b < phraseBars(gen) - 1; b++) {
        const inBar = ns.filter((n) => Math.floor(n.at / 16) === b).length;
        expect(inBar >= 2 && inBar <= 3, `seed ${seed} bar ${b}: ${inBar}`).toBe(true);
      }
    }
  });

  it("Dub techno: no section plays the Drift in Lead mode; switched to it, two half-bar notes in two bars, nothing sliding", () => {
    expect(auditLead("dubTechno").playing).toBe(false);
    const { gen } = auditLead("dubTechno");
    expect(gen.slide).toBe(0);
    expect(profileCells(profileOf("dubTechno")).every((c) => c.beats === 8 && c.onsets.length === 2 && c.onsets.every((o) => o.len === 8))).toBe(true);
    for (const seed of auditVibe("dubTechno").seeds) expect(firstPhrase("dubTechno", seed).every((n) => n.glideFrom === undefined), `seed ${seed}`).toBe(true);
  });

  it("Progressive: an 8-bar phrase that rises: its last two bars sit higher than its first two", () => {
    expect(profileOf("progressive").phrase).toBe(8);
    const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
    for (const seed of auditVibe("progressive").seeds) {
      const ns = firstPhrase("progressive", seed);
      const first = mean(ns.filter((n) => n.at < 32).map((n) => n.midi));
      const last = mean(ns.filter((n) => n.at >= 96).map((n) => n.midi));
      expect(last, `seed ${seed}`).toBeGreaterThan(first);
    }
  });

  it("2-step: short syncopated notes, most onsets off the beat, never the key's minor sixth (bright)", () => {
    const tonic = NOTE_NAMES.indexOf(STYLES.twoStep.key);
    expect(profileCells(profileOf("twoStep")).every((c) => c.onsets.every((o) => o.len <= 2))).toBe(true);
    for (const seed of auditVibe("twoStep").seeds) {
      const ns = firstPhrase("twoStep", seed);
      expect(ns.filter((n) => n.at % 4 !== 0).length / ns.length, `seed ${seed}`).toBeGreaterThanOrEqual(0.5);
      for (const n of ns) expect(pc(n.midi - tonic), `seed ${seed}`).not.toBe(8);
    }
  });

  it("Breakbeat: a pentatonic riff, a two-bar call and response: every note on the minor pentatonic, the answer's rhythm not the call's", () => {
    const tonic = NOTE_NAMES.indexOf(STYLES.breakbeat.key);
    const lp = profileOf("breakbeat");
    expect(lp.pool).toEqual([0, 3, 5, 7, 10]);
    const cells = profileCells(lp);
    for (const c of cells) {
      expect(c.beats, c.name).toBe(8);
      const bar = (b: number) => c.onsets.filter((o) => Math.floor(o.at / 16) === b).map((o) => o.at % 16).join(",");
      expect(bar(0).length > 0 && bar(1).length > 0, c.name).toBe(true);
      expect(bar(1), c.name).not.toBe(bar(0));
    }
    for (const seed of auditVibe("breakbeat").seeds) for (const n of firstPhrase("breakbeat", seed)) expect([0, 3, 5, 7, 10], `seed ${seed}`).toContain(pc(n.midi - tonic));
  });

  it("Lo-fi: lazy, behind the beat, pentatonic: most onsets a sixteenth or two after a beat, every note on the minor pentatonic", () => {
    const tonic = NOTE_NAMES.indexOf(STYLES.loFi.key);
    expect(profileOf("loFi").pool).toEqual([0, 3, 5, 7, 10]);
    for (const c of profileCells(profileOf("loFi"))) {
      expect(c.onsets.filter((o) => o.at % 4 === 1 || o.at % 4 === 2).length / c.onsets.length, c.name).toBeGreaterThanOrEqual(0.5);
      expect(c.onsets.some((o) => o.at % 16 === 0), `${c.name}: no onset on a bar's first beat`).toBe(false);
    }
    for (const seed of auditVibe("loFi").seeds) {
      const ns = firstPhrase("loFi", seed);
      expect(ns.filter((n) => n.at % 4 !== 0).length / ns.length, `seed ${seed}`).toBeGreaterThanOrEqual(0.5);
      for (const n of ns) expect([0, 3, 5, 7, 10], `seed ${seed}`).toContain(pc(n.midi - tonic));
    }
  });

  it("Downtempo: a 4-bar phrase with long gaps: at least 45% rest, and a gap of half a bar or more in every phrase", () => {
    const lp = profileOf("downtempo");
    expect(lp.phrase).toBe(4);
    expect(lp.bands.rest![0]).toBeGreaterThanOrEqual(0.45);
    for (const seed of auditVibe("downtempo").seeds) {
      const ns = firstPhrase("downtempo", seed);
      let gap = 0;
      for (let i = 1; i < ns.length; i++) gap = Math.max(gap, ns[i].at - (ns[i - 1].at + ns[i - 1].len));
      expect(gap, `seed ${seed}`).toBeGreaterThanOrEqual(8);
    }
  });

  it("Synthwave: a 4-bar Hook of eighth notes, heavy repetition: every cell note an eighth on the eighth grid, bars reusing the first's rhythm", () => {
    const lp = profileOf("synthwave");
    expect(lp.style).toBe("hook");
    expect(lp.phrase).toBe(4);
    expect(lp.bands.barReuse![0]).toBeGreaterThanOrEqual(0.66);
    for (const c of profileCells(lp)) expect(c.onsets.every((o) => o.at % 2 === 0 && o.len === 2), c.name).toBe(true);
    // Variation may split a note of the last bar in two (leadPlanned.ts vary), so the bars before it are held to the grid.
    for (const seed of auditVibe("synthwave").seeds) expect(firstPhrase("synthwave", seed).filter((n) => n.at < 48).every((n) => n.at % 2 === 0), `seed ${seed}`).toBe(true);
  });

  it("Drone: held tones from its pool, moving no more often than once a cell (two bars), every move in the first phrase a step", () => {
    const lp = profileOf("drone");
    const cells = profileCells(lp);
    // The profile's cells each hold one tone: a move can come no sooner than a cell after the last. The spacing is set by
    // the cells (no profile field says it; docs/reviews/F4.md S1), read from them here: 32 sixteenths, two bars.
    expect(cells.every((c) => c.beats === 8 && c.onsets.length === 1 && c.onsets[0].len >= 16)).toBe(true);
    const minMove = Math.min(...cells.map((c) => 4 * c.beats));
    expect(minMove).toBe(32);
    const tonic = NOTE_NAMES.indexOf(STYLES.drone.key);
    const scale = scalePitchClasses(STYLES.drone.key, STYLES.drone.mood);
    const { gen, song } = auditLead("drone");
    for (const seed of auditVibe("drone").seeds) {
      const ns = playLead({ ...gen, seed }, 4 * phraseBars(gen), song, { version: V, vibe: "drone" });
      const moves = ns.flatMap((n, i) => (i > 0 && n.midi !== ns[i - 1].midi ? [i] : []));
      expect(moves.length, `seed ${seed}`).toBeGreaterThan(0);
      for (let k = 1; k < moves.length; k++) expect(ns[moves[k]].at - ns[moves[k - 1]].at, `seed ${seed} move ${k}`).toBeGreaterThanOrEqual(minMove);
      // Inside the first phrase (over the Groove's first chord, as audited) every move is one scale step; over its
      // second chord (B flat) 6 of 8 seeds leap 2 to 4 scale steps over 64 bars; no pool, Register, Range or Tension
      // was found that keeps both chords to steps and the knob and Lock tests (docs/reviews/F4-after.md, Mismatches).
      const steps = 16 * phraseBars(gen);
      for (const i of moves.filter((i) => ns[i].at < steps))
        expect(Math.abs(scaleHeight(ns[i].midi, scale) - scaleHeight(ns[i - 1].midi, scale)), `seed ${seed} move at ${ns[i].at}`).toBe(1);
      for (const n of ns) expect(lp.pool, `seed ${seed}`).toContain(pc(n.midi - tonic));
    }
  });

  // One loop, as every vibe (spec 10.3; D2, item 019): the phrase loops unchanged, so the rhythm repeats every 8 bars.
  it("Ambient: no chain start falls on a bar line inside a phrase; its rhythm repeats at every 8-bar loop point and nowhere else", () => {
    const cells = profileCells(profileOf("ambient"));
    const { gen, song } = auditLead("ambient");
    const bars = phraseBars(gen);
    expect(bars).toBe(8);
    for (const seed of [...auditVibe("ambient").seeds, ...Array.from({ length: 24 }, (_, i) => i + 1)]) {
      const cycle = chainPick(cells, seed).reduce((a, c) => a + 4 * c.beats, 0);
      // The chain's tops inside the phrase: none after the first is on a bar line.
      for (let top = cycle; top < 16 * bars; top += cycle) expect(top % 16, `seed ${seed} top ${top}`).not.toBe(0);
      // Over eight loops, the bars whose rhythm restarts the phrase's (bar k's 8 bars equal bars 0..7) are the loop's tops only.
      const all = 8 * bars;
      const ns = playLead({ ...gen, seed, lock: 1 }, all, song, { version: V, vibe: "ambient" });
      const rhythm = (b: number) => ns.filter((n) => Math.floor(n.at / 16) === b).map((n) => n.at % 16).join(",");
      const first = Array.from({ length: bars }, (_, b) => rhythm(b)).join("|");
      for (let k = 1; k + bars <= all; k++) {
        const at = Array.from({ length: bars }, (_, b) => rhythm(k + b)).join("|");
        if (k % bars !== 0) expect(at, `seed ${seed} bar ${k}`).not.toBe(first);
        else expect(at, `seed ${seed} loop at bar ${k}`).toBe(first);
      }
    }
  });

  it("for F3's four, lead version 3 plays what version 2 played (F4)", () => {
    for (const id of F3_PROFILED) {
      const { gen, song } = auditLead(id);
      for (const seed of auditVibe(id).seeds) {
        const at = (version: number) => full(playLead({ ...gen, seed, lock: 0 }, 32, song, { version, vibe: id }));
        expect(at(3), `${id} seed ${seed}`).toEqual(at(2));
      }
    }
  });

  it("all fourteen top vibes have a profile; the ten other vibes keep none, so they plan from the generic ones", () => {
    expect([...VIBES].sort()).toEqual([...TOP_IDS].sort());
    for (const id of Object.keys(STYLES)) if (!(VIBES as readonly string[]).includes(id)) expect(STYLES[id].lead, id).toBeUndefined();
  });

  it("a profile phrase is the knob's: plannedBars reads the Phrase knob, not the profile", () => {
    const lp = profileFrom(profileOf("drumAndBass"));
    expect(plannedBars({ style: "phrase", phrase: 4 }, lp)).toBe(4);
    expect(plannedBars({ style: "hook", phrase: 1 }, lp)).toBe(1);
  });
});
