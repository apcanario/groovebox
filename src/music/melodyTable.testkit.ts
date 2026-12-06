/**
 * Test-only (imported by melodyTable.test.ts, never by the app): `docs/reviews/melody-table.md`, the one table of
 * version 4 (row W1 slice c; bundle 11g's "measured, not tuned blind"). Generated from the code, every number in it:
 *
 * 1. every measure of MELODY-SPEC 6 with `floorShape`, per top vibe, first phrase, over the audit's 8 seeds and over
 *    64 (the audit's seed chain: `auditLead`'s seed, then New idea), with the phrases that fell back to version 3
 *    (`motifFallbacks`) and those that played the fixed motif shape (`motifShapeFallbacks`, 4.2 step 6);
 * 2. the bands: each `bands4` band and kept band (6.1) of the ten banded vibes, the seeds outside it at 8 seeds (first
 *    phrase), on every loop to the fourth change point at the style file's Lock and at Lock 0 (7.1), and at 64 seeds;
 *    the floors (7.1; V2 took out `nctShare`'s, and the kept Steps band is printed in section 1, not judged);
 * 3. the knob column at 64 seeds, by the one harness (`knobHarness.testkit.ts`, 4.10);
 * 4. every line left unmet, with its key and its owner (`owners.testkit.ts`); a line with no owner reads "none" and
 *    the table's test fails on it.
 *
 * The knob column costs about 80 s of CPU, so `melodyTableParts` builds the table in parts and the test checks the
 * cheap parts under `npm run check` and the whole file under `npm run table` (row W1, docs/reviews/W1.md).
 */
import type { Band, MelodyDef } from "./data.ts";
import { AUDIT_SEEDS, auditLead } from "./leadAudit.ts";
import { MEASURES } from "./leadMeasure.ts";
import { motifFallbacks, motifShapeFallbacks, resetMotifFallbacks, resetMotifShapeFallbacks } from "./leadMotif.ts";
import { leadKnobs } from "./leadKit.ts";
import { playLead } from "./leadPrint.ts";
import { phraseBars } from "./leadStyles.ts";
import { melodyAudit4, melodySummary, vibeUnit, type MelodyPhraseAudit } from "./melodyAudit.ts";
import { MELODY_MEASURES, type MelodyMeasure } from "./melodyMeasure.ts";
import { KNOB_ENDS, knobName, measureKnob, TENSION_EXEMPT, vibeKnobCase, type KnobResult } from "./knobHarness.testkit.ts";
import { OWNERS } from "./owners.testkit.ts";
import { afterLockMisses, everyOf, KEPT_NOT_JUDGED, LAB_ONLY, NOT_JUDGED, outside4 } from "./profiles4.testkit.ts";
import { STYLES, TOP_FOURTEEN } from "./styles.ts";

/** Which profile test holds each vibe's band lines (the `<file>` of its OWNERS keys). */
export const BAND_FILE: Record<string, string> = {
  deepTechno: "m5", melodicTechno: "m5", minimalTechno: "m5", deepHouse: "m5", twoStep: "m5",
  progressive: "m6", drumAndBass: "m6", breakbeat: "m6", loFi: "m6", synthwave: "m6",
  dubTechno: "m7", ambient: "m7", downtempo: "m7", drone: "m7",
};
/** The twelve vibes with a version 4 `melody` block (V2: Ambient is "v3"), and the ten of them with bands (MELODY-SPEC 5). */
export const BLOCK_IDS = TOP_FOURTEEN.filter((id) => STYLES[id].melody && STYLES[id].melody !== "v3");
export const BANDED_IDS = BLOCK_IDS.filter((id) => !LAB_ONLY.includes(id));
/** 4.2 step 6, section 7: the fixed shape on 4 of 64 seeds at most on a banded vibe. */
export const FIXED_CAP = 4;
export const TABLE_SEEDS = 64;

const COUNTED: readonly MelodyMeasure[] = ["endClosed", "cadencePair"];
const WHOLE: readonly MelodyMeasure[] = ["distinct", "peakCount"];

/** One vibe's first phrases with, per seed, whether it fell back to version 3 and whether it played the fixed shape. */
export interface TableRows {
  rows: MelodyPhraseAudit[];
  fb: number;
  fixed: number;
  /** The seeds that played the fixed shape. */
  fixedSeeds: number[];
}

export function tableRows(id: string, seeds: number): TableRows {
  const fbs: boolean[] = [];
  const fixes: boolean[] = [];
  const play: typeof playLead = (...a) => {
    resetMotifFallbacks();
    resetMotifShapeFallbacks();
    const out = playLead(...a);
    fbs.push(motifFallbacks() > 0);
    fixes.push(motifShapeFallbacks() > 0);
    return out;
  };
  const rows = melodyAudit4(id, seeds, { play });
  return {
    rows,
    fb: fbs.filter(Boolean).length,
    fixed: fixes.filter(Boolean).length,
    fixedSeeds: rows.filter((_, i) => fixes[i]).map((r) => r.seed),
  };
}

function cell(xs: readonly (number | null)[], m: Col): string {
  const ms = xs.map((x) => ({ [m]: x }) as Record<string, number | null>);
  const s = melodySummary(ms as never, m as MelodyMeasure);
  if (s.mean === null) return `none (${s.none})`;
  const none = s.none ? `, none ${s.none}` : "";
  if (COUNTED.includes(m as MelodyMeasure)) return `${xs.filter((x) => x === 1).length} of ${xs.length}${none}`;
  const w = WHOLE.includes(m as MelodyMeasure);
  const lo = w ? String(s.min) : s.min!.toFixed(2);
  const hi = w ? String(s.max) : s.max!.toFixed(2);
  return `${s.mean.toFixed(w ? 1 : 2)} (${lo}..${hi})${none}`;
}

type Col = MelodyMeasure | "floorShape" | "steps";
/** Every measure of section 6, `floorShape`, and spec 10.3's `steps` (printed, not judged: MELODY-SPEC 6, 6.1; V2). */
const MEASURE_COLS: readonly Col[] = ["motifRhythm", "motifShape", "floorShape", ...MELODY_MEASURES.filter((m) => m !== "motifRhythm" && m !== "motifShape"), "steps"];

function unitLabel(id: string): string {
  const def = STYLES[id];
  const { gen } = auditLead(id, def);
  const mb = def.melody && def.melody !== "v3" ? def.melody.motifBars : undefined;
  return def.melody === "v3" ? "v3" : mb ? String(mb) : vibeUnit(id, leadKnobs(gen).style, gen.seed).label;
}

/** Sections 1 and 2: every measure, first phrase, over the rows given; `fb` and `fixed` are seeds. */
export function measuresSection(data: Record<string, TableRows>): string {
  const lines = [
    `| Vibe | Lead | Phrase | Unit | fb | fixed | ${MEASURE_COLS.join(" | ")} |`,
    `|---|---|---|---|---|---|${MEASURE_COLS.map(() => "---").join("|")}|`,
  ];
  for (const id of TOP_FOURTEEN) {
    const { gen } = auditLead(id);
    const d = data[id];
    const col = (m: Col) => cell(d.rows.map((r) => (m === "floorShape" ? r.floorShape : m === "steps" ? r.lead.steps : r.melody[m])), m);
    lines.push(`| ${STYLES[id].name} | ${leadKnobs(gen).style} | ${phraseBars(gen)} | ${unitLabel(id)} | ${d.fb} | ${d.fixed} | ${MEASURE_COLS.map(col).join(" | ")} |`);
  }
  return lines.join("\n");
}

/** Per band name, the seeds (or phrases) outside it, from `outside4`'s lines ("name ... seed N ..."). */
function outCounts(lines: readonly string[]): Map<string, number> {
  const seen = new Map<string, Set<string>>();
  for (const l of lines) {
    const m = /^(L\d+@[\d.]+: )?(\S+) .*?(seed (\d+)|share of seeds)/.exec(l);
    if (!m) continue;
    const name = m[2] + (l.endsWith("(kept)") ? " (kept)" : "");
    const who = (m[1] ?? "") + (m[4] ?? "share");
    if (!seen.has(name)) seen.set(name, new Set());
    seen.get(name)!.add(who);
  }
  return new Map([...seen].map(([k, v]) => [k, v.size]));
}

export interface BandLine {
  id: string;
  name: string;
  band: Band;
  l0: number;
  lock: number;
  s64: number;
  counted: boolean;
}

/** The bands of one banded vibe: `bands4` (judged ones) then the kept bands, with what is outside each. */
export function bandLines(id: string, data8: TableRows, data64: TableRows, lock: readonly string[]): BandLine[] {
  const def = STYLES[id];
  const m = def.melody as MelodyDef;
  const a = outCounts(outside4(data8.rows, def));
  const b = outCounts(lock);
  const c = outCounts(outside4(data64.rows, def));
  const out: BandLine[] = [];
  for (const k of MELODY_MEASURES) {
    const band = m.bands4[k];
    if (!band || NOT_JUDGED.includes(k)) continue;
    out.push({ id, name: k, band, l0: a.get(k) ?? 0, lock: b.get(k) ?? 0, s64: c.get(k) ?? 0, counted: COUNTED.includes(k) });
  }
  for (const k of MEASURES) {
    const band = def.lead!.bands[k];
    if (!band || KEPT_NOT_JUDGED.includes(k)) continue;
    const n = `${k} (kept)`;
    out.push({ id, name: n, band, l0: a.get(n) ?? 0, lock: b.get(n) ?? 0, s64: c.get(n) ?? 0, counted: false });
  }
  return out;
}

/** The phrases the after-Lock line reads: 8 seeds x loops 1 to 4 x every x two Locks. */
const lockPhrases = (id: string): number => 2 * AUDIT_SEEDS * 4 * everyOf(id);

export function bandsSection(bands: readonly BandLine[], lockN: Record<string, number>): string {
  const lines = [
    "| Vibe | Band | Low .. high | Out, 8 seeds | Out, after Lock | Out, 64 seeds |",
    "|---|---|---|---|---|---|",
  ];
  for (const b of bands) {
    const f = (n: number, of: number) => (b.counted ? (n ? "outside" : "inside") : `${n} of ${of}`);
    lines.push(`| ${STYLES[b.id].name} | ${b.name} | ${b.band[0]} .. ${b.band[1]} | ${f(b.l0, AUDIT_SEEDS)} | ${f(b.lock, lockN[b.id])} | ${f(b.s64, TABLE_SEEDS)} |`);
  }
  return lines.join("\n");
}

/** 7.1's band floors on a banded vibe; the failing ones, as "name low" (empty when all hold). */
export function floorMisses(id: string): string[] {
  const b = (STYLES[id].melody as MelodyDef).bands4;
  const min = id === "minimalTechno";
  const out: string[] = [];
  if (!b.motifShape || b.motifShape[0] < 0.6) out.push(`motifShape ${b.motifShape?.[0] ?? "absent"}`);
  if (!b.distinct || b.distinct[0] < (min ? 2 : 3)) out.push(`distinct ${b.distinct?.[0] ?? "absent"}`);
  return out;
}

/** Section 3: the knob column, 64 seeds, per vibe. A cell is the seeds on which the ends differ; "fb a / b" the fallbacks. */
export function knobsSection(knobs: Record<string, KnobResult[]>): string {
  const lines = [
    `| Vibe | ${KNOB_ENDS.map(([k]) => knobName(k)).join(" | ")} |`,
    `|---|${KNOB_ENDS.map(() => "---").join("|")}|`,
  ];
  for (const id of BLOCK_IDS) {
    // A Tension exempt by name (4.10: Deep techno) still prints its count; it is not judged.
    const c = (r: KnobResult) =>
      r.exempt ? (r.key === "tension" && TENSION_EXEMPT[id] ? `exempt (${r.differ})` : "exempt") : `${r.differ}${r.fbMin || r.fbMax ? `, fb ${r.fbMin} / ${r.fbMax}` : ""}${r.audible ? "" : " (not audible)"}`;
    lines.push(`| ${STYLES[id].name} | ${knobs[id].map(c).join(" | ")} |`);
  }
  return lines.join("\n");
}

export interface Unmet {
  line: string;
  key: string;
}

const ownerOf = (key: string): string => OWNERS[key] ?? "none";

export function unmetSection(unmet: readonly Unmet[]): string {
  const lines = ["| Line | Key | Owner |", "|---|---|---|"];
  for (const u of unmet) lines.push(`| ${u.line} | \`${u.key}\` | ${ownerOf(u.key)} |`);
  return lines.join("\n");
}

/** The unmet lines with no owner (empty when every one has one). */
export const tableUnowned = (unmet: readonly Unmet[]): string[] => unmet.filter((u) => !OWNERS[u.key]).map((u) => u.key);

/** The measured parts of the table that do not need the knob harness. */
export interface MeasuredParts {
  data8: Record<string, TableRows>;
  data64: Record<string, TableRows>;
  bands: BandLine[];
  lockN: Record<string, number>;
  unmet: Unmet[];
}

export function measuredParts(): MeasuredParts {
  const data8: Record<string, TableRows> = {};
  const data64: Record<string, TableRows> = {};
  for (const id of TOP_FOURTEEN) {
    data8[id] = tableRows(id, AUDIT_SEEDS);
    data64[id] = tableRows(id, TABLE_SEEDS);
  }
  const bands: BandLine[] = [];
  const lockN: Record<string, number> = {};
  const unmet: Unmet[] = [];
  for (const id of BANDED_IDS) {
    const lock = afterLockMisses(id);
    lockN[id] = lockPhrases(id);
    const bl = bandLines(id, data8[id], data64[id], lock);
    bands.push(...bl);
    const f = BAND_FILE[id];
    const name = STYLES[id].name;
    const l0 = bl.filter((b) => b.l0).map((b) => (b.counted ? b.name : `${b.name} ${b.l0}`));
    if (l0.length) unmet.push({ line: `${name}: bands, 8 seeds (${l0.join(", ")})`, key: `${f}:${id}:bands` });
    const lk = bl.filter((b) => b.lock).map((b) => (b.counted ? b.name : `${b.name} ${b.lock}`));
    if (lk.length) unmet.push({ line: `${name}: bands after Lock (${lk.join(", ")})`, key: `${f}:${id}:bands-lock` });
    const s64 = bl.filter((b) => !b.counted && b.s64 > 8).map((b) => `${b.name} ${b.s64}`);
    if (s64.length) unmet.push({ line: `${name}: 64-seed misses over 8 of 64 (${s64.join(", ")})`, key: `${f}:${id}:bands` });
    const fl = floorMisses(id);
    if (fl.length) unmet.push({ line: `${name}: floors (${fl.join(", ")})`, key: `table:${id}:floors` });
    if (data64[id].fixed > FIXED_CAP) unmet.push({ line: `${name}: fixed shape on ${data64[id].fixed} of 64 (cap ${FIXED_CAP})`, key: `table:${id}:fixedShape` });
  }
  for (const id of BLOCK_IDS)
    if (data64[id].fb) unmet.push({ line: `${STYLES[id].name}: fell back to version 3 on ${data64[id].fb} of 64`, key: `table:${id}:fallbacks` });
  return { data8, data64, bands, lockN, unmet };
}

/** The knob column: every knob of the twelve vibes, 64 seeds. */
export function knobParts(): { knobs: Record<string, KnobResult[]>; unmet: Unmet[] } {
  const knobs: Record<string, KnobResult[]> = {};
  const unmet: Unmet[] = [];
  for (const id of BLOCK_IDS) {
    const c = vibeKnobCase(id);
    knobs[id] = KNOB_ENDS.map(([k]) => measureKnob(c, k));
    for (const r of knobs[id])
      if (!r.exempt && !r.audible)
        unmet.push({ line: `${STYLES[id].name}: ${knobName(r.key)} audible (differ ${r.differ} of 64, fallbacks ${r.fbMin} / ${r.fbMax})`, key: `knobs:${id}:${String(r.key)}` });
  }
  return { knobs, unmet };
}

/** Every mark of version 4's tests that the sections above do not already show, with its owner. */
export function otherMarks(shown: readonly Unmet[]): Unmet[] {
  const keys = new Set(shown.map((u) => u.key));
  return Object.keys(OWNERS)
    .filter((k) => !keys.has(k) && !k.startsWith("table:"))
    .map((k) => ({ line: "marked in its test (`it.fails`)", key: k }));
}

export const TABLE_HEAD = `# Melody table: lead version 4

Generated by \`src/music/melodyTable.testkit.ts\` from the code and the style files; do not edit by hand. \`npm run table\` checks this whole file against the code (\`MELODY_TABLE=write npm run table\` rewrites it); \`npm run check\` checks every part but the knob column (row W1, \`docs/reviews/W1.md\`). Every row of bundle 11g regenerates it.

Seeds: the audit's (\`auditLead\`: the style file's seed, then New idea), first phrase, at the style file's knobs. \`fb\`: phrases that fell back to version 3's planner. \`fixed\`: phrases that played the fixed motif shape (\`motifShapeFallbacks()\`, MELODY-SPEC 4.2 step 6; cap ${FIXED_CAP} of 64 on a banded vibe). Each measure is mean (low..high); \`cadencePair\` and \`endClosed\` count seeds; "none n" counts seeds where the measure is null. \`floorShape\` is \`motifShape\` over the units that can restate the motif (MELODY-SPEC 6, 7.1). Density, syncopation and \`nctStrong\` are reported, not banded (section 7); \`steps\` is spec 10.3's Steps, reported, not judged (6.1, V2). Drone and Ambient play version 3's planner (\`melody: "v3"\`); Progressive and Dub techno are lab only (no bands).`;

export function assemble(parts: { measures8: string; measures64: string; bands: string; floors: string; knobs: string; unmet: string }): string {
  return [
    TABLE_HEAD,
    "## 1. Measures, 8 seeds",
    parts.measures8,
    "## 2. Measures, 64 seeds",
    parts.measures64,
    "## 3. Bands of the ten banded vibes",
    `"Out" counts seeds outside the band (phrases, after Lock: every loop to the fourth change point at the style file's Lock and at Lock 0, 8 seeds each); \`cadencePair\` and \`endClosed\` are judged on the share of seeds, inside or outside. Kept bands are spec 10.3's (MELODY-SPEC 6.1); Steps is not judged on version 4 (V2) and is printed in sections 1 and 2.`,
    parts.bands,
    "Floors (MELODY-SPEC 7.1: `motifShape` low end 0.6, `distinct` 3, Minimal techno 2; V2 took out the `nctShare` floor):",
    parts.floors,
    "## 4. Knobs, 64 seeds",
    "By the harness (MELODY-SPEC 4.10): seeds 1 + 7919 i, 32 bars (Lock: four change points), Shape at Rise and Fall. A cell is the seeds of 64 on which the two ends differ; `fb a / b` the seeds that fell back at the minimum and the maximum. Audible: 48 or more and no fallback. `exempt (n)`: exempt by name, its count printed, not judged (4.10: Deep techno's Tension).",
    parts.knobs,
    "## 5. Unmet lines and their owners",
    "Every line the sections above show unmet, then every other mark of version 4's tests, with its key and the row of bundle 11g that owns it (`src/music/owners.testkit.ts`).",
    parts.unmet,
    "",
  ].join("\n\n");
}

export function floorsLine(): string {
  return BANDED_IDS.map((id) => {
    const f = floorMisses(id);
    return `- ${STYLES[id].name}: ${f.length ? `under (${f.join(", ")})` : "hold"}`;
  }).join("\n");
}

/** The table's parts without the knob column, and the whole when `knobs` is given. */
export function melodyTable(m: MeasuredParts, k?: { knobs: Record<string, KnobResult[]>; unmet: Unmet[] }): string {
  const shown = [...m.unmet, ...(k?.unmet ?? [])];
  const unmet = [...shown, ...otherMarks(shown)];
  return assemble({
    measures8: measuresSection(m.data8),
    measures64: measuresSection(m.data64),
    bands: bandsSection(m.bands, m.lockN),
    floors: floorsLine(),
    knobs: k ? knobsSection(k.knobs) : "(not built: knob column)",
    unmet: unmetSection(unmet),
  });
}
