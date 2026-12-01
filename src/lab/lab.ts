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

/** Every verdict: round 1 by `vibe:seedIndex`, round 2 by `vibe:seedIndex:r2`. */
export type LabStore = Record<string, SeedVerdicts | Round2Verdicts>;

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
  out.leadVersion = version;
  // M8: one name for every side, so the sides of a seed differ only in leadVersion.
  out.name = "Lab";
  return { song: out, section, layer, forced };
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
    if (isRound2(entry)) continue;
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

export function isRound2(e: SeedVerdicts | Round2Verdicts): e is Round2Verdicts {
  return Array.isArray((e as Round2Verdicts).order);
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
