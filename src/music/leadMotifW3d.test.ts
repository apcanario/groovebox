/**
 * Row W3 slice d (MELODY-SPEC 4.5, 4.8; V1): a drawn Lock change tries every candidate, and B keeps A's first half.
 * 64 seeds (1 + 7919 i, the knob harness's) unless said. The Variation lines are in leadMotifPhrase.test.ts, Hook's
 * "only the last unit differs" there too (plain `it`, 192 of 192).
 */
import { describe, expect, it } from "vitest";
import type { LeadParams } from "./lead.ts";
import { nextSeed } from "./lead.ts";
import { auditLead } from "./leadAudit.ts";
import { leadKnobs, lineDiff, type Line } from "./leadKit.ts";
import { GENERIC_PROFILES, changeLoops, plannedBars, type PlannedStyle } from "./leadPlanned.ts";
import { PRINT_BASE, playLead, type Playback, type PlayedNote } from "./leadPrint.ts";
import { phraseBars } from "./leadStyles.ts";
import { melodyAudit4 } from "./melodyAudit.ts";
import { KNOB_SEEDS } from "./knobHarness.testkit.ts";
import { owned } from "./owners.testkit.ts";
import { everyOf } from "./profiles4.testkit.ts";

const BASE: LeadParams = { ...PRINT_BASE, variation: 0.5 };
const SONG: Playback = { key: "A", mood: "house", degrees: [0, 5, 3, 4] };

function loopLine(ns: readonly PlayedNote[], steps: number, l: number): Line {
  return { steps, notes: ns.filter((n) => Math.floor(n.at / steps) === l).map((n) => ({ at: n.at % steps, len: Math.round(n.len), accent: false, midi: n.midi })) };
}

/** Seeds of 64 on which each of the first four change points at Lock 0 changes the line (a note, an onset or the ending). */
function lockZero(gen: LeadParams, song: Playback, every: number, vibe?: string): { all: number; missed: string[] } {
  const steps = 16 * phraseBars(gen);
  const loop: Playback = { ...song, degrees: song.degrees.slice(0, steps / 16) };
  let all = 0;
  const missed: string[] = [];
  for (const seed of KNOB_SEEDS) {
    const ns = playLead({ ...gen, seed, lock: 0, slide: 0, repeats: 0 }, ((1 + 4 * every) * steps) / 16, loop, { version: 4, vibe });
    let ok = true;
    for (let k = 1; k <= 4; k++) {
      const l = k * every;
      const d = lineDiff(loopLine(ns, steps, l - 1), loopLine(ns, steps, l));
      if (!(d.notes || d.onsets || d.ending)) {
        ok = false;
        missed.push(`${seed}@${l}`);
      }
    }
    if (ok) all++;
  }
  return { all, missed };
}

describe("W3 slice d: a drawn Lock change gets one (4.8, V1)", () => {
  // Measured at W3 slice d (every candidate tried; LOCK_TRIES, 8 a kind, gone): the four generic profiles at 60 or more
  // (they were before too); Deep techno 51 of 64, open (below). The Done-when's "changes a note" is read through 4.8:
  // the generic profiles may change a note, an onset or the ending, so their test counts any of the three (W3 fix, M2);
  // Deep techno's profile is notes only.
  for (const style of ["hook", "phrase", "roll", "drift"] as PlannedStyle[])
    it(`generic ${style}: at Lock 0 every change point changes a note, an onset or the ending on 60 of 64 seeds or more`, () => {
      const gen: LeadParams = { ...BASE, style };
      const every = changeLoops(GENERIC_PROFILES[style], plannedBars(leadKnobs(gen)));
      const r = lockZero(gen, SONG, every);
      expect(r.all, r.missed.join(" ")).toBeGreaterThanOrEqual(60);
    }, 60000);

  // Open (V3): Deep techno 51 of 64 (49 with 8 candidates a kind, before slice d). On the 13 seeds left the first
  // change point changes a note and the later ones find none that keeps lineBreaks no worse, every figure resolved and
  // the peak once, on a one-chord pool (notes only; the first unit and the open ending are never moved). W3.md.
  owned("w3d:deepTechno:lock0")("Deep techno (notes only): at Lock 0 every change point changes a note on 60 of 64 seeds or more", () => {
    const { gen, song } = auditLead("deepTechno");
    const r = lockZero(gen, song, everyOf("deepTechno"), "deepTechno");
    expect(r.all, r.missed.join(" ")).toBeGreaterThanOrEqual(60);
  }, 60000);
});

/** The audit's 64 seeds of a vibe (its seed, then New idea), as melodyAudit4 runs them. */
const seeds64 = (id: string): number[] => {
  const out: number[] = [];
  for (let s = auditLead(id).gen.seed; out.length < 64; s = nextSeed(s)) out.push(s);
  return out;
};

/** A's first bar and B's first bar of a two-unit Phrase (Lo-fi, Downtempo), on the audit's song, first phrase. */
function firstBars(id: string, seed: number): { a: PlayedNote[]; b: PlayedNote[] } {
  const { gen, song } = auditLead(id);
  const bars = phraseBars(gen);
  const us = (16 * bars) / 2;
  const ns = playLead({ ...gen, seed }, bars, song, { version: 4, vibe: id });
  return { a: ns.filter((n) => n.at < 16), b: ns.filter((n) => n.at >= us && n.at < us + 16).map((n) => ({ ...n, at: n.at - us })) };
}
const dirs = (x: readonly PlayedNote[]): string => x.slice(1).map((n, i) => Math.sign(n.midi - x[i].midi)).join();

describe("W3 slice d: in a two-unit Phrase B keeps A's first half (4.5, V1)", () => {
  for (const id of ["loFi", "downtempo"]) {
    it(`${id}: B's first bar has A's first bar's onsets on 64 of 64`, () => {
      for (const seed of seeds64(id)) {
        const { a, b } = firstBars(id, seed);
        expect(b.map((n) => n.at), `seed ${seed}`).toEqual(a.map((n) => n.at));
      }
    });

    // Open (V3): the moves (up, down, held) of A's first bar on B's chord. Measured at W3 slice d: Lo-fi 47 of 64,
    // Downtempo 34 of 64. The plan keeps them (the first half's offsets are A's); the realisation on B's chord clamps
    // at the window's edge or holds one pitch class (4.3), so the played directions differ. docs/reviews/W3.md.
    owned(`w3d:${id}:b-first-bar-moves`)(`${id}: B's first bar has A's first bar's moves on 64 of 64`, () => {
      let same = 0;
      for (const seed of seeds64(id)) {
        const { a, b } = firstBars(id, seed);
        if (dirs(a) === dirs(b) && a.length === b.length) same++;
      }
      expect(same).toBe(64);
    });
  }

  it("Lo-fi: floorShape is judged and not null on 64 of 64", () => {
    const rows = melodyAudit4("loFi", 64);
    expect(rows.every((r) => r.floorJudged)).toBe(true);
    expect(rows.filter((r) => r.floorShape === null).map((r) => r.seed)).toEqual([]);
  });

  // Open (V3): Downtempo's floorShape is null on 13 of 64 (W3 slice d): A's first bar holds one onset on those seeds,
  // so B's first half and A's share no move to compare. docs/reviews/W3.md.
  owned("w3d:downtempo:floor-not-null")("Downtempo: floorShape is judged and not null on 64 of 64", () => {
    const rows = melodyAudit4("downtempo", 64);
    expect(rows.every((r) => r.floorJudged)).toBe(true);
    expect(rows.filter((r) => r.floorShape === null).map((r) => r.seed)).toEqual([]);
  });
});
