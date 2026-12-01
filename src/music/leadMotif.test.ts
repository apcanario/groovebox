/** Row M2 (MELODY-SPEC 4.1 to 4.3): the motif and its realisation. Not yet played by any lead. */
import { describe, expect, expectTypeOf, it } from "vitest";
import { buildChord } from "./chords.ts";
import type { CellDef, MelodyDef } from "./data.ts";
import { leadKnobs, lineBreaks, MAX_LEAP, OCTAVE, type LineContext } from "./leadKit.ts";
import {
  ACCENTED_ABOVE,
  FALLBACK_SHAPE,
  GENERIC_MELODY,
  MOTIF_DRAWS,
  MOTIF_STREAMS,
  drawMotif,
  ladder,
  motifCell,
  motifRng,
  realizeUnit,
  stair,
  type Motif,
  type MotifNote,
  type RealizedUnit,
} from "./leadMotif.ts";
import { GENERIC_CELLS, type PlannedStyle } from "./leadPlanned.ts";
import { scalePitchClasses } from "./scales.ts";
import motifSrc from "./leadMotif.ts?raw";
import lockSrc from "./leadMotifLock.ts?raw";
import genericSrc from "./melodyGeneric.ts?raw";

const STYLES: PlannedStyle[] = ["hook", "phrase", "roll", "drift"];
const SEEDS64 = Array.from({ length: 64 }, (_, i) => 3001 + i * 7919);
const SEEDS16 = SEEDS64.slice(0, 16);
const pc = (m: number): number => ((m % 12) + 12) % 12;
const sign = Math.sign;

/** Three moods (scales), each with a four-chord progression, one chord every half bar. */
const MOODS = ["dark", "major", "deep"] as const;
const setting = (mood: (typeof MOODS)[number]) => {
  const scale = scalePitchClasses("F", mood);
  const chords = [0, 5, 2, 6].map((d) => buildChord("F", mood, d).tones);
  return { scale, chords, chordAt: (s: number): number[] => chords[Math.floor(s / 8) % chords.length] };
};
const ctxOf = (scale: readonly number[], over: Partial<LineContext> = {}): LineContext => ({ scale, chordAt: () => [], lo: 52, hi: 88, end: false, ...over });

const motifFor = (style: PlannedStyle, seed: number, over: Partial<{ busy: number; tension: number }> = {}, melody: MelodyDef = GENERIC_MELODY[style]): { motif: Motif; cell: CellDef } => {
  const cell = motifCell(GENERIC_CELLS[style], seed);
  const k = leadKnobs({ style, seed } as never);
  return { cell, motif: drawMotif(cell, { busy: over.busy ?? k.busy, tension: over.tension ?? k.tension }, melody, motifRng(seed)) };
};
const tones = (m: Motif): MotifNote[] => m.notes.filter((n) => n.role === "tone");

describe("lead version 4: the motif (MELODY-SPEC 4.2)", () => {
  it("holds offsets and roles, no MIDI note", () => {
    expectTypeOf<MotifNote>().not.toHaveProperty("midi");
    expectTypeOf<MotifNote>().toHaveProperty("offset").toEqualTypeOf<number>();
    for (const style of STYLES)
      for (const seed of SEEDS16) for (const n of motifFor(style, seed, { tension: 1 }).motif.notes) expect(Object.keys(n).sort()).toEqual(["accent", "at", "len", "offset", "role"]);
  });

  it("uses streams 41 to 49 only, each once, and draws from no other", () => {
    const streams = Object.values(MOTIF_STREAMS);
    for (const s of streams) expect(s >= 41 && s <= 49).toBe(true);
    expect(new Set(streams).size).toBe(streams.length);
    const calls = [...motifSrc.matchAll(/deriveSeed\(([^)]*)\)/g)].map((m) => m[1]);
    expect(calls.length).toBeGreaterThan(0);
    for (const c of calls) expect(c, c).toMatch(/,\s*MOTIF_STREAMS\.\w+\s*$/);
  });

  it("the same seed gives the same motif, another seed another, over 16 seeds", () => {
    for (const style of STYLES) {
      const a = SEEDS16.map((s) => JSON.stringify(motifFor(style, s).motif));
      const b = SEEDS16.map((s) => JSON.stringify(motifFor(style, s).motif));
      expect(a, style).toEqual(b);
      // Another seed another motif: the notes themselves differ, all 16 (Drift: the expected failure below).
      if (style !== "drift") expect(new Set(SEEDS16.map((s) => JSON.stringify(motifFor(style, s).motif.notes))).size, style).toBe(16);
    }
  });

  // MELODY-SPEC choice 23 (V1, a smaller claim than "all 16"): Drift's four cells hold 20 motifs at its default knobs,
  // drawn at random, so another seed gives another motif on at least 8 of 16 seeds and 12 of 64 (10 and 15 measured).
  it("drift: another seed another motif, at least 8 over 16 seeds and 12 over 64 (V1)", () => {
    expect(new Set(SEEDS16.map((s) => JSON.stringify(motifFor("drift", s).motif.notes))).size).toBeGreaterThanOrEqual(8);
    expect(new Set(SEEDS64.map((s) => JSON.stringify(motifFor("drift", s).motif.notes))).size).toBeGreaterThanOrEqual(12);
  });

  it("every drawn motif keeps 4.2's rules over 64 seeds per generic style", () => {
    for (const style of STYLES) {
      const p = GENERIC_MELODY[style];
      const reach = p.reach ?? 2;
      const net = p.net ?? [-1, 0, 1];
      for (const busy of [0, undefined, 1])
      for (const tension of [0, 0.35, 1])
        for (const seed of SEEDS64) {
          const { motif } = motifFor(style, seed, { tension, busy });
          const tag = `${style} ${seed} B${busy} T${tension}`;
          // At Busy 0 a unit may hold too few onsets for the profile's pitches: the fallback shape, which keeps the rest.
          if (busy !== 0) expect(motif.fallback, tag).toBe(false);
          const t = tones(motif).map((n) => n.offset);
          expect(motif.notes[0].role, tag).toBe("tone");
          expect(t[0], tag).toBe(0);
          // 4.2 step 6 (W2 slice b): a motif the profile's reach could not give is drawn with reach one rung wider.
          expect([undefined, reach + 1], tag).toContain(motif.reach);
          for (const n of motif.notes) if (n.role === "tone" || n.role === "appoggiatura") expect(Math.abs(n.offset), tag).toBeLessThanOrEqual(motif.reach ?? reach);
          expect(t.length, tag).toBeGreaterThanOrEqual(2);
          expect(t.some((x, i) => i > 0 && x !== t[i - 1]), tag).toBe(true);
          for (let i = 2; i < t.length; i++) expect(t[i] === t[i - 1] && t[i - 1] === t[i - 2], tag).toBe(false);
          for (let i = 2; i < t.length; i++) if (Math.abs(t[i - 1] - t[i - 2]) >= 2) expect(sign(t[i] - t[i - 1]), tag).toBe(-sign(t[i - 1] - t[i - 2]));
          expect(net, tag).toContain(t[t.length - 1] - t[0]);
          const distinct = new Set(t).size + motif.notes.filter((n) => n.role !== "tone").length;
          // 4.2 step 6 (W2 slice b): `pitches[0]` is read as no more than the unit's onsets, and judged on the motif with
          // every eligible link free (`Motif.pitches`), which holds at least the pitches it plays.
          if (!motif.fallback) expect(motif.pitches, tag).toBeGreaterThanOrEqual(Math.min(p.pitches[0], motif.notes.length));
          if (!motif.fallback) expect(motif.pitches, tag).toBeGreaterThanOrEqual(new Set(t).size);
          if (!motif.fallback) expect(distinct, tag).toBeLessThanOrEqual(p.pitches[1]);
        }
    }
  });

  it("the redraw cap of 8, then 8 more with reach one rung wider, ends in the fallback shape 0, +1, 0 when no draw can pass (4.2 step 6)", () => {
    const cell: CellDef = { order: 0, name: "t", vibes: ["x"], styles: ["hook"], beats: 4, onsets: [{ at: 0, len: 2 }, { at: 4, len: 2 }, { at: 8, len: 2 }] };
    // W2 slice b: `pitches[0]` is capped at the unit's onsets, so no floor is out of reach; one pitch at most is (a
    // walk moves at least once).
    const impossible: MelodyDef = { ...GENERIC_MELODY.hook, pitches: [1, 1] };
    const m = drawMotif(cell, { busy: 0.5, tension: 0 }, impossible, motifRng(7));
    expect(MOTIF_DRAWS).toBe(8);
    expect(m.fallback).toBe(true);
    // The draws actually made, counted by the loop, not the constant: 8 at the profile's reach, 8 one rung wider.
    expect(m.draws).toBe(2 * MOTIF_DRAWS);
    expect(m.notes.map((n) => n.offset)).toEqual([...FALLBACK_SHAPE]);
    expect(m.notes.every((n) => n.role === "tone")).toBe(true);
    // Over five onsets the shape repeats: 0, +1, 0, 0, +1.
    const five: CellDef = { ...cell, onsets: [0, 3, 6, 9, 12].map((at) => ({ at, len: 2 })) };
    const f = drawMotif(five, { busy: 0.5, tension: 0 }, impossible, motifRng(7));
    expect(f.draws).toBe(2 * MOTIF_DRAWS);
    expect(f.notes.map((n) => n.offset)).toEqual([0, 1, 0, 0, 1]);
    // A profile that can pass does so before the cap.
    const ok = drawMotif(cell, { busy: 0.5, tension: 0 }, { ...GENERIC_MELODY.hook, pitches: [2, 3] }, motifRng(7));
    expect(ok.fallback).toBe(false);
    expect(ok.draws).toBeLessThanOrEqual(MOTIF_DRAWS);
  });

  it("at Tension 0 a motif holds no figure", () => {
    for (const style of STYLES) for (const seed of SEEDS64) expect(motifFor(style, seed, { tension: 0 }).motif.notes.every((n) => n.role === "tone"), `${style} ${seed}`).toBe(true);
  });

  it("figures appear with Tension, of each kind", () => {
    const seen = new Set<string>();
    for (const style of STYLES) for (const seed of SEEDS64) for (const n of motifFor(style, seed, { tension: 1 }).motif.notes) seen.add(n.role);
    for (const r of ["passing", "neighbour", "anticipation", "appoggiatura"]) expect(seen.has(r), r).toBe(true);
  });

  it("an accented figure appears only above Tension 0.66, at most one per unit, never first or last", () => {
    let count = 0;
    for (const style of STYLES)
      for (const seed of SEEDS64)
        for (const tension of [0.5, ACCENTED_ABOVE, 0.8, 1]) {
          const ns = motifFor(style, seed, { tension }).motif.notes;
          const at = ns.flatMap((n, i) => (n.role === "appoggiatura" ? [i] : []));
          if (tension <= ACCENTED_ABOVE || !GENERIC_MELODY[style].accented) expect(at).toEqual([]);
          expect(at.length).toBeLessThanOrEqual(1);
          for (const i of at) {
            expect(i).toBeGreaterThan(0);
            expect(i).toBeLessThan(ns.length - 1);
            expect(ns[i + 1].role).toBe("tone");
            expect(ns[i + 1].offset).toBe(ns[i].offset);
          }
          count += at.length;
        }
    expect(count).toBeGreaterThan(0);
  });
});

describe("lead version 4: ladder and stair (MELODY-SPEC 4.1)", () => {
  it("the ladder is the chord's tones in the window and the pool, low to high; the pool's notes where none", () => {
    const { scale, chords } = setting("dark");
    const ctx = ctxOf(scale, { lo: 60, hi: 72 });
    const l = ladder(chords[0], ctx);
    expect(l.every((m) => chords[0].includes(pc(m)) && m >= 60 && m <= 72)).toBe(true);
    expect([...l].sort((a, b) => a - b)).toEqual(l);
    const s = stair(ctx);
    expect(s).toEqual(Array.from({ length: 13 }, (_, i) => 60 + i).filter((m) => scale.includes(pc(m))));
    const pool = [scale[0], scale[4]];
    expect(ladder([scale[1], scale[3]], ctxOf(scale, { lo: 60, hi: 72, pool }))).toEqual(stair(ctxOf(scale, { lo: 60, hi: 72, pool })));
  });
});

describe("lead version 4: realising a unit (MELODY-SPEC 4.3)", () => {
  it("a motif realised on two different chords keeps every move's direction and puts every tone on a tone of its chord", () => {
    for (const mood of MOODS) {
      const { scale, chords } = setting(mood);
      const ctx = ctxOf(scale, { lo: 48, hi: 90 });
      for (const style of STYLES)
        for (const seed of SEEDS16) {
          const { motif } = motifFor(style, seed, { tension: 0 });
          const t = motif.notes.map((n) => n.offset);
          for (const chord of [chords[0], chords[1]]) {
            const u = realizeUnit(motif, 69, () => chord, ctx);
            expect(u.breaks, `${mood} ${style} ${seed}`).toBe(0);
            for (const n of u.notes) expect(chord, `${mood} ${style} ${seed}`).toContain(pc(n.midi));
            for (let i = 1; i < t.length; i++) expect(sign(u.notes[i].midi - u.notes[i - 1].midi), `${mood} ${style} ${seed} ${i}`).toBe(sign(t[i] - t[i - 1]));
          }
        }
    }
  });

  it("every passing, neighbour and anticipation figure is followed by a chord tone one stair step away or at the same pitch", () => {
    const counts: Record<string, number> = {};
    for (const mood of MOODS) {
      const { scale, chords, chordAt: halfBar } = setting(mood);
      const ctx = ctxOf(scale);
      const st = stair(ctx);
      // A chord every half bar, and one a bar (where an anticipation before the same chord is no anticipation).
      for (const chordAt of [halfBar, (s: number): number[] => chords[Math.floor(s / 16) % chords.length]])
      for (const style of STYLES)
        for (const tension of [0.5, 1])
          for (const seed of SEEDS64) {
            const { motif } = motifFor(style, seed, { tension });
            const u = realizeUnit(motif, 70, chordAt, ctx, 68);
            u.notes.forEach((n, i) => {
              if (n.role === "tone") return;
              if (n.role === "appoggiatura") {
                // It resolves down one stair step to the tone of the next onset, on that onset's chord.
                const next = u.notes[i + 1];
                const tag = `${mood} ${style} T${tension} ${seed} ${i} appoggiatura`;
                expect(chordAt(next.at).map(pc), tag).toContain(pc(next.midi));
                expect(st.indexOf(n.midi) - st.indexOf(next.midi), tag).toBe(1);
                counts.appoggiatura = (counts.appoggiatura ?? 0) + 1;
                return;
              }
              counts[n.role] = (counts[n.role] ?? 0) + 1;
              const next = u.notes[i + 1];
              const tag = `${mood} ${style} T${tension} ${seed} ${i} ${n.role}`;
              expect(next, tag).toBeDefined();
              expect(chordAt(next.at).map(pc), tag).toContain(pc(next.midi));
              const steps = Math.abs(st.indexOf(next.midi) - st.indexOf(n.midi));
              expect(next.midi === n.midi || steps === 1, tag).toBe(true);
              if (n.role === "anticipation") expect(next.midi, tag).toBe(n.midi);
              if (n.role === "anticipation") expect(chordAt(next.at).map(pc).sort().join(), tag).not.toBe(chordAt(n.at).map(pc).sort().join());
              if (n.role === "passing") expect(Math.abs(st.indexOf(next.midi) - st.indexOf(u.notes[i - 1].midi)), tag).toBeGreaterThanOrEqual(2);
            });
          }
    }
    for (const r of ["passing", "neighbour", "anticipation", "appoggiatura"]) expect(counts[r] ?? 0, r).toBeGreaterThan(0);
  });

  it("no realised unit holds a leap over a fifth, or an octave where the profile allows none", () => {
    let plain = 0;
    let all = 0;
    for (const mood of MOODS) {
      const { scale, chordAt } = setting(mood);
      for (const style of STYLES)
        for (const octave of [false, true])
          for (const seed of SEEDS64) {
            const ctx = ctxOf(scale, { octave, lo: 55, hi: 84 });
            const { motif } = motifFor(style, seed, { tension: 1 });
            const prev = 55 + (seed % 29);
            const u: RealizedUnit = realizeUnit(motif, 70, chordAt, ctx, prev);
            const ns = [{ at: 0, len: 1, accent: false, midi: prev }, ...u.notes.map((n) => ({ ...n, at: n.at + 1 }))];
            const b = lineBreaks({ steps: motif.steps + 1, notes: ns }, { ...ctx, chordAt: (s) => chordAt(Math.max(0, s - 1)) });
            const tag = `${mood} ${style} ${seed} octave ${octave}`;
            expect(b.wide, tag).toBe(0);
            expect(b.back, tag).toBe(0);
            expect(u.breaks, tag).toBe(0);
            for (let i = 1; i < ns.length; i++) {
              const d = Math.abs(ns[i].midi - ns[i - 1].midi);
              expect(d <= MAX_LEAP || (octave && d === OCTAVE), tag).toBe(true);
            }
            all++;
            if (u.plain) plain++;
          }
    }
    // Measured after review E2 and S1 (far note before, a chord every half bar, Tension 1): 578 of 1536.
    expect(plain / all).toBeLessThan(0.38);
  });

  it("a unit realised from a far note moves its anchor a rung nearer, at most twice", () => {
    const { scale, chords } = setting("dark");
    const ctx = ctxOf(scale);
    for (const seed of SEEDS16) {
      const { motif } = motifFor("phrase", seed, { tension: 0 });
      const u = realizeUnit(motif, 84, () => chords[0], ctx, 56);
      expect(u.tries).toBeLessThanOrEqual(2);
      if (u.tries > 0 && u.plain === 0) expect(u.anchor).toBeLessThan(84);
    }
  });
});

describe("lead version 4: purity", () => {
  it("leadMotif.ts uses no Math.random and imports nothing from src/engine or Tone.js", () => {
    expect(motifSrc).not.toMatch(/Math\.random/);
    expect(motifSrc).not.toMatch(/from\s+["'][^"']*(engine|tone)[^"']*["']/i);
    expect(motifSrc).not.toMatch(/import\s*\(/);
  });

  it("M4's version 4 planner files, leadMotifLock.ts and melodyGeneric.ts, use no Math.random and import nothing from src/engine or Tone.js", () => {
    for (const [name, src] of [["leadMotifLock.ts", lockSrc], ["melodyGeneric.ts", genericSrc]] as const) {
      expect(src, name).not.toMatch(/Math\.random/);
      expect(src, name).not.toMatch(/from\s+["'][^"']*(engine|tone)[^"']*["']/i);
      expect(src, name).not.toMatch(/import\s*\(/);
    }
  });
});
