/**
 * Test-only (imported by m5Profiles.test.ts, m6Profiles.test.ts, m7Profiles.test.ts and n3After.test.ts, never by the
 * app): the band check and the per-vibe lines the profile tests share, and the after-Lock line (row W1). MELODY-SPEC 7.1's rule for `motifShape`'s low end (`floorShape`) lives
 * in `melodyAudit.ts` since row W1; this file holds no copy of it.
 */
import { describe, expect, it } from "vitest";
import type { Band, MelodyDef, StyleDef } from "./data.ts";
import { AUDIT_SEEDS, auditLead } from "./leadAudit.ts";
import { MEASURES } from "./leadMeasure.ts";
import { motifFallbacks, resetMotifFallbacks } from "./leadMotif.ts";
import { changeLoops, profileFrom } from "./leadPlanned.ts";
import { phraseBars } from "./leadStyles.ts";
import { melodyAudit4, melodyAudit4Loops, type MelodyAudit4Opts, type MelodyPhraseAudit } from "./melodyAudit.ts";
import { MELODY_MEASURES } from "./melodyMeasure.ts";
import type { marked } from "./owners.testkit.ts";
import { STYLES } from "./styles.ts";

const COUNTED = ["cadencePair", "endClosed"];
/** Reported, not judged (MELODY-SPEC 6, 7; V1): a bands4 entry of these is refused by the dropped-bands test. */
export const NOT_JUDGED = ["density", "syncopation", "nctStrong"];
/**
 * Kept bands of the lead profile that version 4 is not held to (MELODY-SPEC 6.1): bar reuse, replaced by motifRhythm
 * and motifShape; Steps, reported and not judged since V2 (version 3 sits inside it on 54 to 64 of 64 seeds on every
 * vibe; row W3 slice a).
 */
export const KEPT_NOT_JUDGED: readonly string[] = ["barReuse", "steps"];
/** The three vibes no jam plays in Lead mode: no band is claimed for them (MELODY-SPEC 5, 7; V1). */
export const LAB_ONLY = ["progressive", "dubTechno", "ambient"];
/** The bands V1 dropped from section 7, per vibe ("*": every band). */
export const DROPPED: Record<string, readonly string[]> = {
  ...Object.fromEntries(LAB_ONLY.map((id) => [id, ["*"]])),
  loFi: ["direction"],
};

/** Loops of the phrase between Lock's change points, for a vibe's audit lead. */
export const everyOf = (id: string): number => changeLoops(profileFrom(STYLES[id].lead!), phraseBars(auditLead(id).gen));

/**
 * The after-Lock line (MELODY-SPEC 7.1, row W1): every loop from the first change point up to the fourth (loops 1 to
 * 4 x every), at the style file's Lock and at Lock 0, each judged as the first phrase is. Each miss is prefixed with
 * its loop and Lock, as "L2@0: ...". `play` is a test hook (a planner forced to miss on one loop).
 */
export function afterLockMisses(id: string, opts: Pick<MelodyAudit4Opts, "play"> & { seeds?: number } = {}): string[] {
  const loops = Array.from({ length: 4 * everyOf(id) }, (_, i) => i + 1);
  const out: string[] = [];
  for (const lock of [auditLead(id).gen.lock, 0]) {
    const rows = melodyAudit4Loops(id, opts.seeds ?? AUDIT_SEEDS, { loops, lock, play: opts.play });
    rows.forEach((r, i) => out.push(...outside4(r, STYLES[id]).map((m) => `L${loops[i]}@${lock}: ${m}`)));
  }
  return out;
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
    if (!b || NOT_JUDGED.includes(k)) continue;
    if (COUNTED.includes(k)) {
      check(k, rows.filter((r) => r.melody[k] === 1).length / rows.length, b, " (share of seeds)");
      continue;
    }
    // A measure that is null on a seed (no non-chord tone to resolve) has nothing to judge there.
    for (const r of rows) {
      // 7.1: motifShape's low end on the units that can restate (the audit's floorShape; not judged only where
      // floorJudged is false), its high end on all.
      if (k === "motifShape") {
        const { floorShape: f, floorJudged } = r;
        if (floorJudged && (f === null || f < b[0] - 1e-9)) check(k, f, b, ` seed ${r.seed} (restating units)`);
        else if (r.melody[k] === null || r.melody[k]! > b[1] + 1e-9) check(k, r.melody[k], b, ` seed ${r.seed}`);
        continue;
      }
      if (r.melody[k] !== null || !["nctResolved", "nctStrong"].includes(k)) check(k, r.melody[k], b, ` seed ${r.seed}`);
    }
  }
  for (const k of MEASURES) {
    const b = def.lead!.bands[k];
    if (!b || KEPT_NOT_JUDGED.includes(k)) continue; // MELODY-SPEC 6.1: bar reuse replaced, Steps reported (V2)
    for (const r of rows) check(k, r.lead[k], b, ` seed ${r.seed} (kept)`);
  }
  return out;
}

/** The measure each miss names, "(kept)" kept, once each. */
export const missedNames = (out: string[]): string[] => [...new Set(out.map((s) => s.split(" ")[0] + (s.endsWith("(kept)") ? " (kept)" : "")))];

/** The lines every vibe of a profile row holds; `missed` is the file's MISSED, `test` its marked test. */
export function profileLines(vibes: readonly string[], missed: Record<string, string[]>, test: ReturnType<typeof marked>): void {
  for (const id of vibes)
    describe(id, () => {
      if (!LAB_ONLY.includes(id)) {
        test(id, "bands")(`${AUDIT_SEEDS} seeds' first phrase sit inside every bands4 band and the kept bands`, () => {
          expect(outside4(melodyAudit4(id), STYLES[id])).toEqual([]);
        });

        test(id, "bands-lock")("every loop up to the fourth change point, at the style file's Lock and at Lock 0, sits inside them too (7.1)", () => {
          expect(afterLockMisses(id)).toEqual([]);
        });

        it("no band misses beyond the ones recorded, first phrase and every loop to the fourth change point at both Locks, and every recorded miss still misses", () => {
          const names = new Set([...missedNames(outside4(melodyAudit4(id), STYLES[id])), ...missedNames(afterLockMisses(id).map((m) => m.replace(/^L\d+@[\d.]+: /, "")))]);
          for (const n of names) expect(missed[id], id).toContain(n);
          for (const n of missed[id]) expect([...names], `${id}: "${n}" in MISSED no longer misses`).toContain(n);
        });

        test(id, "v3")("version 3 on the same seeds falls outside at least one bands4 band (7.1)", () => {
          const rows = melodyAudit4(id, AUDIT_SEEDS, { version: 3 });
          const def = { ...STYLES[id], lead: { ...STYLES[id].lead!, bands: {} } };
          expect(outside4(rows, def).length).toBeGreaterThan(0);
        });
      }

      test(id, "fallback")("the fallback to version 3's planner is used on 0 of 64 seeds", () => {
        resetMotifFallbacks();
        melodyAudit4(id, 64);
        expect(motifFallbacks()).toBe(0);
      });
    });
}
