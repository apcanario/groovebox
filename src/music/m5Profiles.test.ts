/**
 * Row M5 (MELODY-SPEC 5, 6.1, 7, 7.1): version 4's profiles for Deep techno, Melodic techno, Minimal techno, Deep house
 * and 2-step, in their style files. Each vibe's lead as the audit plays it (auditLead: its seed, then New idea), first
 * phrase and the phrase after four change points at the style file's Lock, against its `bands4` and the kept spec 10.3
 * bands (steps, chord tones, range, rest) of its `lead` profile. `cadencePair` and `endClosed` bands are the share of
 * the 8 seeds (6 of 8 is 0.75); every other band holds per seed. docs/reviews/M5-after.md holds the measured tables.
 *
 * A Done-when line version 4 does not meet on a vibe is `it.fails` with its numbers (UNMET below, Carried C52), so it
 * goes red once it holds. No band was moved.
 */
import { describe, expect, it } from "vitest";
import type { MelodyDef } from "./data.ts";
import type { LeadParams } from "./lead.ts";
import { AUDIT_SEEDS, auditLead } from "./leadAudit.ts";
import { leadKnobs, lineDiff, type Line } from "./leadKit.ts";
import { motifFallbacks, resetMotifFallbacks } from "./leadMotif.ts";
import { peakUnits } from "./leadMotifLock.ts";
import { playLead, type Playback, type PlayedNote } from "./leadPrint.ts";
import { phraseBars } from "./leadStyles.ts";
import { melodyAudit4 } from "./melodyAudit.ts";
import { KNOB_ENDS, knobName, knobVerdict, measureKnob, vibeKnobCase } from "./knobHarness.testkit.ts";
import { marked, unowned } from "./owners.testkit.ts";
import { afterLockMisses, everyOf, outside4 } from "./profiles4.testkit.ts";
import { STYLES } from "./styles.ts";

export const M5_VIBES = ["deepTechno", "melodicTechno", "minimalTechno", "deepHouse", "twoStep"] as const;

const melodyOf = (id: string): MelodyDef => {
  const m = STYLES[id].melody;
  if (!m || m === "v3") throw new Error(`${id}: no melody block`);
  return m;
};


/**
 * Lines version 4 does not meet (M5, Carried C52; knob lines re-measured by the one harness at W1). Each goes red once
 * it holds; each has its owner in owners.testkit.ts.
 */
const UNMET = new Set<string>([
  "deepTechno:bands", "deepTechno:bands-lock",
  "melodicTechno:bands", "melodicTechno:bands-lock", "melodicTechno:peak",
  "minimalTechno:bands", "minimalTechno:bands-lock",
  "deepHouse:bands", "deepHouse:bands-lock",
  "twoStep:bands", "twoStep:bands-lock",
  // Knobs by the harness (MELODY-SPEC 4.10, W1: 64 seeds 1 + 7919 i; ends differ on n of 64; fallbacks min / max):
  // Deep techno Lock 28 (36 bars), Shape 28, Tension 30, Variation 45; Range fallbacks 64 / 0, Phrase 0 / 64.
  "deepTechno:knob:lock", "deepTechno:knob:shape", "deepTechno:knob:tension", "deepTechno:knob:variation",
  "deepTechno:knob:range", "deepTechno:knob:phrase",
  // Melodic techno Range fallbacks 1 / 0 (its Variation, released on 4 seeds by N3, holds at 64).
  "melodicTechno:knob:range",
  // Minimal techno Busy 40; Range fallbacks 64 / 0, Phrase 0 / 64. Tension exempt by name (figures all 0). Its Lock,
  // Shape and Variation, marked on 4 seeds, are audible at 64 (released).
  "minimalTechno:knob:density", "minimalTechno:knob:range", "minimalTechno:knob:phrase",
  // Deep house fallbacks: Shape 0 / 4, Range 64 / 0, Register 42 / 42, Phrase 0 / 2.
  "deepHouse:knob:shape", "deepHouse:knob:range", "deepHouse:knob:register", "deepHouse:knob:phrase",
  // 2-step Range fallbacks 64 / 0 (its Shape, marked on 4 seeds with Free as an end, is audible Rise against Fall).
  "twoStep:knob:range",
]);

/**
 * The bands each vibe misses at 8 seeds, first phrase and every loop to the fourth change point at both Locks (W1). While a vibe's `bands`
 * line is `it.fails`, a new miss would not turn it red; this set does, and an entry no seed misses any more turns red too.
 */
const MISSED: Record<string, string[]> = {
  // W1: read on the first phrase and on every loop to the fourth change point at the style file's Lock and at Lock 0
  // (7.1); density, syncopation and nctStrong are no longer judged (section 7, V1) and left the lists. Joined at W1 by
  // what the loops after the first change point miss: Melodic techno motifShape and cadencePair (Lock 0), Deep house
  // motifRhythm (Lock 0, loops 2 to 8), 2-step rest (kept) (Lock 0).
  deepTechno: ["motifShape", "nctShare", "endLong"],
  melodicTechno: ["nctShare", "peakAt", "steps (kept)", "motifShape", "cadencePair"],
  minimalTechno: ["motifShape", "nctResolved", "motifRhythm", "endClosed", "distinct", "range (kept)"],
  deepHouse: ["nctShare", "motifShape", "steps (kept)", "motifRhythm"],
  twoStep: ["motifShape", "nctShare", "motifRhythm", "steps (kept)", "rest (kept)"],
};
const missedNames = (out: string[]): string[] => [...new Set(out.map((s) => s.split(" ")[0] + (s.endsWith("(kept)") ? " (kept)" : "")))];
const test = marked("m5", UNMET);

function loopLine(ns: PlayedNote[], steps: number, l: number): Line {
  return { steps, notes: ns.filter((n) => Math.floor(n.at / steps) === l).map((n) => ({ at: n.at % steps, len: Math.round(n.len), accent: false, midi: n.midi })) };
}
function looped(id: string): { gen: LeadParams; loop: Playback; steps: number } {
  const { gen, song } = auditLead(id);
  const steps = 16 * phraseBars(gen);
  return { gen, loop: { ...song, degrees: song.degrees.slice(0, steps / 16) }, steps };
}

describe("version 4 profiles, M5 (MELODY-SPEC 5, 7)", () => {
  it("every UNMET key has an owner", () => expect(unowned("m5", UNMET)).toEqual([]));

  it("the floors hold on the style files: motifShape from 0.6 up, distinct from 3 up (Minimal techno 2) (7.1)", () => {
    for (const id of M5_VIBES) {
      const b = melodyOf(id).bands4;
      expect(b.motifShape![0], id).toBeGreaterThanOrEqual(0.6);
      expect(b.distinct![0], id).toBeGreaterThanOrEqual(id === "minimalTechno" ? 2 : 3);
    }
  });

  it("2-step's Range and Note length are still 0.05 and 0.65 (MELODY-SPEC 5)", () => {
    const k = leadKnobs(auditLead("twoStep").gen);
    expect(k.range).toBe(0.05);
    expect(k.noteLength).toBe(0.65);
    expect(STYLES.twoStep.leads.layer1.range).toBe(0.05);
    expect(STYLES.twoStep.leads.layer1.noteLength).toBe(0.65);
  });

  for (const id of M5_VIBES)
    describe(id, () => {
      test(id, "bands")(`${AUDIT_SEEDS} seeds' first phrase sit inside every bands4 band and the kept bands`, () => {
        expect(outside4(melodyAudit4(id), STYLES[id])).toEqual([]);
      });

      test(id, "bands-lock")("every loop up to the fourth change point, at the style file's Lock and at Lock 0, sits inside them too (7.1)", () => {
        expect(afterLockMisses(id)).toEqual([]);
      });

      it("no band misses beyond the ones recorded, first phrase and every loop to the fourth change point at both Locks, and every recorded miss still misses", () => {
        const names = new Set([...missedNames(outside4(melodyAudit4(id), STYLES[id])), ...missedNames(afterLockMisses(id).map((m) => m.replace(/^L\d+@[\d.]+: /, "")))]);
        for (const n of names) expect(MISSED[id], id).toContain(n);
        // N3 review F1: a recorded miss that no seed misses on any of those loops is stale and turns this red.
        for (const n of MISSED[id]) expect([...names], `${id}: "${n}" in MISSED no longer misses`).toContain(n);
      });

      test(id, "v3")("version 3 on the same seeds falls outside at least one bands4 band (7.1)", () => {
        const rows = melodyAudit4(id, AUDIT_SEEDS, { version: 3 });
        const def = { ...STYLES[id], lead: { ...STYLES[id].lead!, bands: {} } };
        expect(outside4(rows, def).length).toBeGreaterThan(0);
      });

      test(id, "fallback")("the fallback to version 3's planner is used on 0 of 64 seeds", () => {
        resetMotifFallbacks();
        melodyAudit4(id, 64);
        expect(motifFallbacks()).toBe(0);
      });

      for (const [key] of KNOB_ENDS)
        test(id, `knob:${key}`)(`${knobName(key)}: audible by the harness (64 seeds, 48 differ, no fallback; 4.10)`, () => {
          expect(knobVerdict(measureKnob(vibeKnobCase(id), key))).toMatch(/^(audible|exempt)/);
        });
    });

  for (const id of ["deepTechno", "minimalTechno"])
    test(id, "lock")(
      id === "deepTechno"
        ? "Deep techno's Lock changes notes only, on version 4's plan (4.8)"
        : "Minimal techno's Lock never changes an onset, on version 4's plan (4.8; falls back on 8 of 8 seeds)",
      () => {
        const { gen, loop, steps } = looped(id);
        const every = everyOf(id);
        let points = 0;
        for (const seed of melodyAudit4(id).map((r) => r.seed)) {
          resetMotifFallbacks();
          const ns = playLead({ ...gen, seed, lock: 0, slide: 0, repeats: 0 }, ((1 + 8 * every) * steps) / 16, loop, { version: 4, vibe: id });
          expect(motifFallbacks(), `${id} seed ${seed}: fell back to version 3`).toBe(0);
          for (let l = 1; l <= 8 * every; l++) {
            const d = lineDiff(loopLine(ns, steps, l - 1), loopLine(ns, steps, l));
            expect(d.onsets, `${id} seed ${seed} loop ${l}`).toBe(0);
            if (id === "deepTechno") expect(d.ending, `${id} seed ${seed} loop ${l}`).toBe(0);
            if (d.notes || d.ending) points++;
          }
        }
        expect(points, id).toBeGreaterThan(0);
      },
    );

  test("melodicTechno", "peak")("Melodic techno's highest note first sounds between bar 3 and bar 8, and in one unit (section 5, V1)", () => {
    const { gen, song } = auditLead("melodicTechno");
    const bars = phraseBars(gen);
    const us = 16 * (melodyOf("melodicTechno").motifBars ?? 2);
    for (const seed of melodyAudit4("melodicTechno").map((r) => r.seed)) {
      const ns = playLead({ ...gen, seed }, bars, song, { version: 4, vibe: "melodicTechno" });
      const top = Math.max(...ns.map((n) => n.midi));
      const at = ns.find((n) => n.midi === top)!.at;
      expect(at, `seed ${seed}`).toBeGreaterThanOrEqual(2 * 16);
      expect(peakUnits({ steps: 16 * bars, notes: ns.map((n) => ({ at: n.at, len: Math.round(n.len), accent: false, midi: n.midi })) }, us), `seed ${seed}`).toBe(1);
    }
  });
});
