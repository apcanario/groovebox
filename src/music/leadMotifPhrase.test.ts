/** Row M3 (MELODY-SPEC 4.4 to 4.7): moves, forms, contour, endings and the whole phrase. Not yet played by any lead. */
import { describe, expect, it } from "vitest";
import { owned } from "./owners.testkit.ts";
import { buildChord } from "./chords.ts";
import type { MelodyDef } from "./data.ts";
import type { LeadShape } from "./lead.ts";
import { contour, leadKnobs, lineBreaks, MAX_LEAP, type LeadKnobs } from "./leadKit.ts";
import {
  applyMove,
  formMoves,
  formOf,
  GENERIC_MELODY,
  guardMove,
  hookNet,
  hookShapeOk,
  ladder,
  motifFallbacks,
  motifOk,
  PLAN_TRIES,
  planMotifPhrase,
  resetMotifFallbacks,
  slotMoves,
  type Developed,
  type Motif,
  type MotifNote,
  type MotifPhrase,
  type Move,
  type Slot,
} from "./leadMotif.ts";
import { GENERIC_PROFILES, leadProfile, planPhrase, type PlanInput, type PlannedStyle } from "./leadPlanned.ts";
import { STYLES as VIBES } from "./styles.ts";
import { createRng } from "./random.ts";
import { scalePitchClasses } from "./scales.ts";
import phraseTestSrc from "./leadMotifPhrase.test.ts?raw";

const STYLES: PlannedStyle[] = ["hook", "phrase", "roll", "drift"];
/** M3 (W3 fix): measured 64 seeds, half-bar Phrase cell over 8 bars (see the U = 16 test). */
const THIRD_PLANNED = 64;
const THIRD_AT = 64;
const SEEDS64 = Array.from({ length: 64 }, (_, i) => 3001 + i * 7919);
const SEEDS16 = SEEDS64.slice(0, 16);
const MOODS = ["dark", "major", "deep"] as const;
const pc = (m: number): number => ((m % 12) + 12) % 12;

/** A four-chord progression, one chord a bar, in a mood. */
const progression = (mood: (typeof MOODS)[number]): PlanInput & { chords: number[][] } => {
  const scale = scalePitchClasses("F", mood);
  const chords = [0, 5, 2, 6].map((d) => buildChord("F", mood, d).tones);
  return { scale, tonic: 5, chords, chordAt: (s: number): number[] => chords[Math.floor(s / 16) % chords.length] };
};
const knobs = (style: PlannedStyle, seed: number, over: Partial<Record<string, unknown>> = {}): LeadKnobs => leadKnobs({ style, seed, ...over } as never);
const plan = (style: PlannedStyle, seed: number, input: PlanInput, over: Partial<Record<string, unknown>> = {}, melody?: MelodyDef): MotifPhrase =>
  planMotifPhrase(knobs(style, seed, over), { ...GENERIC_PROFILES[style], ...(melody ? { melody } : {}) }, input, seed);
const unitOf = (at: number, r: MotifPhrase): number => Math.floor(at / (r.plan as NonNullable<MotifPhrase["plan"]>).unitSteps);
const unitNotes = (r: MotifPhrase, u: number) => {
  const us = r.plan!.unitSteps;
  return r.line.notes.filter((n) => Math.floor(n.at / us) === u).map((n) => ({ at: n.at - u * us, len: n.len, midi: n.midi }));
};
/** Whether units u and w of a phrase sit on the same chords. */
const sameChords = (input: PlanInput, us: number, u: number, w: number): boolean => {
  for (let x = 0; x < us; x++) if (input.chordAt(u * us + x).join() !== input.chordAt(w * us + x).join()) return false;
  return true;
};
/** The phrase lengths (bars) that give U = 1, 2, 4 and 8 for a style's cell. */
const phrasesFor = (style: PlannedStyle): number[] => (style === "phrase" ? [2, 4, 8] : [1, 2, 4, 8]);

// ---- 4.4 ------------------------------------------------------------------------------------------------------------

const MEL: MelodyDef = { ...GENERIC_MELODY.phrase, reach: 2, net: [-1, 0, 1] };
const n = (at: number, len: number, offset: number, role: MotifNote["role"] = "tone"): MotifNote => ({ at, len, accent: at === 0, role, offset });
/** A one-bar motif: tones 0, +1, 0, -1 with a neighbour figure before the second. */
const M: Motif = { steps: 16, draws: 1, fallback: false, notes: [n(0, 3, 0), n(3, 1, 1, "neighbour"), n(4, 3, 1), n(8, 3, 0), n(12, 2, -1)] };
const rhythm = (ns: readonly MotifNote[]) => ns.map(({ at, len, accent, role }) => ({ at, len, accent, role }));
const tones = (ns: readonly MotifNote[]) => ns.filter((x) => x.role === "tone").map((x) => x.offset);
const move = (mv: Move, seed = 1, m: Motif = M, mel: MelodyDef = MEL): Developed => applyMove(mv, m, mel, createRng(seed));

describe("lead version 4: development moves (MELODY-SPEC 4.4)", () => {
  it("the test motif keeps 4.2's rules", () => {
    expect(motifOk(M, MEL)).toBe(true);
  });

  it("each move changes exactly what its row names and nothing else", () => {
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const tag = `seed ${seed}`;
      const r = move("repeat", seed);
      expect(r.motif.notes, tag).toEqual(M.notes);
      expect(r.shift).toBe(0);

      const s = move("sequence", seed);
      expect(s.move).toBe("sequence");
      expect(s.motif.notes, tag).toEqual(M.notes);
      expect(Math.abs(s.shift), tag).toBe(1);

      const t = move("tail", seed);
      expect(t.move, tag).toBe("tail");
      expect(rhythm(t.motif.notes)).toEqual(rhythm(M.notes));
      const a = tones(M.notes);
      const b = tones(t.motif.notes);
      const changed = a.flatMap((x, i) => (x !== b[i] ? [i] : []));
      expect(changed.length, tag).toBeGreaterThan(0);
      expect(Math.min(...changed), tag).toBeGreaterThanOrEqual(a.length - 2);
      expect(t.motif.notes.filter((x) => x.role !== "tone")).toEqual(M.notes.filter((x) => x.role !== "tone"));

      const d = move("displace", seed);
      expect(d.move, tag).toBe("displace");
      const diff = M.notes.flatMap((x, i) => (JSON.stringify(x) !== JSON.stringify(d.motif.notes[i]) ? [i] : []));
      expect(diff.length, tag).toBe(1);
      const i = diff[0];
      expect(i).toBeGreaterThan(0);
      expect([1, 2]).toContain(Math.abs(d.motif.notes[i].at - M.notes[i].at));
      expect({ ...d.motif.notes[i], at: 0, len: 0 }).toEqual({ ...M.notes[i], at: 0, len: 0 });
      expect(d.motif.notes[i].len).toBeLessThanOrEqual(M.notes[i].len);
      expect(new Set(d.motif.notes.map((x) => x.at)).size).toBe(M.notes.length);

      const sp = move("split", seed);
      expect(sp.move, tag).toBe("split");
      expect(sp.motif.notes.length).toBe(M.notes.length + 1);
      const j = sp.motif.notes.findIndex((x, k) => JSON.stringify(x) !== JSON.stringify(M.notes[k]));
      const o = M.notes[j];
      const [p, q] = [sp.motif.notes[j], sp.motif.notes[j + 1]];
      expect(o.role).toBe("tone");
      expect([p.at, p.len + q.len, q.at, p.offset, q.offset, p.role, q.role, q.accent]).toEqual([o.at, o.len, o.at + p.len, o.offset, o.offset, o.role, o.role, false]);
      expect(sp.motif.notes.slice(j + 2)).toEqual(M.notes.slice(j + 1));

      const mg = move("merge", seed);
      expect(mg.move, tag).toBe("merge");
      expect(mg.motif.notes.length).toBe(M.notes.length - 1);
      const g = mg.motif.notes.findIndex((x, k) => JSON.stringify(x) !== JSON.stringify(M.notes[k]));
      expect(mg.motif.notes[g]).toEqual({ ...M.notes[g], len: M.notes[g + 1].at + M.notes[g + 1].len - M.notes[g].at });
      expect(mg.motif.notes.slice(g + 1)).toEqual(M.notes.slice(g + 2));
    }
    const f = move("fragment");
    expect(f.move).toBe("fragment");
    const half = M.notes.filter((x) => x.at < 8).map((x) => ({ ...x, len: Math.min(x.len, 8 - x.at) }));
    expect(f.motif.notes).toEqual([...half, ...half.map((x) => ({ ...x, at: x.at + 8 }))]);

    const inv = move("invert");
    expect(inv.move).toBe("invert");
    expect(inv.motif.notes).toEqual(M.notes.map((x) => ({ ...x, offset: x.offset === 0 ? 0 : -x.offset })));

    const au = move("augment");
    expect(au.move).toBe("augment");
    expect(au.motif.notes).toEqual(M.notes.filter((_, i) => i % 2 === 0).map((x) => ({ ...x, len: Math.min(2 * x.len, 16 - x.at) })));

    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const an = move("answer", seed);
      expect(an.move).toBe("answer");
      expect(rhythm(an.motif.notes)).toEqual(rhythm(M.notes));
      const t = tones(an.motif.notes);
      expect(t[0]).toBe(0);
      // The call ends below the anchor (-1); the answer ends above it.
      expect(t[t.length - 1]).toBeGreaterThan(0);
      expect(motifOk(an.motif, MEL)).toBe(true);
    }

    const re = move("rest");
    expect(re.move).toBe("rest");
    expect(re.motif.notes).toEqual(half);
    expect(re.motif.notes.every((x) => x.at + x.len <= 8)).toBe(true);
  });

  it("a move whose unit breaks a rule of 4.3 comes back as repeat, one case per move", () => {
    // The realisation says the developed unit could only be kept as a plain restatement (a 4.3 break): repeat.
    const breaks = (m: Motif, shift: number) => ({ plain: (m === M && shift === 0 ? 0 : 1) as 0 | 1, breaks: 0 });
    const leaps = (m: Motif, shift: number) => ({ plain: 0 as const, breaks: m === M && shift === 0 ? 0 : 2 });
    const keeps = () => ({ plain: 0 as const, breaks: 0 });
    for (const mv of ["sequence", "tail", "displace", "split", "merge", "fragment", "invert", "augment", "answer", "rest"] as Move[]) {
      const d = move(mv);
      expect(d.move, mv).toBe(mv);
      for (const judge of [breaks, leaps]) {
        const g = guardMove(d, M, judge);
        expect(g.dev.move, mv).toBe("repeat");
        expect(g.dev.motif, mv).toBe(M);
        expect(g.dev.shift, mv).toBe(0);
        expect(g.unit.plain + g.unit.breaks, mv).toBe(0);
      }
      expect(guardMove(d, M, keeps).dev.move, mv).toBe(mv);
    }
    // And at the motif's own rules: a move that would break 4.2 is repeat too.
    const pair: Motif = { ...M, notes: [n(0, 4, 0), n(4, 1, 0), n(5, 1, 1), n(6, 1, 0)] };
    expect(motifOk(pair, MEL)).toBe(true);
    expect(move("split", 1, pair).move).toBe("repeat"); // the only note long enough to split makes three equal in a row
    expect(move("invert", 1, M, { ...MEL, net: [-1, 0] }).move).toBe("repeat"); // net -1 becomes +1
    expect(move("merge", 1, { ...M, notes: [n(0, 4, 0), n(4, 4, 1)] }).move).toBe("repeat"); // one note left
    expect(move("tail", 1, { ...M, notes: [n(0, 8, 0), n(8, 8, 1)] }).move).toBe("repeat"); // too few tones
    expect(move("rest", 1, { ...M, notes: [n(0, 4, 0), n(4, 4, 1)] }).move).toBe("repeat"); // nothing in the second half
  });
});

describe("lead version 4: the guard in the phrase (MELODY-SPEC 4.4, 4.3)", () => {
  // W3 slice d (4.5, V1: a developed slot always differs): was "plays as repeat"; now the slot's other moves, then
  // `sequence` by one rung, then `tail` on its last tone alone, and only then `repeat`, played from the motif as stated.
  it("a developed unit that breaks 4.3 in a phrase plays sequence by a rung or tail on its last tone before repeat, one case per move", () => {
    // Roll's a′ slots take any move: a profile weighting one move alone draws it there at Variation 1.
    const fell: Record<string, number> = { sequence: 0, tail: 0, repeat: 0 };
    for (const mv of ["sequence", "tail", "displace", "split", "merge", "fragment", "invert", "augment", "answer", "rest"] as Move[]) {
      const mel: MelodyDef = { ...GENERIC_MELODY.roll, moves: { repeat: 1, [mv]: 1 } };
      let other = 0;
      for (const mood of MOODS)
        for (const bars of [4, 8])
          for (const seed of SEEDS64) {
            if (other >= 6) break;
            const r = plan("roll", seed, progression(mood), { phrase: bars, variation: 1 }, mel);
            const p = r.plan;
            if (!p) continue;
            p.form.forEach((f, u) => {
              if (f.slot === "a" || p.drawn[u][0] !== mv) return;
              if (p.moves[u][0] === mv) return;
              const tag = `${mv} ${mood} ${bars} ${seed} unit ${u}`;
              expect(["sequence", "tail", "repeat"], tag).toContain(p.moves[u][0]);
              fell[p.moves[u][0]]++;
              other++;
              // `repeat`: played from the motif as stated, its onsets and lengths (the last unit carries the ending).
              if (p.moves[u][0] === "repeat" && u < p.units - 1)
                expect(unitNotes(r, u).map(({ at, len }) => ({ at, len })), tag).toEqual(p.motif.notes.map(({ at, len }) => ({ at, len })));
            });
          }
      if (mv !== "sequence") expect(other, mv).toBeGreaterThan(0);
    }
    // Measured at W3 slice d (six cases a move at most): 31 fell to `sequence`, 0 to `tail`, 29 to `repeat` (Roll's
    // units realised as 4.3's plain restatement at the window's edge, where every move plays the statement's notes).
    expect(fell.sequence).toBeGreaterThan(0);
  }, 30000);
});

// ---- 4.5 ------------------------------------------------------------------------------------------------------------

const TABLE: Record<PlannedStyle, Record<number, string>> = {
  hook: { 1: "a!", 2: "a~ a′!", 4: "a a~ a a′!", 8: "a a a a~ a a a a′!" },
  phrase: { 1: "A!", 2: "A~ B!", 4: "A A′~ A B!", 8: "A A′ v v~ A A′ v B!" },
  roll: { 1: "a!", 2: "a~ a′!", 4: "a a~ a a′!", 8: "a a a a′~ a a a a′!" },
  drift: { 1: "a!", 2: "a~ a′!", 4: "a v~ a v!", 8: "a v a v~ a v a v!" },
};
// U = 16 (4.5, V1; W3 slice c): the U = 8 form twice, the first time ending open (Phrase: on the third), the second
// closed; Hook's first time keeps its last unit stated (only the phrase's last unit is developed).
TABLE.hook[16] = "a a a a a a a a~ a a a a a a a a′!";
TABLE.phrase[16] = "A A′ v v A A′ v B~ A A′ v v A A′ v B!";
TABLE.roll[16] = "a a a a′ a a a a′~ a a a a′ a a a a′!";
TABLE.drift[16] = "a v a v a v a v~ a v a v a v a v!";
const show = (style: PlannedStyle, u: number): string => formOf(style, u).map((f) => f.slot + (f.cad === "open" ? "~" : f.cad === "closed" ? "!" : "")).join(" ");

describe("lead version 4: forms (MELODY-SPEC 4.5)", () => {
  it("each form puts its slots and endings where 4.5's table does, for every style and U", () => {
    for (const style of STYLES) for (const u of [1, 2, 4, 8, 16]) expect(show(style, u), `${style} U=${u}`).toBe(TABLE[style][u]);
  });

  it("each slot takes the moves 4.5 names, in every style, U and seed", () => {
    expect(slotMoves("phrase", "A′")).toEqual(["sequence", "tail"]);
    expect(slotMoves("phrase", "B")).toEqual(["answer", "fragment"]);
    expect(slotMoves("drift", "v")).toEqual(["sequence", "augment"]);
    for (const style of STYLES) for (const s of ["a", "A"] as Slot[]) expect(slotMoves(style, s)).toEqual(["repeat"]);
    for (const style of STYLES)
      for (const u of [1, 2, 4, 8, 16])
        for (const seed of SEEDS16) {
          const form = formOf(style, u);
          const mel = GENERIC_MELODY[style];
          const moves = formMoves(style, form, 1, mel, createRng(seed));
          form.forEach((f, i) => {
            const tag = `${style} U=${u} ${seed} unit ${i}`;
            const allowed = slotMoves(style, f.slot).filter((m) => (mel.moves[m] ?? 0) > 0);
            if (f.slot === "a" || f.slot === "A") expect(moves[i], tag).toEqual(["repeat"]);
            else {
              expect(allowed, tag).toContain(moves[i][0]);
              // Hook at Variation 1: its tail and one displace (4.5).
              if (style === "hook" && moves[i][0] !== "displace") expect(moves[i], tag).toEqual([moves[i][0], "displace"]);
            }
          });
        }
  });

  it("planMotifPhrase plays its style's form for every U it is given", () => {
    for (const style of STYLES)
      for (const bars of phrasesFor(style))
        for (const seed of SEEDS16.slice(0, 4)) {
          const r = plan(style, seed, progression("dark"), { phrase: bars });
          expect(r.plan, `${style} ${bars}`).not.toBeNull();
          expect(r.plan!.form).toEqual(formOf(style, r.plan!.units));
          expect(r.plan!.units * r.plan!.unitSteps).toBe(r.line.steps);
        }
  });

  // Was an expected failure at M3 (8 of 192, C49a): released at M4's fix, where Hook's motif leans on Shape at every
  // U (MELODY-SPEC 5, "inside the motif") and all 192 same-chord comparisons hold.
  it("in Hook only the last unit differs from the first, beyond the half's ending note", () => {
    let checked = 0;
    for (const mood of MOODS)
      for (const bars of [2, 4, 8])
        for (const seed of SEEDS64) {
          const input = progression(mood);
          const r = plan("hook", seed, input, { phrase: bars });
          const p = r.plan!;
          const open = p.form.findIndex((f) => f.cad === "open");
          // The open ending is the half's last note (4.5: the half ends open by its last note only).
          const cut = (u: number) => (u === open ? unitNotes(r, u).slice(0, -1) : unitNotes(r, u));
          for (let u = 1; u < p.units - 1; u++) {
            if (!sameChords(input, p.unitSteps, 0, u)) continue;
            const a = cut(0);
            const b = cut(u);
            const len = Math.min(a.length, b.length);
            expect(b.slice(0, len), `${mood} ${bars} ${seed} unit ${u}`).toEqual(a.slice(0, len));
            expect(unitNotes(r, u).length).toBe(unitNotes(r, 0).length);
            checked++;
          }
        }
    expect(checked).toBe(192);
  });

  // Expected failure, owner V3 (Open in docs/reviews/W3.md): 124 of 132 hold at the W3 fix; 8 bent, all 8 bars: dark
  // 113867, 185138, 470222; major 113867, 185138, 272247, 391032, 470222. W3 slice b built 4.3's fix (the unit before
  // a statement yields); 113867 was bent again by slice d (4450856: B, which played `repeat` there, now plays `answer`,
  // and A's first statement is realised a rung higher than its third-unit restatement). Goes red if all 132 hold.
  owned("leadMotifPhrase:restate-u4")("in Phrase at U = 4 units one and three are the same notes on the same chords", () => {
    let checked = 0;
    for (const mood of MOODS)
      for (const bars of [8, 4])
        for (const seed of SEEDS64) {
          const input = progression(mood);
          const r = plan("phrase", seed, input, { phrase: bars });
          if (r.plan!.units !== 4 || !sameChords(input, r.plan!.unitSteps, 0, 2)) continue;
          expect(unitNotes(r, 2), `${mood} ${bars} ${seed}`).toEqual(unitNotes(r, 0));
          checked++;
        }
    expect(checked).toBe(132);
  });

  // W2 slice a (links, 4.2): Phrase, 2 bars, seed 90110 falls back to version 3 at the default Tension: a free link
  // lifts the second unit to the first's top, the one peak lowers the first under it and its open ending finds no
  // third or fifth below (4.6, 4.7: one peak gives way, the open ending relaxes; W3).
  owned("leadMotifPhrase:variation-ends")("at Variation 0 every unit after the first is the motif restated; at 1 every slot not a or A is developed", () => {
    for (const style of STYLES)
      for (const bars of phrasesFor(style))
        for (const seed of SEEDS16) {
          const input = progression("dark");
          const r0 = plan(style, seed, input, { phrase: bars, variation: 0 });
          expect(r0.plan!.moves.every((m) => m.length === 1 && m[0] === "repeat"), `${style} ${bars} ${seed}`).toBe(true);
          expect(r0.plan!.drawn.every((m) => m.length === 1 && m[0] === "repeat")).toBe(true);
          const r1 = plan(style, seed, input, { phrase: bars, variation: 1 });
          r1.plan!.form.forEach((f, u) => {
            if (f.slot === "a" || f.slot === "A") expect(r1.plan!.drawn[u]).toEqual(["repeat"]);
            else expect(r1.plan!.drawn[u][0], `${style} ${bars} ${seed} ${u}`).not.toBe("repeat");
          });
        }
  });

  // W3 slice d (4.5, V1: "a developed slot always differs"): was one test at the M4 bounds (Hook 0.12, Phrase 0.19, Roll
  // 0.23, Drift 0.235), owned by W3; now 4.5's line, `repeat` on 2% of developed slots or fewer, one test a style.
  // Measured at W3 slice d, 4 and 8 bars, three moods, 64 seeds: Hook 0 of 384, Phrase 12 of 876 (1.4%), Drift 4 of
  // 576 (0.7%); Roll 122 of 576 (21.2%), open (V3, docs/reviews/W3.md).
  const repeatShare = (style: PlannedStyle): { dev: number; rep: number } => {
    let dev = 0;
    let rep = 0;
    for (const mood of MOODS)
      for (const bars of [4, 8])
        for (const seed of SEEDS64) {
          const p = plan(style, seed, progression(mood), { phrase: bars, variation: 1 }).plan!;
          p.form.forEach((f, u) => {
            if (f.slot === "a" || f.slot === "A") return expect(p.moves[u]).toEqual(["repeat"]);
            dev++;
            if (p.moves[u][0] === "repeat") rep++;
          });
        }
    return { dev, rep };
  };
  for (const style of STYLES)
    (style === "roll" ? owned("leadMotifPhrase:variation-share-roll") : it)(`${style}: at Variation 1 a developed slot plays repeat on 2% of slots or fewer (4.5)`, () => {
      const { dev, rep } = repeatShare(style);
      expect(dev, style).toBeGreaterThan(300);
      expect(rep / dev, style).toBeLessThanOrEqual(0.02);
    }, 30000);
});

// ---- 4.6 ------------------------------------------------------------------------------------------------------------

describe("lead version 4: contour (MELODY-SPEC 4.6)", () => {
  const SHAPES: LeadShape[] = ["rise", "fall", "arch", "valley", "zigzag", "flat"];
  /** Whether rungs follow 4.6's formula: some lo and span (span >= the rungs' own spread, >= 1) put every rung within one of lo + contour x span. */
  const followsContour = (r: readonly number[], c: readonly number[]): boolean => {
    const spread = Math.max(...r) - Math.min(...r);
    for (let span = Math.max(1, spread); span <= spread + 4; span += 0.25)
      for (let lo = Math.min(...r) - span - 1; lo <= Math.max(...r) + 1; lo += 0.125) if (r.every((x, u) => Math.abs(x - (lo + c[u] * span)) <= 1)) return true;
    return false;
  };

  it("the planned anchors follow the contour within one rung and move at most `stride` rungs, at the styles' own Range and Range 1 (U = 4 and 8)", () => {
    // Hook holds one height by spec 8.5 (only the last unit changes): its Shape is carried to M4. Here Phrase, Roll and Drift.
    let moving = 0;
    for (const style of ["phrase", "roll", "drift"] as PlannedStyle[])
      for (const range of [undefined, 1])
        for (const shape of SHAPES)
          for (const bars of [4, 8])
            for (const seed of SEEDS16) {
              const input = progression("major");
              const r = plan(style, seed, input, { phrase: bars, shape, ...(range === undefined ? {} : { range }) });
              const p = r.plan!;
              if (p.units < 4) continue;
              const tag = `${style} range ${range ?? "default"} ${shape} U=${p.units} ${seed}`;
              const stride = GENERIC_MELODY[style].stride ?? 2;
              const ref = ladder(input.chordAt(0), r.ctx);
              const c = Array.from({ length: p.units }, (_, u) => contour(shape, u / (p.units - 1), 0.5));
              expect(p.anchors, tag).toEqual(p.rungs.map((x) => ref[x]));
              for (let u = 1; u < p.units; u++) expect(Math.abs(p.rungs[u] - p.rungs[u - 1]), tag).toBeLessThanOrEqual(stride);
              if (shape === "flat") expect(new Set(p.rungs).size, tag).toBe(1);
              else {
                expect(Math.max(...p.rungs) - Math.min(...p.rungs), tag).toBeGreaterThanOrEqual(1);
                expect(followsContour(p.rungs, c), `${tag} ${p.rungs}`).toBe(true);
                moving++;
              }
              // Phrase states A at one height (4.5).
              if (style === "phrase") expect(new Set(p.rungs.filter((_, u) => p.form[u].slot === "A")).size, tag).toBe(1);
            }
    expect(moving).toBeGreaterThan(500);
  });

  it("Rise and Fall give different anchor paths at the styles' own Range, and Hook holds one height", () => {
    for (const style of ["phrase", "roll", "drift"] as PlannedStyle[])
      for (const bars of [4, 8])
        for (const seed of SEEDS16) {
          const rise = plan(style, seed, progression("dark"), { phrase: bars, shape: "rise" }).plan!;
          const fall = plan(style, seed, progression("dark"), { phrase: bars, shape: "fall" }).plan!;
          if (rise.units < 4) continue;
          expect(rise.rungs[rise.units - 1], `${style} ${bars} ${seed}`).toBeGreaterThan(rise.rungs[0]);
          expect(fall.rungs[fall.units - 1], `${style} ${bars} ${seed}`).toBeLessThan(fall.rungs[0]);
        }
    for (const seed of SEEDS16) expect(new Set(plan("hook", seed, progression("dark"), { phrase: 8, shape: "rise" }).plan!.rungs).size).toBe(1);
  });

  it("with peak once the phrase's highest pitch sounds in one unit only (64 seeds)", () => {
    let multi = 0;
    for (const mood of MOODS)
      for (const bars of [4, 8])
        for (const seed of SEEDS64) {
          const r = plan("phrase", seed, progression(mood), { phrase: bars });
          expect(GENERIC_MELODY.phrase.peak).toBe("once");
          if (r.plan!.units < 2) continue;
          const top = Math.max(...r.line.notes.map((x) => x.midi));
          const holders = new Set(r.line.notes.filter((x) => x.midi === top).map((x) => unitOf(x.at, r)));
          expect(holders.size, `${mood} ${bars} ${seed}`).toBe(1);
          multi++;
        }
    expect(multi).toBeGreaterThan(300);
  });
});

// ---- 4.7 and the whole phrase -----------------------------------------------------------------------------------

describe("lead version 4: endings and the whole phrase (MELODY-SPEC 4.7, 3.1)", () => {
  const each = (fn: (r: MotifPhrase, tag: string, input: ReturnType<typeof progression>, style: PlannedStyle) => void): void => {
    for (const mood of MOODS) {
      const input = progression(mood);
      for (const style of STYLES)
        for (const bars of phrasesFor(style))
          for (const seed of SEEDS64) fn(plan(style, seed, input, { phrase: bars }), `${mood} ${style} ${bars} ${seed}`, input, style);
    }
  };

  it("the last note is the root (or the third with no root in reach), the longest of its half, then rest", () => {
    let roots = 0;
    let all = 0;
    each((r, tag, input, style) => {
      const ns = r.line.notes;
      const last = ns[ns.length - 1];
      const chord = input.chordAt(last.at);
      const l = ladder(chord, r.ctx);
      const stride = GENERIC_MELODY[style].stride ?? 2;
      expect([pc(chord[0]), pc(chord[1])], tag).toContain(pc(last.midi));
      if (pc(last.midi) === pc(chord[0])) roots++;
      else {
        // The third only where no root is in reach of the note before (a fifth, `stride` rungs), or for the one peak.
        const before = r.plan!.beforeEnd;
        const rb = l.indexOf(l.reduce((x, m) => (Math.abs(m - before) < Math.abs(x - before) ? m : x)));
        const top = Math.max(...ns.slice(0, -1).map((x) => x.midi));
        const open = r.plan!.openMidi;
        const reach = l.filter((m) => pc(m) === pc(chord[0]) && Math.abs(m - before) <= MAX_LEAP && Math.abs(l.indexOf(m) - rb) <= stride && m !== open);
        expect(reach.every((m) => GENERIC_MELODY[style].peak === "once" && m >= top), tag).toBe(true);
      }
      all++;
      const half = r.plan && r.plan.units >= 2 ? r.line.steps / 2 : 0;
      for (const x of ns.slice(0, -1)) if (x.at >= half) expect(x.len, tag).toBeLessThan(last.len);
      const rest = Math.max(2, Math.round(r.line.steps / 16));
      expect(last.at + last.len + (GENERIC_PROFILES[style].endRest ?? rest), tag).toBeLessThanOrEqual(r.line.steps);
    });
    console.log(`M3: closed on the root ${roots} of ${all}`);
    expect(roots / all).toBeGreaterThan(0.8);
  });

  it("with two or more units the first half ends on a third or fifth, never the pitch the phrase closes on", () => {
    let n2 = 0;
    each((r, tag, input) => {
      const p = r.plan!;
      if (p.units < 2) return;
      const h = p.form.findIndex((f) => f.cad === "open");
      expect(h, tag).toBe(p.units / 2 - 1);
      const inHalf = r.line.notes.filter((x) => unitOf(x.at, r) === h);
      const open = inHalf[inHalf.length - 1];
      const chord = input.chordAt(open.at);
      expect([pc(chord[1]), pc(chord[2])], tag).toContain(pc(open.midi));
      expect(open.midi, tag).not.toBe(r.line.notes[r.line.notes.length - 1].midi);
      n2++;
    });
    expect(n2).toBeGreaterThan(1000);
  });

  it("every line has no outside, wide or ending break and stays in the scale (64 seeds, three moods, four chords)", () => {
    each((r, tag, input) => {
      const b = lineBreaks(r.line, r.ctx);
      expect([b.outside, b.wide, b.ending], tag).toEqual([0, 0, 0]);
      for (const x of r.line.notes) expect(input.scale, tag).toContain(pc(x.midi));
      for (let i = 1; i < r.line.notes.length; i++) expect(r.line.notes[i].at, tag).toBeGreaterThan(r.line.notes[i - 1].at);
    });
  });

  it("the fallback to version 3 is used on 0 of 64 seeds for the generic profiles, and a forced cap reaches it", () => {
    resetMotifFallbacks();
    let plain = 0;
    let units = 0;
    for (const mood of MOODS)
      for (const style of STYLES)
        for (const seed of SEEDS64) {
          const r = plan(style, seed, progression(mood));
          expect(r.fallback, `${mood} ${style} ${seed}`).not.toBe(2);
          plain += r.plan!.plain;
          units += r.plan!.units;
        }
    expect(motifFallbacks()).toBe(0);
    // C48b: the plain restatement in whole phrases at the styles' own knobs (measured 126 of 1,950 units: Hook 5.2%,
    // Phrase 12.1%, Roll 7.3%, Drift 0.5%).
    expect(plain / units).toBeLessThan(0.1);
    expect(PLAN_TRIES).toBe(8);
    for (const style of STYLES) {
      const input = progression("dark");
      const k = knobs(style, 77);
      const r = planMotifPhrase(k, GENERIC_PROFILES[style], input, 77, { tries: 0 });
      expect(r.fallback).toBe(2);
      expect(r.plan).toBeNull();
      expect(r.line).toEqual(planPhrase(k, GENERIC_PROFILES[style], input, 77).line);
    }
    expect(motifFallbacks()).toBe(4);
    resetMotifFallbacks();
    expect(motifFallbacks()).toBe(0);
  });

  it("the same seed gives the same phrase", () => {
    for (const style of STYLES) for (const seed of SEEDS16) expect(plan(style, seed, progression("deep")).line).toEqual(plan(style, seed, progression("deep")).line);
  });

  it("this test file uses no Math.random", () => {
    expect(phraseTestSrc.replace(/Math\.random(?= used)|no Math\.random/g, "")).not.toMatch(/Math\.random\(/);
  });
});

// W3 review E1 (4.6, V1): "in a Hook ... Shape shapes the motif itself: Rise makes the motif's net move positive, Fall
// negative, Flat zero, Arch and Valley put its highest or lowest tone in the middle with a net of zero, Zigzag
// alternates every move". `hookNet` and `hookShapeOk` are built and `drawMotif` draws under them (its `hook`), but the
// planner does not pass it: wired, it turned kept lines red (docs/reviews/W3.md, Open). The lean stays; this line is
// owned by V3.
describe("W3 fix E1: Shape in a Hook (4.6, V1)", () => {
  it("hookNet: Rise the profile's positive nets, Fall its negative ones, Flat, Arch, Valley 0, Zigzag and Free the profile's", () => {
    expect(hookNet("rise", [-1, 0, 1])).toEqual([1]);
    expect(hookNet("rise", [0])).toEqual([1]);
    expect(hookNet("fall", [-2, -1, 0, 1])).toEqual([-2, -1]);
    expect(hookNet("fall", [0])).toEqual([-1]);
    for (const s of ["flat", "arch", "valley"] as const) expect(hookNet(s, [-1, 1])).toEqual([0]);
    expect(hookNet("zigzag", [-1, 0])).toEqual([-1, 0]);
    expect(hookNet("free", [0])).toEqual([0]);
  });
  it("hookShapeOk: Zigzag alternates every move; Arch and Valley hold their extreme inside, never first or last", () => {
    expect(hookShapeOk([0, 1, 0, 1], "zigzag", true)).toBe(true);
    expect(hookShapeOk([0, 1, 2], "zigzag", true)).toBe(false);
    expect(hookShapeOk([0, 1, 1], "zigzag", false)).toBe(false);
    expect(hookShapeOk([0, 1, 2, 0], "arch", true)).toBe(true);
    expect(hookShapeOk([0, 1, 2, 2], "arch", true)).toBe(false);
    expect(hookShapeOk([0, 1], "arch", true)).toBe(false);
    expect(hookShapeOk([0, 1, 2], "arch", false)).toBe(true);
    expect(hookShapeOk([0, -1, 0], "valley", true)).toBe(true);
    expect(hookShapeOk([0, 1, 0], "valley", true)).toBe(false);
    expect(hookShapeOk([0, 2, 0], "rise", true)).toBe(true);
  });
  const HOOK_VIBES = ["deepHouse", "breakbeat", "deepTechno"];
  owned("leadMotifPhrase:hook-shape")("in a Hook each Shape gives the motif its net sign and contour, generic Hook and the Hook vibes, 64 seeds", () => {
    const input = progression("dark");
    const bad: string[] = [];
    for (const vibe of [undefined, ...HOOK_VIBES]) {
      const def = vibe ? VIBES[vibe] : undefined;
      const profile = vibe ? leadProfile(vibe, "hook", undefined, def!.lead, 4, def!.melody === "v3" ? undefined : def!.melody) : GENERIC_PROFILES.hook;
      for (const shape of ["rise", "fall", "flat", "arch", "valley", "zigzag"] as const)
        for (const seed of SEEDS64) {
          const r = planMotifPhrase(leadKnobs({ ...(def?.leads?.layer1 ?? {}), style: "hook", seed, shape } as never), profile, input, seed);
          const t = r.plan ? r.plan.motif.notes.filter((n) => n.role === "tone").map((n) => n.offset) : [];
          const net = t.length ? t[t.length - 1] - t[0] : NaN;
          const ok = shape === "rise" ? net > 0 : shape === "fall" ? net < 0 : shape === "zigzag" ? hookShapeOk(t, shape, true) : net === 0 && hookShapeOk(t, shape, true);
          if (!ok) bad.push(`${vibe ?? "generic"} ${shape} ${seed}`);
        }
    }
    expect(bad).toEqual([]);
  });
});

// W3 review M3 (4.5, V1): no knob reaches U = 16 (PHRASE_BARS ends at 8 bars and every cell is a bar or more), so a
// Phrase profile whose cell is half a bar (motifBars unset) is planned over 8 bars here: 16 units, unit 8 ends the first
// period open, "the first closing on the third". Measured at the W3 fix: version 4 plans 0 of 64 (every attempt is
// refused; fallback 2, version 3's planner), so the third-first ending cannot be judged. Open, owner V3 (W3.md).
describe("W3 fix M3: Phrase at U = 16", () => {
  owned("leadMotifPhrase:u16-third")("unit 8 ends open on its chord's third where the third is in reach; the last unit closes", () => {
    const base = GENERIC_PROFILES.phrase;
    const cell = base.cells.find((c) => c.styles.includes("phrase"))!;
    const half = { ...cell, beats: 2, onsets: cell.onsets.filter((o) => o.at < 8).map((o) => ({ ...o, len: Math.min(o.len, 8 - o.at) })) };
    const melody: MelodyDef = { ...GENERIC_MELODY.phrase, motifBars: undefined };
    const profile = { ...base, cells: [half], melody };
    const input = progression("dark");
    let third = 0;
    let planned = 0;
    const out: string[] = [];
    for (const seed of SEEDS64) {
      const r = planMotifPhrase(knobs("phrase", seed, { phrase: 8 }), profile, input, seed);
      if (!r.plan || r.fallback) continue;
      expect(r.plan.units).toBe(16);
      expect(r.plan.form[7].cad).toBe("open");
      expect(r.plan.form[15].cad).toBe("closed");
      planned++;
      const chord = input.chordAt(7 * 8 + 7).map(pc);
      if (r.plan.openMidi !== undefined && pc(r.plan.openMidi) === chord[1]) third++;
      else out.push(`${seed}:${r.plan.openMidi}`);
    }
    expect(planned, "planned by version 4").toBeGreaterThanOrEqual(THIRD_PLANNED);
    expect(third, out.join(" ")).toBeGreaterThanOrEqual(THIRD_AT);
  });
});
