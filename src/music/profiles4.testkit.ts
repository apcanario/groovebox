/**
 * Test-only (imported by m5Profiles.test.ts, m6Profiles.test.ts and m7Profiles.test.ts, never by the app): MELODY-SPEC
 * 7.1's rule for `motifShape`'s low end (N2) and the band check the three profile tests share, kept in one place until
 * a row moves the rule into `melodyAudit.ts` (docs/reviews/11e-fable-handoff.md, "From N2").
 */
import { buildChord } from "./chords.ts";
import type { Band, MelodyDef, StyleDef } from "./data.ts";
import { AUDIT_SEEDS, auditLead } from "./leadAudit.ts";
import { leadKnobs } from "./leadKit.ts";
import { MEASURES } from "./leadMeasure.ts";
import { playLead } from "./leadPrint.ts";
import { phraseBars } from "./leadStyles.ts";
import { melodyAudit4 as audit4, type MelodyPhraseAudit } from "./melodyAudit.ts";
import { MELODY_MEASURES, measureMelody } from "./melodyMeasure.ts";
import { scalePitchClasses } from "./scales.ts";
import { STYLES } from "./styles.ts";

const COUNTED = ["cadencePair", "endClosed"];

/**
 * A row of the audit with `motifShape`'s low end as 7.1 judges it: `floorShape` is measured on the units that can
 * restate the motif. `floorJudged` is false only on a Phrase with no unit besides A and B (two units), where nothing
 * can restate and the low end is not judged; on any other form a null `floorShape` is a miss, as a null motifShape was
 * before N2 (N2-review S1).
 */
export type FloorRow = MelodyPhraseAudit & { floorShape: number | null; floorJudged: boolean };

/**
 * MELODY-SPEC 7.1 (N2): `motifShape`'s low end is judged on the units that can restate the motif. A Phrase's `B` (its
 * last unit, 4.5: `answer` or `fragment`) redraws the shape by design and is left out, so a two-unit Phrase (A, B) has
 * no unit to judge (`floorJudged` false); the high end is judged on every unit (`melody.motifShape`,
 * section 6). Each row is the audit's (`audit4`), its phrase played again as the audit plays it (the whole-phrase
 * motifShape must match, so the notes are the same) and measured without the B unit. Other styles have no B, and
 * version 3's form is not A, B (N2-review m3): there `floorShape` is the whole phrase's value.
 */
export function melodyAudit4(id: string, seeds = AUDIT_SEEDS, opts: { loop?: number; version?: number } = {}): FloorRow[] {
  const rows = audit4(id, seeds, opts);
  const { gen, song } = auditLead(id);
  const steps = 16 * phraseBars(gen);
  const unit = 16 * ((STYLES[id].melody as MelodyDef | undefined)?.motifBars ?? 1);
  const units = Math.max(1, Math.round(steps / unit));
  if (leadKnobs(gen).style !== "phrase" || (opts.version ?? 4) !== 4)
    return rows.map((r) => ({ ...r, floorShape: r.melody.motifShape, floorJudged: true }));
  const loop = Math.max(0, Math.floor(opts.loop ?? 0));
  const from = steps * loop;
  const scale = scalePitchClasses(song.key, song.mood);
  const chordAt = (step: number) => buildChord(song.key, song.mood, song.degrees[Math.floor((step + from) / 16) % song.degrees.length]).tones;
  return rows.map((r) => {
    const ns = playLead({ ...gen, seed: r.seed }, (steps / 16) * (loop + 1), song, { version: 4, vibe: id })
      .filter((n) => n.at >= from)
      .map((n) => ({ ...n, at: n.at - from }));
    const whole = measureMelody(ns, { steps, scale, chordAt, unitSteps: unit }).motifShape;
    if (whole !== r.melody.motifShape) throw new Error(`${id} seed ${r.seed}: not the audit's phrase`);
    const floorShape = measureMelody(ns.filter((n) => n.at < steps - unit), { steps: steps - unit, scale, chordAt, unitSteps: unit }).motifShape;
    return { ...r, floorShape, floorJudged: units > 2 };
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
      // 7.1 (N2): motifShape's low end on the units that can restate (floorShape; not judged only on a two-unit
      // Phrase, floorJudged false), its high end on all.
      if (k === "motifShape" && "floorShape" in r) {
        const { floorShape: f, floorJudged } = r as FloorRow;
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
