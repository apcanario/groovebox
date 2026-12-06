/**
 * F3's audit (spec 10.3): the five measures of leadMeasure.ts over the planner as it stands, 8 seeds for each top
 * vibe, as their style files set them. `npm run lead-audit` prints the table; docs/reviews/F3-before.md holds the
 * copy taken before the new planner (a test keeps it equal to what the old planner plays). Pure.
 *
 * Which lead: the vibe's Groove section, its first layer in Lead mode; when no layer plays a lead there, Layer 1's
 * lead settings in that section (what it plays when switched to Lead). Seeds: that layer's own seed, then New idea
 * seven times. Each seed's first phrase is measured, over the Groove's chords from its top.
 */
import { buildChord } from "./chords.ts";
import { nextSeed, type LeadParams } from "./lead.ts";
import { leadKnobs } from "./leadKit.ts";
import { MEASURES, measurePhrase, type LeadMeasures, type MeasureName } from "./leadMeasure.ts";
import { playLead, type Playback } from "./leadPrint.ts";
import { phraseBars } from "./leadStyles.ts";
import { scalePitchClasses } from "./scales.ts";
import { STYLES, TOP_FOURTEEN, styleSong } from "./styles.ts";
import type { StyleDef } from "./data.ts";

export const AUDIT_SEEDS = 8;

export interface VibeAudit {
  id: string;
  name: string;
  layer: "layer1" | "layer2";
  /** Whether that layer plays the lead in the Groove (false: Layer 1 switched to Lead). */
  playing: boolean;
  style: string;
  bars: number;
  seeds: number[];
  measures: LeadMeasures[];
  /** Notes in each seed's phrase. */
  notes: number[];
}

/**
 * What an audit plays: the planner (1, the old one, unless given; 2, 3 or 4) and the vibe's style file (as it stands, unless
 * given: F3-before.md is taken from the style files as they stood before F3, pinned in a fixture).
 */
export interface AuditOptions {
  version?: number;
  def?: StyleDef;
  /** The loop of each seed's phrase to measure (0, the first, unless given), at the style file's Lock. */
  loop?: number;
}

/** The lead a vibe's audit measures, with its playback. */
export function auditLead(id: string, def: StyleDef = STYLES[id]): { layer: "layer1" | "layer2"; playing: boolean; gen: LeadParams; song: Playback } {
  const song = styleSong(id, def);
  const groove = song.sections.find((s) => s.name === "Groove") ?? song.sections[0];
  const layer = (["layer1", "layer2"] as const).find((l) => groove.on[l] && groove[l].mode === "generative");
  const degrees = groove.chords.flatMap((c) => new Array<number>(c.bars).fill(c.degree));
  return {
    layer: layer ?? "layer1",
    playing: layer !== undefined,
    gen: groove[layer ?? "layer1"].gen,
    song: { key: song.key, mood: song.mood, degrees },
  };
}

/** One vibe: each seed's first phrase, measured. */
export function auditVibe(id: string, seeds = AUDIT_SEEDS, opts: AuditOptions = {}): VibeAudit {
  const def = opts.def ?? STYLES[id];
  const { layer, playing, gen, song } = auditLead(id, def);
  const bars = phraseBars(gen);
  const scale = scalePitchClasses(song.key, song.mood);
  const chordAt = (step: number) => buildChord(song.key, song.mood, song.degrees[Math.floor(step / 16) % song.degrees.length]).tones;
  const list: number[] = [];
  for (let s = gen.seed; list.length < seeds; s = nextSeed(s)) list.push(s);
  const version = opts.version === 2 || opts.version === 3 || opts.version === 4 ? opts.version : 1;
  const loop = Math.max(0, Math.floor(opts.loop ?? 0));
  const from = 16 * bars * loop;
  const played = list.map((seed) =>
    playLead({ ...gen, seed }, bars * (loop + 1), song, { version, vibe: id })
      .filter((n) => n.at >= from)
      .map((n) => ({ ...n, at: n.at - from })),
  );
  const measures = played.map((ns) => measurePhrase(ns, { steps: 16 * bars, scale, chordAt: (step) => chordAt(step + from) }));
  return { id, name: def.name, layer, playing, style: leadKnobs(gen).style, bars, seeds: list, measures, notes: played.map((ns) => ns.length) };
}

/** Mean and min..max of one measure over the seeds; seeds where it is undefined are counted apart. */
export function summary(ms: LeadMeasures[], m: MeasureName): { mean: number | null; min: number | null; max: number | null; none: number } {
  const xs = ms.map((x) => x[m]).filter((x): x is number => x !== null);
  if (xs.length === 0) return { mean: null, min: null, max: null, none: ms.length };
  return { mean: xs.reduce((a, b) => a + b, 0) / xs.length, min: Math.min(...xs), max: Math.max(...xs), none: ms.length - xs.length };
}

const fmt = (x: number, m: MeasureName) => (m === "range" ? x.toFixed(1) : x.toFixed(2));

function cell(ms: LeadMeasures[], m: MeasureName): string {
  const s = summary(ms, m);
  if (s.mean === null) return `none (${s.none})`;
  const min = m === "range" ? String(s.min) : fmt(s.min!, m);
  const max = m === "range" ? String(s.max) : fmt(s.max!, m);
  return `${fmt(s.mean, m)} (${min}..${max})` + (s.none ? `, none ${s.none}` : "");
}

const HEAD: Record<MeasureName, string> = { steps: "Steps", chordTones: "Chord tones", barReuse: "Bar reuse", range: "Range", rest: "Rest" };

/** The table: a row per top vibe, the notes per phrase and each measure as mean (min..max) over the seeds. */
export function auditTable(ids: readonly string[] = TOP_FOURTEEN, opts: (id: string) => AuditOptions = () => ({})): string {
  const rows = ids.map((id) => auditVibe(id, AUDIT_SEEDS, opts(id)));
  const lines = [
    `| Vibe | Lead | Phrase | Notes | ${MEASURES.map((m) => HEAD[m]).join(" | ")} |`,
    `|---|---|---|---|${MEASURES.map(() => "---").join("|")}|`,
  ];
  for (const r of rows) {
    const lead = `${r.style}, ${r.layer === "layer1" ? "Layer 1" : "Layer 2"}${r.playing ? "" : " (not in Lead)"}`;
    const notes = `${(r.notes.reduce((a, b) => a + b, 0) / r.notes.length).toFixed(1)} (${Math.min(...r.notes)}..${Math.max(...r.notes)})`;
    lines.push(`| ${r.name} | ${lead} | ${r.bars} ${r.bars === 1 ? "bar" : "bars"} | ${notes} | ${MEASURES.map((m) => cell(r.measures, m)).join(" | ")} |`);
  }
  return lines.join("\n");
}
