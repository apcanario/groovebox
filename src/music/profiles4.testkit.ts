/**
 * Test-only (imported by m5Profiles.test.ts, m6Profiles.test.ts, m7Profiles.test.ts and n3After.test.ts, never by the
 * app): the band check the profile tests share. MELODY-SPEC 7.1's rule for `motifShape`'s low end (`floorShape`) lives
 * in `melodyAudit.ts` since row W1; this file holds no copy of it.
 */
import type { Band, MelodyDef, StyleDef } from "./data.ts";
import { MEASURES } from "./leadMeasure.ts";
import type { MelodyPhraseAudit } from "./melodyAudit.ts";
import { MELODY_MEASURES } from "./melodyMeasure.ts";

const COUNTED = ["cadencePair", "endClosed"];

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
    if (!b || k === "barReuse") continue; // replaced by motifRhythm and motifShape at version 4 (MELODY-SPEC 6.1)
    for (const r of rows) check(k, r.lead[k], b, ` seed ${r.seed} (kept)`);
  }
  return out;
}
