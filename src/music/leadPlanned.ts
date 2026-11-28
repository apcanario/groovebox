/**
 * F3 (spec 10.3): the new planner of Hook, Phrase, Roll and Drift, lead version 2. A phrase is planned rhythm first
 * (a cell, thinned or filled by Busy, laid over the phrase, its ending), then pitched against the chords under it
 * (strong onsets on chord tones, steps with bounded leaps, the ending on the root, third or fifth), with the primitives
 * of leadKit.ts. It loops unchanged; when Lock lets it, one note, one onset or the ending changes (`changeOne`).
 * Pulse is not planned here (lead.ts, unchanged). Pure and seeded, no audio dependency.
 *
 * A song that stores no `leadVersion` (saved before F3) plays the old planner (leadHook.ts and the rest) note for
 * note; a new jam stores LEAD_VERSION.
 */
import { CELL_LIST } from "./cells.ts";
import type { CellDef } from "./data.ts";
import { onsets } from "./data.ts";
import type { LeadStyle } from "./lead.ts";
import { changeOne, contour, endPhrase, lineBreaks, mayChange, pitchLine, busyCell, cellSteps, strongOnsets, tileCell, leadWindow, windowNotes, type LeadKnobs, type Line, type LineContext } from "./leadKit.ts";
import { phraseStyleBars } from "./leadPhrase.ts";
import { createRng, deriveSeed } from "./random.ts";

/** The planner a song's leads use: 1 the old (P5) planner, 2 F3's. A song without one is 1. */
export const LEAD_VERSIONS = [1, 2] as const;
export type LeadVersion = (typeof LEAD_VERSIONS)[number];
/** The version a new jam stores. */
export const LEAD_VERSION: LeadVersion = 2;

export type PlannedStyle = Exclude<LeadStyle, "pulse">;

/**
 * A lead profile (spec 10.3): what a vibe's lead plans from. Slice d gives Deep techno, Deep house, Ambient and Drum
 * and bass their own; until a vibe has one it plays GENERIC_PROFILES for its lead style.
 */
export interface LeadProfile {
  style: PlannedStyle;
  /** The cells it picks from. */
  cells: readonly CellDef[];
  /** Pitch classes relative to the key (0 the tonic) the line may use, inside the scale; the whole scale when absent. */
  pool?: readonly number[];
  /** Bars of a phrase; the Phrase knob when absent. */
  phrase?: number;
  /** Loops of the phrase between the points where Lock may change one thing (1: every loop). */
  changeEvery: number;
  /** Chance 0..1 that a strong onset leaps (a fifth at most). */
  leap: number;
  /** Whether a leap may be an octave. */
  octave: boolean;
  /** Rest after the phrase's last note, at least, in sixteenths; endPhrase's default when absent. */
  endRest?: number;
}

const cell = (name: string, styles: PlannedStyle[], beats: number, list: Parameters<typeof onsets>[0]): CellDef => ({
  order: 0,
  name,
  vibes: ["generic"],
  styles,
  beats,
  onsets: onsets(list),
});

/**
 * Cells for a vibe without its own (slice c's fallback): a few plain ones per style, in code rather than in
 * `src/data/cells/`, which holds only cells written for a vibe.
 */
export const GENERIC_CELLS: Readonly<Record<PlannedStyle, readonly CellDef[]>> = {
  hook: [
    cell("Push", ["hook"], 4, [[0, 2, 1], [3, 1], [6, 2], [10, 1], [12, 2]]),
    cell("Three", ["hook"], 4, [[0, 3, 1], [6, 2], [11, 3]]),
    cell("Skip", ["hook"], 4, [[0, 1, 1], [2, 1], [7, 2], [12, 2]]),
    cell("Answer", ["hook"], 8, [[0, 2, 1], [4, 1], [6, 2], [11, 1], [16, 2, 1], [20, 2], [24, 4]]),
  ],
  phrase: [
    cell("Call", ["phrase"], 8, [[0, 2, 1], [2, 2], [4, 4], [10, 2], [12, 2], [16, 2, 1], [20, 2], [22, 2], [24, 6]]),
    cell("Long call", ["phrase"], 8, [[0, 3, 1], [4, 1], [6, 2], [8, 4], [16, 2, 1], [18, 2], [20, 4], [26, 4]]),
    cell("Short line", ["phrase"], 4, [[0, 2, 1], [3, 1], [4, 2], [8, 4]]),
  ],
  roll: [
    cell("Drive", ["roll"], 4, [[0, 1, 1], [1, 1], [2, 1], [3, 1], [4, 1, 1], [6, 1], [7, 1], [8, 1, 1], [9, 1], [10, 1], [12, 1, 1], [13, 1], [14, 1], [15, 1]]),
    cell("Gallop", ["roll"], 4, [[0, 1, 1], [2, 1], [3, 1], [4, 1], [6, 1, 1], [8, 1], [10, 1], [11, 1], [12, 1, 1], [14, 1], [15, 1]]),
    cell("Two-bar drive", ["roll"], 8, [[0, 1, 1], [1, 1], [3, 1], [4, 1], [6, 1, 1], [7, 1], [8, 1], [10, 1], [12, 1, 1], [14, 1], [16, 1, 1], [17, 1], [18, 1], [20, 1], [22, 1, 1], [24, 1], [25, 1], [26, 1], [28, 1, 1], [30, 1]]),
  ],
  drift: [
    cell("Hold", ["drift"], 8, [[0, 12]]),
    cell("Two holds", ["drift"], 8, [[0, 8], [16, 10]]),
    cell("Late hold", ["drift"], 8, [[4, 14]]),
    cell("Hold and answer", ["drift"], 8, [[0, 10], [20, 8]]),
  ],
};

/** The fallback profile per lead style. */
export const GENERIC_PROFILES: Readonly<Record<PlannedStyle, LeadProfile>> = {
  hook: { style: "hook", cells: GENERIC_CELLS.hook, changeEvery: 1, leap: 0.25, octave: false },
  phrase: { style: "phrase", cells: GENERIC_CELLS.phrase, changeEvery: 1, leap: 0.25, octave: false },
  roll: { style: "roll", cells: GENERIC_CELLS.roll, changeEvery: 1, leap: 0.35, octave: true },
  drift: { style: "drift", cells: GENERIC_CELLS.drift, changeEvery: 1, leap: 0, octave: false, endRest: 8 },
};

/**
 * The profile a vibe's lead plays in a style. Slice c: the generic profile, with the vibe's own cells for the style
 * where `src/data/cells/` has them.
 */
export function leadProfile(vibe: string | undefined, style: PlannedStyle, cells: readonly CellDef[] = CELL_LIST): LeadProfile {
  const g = GENERIC_PROFILES[style];
  const own = vibe ? cells.filter((c) => c.vibes.includes(vibe) && c.styles.includes(style)) : [];
  return own.length ? { ...g, cells: own } : g;
}

/** Bars of a planned phrase: the profile's, else the Phrase knob (the Phrase style plays at least two, as built). */
export function plannedBars(k: Pick<LeadKnobs, "style" | "phrase">, profile?: Pick<LeadProfile, "phrase">): number {
  if (profile?.phrase) return profile.phrase;
  return k.style === "phrase" ? phraseStyleBars(k.phrase) : k.phrase;
}

/** What a planned phrase is pitched against. */
export interface PlanInput {
  /** The song's scale, pitch classes. */
  scale: readonly number[];
  /** The key's tonic, pitch class (for the profile's pool); 0 when unknown. */
  tonic?: number;
  /** Pitch classes of the chord at a step of the phrase, root first. */
  chordAt: (step: number) => readonly number[];
}

/** The line's context from the knobs, the profile and the chords: what both planning and Lock's changes keep to. */
export function lineContext(k: LeadKnobs, profile: LeadProfile, input: PlanInput, start: number): LineContext {
  const win = leadWindow(k.range, k.register);
  const tonic = input.tonic ?? 0;
  const pool = profile.pool?.map((p) => (((p + tonic) % 12) + 12) % 12).filter((p) => input.scale.includes(p));
  const aim = k.shape === "free" ? undefined : (x: number) => 0.15 + 0.7 * contour(k.shape, x, 0.5);
  return {
    scale: input.scale,
    pool: pool?.length ? pool : undefined,
    chordAt: input.chordAt,
    lo: win.lo,
    hi: win.hi,
    octave: profile.octave,
    leap: profile.leap,
    tension: k.tension,
    start: aim ? aim(0) : start,
    end: true,
    aim,
  };
}

/**
 * Variation (spec 8.5): how much the end of a phrase differs from its start. Each note of the phrase's last bar (Drift:
 * its second half, whose notes are long; Phrase: its last quarter, B answering A) changes pitch with chance
 * `variation`, to a near pool note (the last note: another root, third or fifth), never to one that breaks a rule the
 * line kept. Phrase's A varied: the last note of its second quarter moves too, at any Variation above 0.
 */
export function vary(line: Line, k: Pick<LeadKnobs, "style" | "variation">, ctx: LineContext, seed: number): Line {
  if (k.variation <= 0 || line.notes.length === 0) return line;
  const rng = createRng(deriveSeed(seed, 34));
  const steps = line.steps;
  const from = k.style === "drift" ? steps / 2 : k.style === "phrase" ? steps - steps / 4 : Math.max(0, steps - 16);
  const pcs = ctx.pool?.length ? ctx.pool : ctx.scale;
  const pool = windowNotes([...pcs], ctx.lo, ctx.hi);
  const ending = (at: number) => windowNotes([...ctx.chordAt(at).slice(0, 3)].filter((p) => ctx.scale.includes(p)), ctx.lo, ctx.hi);
  let cur = line;
  const tryNote = (i: number, cands: number[]): void => {
    const before = lineBreaks(cur, ctx);
    for (const m of cands) {
      const next: Line = { steps, notes: cur.notes.map((n, j) => (j === i ? { ...n, midi: m } : n)) };
      const after = lineBreaks(next, ctx);
      if (after.outside <= before.outside && after.wide <= before.wide && after.back <= before.back && after.chord <= before.chord && after.ending <= before.ending) {
        cur = next;
        return;
      }
    }
  };
  const last = cur.notes.length - 1;
  const near = (i: number): number[] => {
    const m = cur.notes[i].midi;
    const c = i === last ? ending(cur.notes[i].at) : pool;
    // Nearest first, the direction drawn.
    const up = rng.next() < 0.5;
    return c.filter((x) => x !== m && Math.abs(x - m) <= 4).sort((a, b) => Math.abs(a - m) - Math.abs(b - m) || (up ? b - a : a - b));
  };
  if (k.style === "phrase") {
    const q = steps / 4;
    let a2 = -1;
    cur.notes.forEach((n, i) => {
      if (n.at >= q && n.at < 2 * q && i !== last) a2 = i;
    });
    if (a2 >= 0) tryNote(a2, near(a2));
  }
  for (let i = 0; i < cur.notes.length; i++) {
    const draw = rng.next();
    if (cur.notes[i].at < from || draw >= k.variation) continue;
    tryNote(i, near(i));
  }
  return cur;
}

/**
 * One phrase of a planned style: the cell (drawn once per seed, whatever Busy says), Busy's thinning or filling, the
 * phrase's ending, the pitches, then Variation.
 */
export function planPhrase(k: LeadKnobs, profile: LeadProfile, input: PlanInput, seed: number): { line: Line; ctx: LineContext } {
  const steps = 16 * plannedBars(k, profile);
  const pickRng = createRng(deriveSeed(seed, 31));
  const style = profile.style;
  const fit = profile.cells.filter((x) => x.styles.includes(style));
  const c = fit.length ? pickRng.pick(fit) : GENERIC_CELLS[style][0];
  const start = 0.2 + 0.6 * pickRng.next();
  let ons = tileCell(busyCell(c, k.busy, createRng(deriveSeed(seed, 32))), cellSteps(c), steps);
  ons = endPhrase(ons, steps, profile.endRest);
  const ctx = lineContext(k, profile, input, start);
  const midis = pitchLine(ons, steps, ctx, createRng(deriveSeed(seed, 33)));
  const line: Line = { steps, notes: ons.map((o, i) => ({ ...o, midi: midis[i] })) };
  return { line: vary(line, k, ctx, seed), ctx };
}

/** Lock at a phrase's top (loop > 0): one thing changes when it lets the line change, else the line as it was. */
export function lockChange(line: Line, ctx: LineContext, lock: number, seed: number, loop: number): Line {
  const rng = createRng(deriveSeed(seed, 5000 + loop));
  if (!mayChange(lock, rng)) return line;
  return changeOne(line, ctx, rng).line;
}

/** Strong onsets of a line, by step (spec 10.3). */
export function strongSteps(line: Line): Set<number> {
  const ats = line.notes.map((n) => n.at);
  const s = strongOnsets(ats);
  return new Set(ats.filter((_, i) => s[i]));
}
