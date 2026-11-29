/**
 * F3 (spec 10.3): the lab's logic, pure. Per top vibe, LAB_SEEDS seeds; each seed plays the old planner (leadVersion 1)
 * and the new (LEAD_VERSION: 3 from F4) on the same patch, shown as A and B in an order drawn from the seeded generator. Pedro
 * taps keep or kill on each side; a verdict stores the order it was given under, so the tally can unmask it.
 * Nothing here touches the app's songs: the lab's one store is LAB_KEY in localStorage.
 */
import { createRng, deriveSeed } from "../music/random.ts";
import type { Song } from "../engine/song.ts";
import { LEAD_VERSION, type LeadVersion } from "../music/leadPlanned.ts";

export const LAB_SEEDS = 8;
export const LAB_KEY = "groovebox.lab";
/** The stream of the lab's draws, apart from every other use of a vibe's seed. */
const LAB_STREAM = 7301;

export type Side = "A" | "B";
export type Verdict = "keep" | "kill";

/** One seed's verdicts: which side was the new planner when they were given, and each side's verdict. */
export interface SeedVerdicts {
  newSide: Side;
  A?: Verdict;
  B?: Verdict;
}

/** Every verdict, by `vibe:seedIndex`. */
export type LabStore = Record<string, SeedVerdicts>;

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

/** The planner a side plays: LEAD_VERSION the new, 1 the old. */
export function sideVersion(s: { newSide: Side }, side: Side): LeadVersion {
  return s.newSide === side ? LEAD_VERSION : 1;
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
export function labSong(song: Song, start: number, seed: number, version: LeadVersion): { song: Song; section: number; layer: "layer1" | "layer2"; forced: boolean } {
  const out: Song = structuredClone(song);
  const { section, layer, forced } = labSection(out, start);
  const s = out.sections[section];
  if (forced) {
    s[layer].mode = "generative";
    s.on[layer] = true;
  }
  for (const sec of out.sections) for (const l of ["layer1", "layer2"] as const) {
    sec[l].gen = { ...sec[l].gen, seed: l === layer ? seed : deriveSeed(seed, 1) };
    delete sec[l].seeds;
  }
  out.leadVersion = version;
  out.name = `Lab ${version}`;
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
  const was = store[k];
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
  for (const [k, e] of Object.entries(store)) {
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
