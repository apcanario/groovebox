/**
 * Row N1 (bundle 11e, Carried C49, C51, C52, C53, C54): the planner's missing features, slices a to d and the review's
 * fix. Each test fails on the planner before its fix (measured counts in docs/reviews/N1.md, slices a to d, and
 * docs/reviews/N1-review.md, "Fix").
 */
import { describe, expect, it } from "vitest";
import { auditLead } from "./leadAudit.ts";
import { BACK_MAX } from "./leadKit.ts";
import { drawMotif, figureRoles, formOf, GENERIC_MELODY, unheld, unitBackBreaks, motifFallbacks, motifRng, onChain, planMotifPhrase, realizeUnit, resetMotifFallbacks, resolveFigures, suspendMotif, type Motif, type MotifNote, type MotifPhrase } from "./leadMotif.ts";
import { createRng } from "./random.ts";
import type { CellDef, MelodyDef } from "./data.ts";
import type { LineContext } from "./leadKit.ts";
import { buildChord } from "./chords.ts";
import { scalePitchClasses } from "./scales.ts";
import { changeLoops, GENERIC_PROFILES, leadProfile, profileFrom, type PlanInput } from "./leadPlanned.ts";
import { STYLES } from "./styles.ts";
import { leadKnobs, lineBreaks } from "./leadKit.ts";
import { playLead } from "./leadPrint.ts";
import { phraseBars } from "./leadStyles.ts";
import { melodyAudit4 } from "./melodyAudit.ts";

describe("lead version 4 planner, N1 slice a", () => {
  it("Minimal techno falls back to version 3 on 0 of 64 seeds at default knobs (C52b; 64 of 64 before)", () => {
    // Its pool [0, 3, 7] leaves the root and third of a chord on another degree out of the ladder: the closed ending
    // lands on the fifth there (spec 10.3), and a unit on a one-pitch-class ladder holds a pitch rather than leap.
    resetMotifFallbacks();
    melodyAudit4("minimalTechno", 64);
    expect(motifFallbacks()).toBe(0);
  });
});

describe("lead version 4 planner, N1 slice b", () => {
  const bigLeapCheck = (loop: number): void => {
    const { gen, song } = auditLead("drumAndBass");
    const bars = phraseBars(gen);
    const from = 16 * bars * loop;
    const chordAt = (step: number) => buildChord(song.key, song.mood, song.degrees[Math.floor(step / 16) % song.degrees.length]).tones;
    for (const { seed } of melodyAudit4("drumAndBass", 64)) {
      resetMotifFallbacks();
      const notes = playLead({ ...gen, seed }, bars * (loop + 1), song, { version: 4, vibe: "drumAndBass" }).filter((n) => n.at >= from);
      expect(motifFallbacks(), `seed ${seed}: fell back to version 3`).toBe(0);
      for (let b = 0; b < bars; b += 8) {
        const ns = notes.filter((n) => n.at >= from + 16 * b && n.at < from + 16 * (b + 8));
        const big = ns.flatMap((n, i) => (i > 0 && Math.abs(n.midi - ns[i - 1].midi) >= 8 ? [i] : []));
        expect(big.length, `seed ${seed} L${loop} bars ${b + 1} to ${b + 8}: leaps of a sixth or more`).toBe(1);
        const i = big[0];
        const d = ns[i].midi - ns[i - 1].midi;
        expect([8, 9, 12], `seed ${seed}: leap ${d}`).toContain(Math.abs(d));
        expect(i + 1, `seed ${seed}: a note after the leap`).toBeLessThan(ns.length);
        const back = ns[i + 1].midi - ns[i].midi;
        // Spec 10.3's step back, as lineBreaks counts it: the other way, a scale step (2 semitones at most) or a tone of
        // the chord sounding there a fourth away at most. A move of 3 to 5 semitones off the chord fails.
        expect(Math.sign(back), `seed ${seed}: goes back`).toBe(-Math.sign(d));
        expect(Math.abs(back), `seed ${seed}: a fourth at most`).toBeLessThanOrEqual(BACK_MAX);
        const onChord = chordAt(ns[i + 1].at).map((t) => ((t % 12) + 12) % 12).includes(((ns[i + 1].midi % 12) + 12) % 12);
        expect(Math.abs(back) <= 2 || onChord, `seed ${seed}: back ${back}, a scale step or onto a chord tone`).toBe(true);
      }
    }
  };

  // What these check: one leap of a sixth or an octave per 8 bars, and a step back of at most 5 semitones as lineBreaks
  // counts it. They do not meet the row's "(tested)" step-back line: M6's reading (a scale step back, 2 semitones at
  // most) judges that line and stays it.fails (m6Profiles.test.ts drumAndBass:bigLeap; 22 of 64 seeds meet it).
  it("Drum and bass: each 8 bars of the first phrase hold exactly one leap of a sixth or an octave, and the next move goes back the other way by a scale step or onto a chord tone a fourth away at most (lineBreaks' step back; 64 seeds; 0 of 64 before, C49g, C53d)", () => {
    bigLeapCheck(0);
  });

  it("Drum and bass: the same after four change points at the style file's Lock (Lock keeps the leap, ctx.bigLeaps; N1 review S3)", () => {
    const { gen } = auditLead("drumAndBass");
    bigLeapCheck(4 * changeLoops(profileFrom(STYLES.drumAndBass.lead!), phraseBars(gen)));
  });

});

describe("lead version 4 planner, N1 review E3: the big leap at a unit boundary (MELODY-SPEC 4.3, 4.5)", () => {
  // Where Drum and bass's leap sits in the first phrase over 64 seeds: at a unit's first onset, or inside a stated A
  // (A no longer heard as A, 4.5). Its form is A, A′, A, B in 2-bar units.
  const where = (): { start: number; insideA: number } => {
    const { gen, song } = auditLead("drumAndBass");
    const bars = phraseBars(gen);
    const us = 16 * (STYLES.drumAndBass.melody as MelodyDef).motifBars!;
    const form = formOf("phrase", bars * 16 / us);
    let start = 0;
    let insideA = 0;
    for (const { seed } of melodyAudit4("drumAndBass", 64)) {
      const ns = playLead({ ...gen, seed }, bars, song, { version: 4, vibe: "drumAndBass" });
      const i = ns.findIndex((n, j) => j > 0 && Math.abs(n.midi - ns[j - 1].midi) >= 8);
      const u = Math.floor(ns[i].at / us);
      const first = ns.findIndex((n) => Math.floor(n.at / us) === u) === i;
      if (first) start++;
      else if (form[u].slot === "A") insideA++;
    }
    return { start, insideA };
  };

  it("unit starts are tried before any inner onset, a stated A's inner onsets last: at a unit start on 25 of 64, inside a stated A on 7 (18 and 9 before)", () => {
    const w = where();
    expect(w.start).toBeGreaterThanOrEqual(25);
    expect(w.insideA).toBeLessThanOrEqual(7);
  });

  // W3 slice b (4.3 as V1 rewrote it): at a unit's start or inside a developed unit, never inside a stated unit; where no
  // place outside one keeps one leap per stretch the count wins and the seed is listed (4 at most). Was owned W3: "the
  // leap sits at a unit boundary on 64 of 64 seeds" (docs/reviews/W3.md, rewritten tests). Measured at slice b: a
  // unit start on 37 (A 17, A′ 12, B 8), inside A′ 15, inside B 8, inside a stated A 4.
  // W4 slice b (Drum and bass `peak` "any", docs/reviews/W4.md): seed 5130368 joins, 4 seeds at most on any one block.
  const COUNT_WON = [44502485, 359405638, 107463204, 1265446474, 5130368];
  it("the leap sits at a unit start or inside a developed unit; inside a stated unit only on the seeds listed (4 at most on one block), where the count won", () => {
    const { gen, song } = auditLead("drumAndBass");
    const bars = phraseBars(gen);
    const us = 16 * (STYLES.drumAndBass.melody as MelodyDef).motifBars!;
    const form = formOf("phrase", bars * 16 / us);
    const won: number[] = [];
    for (const { seed } of melodyAudit4("drumAndBass", 64)) {
      const ns = playLead({ ...gen, seed }, bars, song, { version: 4, vibe: "drumAndBass" });
      const i = ns.findIndex((n, j) => j > 0 && Math.abs(n.midi - ns[j - 1].midi) >= 8);
      const u = Math.floor(ns[i].at / us);
      const first = ns.findIndex((n) => Math.floor(n.at / us) === u) === i;
      if (!first && form[u].slot === "A") won.push(seed);
    }
    expect(won.length).toBeLessThanOrEqual(4);
    expect(COUNT_WON).toEqual(expect.arrayContaining(won));
  });

  it("Drum and bass: exactly one leap of a sixth or an octave per 8 bars on every loop to the fourth change point, 64 seeds (4.3, W3)", () => {
    const { gen, song } = auditLead("drumAndBass");
    const bars = phraseBars(gen);
    const loops = 4 * changeLoops(profileFrom(STYLES.drumAndBass.lead!), bars);
    const off: string[] = [];
    // W3 fix (S2): every leap of every 8-bar stretch of every loop is placed as the first phrase's is: inside a stated
    // A (not its first onset) only on the seeds where the count won (COUNT_WON, 4 at most).
    const us = 16 * (STYLES.drumAndBass.melody as MelodyDef).motifBars!;
    const form = formOf("phrase", (bars * 16) / us);
    const won = new Set<number>();
    for (const { seed } of melodyAudit4("drumAndBass", 64)) {
      const all = playLead({ ...gen, seed }, bars * (loops + 1), song, { version: 4, vibe: "drumAndBass" });
      for (let l = 0; l <= loops; l++)
        for (let b = 0; b < bars; b += 8) {
          const from = 16 * (bars * l + b);
          const ns = all.filter((n) => n.at >= from && n.at < from + 128);
          const leaps = ns.map((_, j) => j).filter((j) => j > 0 && Math.abs(ns[j].midi - ns[j - 1].midi) >= 8);
          if (leaps.length !== 1) off.push(`${seed} L${l} b${b}: ${leaps.length}`);
          for (const j of leaps) {
            const at = ns[j].at - 16 * bars * l;
            const u = Math.floor(at / us);
            const first = ns.findIndex((n) => Math.floor((n.at - 16 * bars * l) / us) === u) === j;
            if (!first && form[u].slot === "A") won.add(seed);
          }
        }
    }
    expect(off).toEqual([]);
    expect(won.size).toBeLessThanOrEqual(4);
    expect(COUNT_WON).toEqual(expect.arrayContaining([...won]));
  });
});

describe("lead version 4 planner, N1 slice b: Roll's sequence (MELODY-SPEC 4.5, C49h)", () => {
  // One chord a bar (F, a four-chord loop) or one chord for the whole phrase.
  const input = (mood: "dark" | "major", moving: boolean): PlanInput => {
    const chords = (moving ? [0, 5, 2, 6] : [0]).map((d) => buildChord("F", mood, d).tones);
    return { scale: scalePitchClasses("F", mood), tonic: 5, chordAt: (s) => chords[Math.floor(s / 16) % chords.length] };
  };
  const plan = (seed: number, inp: PlanInput, bars: number): MotifPhrase =>
    planMotifPhrase(leadKnobs({ style: "roll", seed, phrase: bars } as never), GENERIC_PROFILES.roll, inp, seed);
  const SEEDS = Array.from({ length: 32 }, (_, i) => 3001 + i * 7919);

  it("an a unit after a chord change is restated a rung up or down; one on the chord before, as stated (0 before: Roll's a slots were repeat)", () => {
    let shifted = 0;
    for (const mood of ["dark", "major"] as const)
      for (const bars of [4, 8])
        for (const seed of SEEDS) {
          for (const moving of [true, false]) {
            const r = plan(seed, input(mood, moving), bars);
            const p = r.plan!;
            const tag = `${mood} ${bars} ${seed} ${moving}`;
            expect(p.sequenced, tag).toHaveLength(p.units);
            p.form.forEach((f, u) => {
              const change = moving && u > 0 && f.slot === "a";
              if (change) expect([-1, 1], `${tag} unit ${u}`).toContain(p.sequenced[u]);
              else expect(p.sequenced[u], `${tag} unit ${u}`).toBe(0);
              if (change) shifted++;
            });
            // The slot stays a: the motif as stated, at a new height (4.4), so its move is recorded as repeat.
            p.form.forEach((f, u) => f.slot === "a" && expect(p.moves[u], `${tag} unit ${u}`).toEqual(["repeat"]));
          }
        }
    expect(shifted).toBeGreaterThan(0);
  });
});

describe("lead version 4 planner, N1 slice b: the step back into the closed ending (MELODY-SPEC 4.3, 4.7; C49e)", () => {
  it("of the root's (or the third's) pitches in reach, the closed ending takes one that leaves no step back owed after a leap where one does: Roll 21 of 192 phrases still owe one (26 before)", () => {
    // Counted with lineBreaks' `back` at the last note: the line's count less the count without its last note. Generic
    // profiles, default knobs, 64 seeds, three moods, one chord a bar. Hook 37, Phrase 14 and Drift 8 are unchanged:
    // their only root in reach leaves the step back owed (docs/reviews/N1.md, "Slice b").
    const SEEDS = Array.from({ length: 64 }, (_, i) => 3001 + i * 7919);
    const owed = (style: "hook" | "phrase" | "roll" | "drift"): number => {
      let n = 0;
      for (const mood of ["dark", "major", "deep"] as const)
        for (const seed of SEEDS) {
          const chords = [0, 5, 2, 6].map((d) => buildChord("F", mood, d).tones);
          const input: PlanInput = { scale: scalePitchClasses("F", mood), tonic: 5, chordAt: (s) => chords[Math.floor(s / 16) % 4] };
          const r = planMotifPhrase(leadKnobs({ style, seed } as never), GENERIC_PROFILES[style], input, seed);
          const ctx = { ...r.ctx, end: false };
          const all = lineBreaks(r.line, ctx).back;
          const but = lineBreaks({ ...r.line, notes: r.line.notes.slice(0, -1) }, ctx).back;
          n += all - but;
        }
      return n;
    };
    expect(owed("roll")).toBeLessThanOrEqual(21);
    expect(owed("hook")).toBeLessThanOrEqual(37);
    expect(owed("phrase")).toBeLessThanOrEqual(14);
    expect(owed("drift")).toBeLessThanOrEqual(8);
  });
});

describe("lead version 4 planner, N1 review E1: back breaks over the whole planned line (MELODY-SPEC 4.3, 10.3; C49e)", () => {
  // Unmet, carried (docs/reviews/N1.md, "Slice d: Done-when status"): lineBreaks' `back` over the whole planned line,
  // generic profiles, default knobs, 64 seeds, three moods (192 phrases a style), one chord a bar: Hook 56, Phrase 59,
  // Roll 33, Drift 39 breaks (Roll 38 before N1 slice b; Drift 42 at slice b, 39 since slice c's figure changes). What is left is a spec choice: "then a step back" at unit
  // boundaries and endings against 4.5's "A heard as A" and 4.7's root-first closed ending (slice b).
  const SEEDS = Array.from({ length: 64 }, (_, i) => 3001 + i * 7919);
  // W3 slice b (4.3, V1; C49e): the step back is owed inside a unit, always; into a stated unit and into the closed
  // ending the leap may stand. The whole line's count above is reported, not judged (it was "Hook 56, Phrase 59, Roll 33,
  // Drift 39 at most" and "0 on each style" over the whole line; docs/reviews/W3.md, rewritten tests).
  it("no planned phrase owes a step back inside a unit (192 phrases a style, 4.3)", () => {
    for (const style of ["hook", "phrase", "roll", "drift"] as const) {
      let n = 0;
      let planned = 0;
      for (const mood of ["dark", "major", "deep"] as const)
        for (const seed of SEEDS) {
          const chords = [0, 5, 2, 6].map((d) => buildChord("F", mood, d).tones);
          const input: PlanInput = { scale: scalePitchClasses("F", mood), tonic: 5, chordAt: (s) => chords[Math.floor(s / 16) % 4] };
          const r = planMotifPhrase(leadKnobs({ style, seed } as never), GENERIC_PROFILES[style], input, seed);
          if (!r.plan) continue;
          planned++;
          n += unitBackBreaks(r.line, r.ctx, r.plan.form, r.plan.unitSteps).length;
        }
      expect(planned, style).toBe(192);
      expect(n, style).toBe(0);
    }
  });
});

describe("lead version 4 planner, N1 slice c: non-chord tones (MELODY-SPEC 4.2 step 4, 4.3; C52a, C51)", () => {
  const C_MINOR = [0, 2, 3, 5, 7, 8, 10];
  const C_MAJOR = [0, 2, 4, 5, 7, 9, 11];
  const ctxOf = (scale: readonly number[], over: Partial<LineContext> = {}): LineContext => ({ scale, chordAt: () => [], lo: 52, hi: 88, end: false, ...over });
  const note = (at: number, role: MotifNote["role"], offset: number): MotifNote => ({ at, len: 2, accent: false, role, offset });

  it("a weak onset before a half bar becomes a passing or neighbour figure where the profile allows no anticipation (none before)", () => {
    // W2 (4.2 step 4 as V1 rewrote it): the kind by what stands either side, any two different rungs passing (an
    // approach note left by step where they are further apart), the anticipation drawn instead before a half bar.
    expect(figureRoles(8, 0, 1)).toEqual(["passing", "anticipation"]);
    expect(figureRoles(8, 1, 1)).toEqual(["neighbour", "anticipation"]);
    expect(figureRoles(4, 0, 2)).toEqual(["passing"]);
    // A cell whose weak onsets all fall just before a half bar (6 before 8, 14 before 16): with no anticipation the
    // motif held no figure at any Tension before slice c.
    const cell: CellDef = { id: "t", beats: 4, styles: ["hook"], onsets: [0, 4, 6, 8, 12, 14].map((at) => ({ at, len: 2 })) } as unknown as CellDef;
    const melody: MelodyDef = { ...GENERIC_MELODY.hook, pitches: [2, 6], figures: { passing: 1, neighbour: 1, anticipation: 0 } };
    let figs = 0;
    for (let seed = 1; seed <= 64; seed++) figs += drawMotif(cell, { busy: 0.5, tension: 1 }, melody, motifRng(seed)).notes.filter((n) => n.role !== "tone").length;
    expect(figs).toBeGreaterThan(0);
  });

  it("a neighbour takes the side that is off the chord and one scale step away where its drawn side is a chord tone", () => {
    // C minor pentatonic over C minor: above C5 (72) the stair holds E flat (75), a chord tone; below it B flat (70).
    const ctx = ctxOf(C_MINOR, { pool: [0, 3, 5, 7, 10], lo: 60, hi: 84 });
    const motif = { notes: [note(0, "tone", 0), note(6, "neighbour", 1), note(8, "tone", 0)] };
    const u = realizeUnit(motif, 72, () => [0, 3, 7], ctx);
    expect(u.notes.map((n) => n.midi)).toEqual([72, 70, 72]);
    expect(u.notes[1].role).toBe("neighbour");
  });

  it("a figure off the chord more than one scale step from its tone sounds the tone early instead (it would not resolve)", () => {
    // Pool C and F over C major: the stair's neighbours of C5 (72) are F (65, 77), off the chord and 3 or 4 scale steps away.
    const ctx = ctxOf(C_MAJOR, { pool: [0, 5], lo: 60, hi: 84 });
    const motif = { notes: [note(0, "tone", 0), note(6, "neighbour", 1), note(8, "tone", 0)] };
    const u = realizeUnit(motif, 72, () => [0, 4, 7], ctx);
    expect(u.notes[1]).toMatchObject({ role: "tone", midi: 72 });
  });

  it("resolveFigures moves a non-chord tone that does not resolve, keeping the line's rules; the closed ending stays", () => {
    const ctx = ctxOf(C_MAJOR, { chordAt: () => [0, 4, 7], lo: 60, hi: 84 });
    // D (74), off the chord, goes on to G (79), three scale steps away: unresolved.
    const line = { steps: 32, notes: [72, 74, 79, 76, 74, 72].map((midi, i) => ({ at: 4 * i, len: 2, accent: false, midi })) };
    const out = resolveFigures(line, ctx);
    expect(out.notes[1].midi).not.toBe(74);
    expect([0, 4, 7].includes(out.notes[1].midi % 12) || Math.abs(out.notes[1].midi - 79) <= 2).toBe(true);
    expect(out.notes.slice(-2)).toEqual(line.notes.slice(-2));
    expect(lineBreaks(out, ctx).back).toBeLessThanOrEqual(lineBreaks(line, ctx).back);
  });
  it("Drift's held tone: a tone that reaches no bar line but sounds over a half bar takes the step above there (C51, Drift Tension; 59 of 64 knob seeds the same before, 48 after)", () => {
    // The Hold cell's motif: two tones inside one bar, the first not the last; no bar line to hold over.
    const melody: MelodyDef = { ...GENERIC_MELODY.drift, figures: { passing: 0, neighbour: 0, anticipation: 1 } };
    const m: Motif = { steps: 32, draws: 1, fallback: false, notes: [{ ...note(0, "tone", 0), len: 4 }, { ...note(4, "tone", 1), len: 8 }, { ...note(20, "tone", 0), len: 8 }] };
    const out = suspendMotif(m, 1, melody, createRng(1));
    // W3 slice b (4.5, V2): the unit's last tone is eligible too (over its half bar, 24); of the two eligible the count
    // holds one, and the seeded order gives the last.
    expect(out.notes.map((n) => `${n.at}/${n.len}${n.role[0]}`)).toEqual(["0/4t", "4/8t", "20/6a", "26/2t"]);
    // On the unit's last tone (was: never): a two-onset unit's second onset is held.
    const last: Motif = { ...m, notes: m.notes.slice(0, 2) };
    expect(suspendMotif(last, 1, melody, createRng(1)).notes.map((n) => `${n.at}/${n.len}${n.role[0]}`)).toEqual(["0/4t", "4/6a", "10/2t"]);
    // A tone of four sixteenths over neither a bar line nor a half bar is split at its middle; one of three is not.
    const four: Motif = { ...m, notes: [{ ...note(0, "tone", 0), len: 4 }, { ...note(4, "tone", 1), len: 4 }] };
    expect(suspendMotif(four, 1, melody, createRng(1)).notes.map((n) => `${n.at}/${n.len}${n.role[0]}`)).toEqual(["0/4t", "4/2a", "6/2t"]);
    const three: Motif = { ...m, notes: [{ ...note(0, "tone", 0), len: 4 }, { ...note(4, "tone", 1), len: 3 }] };
    expect(suspendMotif(three, 1, melody, createRng(1)).notes).toEqual(three.notes);
  });
});

describe("lead version 4 planner, N1 slice d: Ambient's chain (MELODY-SPEC 4.9, C54c)", () => {
  const rhythmOf = (ns: { at: number; len: number; accent?: boolean }[]): string => ns.map((n) => `${n.at}:${n.len.toFixed(4)}:${n.accent ?? ""}`).join(" ");

  // W3 slice a (V2, 4.9): Ambient's `melody` is "v3", so version 4 plays version 3's notes there; the chain path of
  // planMotifPhrase is no longer reached by a style file, and onChain stays tested on its own below.
  it("Ambient's version 4 notes are version 3's, note for note, on the first phrase of 64 seeds, with no fallback (melody \"v3\", V2)", () => {
    const { gen, song } = auditLead("ambient");
    const bars = phraseBars(gen);
    const bad: number[] = [];
    for (const { seed } of melodyAudit4("ambient", 64, { version: 3 })) {
      resetMotifFallbacks();
      const v4 = playLead({ ...gen, seed }, bars, song, { version: 4, vibe: "ambient" });
      expect(motifFallbacks(), `seed ${seed}: fell back to version 3`).toBe(0);
      const v3 = playLead({ ...gen, seed }, bars, song, { version: 3, vibe: "ambient" });
      if (rhythmOf(v4) !== rhythmOf(v3) || v4.map((n) => n.midi).join() !== v3.map((n) => n.midi).join()) bad.push(seed);
    }
    expect(bad).toEqual([]);
  });

  it("onChain lays a planned line's pitches on a chain's onsets: the pitch sounding at each step, a strong onset on its chord, the closed ending last, moves within a fifth", () => {
    const scale = [0, 2, 4, 5, 7, 9, 11];
    const ctx = { scale, pool: scale, lo: 55, hi: 84, chordAt: () => [0, 4, 7] } as unknown as LineContext;
    const line = { steps: 32, notes: [
      { at: 0, len: 4, accent: false, midi: 64 },
      { at: 8, len: 4, accent: false, midi: 65 },
      { at: 16, len: 4, accent: false, midi: 79 },
      { at: 24, len: 4, accent: false, midi: 72 },
    ] };
    const chain = [
      { at: 0, len: 6, accent: true },
      { at: 6, len: 3, accent: false },
      { at: 9, len: 5, accent: false },
      { at: 14, len: 3, accent: false },
      { at: 17, len: 5, accent: false },
      { at: 22, len: 6, accent: false },
    ];
    const out = onChain(line, chain, ctx);
    expect(out.notes.map((n) => [n.at, n.len, n.accent])).toEqual(chain.map((o) => [o.at, o.len, o.accent]));
    expect(out.notes[0].midi).toBe(64); // strong, E on C major
    expect(out.notes[1].midi).toBe(64); // weak: the planned line still sounds E at step 6
    expect(out.notes[2].midi).toBe(65); // weak: F sounds at step 9
    expect(out.notes[out.notes.length - 1].midi).toBe(72); // the closed ending
    for (let i = 1; i < out.notes.length; i++) expect(Math.abs(out.notes[i].midi - out.notes[i - 1].midi)).toBeLessThanOrEqual(7);
    // 79 sounds at step 17 but is more than a fifth above the note before: a nearer note is taken.
    expect(out.notes[4].midi).toBeLessThan(79);
  });
});

// W3 review E2 (4.5, V2): "only the phrase's last onset is never held, because the ending owns its pitch". `unheld`
// joins a held tone on the last onset back into one tone before `endUnit`; the plan's `endRoles` are the last unit's
// roles as realised, before the endings place pitches (the played line carries no role).
describe("W3 fix E2: no held tone is the phrase's last onset (4.5, V2)", () => {
  const SEEDS = Array.from({ length: 64 }, (_, i) => 1 + 7919 * i);
  const prog = (mood: "dark" | "major" | "deep"): PlanInput => {
    const scale = scalePitchClasses("F", mood);
    const chords = [0, 5, 2, 6].map((d) => buildChord("F", mood, d).tones);
    return { scale, tonic: 5, chords, chordAt: (s: number): number[] => chords[Math.floor(s / 16) % chords.length] } as PlanInput;
  };
  const dub = STYLES.dubTechno;
  const cases = [
    { name: "generic Drift", profile: GENERIC_PROFILES.drift, knobs: {} as Record<string, unknown> },
    { name: "Dub techno", profile: leadProfile("dubTechno", "drift", undefined, dub.lead, 4, dub.melody === "v3" ? undefined : dub.melody), knobs: { ...dub.leads?.layer1 } as Record<string, unknown> },
  ];
  it("the last onset is a tone and the note before it is not its held half, Tension 1 and the style's, every phrase length, three moods, 64 seeds", () => {
    let motifHeld = 0;
    let checked = 0;
    for (const c of cases)
      for (const tension of [1, undefined])
        for (const phrase of [1, 2, 4, 8])
          for (const mood of ["dark", "major", "deep"] as const)
            for (const seed of SEEDS) {
              const k = leadKnobs({ ...c.knobs, style: "drift", seed, phrase, ...(tension === undefined ? {} : { tension }) } as never);
              const r = planMotifPhrase(k, c.profile, prog(mood), seed);
              if (!r.plan) continue;
              const roles = r.plan.endRoles as string[];
              if (r.plan.motif.notes.some((x) => x.role === "appoggiatura")) motifHeld++;
              checked++;
              const at = `${c.name} T${tension ?? "file"} ${phrase} ${mood} ${seed}`;
              expect(roles[roles.length - 1], at).toBe("tone");
              expect(roles[roles.length - 2], at).not.toBe("appoggiatura");
            }
    // The line is not empty: the motif holds a tone on 1986 of the 3072 plans (measured, W3 fix); with `unheld` taken out
    // of `endNotes` this test fails (generic Drift, Tension 1, 2 bars, dark, seed 1: the held half before the last onset).
    expect(checked).toBeGreaterThan(1000);
    expect(motifHeld).toBeGreaterThan(0);
  });
  it("unheld joins [..., appoggiatura, tone] of one offset, back to back, into one tone and leaves other endings alone", () => {
    const n = (at: number, len: number, role: MotifNote["role"], offset: number): MotifNote => ({ at, len, accent: false, role, offset });
    expect(unheld([n(0, 4, "tone", 0), n(4, 2, "appoggiatura", 1), n(6, 2, "tone", 1)])).toEqual([n(0, 4, "tone", 0), n(4, 4, "tone", 1)]);
    const others: MotifNote[][] = [
      [n(0, 4, "tone", 0), n(4, 2, "appoggiatura", 1), n(6, 2, "tone", 0)],
      [n(0, 4, "tone", 0), n(4, 2, "appoggiatura", 1), n(7, 2, "tone", 1)],
      [n(0, 4, "appoggiatura", 0), n(4, 2, "tone", 0), n(6, 2, "tone", 1)],
      [n(0, 4, "tone", 0), n(4, 2, "passing", 1), n(6, 2, "tone", 1)],
      [n(0, 4, "tone", 0)],
    ];
    for (const o of others) expect(unheld(o)).toEqual(o);
  });
});
