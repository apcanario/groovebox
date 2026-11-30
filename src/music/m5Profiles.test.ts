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
import { buildChord } from "./chords.ts";
import type { Band, MelodyDef, StyleDef } from "./data.ts";
import { LEAD_SHAPES, PHRASE_BARS, type LeadParams } from "./lead.ts";
import { AUDIT_SEEDS, auditLead } from "./leadAudit.ts";
import { leadKnobs, lineDiff, type Line } from "./leadKit.ts";
import { MEASURES } from "./leadMeasure.ts";
import { motifFallbacks, resetMotifFallbacks } from "./leadMotif.ts";
import { peakUnits } from "./leadMotifLock.ts";
import { changeLoops, profileFrom } from "./leadPlanned.ts";
import { playLead, type Playback, type PlayedNote } from "./leadPrint.ts";
import { phraseBars } from "./leadStyles.ts";
import { melodyAudit4 as audit4, type MelodyPhraseAudit } from "./melodyAudit.ts";
import { MELODY_MEASURES, measureMelody } from "./melodyMeasure.ts";
import { scalePitchClasses } from "./scales.ts";
import { STYLES } from "./styles.ts";

export const M5_VIBES = ["deepTechno", "melodicTechno", "minimalTechno", "deepHouse", "twoStep"] as const;
const COUNTED = ["cadencePair", "endClosed"];

const melodyOf = (id: string): MelodyDef => {
  const m = STYLES[id].melody;
  if (!m || m === "v3") throw new Error(`${id}: no melody block`);
  return m;
};

/**
 * MELODY-SPEC 7.1 (N2): `motifShape`'s low end is judged on the units that can restate the motif. A Phrase's `B` (its
 * last unit, 4.5: `answer` or `fragment`) redraws the shape by design and is left out, so a two-unit Phrase (A, B) has
 * no unit to judge and `floorShape` is null; the high end is judged on every unit (`melody.motifShape`, section 6).
 * Each row is the audit's (`audit4`), its phrase played again as the audit plays it (the whole-phrase motifShape must
 * match, so the notes are the same) and measured without the B unit. Other styles have no B: `floorShape` is the whole.
 */
type FloorRow = MelodyPhraseAudit & { floorShape: number | null };
function melodyAudit4(id: string, seeds = AUDIT_SEEDS, opts: { loop?: number; version?: number } = {}): FloorRow[] {
  const rows = audit4(id, seeds, opts);
  const { gen, song } = auditLead(id);
  if (leadKnobs(gen).style !== "phrase") return rows.map((r) => ({ ...r, floorShape: r.melody.motifShape }));
  const steps = 16 * phraseBars(gen);
  const loop = Math.max(0, Math.floor(opts.loop ?? 0));
  const from = steps * loop;
  const unit = 16 * (STYLES[id].melody as MelodyDef).motifBars!;
  const scale = scalePitchClasses(song.key, song.mood);
  const chordAt = (step: number) => buildChord(song.key, song.mood, song.degrees[Math.floor((step + from) / 16) % song.degrees.length]).tones;
  return rows.map((r) => {
    const ns = playLead({ ...gen, seed: r.seed }, (steps / 16) * (loop + 1), song, { version: opts.version ?? 4, vibe: id })
      .filter((n) => n.at >= from)
      .map((n) => ({ ...n, at: n.at - from }));
    const whole = measureMelody(ns, { steps, scale, chordAt, unitSteps: unit }).motifShape;
    if (whole !== r.melody.motifShape) throw new Error(`${id} seed ${r.seed}: not the audit's phrase`);
    const floorShape = measureMelody(ns.filter((n) => n.at < steps - unit), { steps: steps - unit, scale, chordAt, unitSteps: unit }).motifShape;
    return { ...r, floorShape };
  });
}

/** The bands a vibe's seeds break (none when inside them all): bands4, then the kept bands of its lead profile. */
export function outside4(rows: readonly MelodyPhraseAudit[], def: StyleDef): string[] {
  const out: string[] = [];
  const m = def.melody as MelodyDef;
  const check = (name: string, x: number | null, b: Band, who: string) => {
    if (x === null || x < b[0] - 1e-9 || x > b[1] + 1e-9) out.push(`${name} ${x === null ? "none" : x.toFixed(2)} not in ${b[0]}..${b[1]}${who}`);
  };
  for (const k of MELODY_MEASURES) {
    const b = m.bands4[k];
    if (!b) continue;
    if (COUNTED.includes(k)) {
      check(k, rows.filter((r) => r.melody[k] === 1).length / rows.length, b, " (share of seeds)");
      continue;
    }
    // A measure that is null on a seed (no non-chord tone to resolve) has nothing to judge there.
    for (const r of rows) {
      // 7.1 (N2): motifShape's low end on the units that can restate (floorShape, null: not judged), its high end on all.
      if (k === "motifShape" && "floorShape" in r) {
        const f = (r as FloorRow).floorShape;
        if (f !== null && f < b[0] - 1e-9) check(k, f, b, ` seed ${r.seed} (restating units)`);
        else if (r.melody[k] === null || r.melody[k]! > b[1] + 1e-9) check(k, r.melody[k], b, ` seed ${r.seed}`);
        continue;
      }
      if (r.melody[k] !== null || !["nctResolved", "nctStrong"].includes(k)) check(k, r.melody[k], b, ` seed ${r.seed}`);
    }
  }
  for (const k of MEASURES) {
    const b = def.lead!.bands[k];
    if (!b || k === "barReuse") continue; // replaced by motifRhythm and motifShape at version 4 (MELODY-SPEC 6.1)
    for (const r of rows) check(k, r.lead[k], b, ` seed ${r.seed} (kept)`);
  }
  return out;
}

const everyOf = (id: string) => changeLoops(profileFrom(STYLES[id].lead!), phraseBars(auditLead(id).gen));

/**
 * Lines version 4 does not meet, measured at M5 (docs/reviews/M5-after.md, Carried C52). Each goes red once it holds.
 */
const UNMET = new Set<string>([
  // Deep techno's and Minimal techno's fallback lines are released since N1 slice a (1 and 64 of 64 before, 0 after).
  "deepTechno:bands", "deepTechno:bands-lock",
  "melodicTechno:bands", "melodicTechno:bands-lock", "melodicTechno:peak",
  "minimalTechno:bands", "minimalTechno:bands-lock",
  "deepHouse:bands", "deepHouse:bands-lock",
  "twoStep:bands", "twoStep:bands-lock",
  // Knobs, on the audit's lead and seeds (its own, 1, 77, 1234), 32 bars: notes the same at both ends.
  "deepTechno:knob:lock", "deepTechno:knob:shape", "deepTechno:knob:tension",
  "melodicTechno:knob:variation",
  "deepHouse:knob:shape",
  "twoStep:knob:shape", "twoStep:knob:tension",
  // Knobs where an end falls back to version 3's planner (seeds of 4 that fall back at the minimum / maximum), after
  // N1 slice a: Deep techno Range 4 / 0, Phrase 0 / 4; Minimal techno Range 4 / 0, Phrase 0 / 4. (Before: Deep
  // techno Range 4 / 3, Phrase 1 / 4, one seed of 4 at both ends of Lock, Shape, Note length, Variation, Repeats,
  // Slide, Accent and at Tension 0; Melodic techno Range 4 / 0; Minimal techno every knob 4 / 4.) Released since:
  // Deep techno Note length, Repeats, Slide, Accent; Melodic techno Range; Minimal techno Register, Note length,
  // Repeats, Slide, Accent. Those still listed below give the same notes at both ends or fall back at one.
  "deepTechno:knob:range", "deepTechno:knob:phrase", "deepTechno:knob:variation",
  "minimalTechno:knob:density", "minimalTechno:knob:lock", "minimalTechno:knob:shape", "minimalTechno:knob:range",
  "minimalTechno:knob:tension", "minimalTechno:knob:phrase", "minimalTechno:knob:variation",
  // Deep house Range 4 / 0, Register 3 / 3. 2-step Range 4 / 0 (its Phrase 4 / 0 is 0 / 0 since N1 slice a, released).
  "deepHouse:knob:range", "deepHouse:knob:register",
  "twoStep:knob:range",
  // Minimal techno's Lock rule: released since N1 slice a (its 8 audit seeds no longer fall back).
]);

/**
 * The bands each vibe misses at 8 seeds, L0 and L4 alike (docs/reviews/M5-after.md, "Misses"). While a vibe's `bands`
 * line is `it.fails`, a new miss would not turn it red; this set does.
 */
const MISSED: Record<string, string[]> = {
  deepTechno: ["motifShape", "nctShare", "density", "endLong"],
  melodicTechno: ["nctShare", "peakAt", "syncopation", "steps (kept)"],
  // N1 slice a: Minimal techno is planned by version 4 (it fell back to version 3 on 8 of 8 before), so its bands line
  // (still `it.fails`) carries version 4's misses: "distinct" (seed 223234617: 4 pitches) and "range (kept)" (seeds
  // 850980202 and 223234617: 5 and 7 against 1 .. 4) join; the rest are as M5 measured them (docs/reviews/N1.md).
  minimalTechno: ["motifShape", "nctResolved", "nctStrong", "syncopation", "motifRhythm", "endClosed", "distinct", "range (kept)"],
  deepHouse: ["nctShare", "motifShape", "syncopation", "steps (kept)"],
  twoStep: ["motifShape", "nctShare", "motifRhythm", "density", "syncopation", "nctResolved", "steps (kept)"],
};
const missedNames = (out: string[]): string[] => [...new Set(out.map((s) => s.split(" ")[0] + (s.endsWith("(kept)") ? " (kept)" : "")))];
const test = (id: string, key: string) => (UNMET.has(`${id}:${key}`) ? it.fails : it);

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
const full = (ns: PlayedNote[]): string =>
  ns.map((n) => `${n.at}:${n.midi}:${n.vel.toFixed(4)}:${n.len.toFixed(4)}:${n.accent ?? ""}:${n.repeat ?? ""}:${n.glideFrom ?? ""}`).join(" ");
function loopLine(ns: PlayedNote[], steps: number, l: number): Line {
  return { steps, notes: ns.filter((n) => Math.floor(n.at / steps) === l).map((n) => ({ at: n.at % steps, len: Math.round(n.len), accent: false, midi: n.midi })) };
}
function looped(id: string): { gen: LeadParams; loop: Playback; steps: number } {
  const { gen, song } = auditLead(id);
  const steps = 16 * phraseBars(gen);
  return { gen, loop: { ...song, degrees: song.degrees.slice(0, steps / 16) }, steps };
}

describe("version 4 profiles, M5 (MELODY-SPEC 5, 7)", () => {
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

      test(id, "bands-lock")("the phrase after four change points at the style file's Lock sits inside them too", () => {
        expect(outside4(melodyAudit4(id, AUDIT_SEEDS, { loop: 4 * everyOf(id) }), STYLES[id])).toEqual([]);
      });

      it("no band misses beyond the ones M5-after records, at L0 and L4", () => {
        for (const loop of [0, 4 * everyOf(id)]) {
          const names = missedNames(outside4(melodyAudit4(id, AUDIT_SEEDS, { loop }), STYLES[id]));
          for (const n of names) expect(MISSED[id], `${id} L${loop / everyOf(id)}`).toContain(n);
        }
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

      for (const [key, min, max] of KNOBS)
        test(id, `knob:${key}`)(`${key === "density" ? "Busy" : key}: its minimum and maximum give different notes, both planned by version 4`, () => {
          const { gen, song } = auditLead(id);
          for (const seed of [gen.seed, 1, 77, 1234]) {
            const p = { ...gen, seed };
            const play = (v: unknown, end: string) => {
              resetMotifFallbacks();
              const ns = full(playLead({ ...p, [key]: v }, 32, song, { version: 4, vibe: id }));
              expect(motifFallbacks(), `seed ${seed} ${end}: fell back to version 3`).toBe(0);
              return ns;
            };
            expect(play(min, "minimum"), `seed ${seed}`).not.toEqual(play(max, "maximum"));
          }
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

  test("melodicTechno", "peak")("Melodic techno's highest note first sounds between bar 4 and bar 8, and in one unit", () => {
    const { gen, song } = auditLead("melodicTechno");
    const bars = phraseBars(gen);
    const us = 16 * (melodyOf("melodicTechno").motifBars ?? 2);
    for (const seed of melodyAudit4("melodicTechno").map((r) => r.seed)) {
      const ns = playLead({ ...gen, seed }, bars, song, { version: 4, vibe: "melodicTechno" });
      const top = Math.max(...ns.map((n) => n.midi));
      const at = ns.find((n) => n.midi === top)!.at;
      expect(at, `seed ${seed}`).toBeGreaterThanOrEqual(3 * 16);
      expect(peakUnits({ steps: 16 * bars, notes: ns.map((n) => ({ at: n.at, len: Math.round(n.len), accent: false, midi: n.midi })) }, us), `seed ${seed}`).toBe(1);
    }
  });
});
