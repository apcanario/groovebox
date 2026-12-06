/**
 * F3 (spec 10.3): the lab's logic, pure. Per top vibe, LAB_SEEDS seeds; each seed plays the old planner (leadVersion 1)
 * and the new (ROUND1_NEW: version 3, pinned by M8) on the same patch, shown as A and B in an order drawn from the seeded
 * generator. Pedro taps keep or kill on each side; a verdict stores the order it was given under, so the tally can unmask it.
 * M8 (MELODY-SPEC 8): round 2 plays versions 1, 3 and 4 as A, B and C on the same seeds, in an order from LAB_STREAM2,
 * with Best and Same per seed, stored under `vibe:index:r2` in the same store.
 * Nothing here touches the app's songs: the lab's one store is LAB_KEY in localStorage.
 */
import { createRng, deriveSeed } from "../music/random.ts";
import type { Song } from "../engine/song.ts";
import type { LeadVersion } from "../music/leadPlanned.ts";

export const LAB_SEEDS = 8;
export const LAB_KEY = "groovebox.lab";
/** The stream of the lab's draws, apart from every other use of a vibe's seed. */
const LAB_STREAM = 7301;

/** M8 (MELODY-SPEC 8.1): round 1's new side plays version 3 whatever LEAD_VERSION is, so stored taps keep their meaning. */
export const ROUND1_NEW: LeadVersion = 3;

export type Side = "A" | "B";
export type Verdict = "keep" | "kill";

/** One seed's verdicts: which side was the new planner when they were given, and each side's verdict. */
export interface SeedVerdicts {
  newSide: Side;
  A?: Verdict;
  B?: Verdict;
}

/** Every verdict: round 1 by `vibe:seedIndex`, round 2 by `vibe:seedIndex:r2`, the short round (3) by `vibe:seedIndex:r3`. */
export type LabStore = Record<string, SeedVerdicts | Round2Verdicts | Round3Pick>;

export interface LabSeed {
  /** The lead seed both planners play. */
  seed: number;
  /** The side the new planner sits on. */
  newSide: Side;
}

/** A vibe's lab seeds and their A/B order, from the seeded generator (the same every visit). */
export function labSeeds(vibe: string, count = LAB_SEEDS): LabSeed[] {
  let h = 0;
  for (const c of vibe) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0;
  const rng = createRng(deriveSeed(h, LAB_STREAM));
  const out: LabSeed[] = [];
  for (let i = 0; i < count; i++) out.push({ seed: rng.int(0x7fffffff), newSide: rng.chance(0.5) ? "A" : "B" });
  return out;
}

export function seedKey(vibe: string, index: number): string {
  return `${vibe}:${index}`;
}

/** The planner a round 1 side plays: ROUND1_NEW (3) the new, 1 the old. */
export function sideVersion(s: { newSide: Side }, side: Side): LeadVersion {
  return s.newSide === side ? ROUND1_NEW : 1;
}

/** The section the lab plays and whether its lead had to be switched to Lead mode (a vibe whose sections hold none). */
export function labSection(song: Song, start: number): { section: number; layer: "layer1" | "layer2"; forced: boolean } {
  const order = [start, ...song.sections.map((_s, i) => i).filter((i) => i !== start)];
  for (const i of order) {
    const s = song.sections[i];
    if (!s) continue;
    for (const l of ["layer1", "layer2"] as const) if (s.on[l] && s[l].mode === "generative") return { section: i, layer: l, forced: false };
  }
  const i = song.sections[start] ? start : 0;
  return { section: i, layer: "layer1", forced: true };
}

/**
 * The song one side plays: the vibe's song with `seed` on its lead and `version`'s planner. Both sides of a seed get the
 * same patch; only leadVersion differs. A vibe with no lead in Lead mode gets layer1 in Lead mode, on, in its section.
 */
export function labSong(
  song: Song,
  start: number,
  seed: number,
  version: LeadVersion,
  forward = false,
  bright = false,
): { song: Song; section: number; layer: "layer1" | "layer2"; forced: boolean } {
  const out: Song = structuredClone(song);
  const { section, layer, forced } = labSection(out, start);
  const s = out.sections[section];
  if (forced) {
    s[layer].mode = "generative";
    s.on[layer] = true;
  }
  // M8 (MELODY-SPEC 8.2), Lead forward: the Synth and the other layer off in the lab's section; no level or patch moves.
  if (forward) {
    s.on.synth = false;
    s.on[layer === "layer1" ? "layer2" : "layer1"] = false;
  }
  for (const sec of out.sections) for (const l of ["layer1", "layer2"] as const) {
    sec[l].gen = { ...sec[l].gen, seed: l === layer ? seed : deriveSeed(seed, 1) };
    delete sec[l].seeds;
  }
  // W5 (MELODY-SPEC 8.5), Bright lead: the lead layer's filter opened to BRIGHT_CUTOFF (never closed by it) and its level
  // raised by BRIGHT_DB, in this copy only. The same on every side, so the sides still differ only in leadVersion.
  if (bright) out.patches[layer] = brightPatch(out.patches[layer]);
  out.leadVersion = version;
  // M8: one name for every side, so the sides of a seed differ only in leadVersion.
  out.name = "Lab";
  return { song: out, section, layer, forced };
}

/** W5 (MELODY-SPEC 8.5): Bright lead's fixed filter setting, as the patch's cutoff (0..1; on a layer about 5 kHz). */
export const BRIGHT_CUTOFF = 0.85;
/** W5: Bright lead's fixed level raise, in dB; the level is held at 1, its top. */
export const BRIGHT_DB = 4;

/** A lead patch under Bright lead: cutoff at least BRIGHT_CUTOFF, level raised by BRIGHT_DB (at most 1); nothing else moves. */
export function brightPatch<P extends { cutoff: number; level: number }>(p: P): P {
  const level = Math.min(1, Math.round(p.level * Math.pow(10, BRIGHT_DB / 20) * 1e6) / 1e6);
  return { ...p, cutoff: Math.max(p.cutoff, BRIGHT_CUTOFF), level };
}

const SIDES: readonly Side[] = ["A", "B"];
const VERDICTS: readonly string[] = ["keep", "kill"];

/** The store as read back: a missing, corrupt or wrongly shaped value gives an empty store; bad entries are dropped. */
export function parseStore(raw: string | null): LabStore {
  if (!raw) return {};
  let v: unknown;
  try {
    v = JSON.parse(raw);
  } catch {
    return {};
  }
  if (!v || typeof v !== "object" || Array.isArray(v)) return {};
  const out: LabStore = {};
  for (const [k, e] of Object.entries(v as Record<string, unknown>)) {
    if (R2_KEY.test(k)) {
      const r2 = parseRound2(e);
      if (r2) out[k] = r2;
      continue;
    }
    if (R3_KEY.test(k)) {
      const r3 = parseRound3(e);
      if (r3) out[k] = r3;
      continue;
    }
    if (!/^[A-Za-z0-9]+:\d+$/.test(k) || !e || typeof e !== "object") continue;
    const r = e as Record<string, unknown>;
    if (!SIDES.includes(r.newSide as Side)) continue;
    const entry: SeedVerdicts = { newSide: r.newSide as Side };
    for (const s of SIDES) if (VERDICTS.includes(r[s] as string)) entry[s] = r[s] as Verdict;
    out[k] = entry;
  }
  return out;
}

/** A verdict on one side: the store with it set (tapping the same verdict again clears it). */
export function setVerdict(store: LabStore, vibe: string, index: number, s: LabSeed, side: Side, verdict: Verdict): LabStore {
  const k = seedKey(vibe, index);
  const was = store[k] as SeedVerdicts | undefined;
  const entry: SeedVerdicts = was && was.newSide === s.newSide ? { ...was } : { newSide: s.newSide };
  if (entry[side] === verdict) delete entry[side];
  else entry[side] = verdict;
  return { ...store, [k]: entry };
}

export interface Tally {
  newKept: number;
  newKilled: number;
  oldKept: number;
  oldKilled: number;
}

const zero = (): Tally => ({ newKept: 0, newKilled: 0, oldKept: 0, oldKilled: 0 });

/** Per vibe and in total, unmasked by each verdict's stored order. */
export function tally(store: LabStore, vibes: readonly string[]): { byVibe: Record<string, Tally>; total: Tally } {
  const byVibe: Record<string, Tally> = {};
  const total = zero();
  for (const [k, entry] of Object.entries(store)) {
    if (isRound2(entry) || isRound3(entry)) continue;
    const e = entry;
    const vibe = k.slice(0, k.lastIndexOf(":"));
    if (!vibes.includes(vibe)) continue;
    const t = (byVibe[vibe] ??= zero());
    for (const side of SIDES) {
      const v = e[side];
      if (!v) continue;
      const isNew = e.newSide === side;
      const f: keyof Tally = isNew ? (v === "keep" ? "newKept" : "newKilled") : v === "keep" ? "oldKept" : "oldKilled";
      t[f]++;
      total[f]++;
    }
  }
  return { byVibe, total };
}

const part = (t: Tally) => `new ${t.newKept} kept ${t.newKilled} killed, old ${t.oldKept} kept ${t.oldKilled} killed`;

/** The line Pedro reads out: each vibe with a verdict, in `vibes` order, then the total. */
export function tallyLine(store: LabStore, vibes: readonly string[], name: (id: string) => string = (id) => id): string {
  const { byVibe, total } = tally(store, vibes);
  const parts = vibes.filter((v) => byVibe[v]).map((v) => `${name(v)}: ${part(byVibe[v])}`);
  return [...parts, `Total: ${part(total)}`].join("; ");
}

// ---------------------------------------------------------------------------------------------------------------
// M8 (MELODY-SPEC 8.2, 8.3): round 2 and Copy results.

/** The stream of round 2's order draws, apart from LAB_STREAM (labSeeds is not touched). */
export const LAB_STREAM2 = 7302;
/** The versions round 2 plays, each on one of A, B and C. */
export const ROUND2_VERSIONS: readonly LeadVersion[] = [1, 3, 4];
export type Side3 = "A" | "B" | "C";
export const SIDES3: readonly Side3[] = ["A", "B", "C"];
/** A round 2 order: the version on A, on B and on C. */
export type Order = [LeadVersion, LeadVersion, LeadVersion];
/** The six orders of 1, 3 and 4. */
export const ORDERS: readonly Order[] = [
  [1, 3, 4],
  [1, 4, 3],
  [3, 1, 4],
  [3, 4, 1],
  [4, 1, 3],
  [4, 3, 1],
];

/** One seed's round 2 verdicts, with the order they were given under. Same is a fact about the seed, not a verdict. */
export interface Round2Verdicts {
  order: Order;
  A?: Verdict;
  B?: Verdict;
  C?: Verdict;
  best?: Side3;
  same?: true;
}

const R2_KEY = /^[A-Za-z0-9]+:\d+:r2$/;

export function isRound2(e: SeedVerdicts | Round2Verdicts | Round3Pick): e is Round2Verdicts {
  const o = (e as Round2Verdicts).order;
  return Array.isArray(o) && o.length === 3;
}

export function seedKey2(vibe: string, index: number): string {
  return `${vibe}:${index}:r2`;
}

/** Whether a vibe offers round 2: not where version 4 plays version 3's planner (Drone and Ambient, `melody: "v3"`). */
export function hasRound2(def: { melody?: unknown } | undefined): boolean {
  return !!def && def.melody !== "v3";
}

/** A vibe's round 2 orders, one per lab seed, from LAB_STREAM2 (the same every visit). */
export function labOrders(vibe: string, count = LAB_SEEDS): Order[] {
  let h = 0;
  for (const c of vibe) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0;
  const rng = createRng(deriveSeed(h, LAB_STREAM2));
  const out: Order[] = [];
  for (let i = 0; i < count; i++) out.push([...ORDERS[rng.int(ORDERS.length)]] as Order);
  return out;
}

/** The planner a round 2 side plays under `order`. */
export function sideVersion2(order: Order, side: Side3): LeadVersion {
  return order[SIDES3.indexOf(side)];
}

const sameOrder = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((v, i) => v === b[i]);

function parseRound2(e: unknown): Round2Verdicts | null {
  if (!e || typeof e !== "object" || Array.isArray(e)) return null;
  const r = e as Record<string, unknown>;
  if (!Array.isArray(r.order) || !ORDERS.some((o) => sameOrder(o, r.order as number[]))) return null;
  const entry: Round2Verdicts = { order: [...(r.order as Order)] as Order };
  for (const s of SIDES3) if (VERDICTS.includes(r[s] as string)) entry[s] = r[s] as Verdict;
  if (SIDES3.includes(r.best as Side3)) entry.best = r.best as Side3;
  if (r.same === true) entry.same = true;
  return entry;
}

/** The seed's round 2 entry to change: the stored one if it was given under this order, else a fresh one. */
function entry2(store: LabStore, vibe: string, index: number, order: Order): Round2Verdicts {
  const was = store[seedKey2(vibe, index)];
  return was && isRound2(was) && sameOrder(was.order, order) ? { ...was, order: [...was.order] as Order } : { order: [...order] as Order };
}

/** Keep or Kill on a round 2 side (tapping the same verdict again clears it). */
export function setVerdict2(store: LabStore, vibe: string, index: number, order: Order, side: Side3, verdict: Verdict): LabStore {
  const e = entry2(store, vibe, index, order);
  if (e[side] === verdict) delete e[side];
  else e[side] = verdict;
  return { ...store, [seedKey2(vibe, index)]: e };
}

/** Best: one side per seed; tapping the side already Best clears it. */
export function setBest(store: LabStore, vibe: string, index: number, order: Order, side: Side3): LabStore {
  const e = entry2(store, vibe, index, order);
  if (e.best === side) delete e.best;
  else e.best = side;
  return { ...store, [seedKey2(vibe, index)]: e };
}

/** Same ("I cannot tell these apart"), toggled; stored apart from the verdicts. */
export function setSame(store: LabStore, vibe: string, index: number, order: Order): LabStore {
  const e = entry2(store, vibe, index, order);
  if (e.same) delete e.same;
  else e.same = true;
  return { ...store, [seedKey2(vibe, index)]: e };
}

export interface VersionTally {
  kept: number;
  killed: number;
  best: number;
}
export interface Tally2 {
  v1: VersionTally;
  v3: VersionTally;
  v4: VersionTally;
  same: number;
}

const zero2 = (): Tally2 => ({ v1: { kept: 0, killed: 0, best: 0 }, v3: { kept: 0, killed: 0, best: 0 }, v4: { kept: 0, killed: 0, best: 0 }, same: 0 });
const vkey = (v: LeadVersion) => `v${v}` as "v1" | "v3" | "v4";

/** Round 2 per vibe and in total, unmasked by each entry's stored order. */
export function tally2(store: LabStore, vibes: readonly string[]): { byVibe: Record<string, Tally2>; total: Tally2 } {
  const byVibe: Record<string, Tally2> = {};
  const total = zero2();
  for (const [k, e] of Object.entries(store)) {
    if (!R2_KEY.test(k) || !isRound2(e)) continue;
    const vibe = k.slice(0, k.indexOf(":"));
    if (!vibes.includes(vibe)) continue;
    const marks: [keyof VersionTally, LeadVersion][] = [];
    for (const side of SIDES3) {
      const v = e[side];
      if (v) marks.push([v === "keep" ? "kept" : "killed", sideVersion2(e.order, side)]);
    }
    if (e.best) marks.push(["best", sideVersion2(e.order, e.best)]);
    if (!marks.length && !e.same) continue;
    const t = (byVibe[vibe] ??= zero2());
    for (const [f, ver] of marks) {
      t[vkey(ver)][f]++;
      total[vkey(ver)][f]++;
    }
    if (e.same) {
      t.same++;
      total.same++;
    }
  }
  return { byVibe, total };
}

const part2 = (t: Tally2) =>
  (["v1", "v3", "v4"] as const).map((v) => `${v} ${t[v].kept} kept ${t[v].killed} killed ${t[v].best} best`).join(", ") + `, same ${t.same}`;

/** Round 2's line: each vibe with a verdict, in `vibes` order, then the total. */
export function tallyLine2(store: LabStore, vibes: readonly string[], name: (id: string) => string = (id) => id): string {
  const { byVibe, total } = tally2(store, vibes);
  const parts = vibes.filter((v) => byVibe[v]).map((v) => `${name(v)}: ${part2(byVibe[v])}`);
  return [...parts, `Total: ${part2(total)}`].join("; ");
}

// ---------------------------------------------------------------------------------------------------------------
// W5 (MELODY-SPEC 8.5): the short round, round 3. Versions 3 and 4 on two sides, the ten banded vibes, the first three of
// labSeeds each, 8 bars a side, one tap a pair: "Which one has a theme?" A, B, Same or Neither.

/** The lab's rounds; the short round (3) is the page's default. */
export type LabRound = 1 | 2 | 3;
export const DEFAULT_ROUND: LabRound = 3;
/** The stream of the short round's order draws, apart from LAB_STREAM and LAB_STREAM2 (labSeeds is not touched). */
export const LAB_STREAM3 = 7303;
/** Seeds per vibe in the short round: the first three of labSeeds. */
export const SHORT_SEEDS = 3;
/** Bars a side plays in the short round before it stops. */
export const SHORT_BARS = 8;
/** The versions the short round plays, one on each of A and B. */
export const ROUND3_VERSIONS: readonly LeadVersion[] = [3, 4];
/**
 * The top vibes the short round leaves out: no band (lab only, C41) or version 3's planner either way (MELODY-SPEC 5);
 * F7's Signature plays "v3", so it is out too and the round keeps its 30 pairs.
 */
export const SHORT_OUT: readonly string[] = ["progressive", "dubTechno", "ambient", "drone", "signature"];
/** A short round order: the version on A, then on B. */
export type Order3 = [LeadVersion, LeadVersion];
export const ORDERS3: readonly Order3[] = [
  [3, 4],
  [4, 3],
];
/** The one tap of a pair: a side, Same (cannot tell them apart) or Neither (both boring). */
export type LabPick = "A" | "B" | "same" | "neither";
export const PICKS: readonly LabPick[] = ["A", "B", "same", "neither"];
/** A pick unmasked by its order: the version picked, or Same or Neither. */
export type Answer = "v3" | "v4" | "same" | "neither";

/** One pair's stored tap, with the order it was given under. */
export interface Round3Pick {
  order: Order3;
  pick?: LabPick;
}

const R3_KEY = /^[A-Za-z0-9]+:\d+:r3$/;

export function isRound3(e: SeedVerdicts | Round2Verdicts | Round3Pick): e is Round3Pick {
  const o = (e as Round3Pick).order;
  return Array.isArray(o) && o.length === 2;
}

export function seedKey3(vibe: string, index: number): string {
  return `${vibe}:${index}:r3`;
}

/** The lab's switches as a round opens: Lead forward and Bright lead on in the short round, off in rounds 1 and 2. */
export function roundDefaults(round: LabRound): { forward: boolean; bright: boolean } {
  return round === 3 ? { forward: true, bright: true } : { forward: false, bright: false };
}

/** Bars a side plays before it stops: SHORT_BARS in the short round, null (until stopped) in rounds 1 and 2. */
export function sideBars(round: LabRound): number | null {
  return round === 3 ? SHORT_BARS : null;
}

/**
 * W5 slice b: a side's bar count, fed the engine's positions as they are heard. It returns true on the first position
 * of the bar after the last one allowed, so the page stops the side once `bars` whole bars have sounded. A new bar is a
 * new bar number or a step that wraps (a one-bar section repeats its bar number). `bars` null never stops.
 */
export function barStop(bars: number | null): { see(p: { bar: number; step: number }): boolean; heard(): number } {
  let last: { bar: number; step: number } | null = null;
  let heard = 0;
  return {
    see(p) {
      if (!last || p.bar !== last.bar || p.step < last.step) heard++;
      last = { bar: p.bar, step: p.step };
      if (bars !== null && heard > bars) {
        heard = bars;
        return true;
      }
      return false;
    },
    heard: () => heard,
  };
}

/** The short round's vibes: `vibes` (in their order) without SHORT_OUT. */
export function shortVibes(vibes: readonly string[]): string[] {
  return vibes.filter((v) => !SHORT_OUT.includes(v));
}

/** A vibe's short round orders, one per seed, from LAB_STREAM3 (the same every visit). */
export function labOrders3(vibe: string, count = SHORT_SEEDS): Order3[] {
  let h = 0;
  for (const c of vibe) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0;
  const rng = createRng(deriveSeed(h, LAB_STREAM3));
  const out: Order3[] = [];
  for (let i = 0; i < count; i++) out.push([...ORDERS3[rng.int(ORDERS3.length)]] as Order3);
  return out;
}

/** One pair of the short round: its place in the round (0-based, of shortVibes x SHORT_SEEDS), vibe, seed and order. */
export interface ShortPair {
  n: number;
  vibe: string;
  index: number;
  seed: number;
  order: Order3;
}

/** Every pair the short round can show (30 for the ten banded vibes), vibe by vibe, seed by seed. */
export function shortPairs(vibes: readonly string[]): ShortPair[] {
  const out: ShortPair[] = [];
  for (const vibe of shortVibes(vibes)) {
    const seeds = labSeeds(vibe).slice(0, SHORT_SEEDS);
    const orders = labOrders3(vibe);
    seeds.forEach((s, index) => out.push({ n: out.length, vibe, index, seed: s.seed, order: orders[index] }));
  }
  return out;
}

/** The planner a short round side plays under `order`. */
export function sideVersion3(order: Order3, side: Side): LeadVersion {
  return order[SIDES.indexOf(side)];
}

/** A stored pick unmasked by the order it was stored with; null without a pick. */
export function answerOf(e: Round3Pick | undefined): Answer | null {
  if (!e || !e.pick) return null;
  if (e.pick === "same" || e.pick === "neither") return e.pick;
  return vkey(sideVersion3(e.order, e.pick)) as "v3" | "v4";
}

function parseRound3(e: unknown): Round3Pick | null {
  if (!e || typeof e !== "object" || Array.isArray(e)) return null;
  const r = e as Record<string, unknown>;
  if (!Array.isArray(r.order) || !ORDERS3.some((o) => sameOrder(o, r.order as number[]))) return null;
  const entry: Round3Pick = { order: [...(r.order as Order3)] as Order3 };
  if (PICKS.includes(r.pick as LabPick)) entry.pick = r.pick as LabPick;
  return entry;
}

const stored3 = (store: LabStore, vibe: string, index: number): Round3Pick | undefined => {
  const e = store[seedKey3(vibe, index)];
  return e && isRound3(e) ? e : undefined;
};

/** A pair's stored pick, if it was given under this order. */
export function pickOf(store: LabStore, p: ShortPair): LabPick | undefined {
  const e = stored3(store, p.vibe, p.index);
  return e && sameOrder(e.order, p.order) ? e.pick : undefined;
}

/** A tap on a pair: the store with the pick set (tapping the pick already set clears it). Stored at once by the page. */
export function setPick(store: LabStore, p: ShortPair, pick: LabPick): LabStore {
  const was = stored3(store, p.vibe, p.index);
  const e: Round3Pick = was && sameOrder(was.order, p.order) ? { ...was, order: [...was.order] as Order3 } : { order: [...p.order] as Order3 };
  if (e.pick === pick) delete e.pick;
  else e.pick = pick;
  return { ...store, [seedKey3(p.vibe, p.index)]: e };
}

/**
 * The early end: a vibe's third pair is shown unless its first two pairs both have a pick and the two agree
 * (the same answer once unmasked: the same version, or both Same, or both Neither). W5 review m5: a stored entry is read here (and in tally3) by its
 * own stored order on purpose, whatever today's draw: the answer it unmasks to is what was heard. pickOf and setPick
 * read it only under the pair's order, so a letter is never shown on a pair whose sides it does not name. Today's
 * orders are fixed (LAB_STREAM3), so the two never differ.
 */
export function vibeEnded(store: LabStore, vibe: string): boolean {
  const a = answerOf(stored3(store, vibe, 0));
  const b = answerOf(stored3(store, vibe, 1));
  return a !== null && a === b;
}

/** The pairs shown now: shortPairs without the third of a vibe that ended early. 20 to 30. */
export function shownPairs(store: LabStore, vibes: readonly string[]): ShortPair[] {
  return shortPairs(vibes).filter((p) => p.index < 2 || !vibeEnded(store, p.vibe));
}

/** Where the page opens: the first shown pair with no pick; null when every shown pair has one. */
export function firstOpen(store: LabStore, vibes: readonly string[]): ShortPair | null {
  return shownPairs(store, vibes).find((p) => !pickOf(store, p)) ?? null;
}

/** "pair n of 30": the pair's place in the whole round (1-based) over every pair the round can show. */
export function pairLabel(p: ShortPair, vibes: readonly string[]): string {
  return `pair ${p.n + 1} of ${shortVibes(vibes).length * SHORT_SEEDS}`;
}

export interface Tally3 {
  v3: number;
  v4: number;
  same: number;
  neither: number;
}
const zero3 = (): Tally3 => ({ v3: 0, v4: 0, same: 0, neither: 0 });

/**
 * The short round per vibe and in total, each pick unmasked by its stored order. Only shown pairs count: a third pair
 * picked before its vibe's first two came to agree is hidden and not counted.
 */
export function tally3(store: LabStore, vibes: readonly string[]): { byVibe: Record<string, Tally3>; total: Tally3 } {
  const byVibe: Record<string, Tally3> = {};
  const total = zero3();
  const sv = shortVibes(vibes);
  for (const [k, e] of Object.entries(store)) {
    if (!R3_KEY.test(k) || !isRound3(e)) continue;
    const vibe = k.slice(0, k.indexOf(":"));
    const index = Number(k.split(":")[1]);
    if (!sv.includes(vibe) || index >= SHORT_SEEDS) continue;
    if (index === 2 && vibeEnded(store, vibe)) continue;
    const a = answerOf(e);
    if (!a) continue;
    const t = (byVibe[vibe] ??= zero3());
    t[a]++;
    total[a]++;
  }
  return { byVibe, total };
}

const part3 = (t: Tally3) => `v3 ${t.v3}, v4 ${t.v4}, same ${t.same}, neither ${t.neither}`;

/** The short round's line: each vibe with a pick, in `vibes` order, then the total. */
export function tallyLine3(store: LabStore, vibes: readonly string[], name: (id: string) => string = (id) => id): string {
  const { byVibe, total } = tally3(store, vibes);
  const parts = vibes.filter((v) => byVibe[v]).map((v) => `${name(v)}: ${part3(byVibe[v])}`);
  return [...parts, `Total: ${part3(total)}`].join("; ");
}

/** Copy results (MELODY-SPEC 8.3): the raw string under LAB_KEY, verbatim; `{}` when there is none or it cannot be read. */
export function copyText(storage: Pick<Storage, "getItem"> | null): string {
  try {
    const raw = storage ? storage.getItem(LAB_KEY) : null;
    return raw ? raw : "{}";
  } catch {
    return "{}";
  }
}

/** Reads the store; any error (no storage, blocked, corrupt) gives an empty one. */
export function loadStore(storage: Pick<Storage, "getItem"> | null): LabStore {
  try {
    return parseStore(storage ? storage.getItem(LAB_KEY) : null);
  } catch {
    return {};
  }
}

/** Writes the store; false if it could not be kept. */
export function saveStore(storage: Pick<Storage, "setItem"> | null, store: LabStore): boolean {
  try {
    if (!storage) return false;
    storage.setItem(LAB_KEY, JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}

/** The reach test (H5): the distance from a bottom corner of the viewport to a point, in CSS px. */
export function reachFrom(corner: "left" | "right", x: number, y: number, width: number, height: number): number {
  const cx = corner === "left" ? 0 : width;
  return Math.hypot(x - cx, height - y);
}

/** CSS px per mm on the Y700 (spec 10.6: 189.5 mm on the long side), from the screen's long side in CSS px. */
export const Y700_LONG_MM = 189.5;
export function pxPerMm(screenLongPx: number): number {
  return screenLongPx / Y700_LONG_MM;
}
