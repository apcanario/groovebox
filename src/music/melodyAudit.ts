/**
 * M1's audit (MELODY-SPEC section 6): the fourteen melody measures over versions 1 and 3 of the lead, the audit's 8
 * seeds for each top vibe, as their style files stand. `npm run melody-audit` prints the table;
 * docs/reviews/M1-before.md holds it, and melodyAudit.test.ts keeps it equal to what the planners play. Pure.
 *
 * The lead, the seeds and the chords are leadAudit.ts's (`auditLead`): the Groove's first layer in Lead mode (else
 * Layer 1's lead settings), its seed then New idea seven times, the first phrase over the Groove's chords.
 *
 * The unit is the vibe's cell length, the same for both versions: the cells of the profile version 3 plays for the
 * vibe's lead style (all of one length for each top vibe; the audit throws if not). Where that profile lays a chain of
 * cells (Ambient), the unit is the first cell of the seed's chain (`chainPick`), so it can differ per seed.
 */
import { buildChord } from "./chords.ts";
import { CELL_LIST } from "./cells.ts";
import { nextSeed } from "./lead.ts";
import { AUDIT_SEEDS, auditLead } from "./leadAudit.ts";
import { cellSteps, leadKnobs } from "./leadKit.ts";
import { chainPick, leadProfile, type PlannedStyle } from "./leadPlanned.ts";
import { formOf, motifFallbacks, resetMotifFallbacks } from "./leadMotif.ts";
import { playLead } from "./leadPrint.ts";
import { phraseBars } from "./leadStyles.ts";
import { measurePhrase, type LeadMeasures, type MeasuredNote } from "./leadMeasure.ts";
import { MELODY_MEASURES, measureMelody, type MelodyMeasure, type MelodyMeasures } from "./melodyMeasure.ts";
import { scalePitchClasses } from "./scales.ts";
import { STYLES, TOP_IDS } from "./styles.ts";

export const MELODY_AUDIT_VERSIONS = [1, 3] as const;

export interface MelodyAudit {
  id: string;
  name: string;
  version: number;
  style: string;
  bars: number;
  /** "1" or "2" (bars), or "chain". */
  unit: string;
  seeds: number[];
  measures: MelodyMeasures[];
}

/** The unit of a vibe's lead for one seed, in sixteenths, and its label. */
export function vibeUnit(id: string, style: string, seed: number): { steps: number; label: string } {
  if (style === "pulse") return { steps: 16, label: "1" };
  const profile = leadProfile(id, style as PlannedStyle, CELL_LIST, STYLES[id]?.lead, 3);
  const fit = profile.cells.filter((c) => c.styles.includes(profile.style));
  if (profile.chain && fit.length) return { steps: cellSteps(chainPick(fit, seed)[0]), label: "chain" };
  const lens = [...new Set(fit.map((c) => cellSteps(c)))];
  if (lens.length > 1) throw new Error(`${id}: cells of more than one length (${lens.join(", ")})`);
  const steps = lens[0] ?? 16;
  return { steps, label: String(steps / 16) };
}

/** One vibe on one planner: each seed's first phrase, measured. */
export function melodyAuditVibe(id: string, version: number, seeds = AUDIT_SEEDS): MelodyAudit {
  const { gen, song } = auditLead(id);
  const bars = phraseBars(gen);
  const style = leadKnobs(gen).style;
  const scale = scalePitchClasses(song.key, song.mood);
  const chordAt = (step: number) => buildChord(song.key, song.mood, song.degrees[Math.floor(step / 16) % song.degrees.length]).tones;
  const list: number[] = [];
  for (let s = gen.seed; list.length < seeds; s = nextSeed(s)) list.push(s);
  const units = list.map((seed) => vibeUnit(id, style, seed));
  const measures = list.map((seed, i) =>
    measureMelody(playLead({ ...gen, seed }, bars, song, { version, vibe: id }), { steps: 16 * bars, scale, chordAt, unitSteps: units[i].steps }),
  );
  return { id, name: STYLES[id].name, version, style, bars, unit: units[0].label, seeds: list, measures };
}

/** Measures that are 0 or 1 per seed: printed as a count of the seeds. */
const COUNTED: readonly MelodyMeasure[] = ["endClosed", "cadencePair"];
/** Measures that are whole numbers per seed: their low and high printed as such. */
const WHOLE: readonly MelodyMeasure[] = ["distinct", "peakCount"];

/** Mean and min..max of one measure over the seeds; seeds where it is null are counted apart. */
export function melodySummary(ms: readonly MelodyMeasures[], m: MelodyMeasure): { mean: number | null; min: number | null; max: number | null; none: number } {
  const xs = ms.map((x) => x[m]).filter((x): x is number => x !== null);
  if (xs.length === 0) return { mean: null, min: null, max: null, none: ms.length };
  return { mean: xs.reduce((a, b) => a + b, 0) / xs.length, min: Math.min(...xs), max: Math.max(...xs), none: ms.length - xs.length };
}

function cell(ms: readonly MelodyMeasures[], m: MelodyMeasure): string {
  const s = melodySummary(ms, m);
  if (s.mean === null) return `none (${s.none})`;
  const none = s.none ? `, none ${s.none}` : "";
  if (COUNTED.includes(m)) return `${ms.filter((x) => x[m] === 1).length} of ${ms.length}${none}`;
  const lo = WHOLE.includes(m) ? String(s.min) : s.min!.toFixed(2);
  const hi = WHOLE.includes(m) ? String(s.max) : s.max!.toFixed(2);
  return `${s.mean.toFixed(WHOLE.includes(m) ? 1 : 2)} (${lo}..${hi})${none}`;
}

const HEAD: Record<MelodyMeasure, string> = {
  motifRhythm: "Motif rhythm",
  motifShape: "Motif shape",
  distinct: "Distinct",
  direction: "Direction",
  peakAt: "Peak at",
  peakCount: "Peak count",
  nctShare: "NCT share",
  nctResolved: "NCT resolved",
  nctStrong: "NCT strong",
  density: "Density",
  syncopation: "Syncopation",
  endLong: "End long",
  endClosed: "End closed",
  cadencePair: "Cadence pair",
};

/**
 * The table: a row per top vibe and planner, each measure as mean (low..high) over the seeds. `plays` maps a row's
 * version to the planner that plays it (itself, unless given: the test swaps one in to prove the check bites).
 */
export function melodyAuditTable(ids: readonly string[] = TOP_IDS, versions: readonly number[] = MELODY_AUDIT_VERSIONS, plays: (v: number) => number = (v) => v): string {
  const lines = [
    `| Vibe | Version | Lead | Phrase | Unit | ${MELODY_MEASURES.map((m) => HEAD[m]).join(" | ")} |`,
    `|---|---|---|---|---|${MELODY_MEASURES.map(() => "---").join("|")}|`,
  ];
  for (const id of ids)
    for (const v of versions) {
      const r = melodyAuditVibe(id, plays(v));
      lines.push(`| ${r.name} | ${v} | ${r.style} | ${r.bars} | ${r.unit} | ${MELODY_MEASURES.map((m) => cell(r.measures, m)).join(" | ")} |`);
    }
  return lines.join("\n");
}

/**
 * One seed's phrase measured both ways: the melody measures and spec 10.3's five (M5, MELODY-SPEC 6.1), with
 * `motifShape` read twice (MELODY-SPEC 6, 7.1; row W1): `motifShape` over every unit (the band's high end) and
 * `floorShape` over the units that can restate the motif (its low end). `floorJudged` is false only where the phrase
 * has one unit and nothing can restate; on a judged form a null `floorShape` is a miss.
 */
export interface MelodyPhraseAudit {
  seed: number;
  melody: MelodyMeasures;
  lead: LeadMeasures;
  motifShape: number | null;
  floorShape: number | null;
  floorJudged: boolean;
}

/**
 * The part of a phrase `floorShape` is measured on (MELODY-SPEC 6, 7.1): the notes of the units that can restate the
 * motif. On version 4's Phrase form (4.5) a `B` unit redraws the shape by design and is left out where the form has
 * another unit after the first to judge (A, A′, A, B: B left out); in a two-unit Phrase (A, B) B keeps A's first half
 * and only that half is kept. Every other style, and version 1 to 3's rows, keep the whole phrase. Unit `u` covers
 * `u * unit` up to the next unit, as `measureMelody` reads it; a unit left out leaves no position to compare, so it
 * drops out of `motifShape`'s mean.
 */
export function floorNotes<T extends MeasuredNote>(ns: readonly T[], style: string, steps: number, unit: number, version: number): T[] {
  const count = Math.max(1, Math.round(steps / unit));
  if (version !== 4 || style !== "phrase" || count < 2) return [...ns];
  const base = formOf("phrase", count).map((f) => f.slot);
  // U = 16 (4.5): the U = 8 form twice.
  const slots = Array.from({ length: count }, (_, u) => base[u % base.length]);
  const bs = new Set(slots.flatMap((s, u) => (s === "B" ? [u] : [])));
  const others = slots.some((_, u) => u > 0 && !bs.has(u));
  const unitOf = (at: number) => Math.min(count - 1, Math.floor(at / unit));
  return ns.filter((n) => {
    const u = unitOf(n.at);
    if (!bs.has(u)) return true;
    return !others && n.at - u * unit < unit / 2;
  });
}

/**
 * M5 (MELODY-SPEC 7): a vibe's lead as the audit plays it (auditLead: its seed, then New idea), each seed's phrase at
 * loop `loop` (0, the first; the style file's Lock decides what changed by then), on `version` (4 unless given), with
 * both sets of measures and `floorShape` (above). The unit is the vibe's `melody.motifBars` where its style file sets
 * one, else the cell's length (vibeUnit). The profile planned is always `STYLES[id]`'s (playLead reads it), so no other
 * style file is taken.
 */
export interface MelodyAudit4Opts {
  loop?: number;
  version?: number;
  /** Lock for every seed (the style file's when absent): the after-Lock line reads both (7.1, row W1). */
  lock?: number;
  /** Test hook: the planner that plays the lead (playLead when absent), so a test can force a miss on one loop. */
  play?: typeof playLead;
}

export function melodyAudit4(id: string, seeds = AUDIT_SEEDS, opts: MelodyAudit4Opts = {}): MelodyPhraseAudit[] {
  const loop = Math.max(0, Math.floor(opts.loop ?? 0));
  return melodyAudit4Loops(id, seeds, { ...opts, loops: [loop] })[0];
}

/**
 * The same as `melodyAudit4` for several loops of one play (row W1: the after-Lock line of 7.1 reads every loop up to
 * the fourth change point): one list of rows per loop asked, each seed played once over the longest.
 */
export function melodyAudit4Loops(id: string, seeds = AUDIT_SEEDS, opts: Omit<MelodyAudit4Opts, "loop"> & { loops: readonly number[] }): MelodyPhraseAudit[][] {
  const def = STYLES[id];
  const { gen: g0, song } = auditLead(id, def);
  const gen = opts.lock === undefined ? g0 : { ...g0, lock: opts.lock };
  const bars = phraseBars(gen);
  const style = leadKnobs(gen).style;
  const version = opts.version ?? 4;
  const play = opts.play ?? playLead;
  const scale = scalePitchClasses(song.key, song.mood);
  const chordAt = (step: number) => buildChord(song.key, song.mood, song.degrees[Math.floor(step / 16) % song.degrees.length]).tones;
  const loops = opts.loops.map((l) => Math.max(0, Math.floor(l)));
  const last = Math.max(0, ...loops);
  const mb = def.melody && def.melody !== "v3" ? def.melody.motifBars : undefined;
  const list: number[] = [];
  for (let s = gen.seed; list.length < seeds; s = nextSeed(s)) list.push(s);
  const played = list.map((seed) => play({ ...gen, seed }, bars * (last + 1), song, { version, vibe: id }));
  return loops.map((loop) => {
    const from = 16 * bars * loop;
    return list.map((seed, i) => {
      const ns = played[i]
        .filter((n) => n.at >= from && n.at < from + 16 * bars)
        .map((n) => ({ ...n, at: n.at - from }));
      const ctx = { steps: 16 * bars, scale, chordAt: (step: number) => chordAt(step + from) };
      const unit = mb ? 16 * mb : vibeUnit(id, style, seed).steps;
      const melody = measureMelody(ns, { ...ctx, unitSteps: unit });
      const units = Math.max(1, Math.round((16 * bars) / unit));
      const floor = floorNotes(ns, style, 16 * bars, unit, version);
      const floorShape = floor.length === ns.length ? melody.motifShape : measureMelody(floor, { ...ctx, unitSteps: unit }).motifShape;
      return {
        seed,
        melody,
        lead: measurePhrase(ns, ctx),
        motifShape: melody.motifShape,
        floorShape,
        floorJudged: version !== 4 || units >= 2,
      };
    });
  });
}

/**
 * M7: the table of all fourteen top vibes at version 4 (docs/reviews/M7-after.md, kept true by m7Profiles.test.ts):
 * each vibe's 8 seeds' first phrase as `melodyAudit4` measures it, each measure as mean (low..high), and `fb`, the
 * phrases that fell back to version 3's planner. Drone's row is version 3's planner (`melody: "v3"`).
 */
export function melodyAudit4Table(ids: readonly string[] = TOP_IDS, seeds = AUDIT_SEEDS): string {
  const lines = [
    `| Vibe | Lead | Phrase | Unit | fb | ${MELODY_MEASURES.map((m) => HEAD[m]).join(" | ")} |`,
    `|---|---|---|---|---|${MELODY_MEASURES.map(() => "---").join("|")}|`,
  ];
  for (const id of ids) {
    const def = STYLES[id];
    const { gen } = auditLead(id, def);
    const style = leadKnobs(gen).style;
    const mb = def.melody && def.melody !== "v3" ? def.melody.motifBars : undefined;
    const unit = def.melody === "v3" ? "v3" : mb ? String(mb) : vibeUnit(id, style, gen.seed).label;
    resetMotifFallbacks();
    const rows = melodyAudit4(id, seeds);
    const fb = motifFallbacks();
    const ms = rows.map((r) => r.melody);
    lines.push(`| ${def.name} | ${style} | ${phraseBars(gen)} | ${unit} | ${fb} | ${MELODY_MEASURES.map((m) => cell(ms, m)).join(" | ")} |`);
  }
  return lines.join("\n");
}
