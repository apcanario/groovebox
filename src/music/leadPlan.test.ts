/** F3 slice b (spec 10.3): the rhythm cells and the planning primitives of leadKit.ts. Not yet played by any style. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildChord } from "./chords.ts";
import { CELL_LIST } from "./cells.ts";
import { checkCell, onsets, type CellDef } from "./data.ts";
import { LEAD_STYLES } from "./lead.ts";
import {
  BACK_MAX,
  BUSY_AS_WRITTEN,
  LEAP_OVER,
  MAX_LEAP,
  OCTAVE,
  busyCell,
  cellSteps,
  changeOne,
  endPhrase,
  lineBreaks,
  lineDiff,
  loopLines,
  mayChange,
  pickCell,
  pitchLine,
  planLine,
  strongOnsets,
  tileCell,
  windowNotes,
  type Line,
  type LineContext,
  type Onset,
} from "./leadKit.ts";
import { measurePhrase } from "./leadMeasure.ts";
import { createRng } from "./random.ts";
import { scalePitchClasses } from "./scales.ts";
import { STYLES } from "./styles.ts";

const SEEDS = Array.from({ length: 40 }, (_, i) => 1000 + i * 7919);
const pc = (m: number): number => ((m % 12) + 12) % 12;

/** F minor ("dark"), one chord a bar: i, VI, III, VII. */
const SCALE = scalePitchClasses("F", "dark");
const CHORDS = [0, 5, 2, 6].map((d) => buildChord("F", "dark", d).tones);
const chordAt = (step: number): number[] => CHORDS[Math.floor(step / 16) % CHORDS.length];
const ctx = (over: Partial<LineContext> = {}): LineContext => ({ scale: SCALE, chordAt, lo: 60, hi: 84, end: true, leap: 0.3, ...over });

const FOUR = ["deepTechno", "deepHouse", "ambient", "drumAndBass"] as const;
const STYLE_OF: Record<(typeof FOUR)[number], string> = { deepTechno: "hook", deepHouse: "hook", ambient: "drift", drumAndBass: "phrase" };
const restShare = (c: CellDef): number => 1 - c.onsets.reduce((s, o) => s + o.len, 0) / cellSteps(c);

describe("rhythm cells (F3, spec 10.3)", () => {
  it("every cell is a known vibe and lead style, and passes the cell check", () => {
    expect(CELL_LIST.length).toBeGreaterThanOrEqual(24);
    for (const c of CELL_LIST) {
      expect(checkCell(c, LEAD_STYLES)).toEqual([]);
      for (const v of c.vibes) expect(STYLES[v], v).toBeDefined();
    }
  });

  it("at least six cells for each of Deep techno, Deep house, Ambient and Drum and bass, in its profile's lead style", () => {
    for (const v of FOUR) expect(CELL_LIST.filter((c) => c.vibes.includes(v) && c.styles.includes(STYLE_OF[v] as never)).length, v).toBeGreaterThanOrEqual(6);
  });

  it("follows the table: Deep techno one bar of 2 to 4 notes; Deep house two bars, at least 40% rest; Drum and bass two bars of long notes", () => {
    for (const c of CELL_LIST.filter((c) => c.vibes.includes("deepTechno"))) {
      expect(c.beats, c.name).toBe(4);
      expect(c.onsets.length).toBeGreaterThanOrEqual(2);
      expect(c.onsets.length).toBeLessThanOrEqual(4);
    }
    for (const c of CELL_LIST.filter((c) => c.vibes.includes("deepHouse"))) {
      expect(c.beats, c.name).toBe(8);
      expect(restShare(c), c.name).toBeGreaterThanOrEqual(0.4);
      expect(Math.max(...c.onsets.map((o) => o.len)), c.name).toBeLessThanOrEqual(3);
    }
    for (const c of CELL_LIST.filter((c) => c.vibes.includes("drumAndBass"))) {
      expect(c.beats, c.name).toBe(8);
      const mean = c.onsets.reduce((s, o) => s + o.len, 0) / c.onsets.length;
      expect(mean, c.name).toBeGreaterThanOrEqual(5);
    }
  });

  it("Ambient's cells are of 7, 11 and 13 beats, notes half a bar to two bars", () => {
    const amb = CELL_LIST.filter((c) => c.vibes.includes("ambient"));
    expect(new Set(amb.map((c) => c.beats))).toEqual(new Set([7, 11, 13]));
    for (const c of amb) for (const o of c.onsets) expect(o.len >= 8 && o.len <= 32, c.name).toBe(true);
  });

  it("the cell check refuses overlapping, outside and unknown-length cells", () => {
    const base = { order: 1, name: "x", vibes: ["deepTechno"], styles: ["hook"] as CellDef["styles"] };
    expect(checkCell({ ...base, beats: 4, onsets: onsets([[0, 4], [2, 2]]) }, LEAD_STYLES).length).toBeGreaterThan(0);
    expect(checkCell({ ...base, beats: 4, onsets: onsets([[14, 4]]) }, LEAD_STYLES).length).toBeGreaterThan(0);
    expect(checkCell({ ...base, beats: 5, onsets: onsets([[0, 2]]) }, LEAD_STYLES).length).toBeGreaterThan(0);
    expect(checkCell({ ...base, beats: 4, onsets: [] }, LEAD_STYLES).length).toBeGreaterThan(0);
    expect(checkCell({ ...base, beats: 4, onsets: onsets([[0, 2, 1], [4, 2]]) }, LEAD_STYLES)).toEqual([]);
  });
});

describe("planning primitives (F3, spec 10.3)", () => {
  let random: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    random = vi.spyOn(Math, "random").mockImplementation(() => {
      throw new Error("Math.random() used");
    });
  });
  afterEach(() => random.mockRestore());

  it("pickCell: a cell tagged with the vibe and style, seeded; null when none", () => {
    const seen = new Set<string>();
    for (const s of SEEDS) {
      const c = pickCell(CELL_LIST, "deepHouse", "hook", createRng(s))!;
      expect(c.vibes).toContain("deepHouse");
      expect(c.styles).toContain("hook");
      expect(pickCell(CELL_LIST, "deepHouse", "hook", createRng(s))).toBe(c);
      seen.add(c.name);
    }
    expect(seen.size).toBeGreaterThan(3);
    expect(pickCell(CELL_LIST, "deepHouse", "roll", createRng(1))).toBeNull();
  });

  it("busyCell: as written at the middle; thinning keeps a subset (the first onset always), smaller as Busy falls", () => {
    for (const c of CELL_LIST)
      for (const s of SEEDS.slice(0, 5)) {
        const at = (b: number) => busyCell(c, b, createRng(s));
        expect(at(BUSY_AS_WRITTEN)).toEqual(c.onsets.map((o) => ({ at: o.at, len: o.len, accent: !!o.accent })));
        let prev = at(0);
        expect(prev[0].at).toBe(c.onsets[0].at);
        for (const b of [0.1, 0.2, 0.3, 0.4, 0.5]) {
          const cur = at(b);
          for (const o of prev) expect(cur).toContainEqual(o);
          prev = cur;
        }
      }
  });

  it("busyCell: filling splits the cell's notes, never adds a hit where the cell rests, more as Busy rises", () => {
    for (const c of CELL_LIST)
      for (const s of SEEDS.slice(0, 5)) {
        let count = c.onsets.length;
        for (const b of [0.6, 0.7, 0.8, 0.9, 1]) {
          const f = busyCell(c, b, createRng(s));
          for (const o of c.onsets) expect(f.some((x) => x.at === o.at)).toBe(true);
          for (const x of f) expect(c.onsets.some((o) => x.at >= o.at && x.at + x.len <= o.at + o.len), c.name).toBe(true);
          expect(f.reduce((t, x) => t + x.len, 0)).toBe(c.onsets.reduce((t, o) => t + o.len, 0));
          expect(f.length).toBeGreaterThanOrEqual(count);
          count = f.length;
        }
      }
  });

  it("busyCell: Busy's minimum and maximum give different onsets for every cell with more than one", () => {
    for (const c of CELL_LIST) {
      const lo = busyCell(c, 0, createRng(3)).map((o) => o.at);
      const hi = busyCell(c, 1, createRng(3)).map((o) => o.at);
      expect(lo.length).toBeLessThan(hi.length);
    }
  });

  it("tileCell repeats a cell over the phrase and cuts the last note at its end", () => {
    const t = tileCell(
      [
        { at: 0, len: 10, accent: true },
        { at: 16, len: 8, accent: false },
      ],
      28,
      64,
    );
    expect(t.map((o) => o.at)).toEqual([0, 16, 28, 44, 56]);
    expect(t[4].len).toBe(8);
    expect(tileCell([{ at: 0, len: 12, accent: false }], 28, 64).at(-1)).toEqual({ at: 56, len: 8, accent: false });
  });

  it("strongOnsets: on a beat, or the first or last onset of its bar", () => {
    expect(strongOnsets([1, 4, 6, 9, 18, 21, 26])).toEqual([true, true, false, true, true, false, true]);
    expect(strongOnsets([3])).toEqual([true]);
  });

  it("endPhrase: the last onset is longer than the others' median and rest follows it", () => {
    for (const c of CELL_LIST.filter((c) => c.beats <= 8))
      for (const bars of [1, 2, 4, 8]) {
        const steps = bars * 16;
        const ons = tileCell(busyCell(c, 0.5, createRng(1)), cellSteps(c), steps);
        const e = endPhrase(ons, steps);
        const last = e[e.length - 1];
        const others = e
          .slice(0, -1)
          .map((o) => o.len)
          .sort((a, b) => a - b);
        expect(steps - (last.at + last.len), c.name).toBeGreaterThanOrEqual(2);
        if (others.length) expect(last.len, c.name).toBeGreaterThan(others[Math.floor(others.length / 2)]);
        expect(ons.slice(0, e.length - 1)).toEqual(e.slice(0, -1));
      }
  });

  /** Every line of every cell, in the four vibes, over the seeds. */
  const lines = (over: Partial<LineContext> = {}, bars = 4): { line: Line; c: LineContext }[] => {
    const out: { line: Line; c: LineContext }[] = [];
    const c = ctx(over);
    for (const cell of CELL_LIST) for (const s of SEEDS.slice(0, 10)) out.push({ line: planLine(cell, 0.7, bars * 16, c, createRng(s)), c });
    return out;
  };

  it("pitchLine at Tension 0 breaks no rule: in the pool, strong onsets on chord tones, leaps bounded and stepped back, the ending on root, third or fifth", () => {
    for (const over of [{}, { leap: 1 }, { leap: 1, octave: true }, { pool: [SCALE[0], SCALE[2], SCALE[3], SCALE[4], SCALE[6]] }, { lo: 48, hi: 64 }])
      for (const { line, c } of lines(over)) expect(lineBreaks(line, c), JSON.stringify(over)).toEqual({ outside: 0, wide: 0, back: 0, chord: 0, ending: 0, big: 0 });
  });

  it("pitchLine: strong onsets on chord tones measure 1.00 by leadMeasure's own count", () => {
    for (const { line } of lines()) expect(measurePhrase(line.notes, { steps: line.steps, scale: SCALE, chordAt }).chordTones).toBe(1);
  });

  it("pitchLine: a weak onset is one pool step from the note before; a strong one moves a fifth at most", () => {
    for (const { line, c } of lines({ leap: 1 })) {
      const strong = strongOnsets(line.notes.map((n) => n.at));
      const pool = windowNotes([...c.scale], c.lo, c.hi);
      line.notes.forEach((n, i) => {
        if (i === 0) return;
        const p = line.notes[i - 1].midi;
        if (!strong[i]) expect(Math.abs(pool.indexOf(n.midi) - pool.indexOf(p))).toBe(1);
        expect(Math.abs(n.midi - p)).toBeLessThanOrEqual(MAX_LEAP);
      });
    }
  });

  it("pitchLine: after a leap the next move goes back the other way, one step or onto a chord tone a fourth at most", () => {
    let leaps = 0;
    for (const { line, c } of lines({ leap: 1, octave: true })) {
      const ns = line.notes;
      const pool = windowNotes([...c.scale], c.lo, c.hi);
      let pending = 0;
      for (let i = 1; i < ns.length; i++) {
        const d = ns[i].midi - ns[i - 1].midi;
        if (pending !== 0) {
          expect(Math.sign(d)).toBe(pending);
          const step = Math.abs(pool.indexOf(ns[i].midi) - pool.indexOf(ns[i - 1].midi)) === 1;
          expect(step || Math.abs(d) <= BACK_MAX).toBe(true);
          pending = 0;
        } else if (Math.abs(d) > LEAP_OVER) {
          leaps++;
          pending = -Math.sign(d);
        }
      }
    }
    expect(leaps).toBeGreaterThan(50);
  });

  it("pitchLine: octave leaps only where the profile allows them", () => {
    const octaves = (ls: { line: Line }[]) =>
      ls.reduce((t, { line }) => t + line.notes.filter((n, i) => i > 0 && Math.abs(n.midi - line.notes[i - 1].midi) === OCTAVE).length, 0);
    expect(octaves(lines({ leap: 1, octave: false }))).toBe(0);
    expect(octaves(lines({ leap: 1, octave: true }))).toBeGreaterThan(0);
  });

  it("pitchLine: mostly steps (a move of one pool step is the commonest move, and steps and thirds are most moves)", () => {
    let moves = 0;
    let stepMoves = 0;
    let small = 0;
    for (const { line, c } of lines({ leap: 0.15 })) {
      const pool = windowNotes([...c.scale], c.lo, c.hi);
      line.notes.forEach((n, i) => {
        if (i === 0 || n.midi === line.notes[i - 1].midi) return;
        moves++;
        if (Math.abs(pool.indexOf(n.midi) - pool.indexOf(line.notes[i - 1].midi)) === 1) stepMoves++;
        if (Math.abs(n.midi - line.notes[i - 1].midi) <= LEAP_OVER) small++;
      });
    }
    expect(stepMoves / moves).toBeGreaterThanOrEqual(0.4);
    expect(small / moves).toBeGreaterThanOrEqual(0.8);
  });

  it("pitchLine: Tension loosens the chord tones toward the right; the ending still lands", () => {
    let off = 0;
    for (const { line } of lines({ tension: 1 })) {
      const strong = strongOnsets(line.notes.map((n) => n.at));
      off += line.notes.filter((n, i) => strong[i] && !chordAt(n.at).includes(pc(n.midi))).length;
      const last = line.notes[line.notes.length - 1];
      expect(chordAt(last.at).slice(0, 3)).toContain(pc(last.midi));
    }
    expect(off).toBeGreaterThan(0);
  });

  it("pitchLine: a pitch pool keeps weak onsets inside it", () => {
    const pool = [SCALE[0], SCALE[2], SCALE[4], SCALE[6]]; // root, flat third, fifth, flat seventh
    for (const { line } of lines({ pool })) {
      const strong = strongOnsets(line.notes.map((n) => n.at));
      line.notes.forEach((n, i) => {
        if (!strong[i]) expect(pool).toContain(pc(n.midi));
      });
    }
  });

  it("pitchLine and planLine are pure and seeded: the same seed gives the same line", () => {
    for (const cell of CELL_LIST.slice(0, 6))
      for (const s of SEEDS.slice(0, 4)) expect(planLine(cell, 0.6, 64, ctx(), createRng(s))).toEqual(planLine(cell, 0.6, 64, ctx(), createRng(s)));
    const ons: Onset[] = [0, 4, 6, 8, 12].map((at) => ({ at, len: 2, accent: false }));
    const all = new Set(SEEDS.map((s) => pitchLine(ons, 16, ctx(), createRng(s)).join(",")));
    expect(all.size).toBeGreaterThan(5);
  });

  it("mayChange: never at Lock 1 (frozen), every loop at Lock 0", () => {
    for (const s of SEEDS) {
      expect(mayChange(1, createRng(s))).toBe(false);
      expect(mayChange(0, createRng(s))).toBe(true);
    }
  });

  it("changeOne: exactly one note, one onset or the ending differs, and no rule the line kept is broken", () => {
    const kinds = new Set<string>();
    for (const { line, c } of lines({}, 2)) {
      const r = changeOne(line, c, createRng(line.notes.length * 31 + line.notes[0].midi));
      if (r.change === null) continue;
      kinds.add(r.change);
      const d = lineDiff(line, r.line);
      expect(d.notes + d.onsets + d.ending).toBe(1);
      expect(d[r.change === "note" ? "notes" : r.change === "onset" ? "onsets" : "ending"]).toBe(1);
      expect(lineBreaks(r.line, c)).toEqual({ outside: 0, wide: 0, back: 0, chord: 0, ending: 0, big: 0 });
      expect(r.line.notes[0].at).toBe(line.notes[0].at);
    }
    expect(kinds).toEqual(new Set(["note", "onset", "ending"]));
  });

  it("loopLines: a phrase loops unchanged when frozen; under Lock, each change is one thing", () => {
    const c = ctx();
    for (const cell of CELL_LIST)
      for (const s of SEEDS.slice(0, 3)) {
        const base = planLine(cell, 0.5, 32, c, createRng(s));
        for (const l of loopLines(base, 16, 1, s, c)) expect(l).toEqual(base);
        const ls = loopLines(base, 16, 0.4, s, c);
        expect(ls[0]).toEqual(base);
        for (let k = 1; k < ls.length; k++) {
          const d = lineDiff(ls[k - 1], ls[k]);
          expect(d.notes + d.onsets + d.ending).toBeLessThanOrEqual(1);
        }
        expect(loopLines(base, 16, 0.4, s, c)).toEqual(ls);
      }
    // At Lock 0 every loop changes one thing.
    const base = planLine(CELL_LIST[0], 0.5, 32, c, createRng(9));
    const ls = loopLines(base, 8, 0, 9, c);
    for (let k = 1; k < ls.length; k++) {
      const d = lineDiff(ls[k - 1], ls[k]);
      expect(d.notes + d.onsets + d.ending).toBe(1);
    }
  });

  it("lineDiff counts notes, onsets and the ending apart", () => {
    const a: Line = {
      steps: 16,
      notes: [
        { at: 0, len: 2, midi: 65, accent: true },
        { at: 4, len: 2, midi: 67, accent: false },
        { at: 8, len: 4, midi: 68, accent: false },
      ],
    };
    expect(lineDiff(a, a)).toEqual({ notes: 0, onsets: 0, ending: 0 });
    expect(lineDiff(a, { ...a, notes: a.notes.map((n, i) => (i === 1 ? { ...n, midi: 68 } : n)) })).toEqual({ notes: 1, onsets: 0, ending: 0 });
    expect(lineDiff(a, { ...a, notes: [a.notes[0], a.notes[2]] })).toEqual({ notes: 0, onsets: 1, ending: 0 });
    expect(lineDiff(a, { ...a, notes: a.notes.map((n, i) => (i === 2 ? { ...n, midi: 72 } : n)) })).toEqual({ notes: 0, onsets: 0, ending: 1 });
  });
});
