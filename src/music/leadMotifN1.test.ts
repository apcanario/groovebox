/**
 * Row N1 (bundle 11e, Carried C49, C51, C52, C53, C54): the planner's missing features, slices a and b. Each test fails
 * on the planner before its fix (measured counts in docs/reviews/N1.md, "Slice a" and "Slice b").
 */
import { describe, expect, it } from "vitest";
import { auditLead } from "./leadAudit.ts";
import { BACK_MAX } from "./leadKit.ts";
import { motifFallbacks, planMotifPhrase, resetMotifFallbacks, type MotifPhrase } from "./leadMotif.ts";
import { buildChord } from "./chords.ts";
import { scalePitchClasses } from "./scales.ts";
import { GENERIC_PROFILES, type PlanInput } from "./leadPlanned.ts";
import { leadKnobs } from "./leadKit.ts";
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
  it("Drum and bass: each 8 bars of the first phrase hold exactly one leap of a sixth or an octave, and the next move steps back (64 seeds; 0 of 64 before, C49g, C53d)", () => {
    const { gen, song } = auditLead("drumAndBass");
    const bars = phraseBars(gen);
    for (const { seed } of melodyAudit4("drumAndBass", 64)) {
      resetMotifFallbacks();
      const notes = playLead({ ...gen, seed }, bars, song, { version: 4, vibe: "drumAndBass" });
      expect(motifFallbacks(), `seed ${seed}: fell back to version 3`).toBe(0);
      for (let b = 0; b < bars; b += 8) {
        const ns = notes.filter((n) => n.at >= 16 * b && n.at < 16 * (b + 8));
        const big = ns.flatMap((n, i) => (i > 0 && Math.abs(n.midi - ns[i - 1].midi) >= 8 ? [i] : []));
        expect(big.length, `seed ${seed} bars ${b + 1} to ${b + 8}: leaps of a sixth or more`).toBe(1);
        const i = big[0];
        const d = ns[i].midi - ns[i - 1].midi;
        expect([8, 9, 12], `seed ${seed}: leap ${d}`).toContain(Math.abs(d));
        expect(i + 1, `seed ${seed}: a note after the leap`).toBeLessThan(ns.length);
        const back = ns[i + 1].midi - ns[i].midi;
        // Spec 10.3's step back, as lineBreaks counts it: the other way, a step or a chord tone a fourth away at most.
        expect(Math.sign(back), `seed ${seed}: steps back`).toBe(-Math.sign(d));
        expect(Math.abs(back), `seed ${seed}: a fourth at most`).toBeLessThanOrEqual(BACK_MAX);
      }
    }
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
