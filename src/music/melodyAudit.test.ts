/**
 * M1: the melody audit of versions 1 and 3 (MELODY-SPEC section 6). docs/reviews/M1-before.md must hold the table the
 * two planners give over the style files as they stand, so a change to either planner's notes (or to a top vibe's
 * lead settings) fails here. `npm run melody-audit` prints the table instead of checking it.
 */
import { describe, expect, it } from "vitest";
import { buildChord } from "./chords.ts";
import type { CellDef, MelodyDef } from "./data.ts";
import { AUDIT_SEEDS, auditLead } from "./leadAudit.ts";
import { drawMotif, GENERIC_MELODY, motifRng, motifShapeFallbacks, resetMotifShapeFallbacks } from "./leadMotif.ts";
import { playLead } from "./leadPrint.ts";
import { phraseBars } from "./leadStyles.ts";
import { floorNotes, MELODY_AUDIT_VERSIONS, melodyAudit4, melodyAuditTable, melodyAuditVibe } from "./melodyAudit.ts";
import { MELODY_MEASURES, measureMelody } from "./melodyMeasure.ts";
import * as kit from "./profiles4.testkit.ts";
import { scalePitchClasses } from "./scales.ts";
import { STYLES, TOP_FOURTEEN } from "./styles.ts";
import before from "../../docs/reviews/M1-before.md?raw";
import kitSrc from "./profiles4.testkit.ts?raw";

describe("melody audit (M1)", () => {
  it("measures 8 seeds of every top vibe on versions 1 and 3, all fourteen measures", () => {
    expect(TOP_FOURTEEN.length).toBe(14);
    expect([...MELODY_AUDIT_VERSIONS]).toEqual([1, 3]);
    expect(MELODY_MEASURES.length).toBe(14);
    for (const id of TOP_FOURTEEN)
      for (const v of MELODY_AUDIT_VERSIONS) {
        const a = melodyAuditVibe(id, v);
        expect(a.measures.length).toBe(AUDIT_SEEDS);
        expect(new Set(a.seeds).size).toBe(AUDIT_SEEDS);
        expect(["1", "2", "chain"]).toContain(a.unit);
      }
  });

  it("M1-before.md holds the table versions 1 and 3 give", () => {
    const table = melodyAuditTable();
    const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
    if (env?.MELODY_AUDIT) console.log("\n" + table);
    else expect(before.replace(/\r/g, "")).toContain(table);
  });

  it("the check fails when a planner's notes change", () => {
    // The same rows, labelled 1 and 3, with version 2's planner playing the rows labelled 3: version 2 plays the
    // generic profile for the vibes F3 did not profile, so their notes, and the table, differ from the filed one.
    const other = melodyAuditTable(TOP_FOURTEEN, MELODY_AUDIT_VERSIONS, (v) => (v === 3 ? 2 : v));
    expect(other.split("\n").length).toBe(2 + 2 * TOP_FOURTEEN.length);
    expect(before.replace(/\r/g, "")).not.toContain(other);
  });
});

/**
 * Row W1 slice a (MELODY-SPEC 6, 7.1): `floorShape` in the audit. Each phrase is played again here and measured by
 * hand on the part 7.1 names, so the audit's reading is checked against the spec, not against itself.
 */
describe("floorShape in the audit (W1, MELODY-SPEC 6, 7.1)", () => {
  /** A vibe's audit phrases, replayed, with what the measures need. */
  const replay = (id: string) => {
    const { gen, song } = auditLead(id);
    const steps = 16 * phraseBars(gen);
    const unit = 16 * ((STYLES[id].melody as MelodyDef).motifBars ?? 1);
    const scale = scalePitchClasses(song.key, song.mood);
    const chordAt = (step: number) => buildChord(song.key, song.mood, song.degrees[Math.floor(step / 16) % song.degrees.length]).tones;
    const shapeOf = (ns: { at: number; midi: number; len: number }[]) => measureMelody(ns, { steps, scale, chordAt, unitSteps: unit }).motifShape;
    const notes = (seed: number, version = 4) => playLead({ ...gen, seed }, steps / 16, song, { version, vibe: id });
    return { steps, unit, shapeOf, notes };
  };

  it("every row carries motifShape, floorShape and floorJudged", () => {
    for (const id of TOP_FOURTEEN)
      for (const r of melodyAudit4(id)) {
        expect(r.motifShape, `${id} seed ${r.seed}`).toBe(r.melody.motifShape);
        expect(r, `${id} seed ${r.seed}`).toHaveProperty("floorShape");
        expect(typeof r.floorJudged).toBe("boolean");
      }
  });

  it("Drum and bass (A, A', A, B): floorShape leaves out B, the last unit", () => {
    const { steps, unit, shapeOf, notes } = replay("drumAndBass");
    expect(steps / unit).toBe(4);
    const rows = melodyAudit4("drumAndBass");
    let differs = 0;
    for (const r of rows) {
      expect(r.floorJudged, `seed ${r.seed}`).toBe(true);
      const ns = notes(r.seed);
      expect(shapeOf(ns), `seed ${r.seed}: the audit's phrase`).toBe(r.motifShape);
      expect(r.floorShape, `seed ${r.seed}`).toBe(shapeOf(ns.filter((n) => n.at < steps - unit)));
      expect(r.floorShape, `seed ${r.seed}`).not.toBeNull();
      if (r.floorShape !== r.motifShape) differs++;
    }
    // Leaving B out changes the reading on some seed, so the test can tell the two apart.
    expect(differs).toBeGreaterThan(0);
  });

  it("Lo-fi and Downtempo (A, B): floorShape is A against B's first half", () => {
    for (const id of ["loFi", "downtempo"]) {
      const { steps, unit, shapeOf, notes } = replay(id);
      expect(steps / unit, id).toBe(2);
      let differs = 0;
      for (const r of melodyAudit4(id)) {
        expect(r.floorJudged, `${id} seed ${r.seed}`).toBe(true);
        const ns = notes(r.seed);
        expect(shapeOf(ns), `${id} seed ${r.seed}: the audit's phrase`).toBe(r.motifShape);
        const half = ns.filter((n) => n.at < unit + unit / 2);
        expect(r.floorShape, `${id} seed ${r.seed}`).toBe(shapeOf(half));
        if (r.floorShape !== r.motifShape) differs++;
      }
      expect(differs, `${id}: B's second half left out changes the reading on some seed`).toBeGreaterThan(0);
      // Measured over the whole of B, the reading is not the floor's: the half is what is judged.
      expect(melodyAudit4(id).some((r) => r.floorShape !== shapeOf(notes(r.seed).filter((n) => n.at < 2 * unit))), id).toBe(true);
    }
  });

  it("version 3's rows are read on the whole phrase, and judged", () => {
    for (const id of ["drumAndBass", "loFi", "downtempo", "melodicTechno"])
      for (const r of melodyAudit4(id, AUDIT_SEEDS, { version: 3 })) {
        expect(r.floorShape, `${id} seed ${r.seed}`).toBe(r.motifShape);
        expect(r.floorJudged, `${id} seed ${r.seed}`).toBe(true);
      }
  });

  it("styles other than Phrase are read on the whole phrase", () => {
    for (const id of ["deepTechno", "synthwave", "dubTechno"])
      for (const r of melodyAudit4(id)) expect(r.floorShape, `${id} seed ${r.seed}`).toBe(r.motifShape);
  });

  it("floorNotes: which units restate, by form (4.5)", () => {
    const ns = Array.from({ length: 16 }, (_, u) => [{ at: 16 * u, midi: 60, len: 1 }, { at: 16 * u + 8, midi: 62, len: 1 }]).flat();
    const units = (xs: { at: number }[]) => [...new Set(xs.map((n) => Math.floor(n.at / 16)))];
    const halves = (xs: { at: number }[], u: number) => xs.filter((n) => Math.floor(n.at / 16) === u).map((n) => n.at % 16);
    // Phrase, U = 4 (A, A', A, B): B left out.
    expect(units(floorNotes(ns.filter((n) => n.at < 64), "phrase", 64, 16, 4))).toEqual([0, 1, 2]);
    // Phrase, U = 8: B is the last unit only.
    expect(units(floorNotes(ns.filter((n) => n.at < 128), "phrase", 128, 16, 4))).toEqual([0, 1, 2, 3, 4, 5, 6]);
    // Phrase, U = 16: the U = 8 form twice, so both Bs are left out.
    expect(units(floorNotes(ns, "phrase", 256, 16, 4))).toEqual([0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14]);
    // Phrase, U = 2 (A, B): B's first half only.
    const two = floorNotes(ns.filter((n) => n.at < 32), "phrase", 32, 16, 4);
    expect(units(two)).toEqual([0, 1]);
    expect(halves(two, 0)).toEqual([0, 8]);
    expect(halves(two, 1)).toEqual([0]);
    // Every other style, a one-unit phrase and version 3: the whole phrase.
    for (const style of ["hook", "roll", "drift"]) expect(floorNotes(ns.filter((n) => n.at < 64), style, 64, 16, 4).length).toBe(8);
    expect(floorNotes(ns.filter((n) => n.at < 16), "phrase", 16, 16, 4).length).toBe(2);
    expect(floorNotes(ns.filter((n) => n.at < 64), "phrase", 64, 16, 3).length).toBe(8);
  });

  it("a null floorShape on a judged form is a miss", () => {
    const rows = melodyAudit4("loFi");
    const blanked = rows.map((r, i) => (i === 0 ? { ...r, floorShape: null } : r));
    expect(kit.outside4(blanked, STYLES.loFi).some((s) => s.startsWith("motifShape none") && s.includes(`seed ${rows[0].seed} (restating units)`))).toBe(true);
  });

  it("the testkit holds no copy of the rule", () => {
    expect("melodyAudit4" in kit).toBe(false);
    expect(kitSrc).not.toMatch(/export (function|const) melodyAudit4/);
    expect(kitSrc).not.toMatch(/measureMelody|playLead/);
  });
});

describe("the fixed motif shape is counted (W1, MELODY-SPEC 4.2 step 6)", () => {
  const cell: CellDef = { order: 0, name: "t", vibes: ["x"], styles: ["hook"], beats: 4, onsets: [{ at: 0, len: 2 }, { at: 4, len: 2 }, { at: 8, len: 2 }] };

  it("motifShapeFallbacks counts each motif set to the fixed shape, and nothing else", () => {
    resetMotifShapeFallbacks();
    expect(motifShapeFallbacks()).toBe(0);
    const ok = drawMotif(cell, { busy: 0.5, tension: 0 }, { ...GENERIC_MELODY.hook, pitches: [2, 3] }, motifRng(7));
    expect(ok.fallback).toBe(false);
    expect(motifShapeFallbacks()).toBe(0);
    // W2 slice b (4.2 step 6): `pitches[0]` is capped at the unit's onsets, so only a ceiling of one pitch is out of reach.
    const impossible: MelodyDef = { ...GENERIC_MELODY.hook, pitches: [1, 1] };
    for (let i = 1; i <= 3; i++) {
      expect(drawMotif(cell, { busy: 0.5, tension: 0 }, impossible, motifRng(i)).fallback).toBe(true);
      expect(motifShapeFallbacks()).toBe(i);
    }
    resetMotifShapeFallbacks();
    expect(motifShapeFallbacks()).toBe(0);
  });

  it("counting changes no motif", () => {
    const impossible: MelodyDef = { ...GENERIC_MELODY.hook, pitches: [1, 1] };
    for (const melody of [impossible, GENERIC_MELODY.hook])
      for (let seed = 1; seed <= 16; seed++) {
        resetMotifShapeFallbacks();
        const a = drawMotif(cell, { busy: 0.5, tension: 0.5 }, melody, motifRng(seed));
        const n = motifShapeFallbacks();
        const b = drawMotif(cell, { busy: 0.5, tension: 0.5 }, melody, motifRng(seed));
        expect(b).toEqual(a);
        expect(motifShapeFallbacks()).toBe(2 * n);
      }
  });
});
