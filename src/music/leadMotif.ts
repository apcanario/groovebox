/**
 * Lead version 4 (docs/MELODY-SPEC.md): the motif and its realisation (row M2, sections 4.1 to 4.3). A motif is the
 * cell's first unit given a pitch shape, stored as offsets and roles, never as notes; `realizeUnit` restates it on the
 * chords under a unit, at an anchor pitch. Moves, forms, contour, cadence and `planMotifPhrase` are row M3. Not called
 * by any lead yet. Pure and seeded: every draw comes from random.ts, streams 41 to 49. No audio dependency.
 */
import type { CellDef, MelodyDef } from "./data.ts";
import { busyCell, cellSteps, lineBreaks, strongOnsets, tileCell, windowNotes, type LeadKnobs, type LineContext, type LineNote, type Onset } from "./leadKit.ts";
import type { PlannedStyle } from "./leadPlanned.ts";
import { createRng, deriveSeed, type Rng } from "./random.ts";

/**
 * Version 4's seed streams (MELODY-SPEC 3.1): 41 to 49, none shared with versions 1 to 3 (which use up to 37 and
 * 5000 plus the loop). M2 draws from `cell` and `motif`; the rest are reserved for rows M3 and M4.
 */
export const MOTIF_STREAMS = { cell: 41, motif: 42, moves: 43, form: 44, contour: 45, cadence: 46, realize: 47, fallback: 48, lock: 49 } as const;

/** How many times a motif is drawn before the fallback shape (4.2 step 6). */
export const MOTIF_DRAWS = 8;
/** The fallback motif's offsets, repeated over its onsets (4.2 step 6). */
export const FALLBACK_SHAPE: readonly number[] = [0, 1, 0];
/** An accented figure only above this Tension (4.2 step 5). */
export const ACCENTED_ABOVE = 0.66;
/** How many times a unit that breaks the leap rule is realised again one rung nearer the note before (4.3). */
export const REALIZE_TRIES = 2;

/** What a motif note is: a chord tone on a rung, or a figure whose pitch comes from the tone after it. */
export type FigureRole = "passing" | "neighbour" | "anticipation" | "appoggiatura";
export type MotifRole = "tone" | FigureRole;

/**
 * One note of a motif: rhythm, role and offset. No MIDI note. `offset`: for a tone or an appoggiatura, whole ladder
 * rungs from the unit's anchor; for a neighbour, its side on the stair (+1 above, -1 below); 0 for a passing tone and
 * an anticipation, which take their pitch from the tones on either side.
 */
export interface MotifNote {
  at: number;
  len: number;
  accent: boolean;
  role: MotifRole;
  offset: number;
}

/** A motif: its unit's length in sixteenths, its notes, how many draws it took and whether it is the fallback shape. */
export interface Motif {
  steps: number;
  notes: MotifNote[];
  draws: number;
  fallback: boolean;
}

/**
 * The version 4 profile a lead style plays where its vibe has no `melody` block (MELODY-SPEC 4.9). Starting values,
 * not tested by ear. Drift's cells may hold one onset a unit, so it needs one pitch at least.
 */
export const GENERIC_MELODY: Readonly<Record<PlannedStyle, MelodyDef>> = {
  hook: {
    pitches: [3, 5],
    moves: { repeat: 1, tail: 2, displace: 1 },
    contours: { arch: 3, fall: 2, rise: 1 },
    peak: "any",
    figures: { passing: 0.5, neighbour: 0.5, anticipation: 0.3 },
    accented: false,
    closed: "root",
    bands4: {},
  },
  phrase: {
    pitches: [4, 8],
    moves: { repeat: 1, sequence: 2, tail: 2, answer: 2, fragment: 1 },
    contours: { arch: 3, fall: 2, rise: 1 },
    peak: "once",
    figures: { passing: 0.6, neighbour: 0.4, anticipation: 0.3 },
    accented: true,
    closed: "root",
    bands4: {},
  },
  roll: {
    motifBars: 1,
    pitches: [3, 6],
    moves: { repeat: 1, sequence: 3 },
    contours: { zigzag: 3, arch: 1 },
    peak: "any",
    figures: { passing: 0.3, neighbour: 0.7, anticipation: 0.2 },
    accented: false,
    closed: "root",
    bands4: {},
  },
  drift: {
    pitches: [1, 3],
    reach: 1,
    moves: { repeat: 1, sequence: 2, augment: 1 },
    contours: { arch: 3, fall: 2, rise: 1 },
    stride: 1,
    peak: "any",
    figures: { passing: 0.3, neighbour: 0, anticipation: 0.5 },
    accented: false,
    closed: "root",
    bands4: {},
  },
};

const pc = (m: number): number => ((m % 12) + 12) % 12;

type Window = Pick<LineContext, "scale" | "pool" | "lo" | "hi">;

function poolPcs(ctx: Window): number[] {
  const scale = [...ctx.scale];
  const pool = ctx.pool?.length ? ctx.pool.filter((p) => scale.includes(p)) : scale;
  return pool.length ? pool : scale;
}

/** The stair (4.1): the pool's notes in the window, low to high. A stair step is spec 10.3's step. */
export function stair(ctx: Window): number[] {
  return windowNotes(poolPcs(ctx), ctx.lo, ctx.hi);
}

/**
 * The ladder (4.1) of a chord: the notes in the window that are tones of the chord and in the pool (the scale where
 * there is no pool), low to high; the pool's notes where that is empty.
 */
export function ladder(chord: readonly number[], ctx: Window): number[] {
  const pool = poolPcs(ctx);
  const tones = chord.map(pc).filter((p) => pool.includes(p));
  const out: number[] = [];
  if (tones.length) for (let m = ctx.lo; m <= ctx.hi; m++) if (tones.includes(pc(m))) out.push(m);
  return out.length ? out : stair(ctx);
}

/** The index of the note of `notes` nearest `to`, ties down. */
function nearestIndex(notes: readonly number[], to: number): number {
  let best = 0;
  for (let i = 1; i < notes.length; i++) if (Math.abs(notes[i] - to) < Math.abs(notes[best] - to)) best = i;
  return best;
}

// ---- 4.2: the motif -------------------------------------------------------------------------------------------------

/** The cell a version 4 phrase builds its motif from: one of `cells`, drawn from stream 41. */
export function motifCell<T>(cells: readonly T[], seed: number): T {
  return createRng(deriveSeed(seed, MOTIF_STREAMS.cell)).pick(cells);
}

/** The generator `drawMotif` takes for a seed: stream 42. */
export function motifRng(seed: number): Rng {
  return createRng(deriveSeed(seed, MOTIF_STREAMS.motif));
}

/** The unit's length in sixteenths: `motifBars` bars, or the cell's own length. */
export function unitSteps(cell: Pick<CellDef, "beats">, melody: Pick<MelodyDef, "motifBars">): number {
  return melody.motifBars ? melody.motifBars * 16 : cellSteps(cell);
}

const sign = Math.sign;

/** The offsets of a motif's tones, in order (figures left out). */
export function toneOffsets(notes: readonly MotifNote[]): number[] {
  return notes.filter((n) => n.role === "tone").map((n) => n.offset);
}

/** Distinct pitches a motif holds, as 4.2 step 6 counts them: its distinct tone offsets plus its figures. */
export function motifPitches(notes: readonly MotifNote[]): number {
  return new Set(toneOffsets(notes)).size + notes.filter((n) => n.role !== "tone").length;
}

/** Whether a run of tone offsets keeps 4.2 step 3's rules (the `net` rule only when `whole`). */
function walkOk(t: readonly number[], reach: number, net: readonly number[], whole: boolean): boolean {
  if (t[0] !== 0) return false;
  for (let i = 0; i < t.length; i++) {
    if (Math.abs(t[i]) > reach) return false;
    if (i >= 2 && t[i] === t[i - 1] && t[i - 1] === t[i - 2]) return false;
    if (i >= 2 && Math.abs(t[i - 1] - t[i - 2]) >= 2 && sign(t[i] - t[i - 1]) !== -sign(t[i - 1] - t[i - 2])) return false;
  }
  if (!whole) return true;
  if (t.length >= 2 && t.every((x) => x === t[0])) return false;
  return net.includes(t[t.length - 1] - t[0]);
}

/** Move weights of the walk: steps of one rung most likely, wider ones rare (two rungs over a triad is often wider than a fifth). */
const MOVE_WEIGHT = (d: number): number => [1, 3, 0.25, 0.03, 0.01][Math.min(4, Math.abs(d))];

function weighted(cands: readonly number[], w: (c: number) => number, rng: Rng): number {
  const total = cands.reduce((s, c) => s + w(c), 0);
  let r = rng.next() * total;
  for (const c of cands) if ((r -= w(c)) < 0) return c;
  return cands[cands.length - 1];
}

/** One draw of 4.2 steps 3 to 5 over the unit's onsets; null when it breaks a rule. */
function drawOnce(ons: readonly Onset[], strong: readonly boolean[], tension: number, melody: MelodyDef, rng: Rng): MotifNote[] | null {
  const n = ons.length;
  const reach = Math.max(0, Math.floor(melody.reach ?? 2));
  const net = melody.net ?? [-1, 0, 1];
  // Step 3: the shape, a seeded walk over every onset (figures are placed on it after).
  const o: number[] = [0];
  for (let i = 1; i < n; i++) {
    const last = i === n - 1;
    const moved = o.some((x) => x !== 0);
    const cands: number[] = [];
    for (let c = -reach; c <= reach; c++) {
      const t = [...o, c];
      if (!walkOk(t, reach, net, false)) continue;
      if (last && !net.includes(c)) continue;
      if (last && !moved && c === 0) continue;
      cands.push(c);
    }
    if (!cands.length) return null;
    // A rung not yet used weighs double, so the motif reaches its pitches without wide moves.
    o.push(weighted(cands, (c) => MOVE_WEIGHT(c - o[i - 1]) * (o.includes(c) ? 1 : 2), rng));
  }
  const notes: MotifNote[] = ons.map((x, i) => ({ at: x.at, len: x.len, accent: x.accent, role: "tone", offset: o[i] }));
  const ok = (): boolean => walkOk(toneOffsets(notes), reach, net, true);
  if (!ok()) return null;
  const t = Math.max(0, Math.min(1, tension));
  // Step 4: a weak onset just before a tone becomes one figure, by the tones on either side of it.
  for (let i = 1; i < n - 1; i++) {
    if (strong[i] || !strong[i + 1]) continue;
    const a = o[i - 1];
    const b = o[i + 1];
    // Before a tone where a chord may change (a half bar), an anticipation; else by the two tones' rungs.
    const role: Exclude<FigureRole, "appoggiatura"> | null = ons[i + 1].at % 8 === 0 ? "anticipation" : a === b ? "neighbour" : Math.abs(a - b) === 1 ? "passing" : null;
    const draw = rng.next();
    const side = rng.next() < 0.5 ? -1 : 1;
    if (!role || draw >= t * melody.figures[role]) continue;
    const keep = { ...notes[i] };
    notes[i] = { ...keep, role, offset: role === "neighbour" ? side : 0 };
    if (!ok()) notes[i] = keep;
  }
  // Step 5: one structural onset, not the first or last, may become an appoggiatura; the next onset takes its rung.
  if (melody.accented && t > ACCENTED_ABOVE && rng.next() < t) {
    const cands: number[] = [];
    for (let s = 1; s < n - 1; s++) if (strong[s] && notes[s].role === "tone" && notes[s - 1].role === "tone") cands.push(s);
    const start = cands.length ? rng.int(cands.length) : 0;
    for (let k = 0; k < cands.length; k++) {
      const s = cands[(start + k) % cands.length];
      const keep = [notes[s], notes[s + 1]];
      notes[s] = { ...notes[s], role: "appoggiatura" };
      notes[s + 1] = { ...notes[s + 1], role: "tone", offset: notes[s].offset };
      if (ok()) break;
      [notes[s], notes[s + 1]] = keep;
    }
  }
  return notes;
}

/**
 * The motif (MELODY-SPEC 4.2): the cell's onsets inside the unit after `busyCell`; its structural (strong) onsets as
 * tones on a seeded walk of rungs; weak onsets as figures with a chance that rises with Tension (none at 0); above
 * Tension 0.66, where the profile allows, one appoggiatura. Drawn again while it holds fewer than `pitches[0]` pitches
 * (cap MOTIF_DRAWS), then set to FALLBACK_SHAPE. Every draw comes from `rng`.
 */
export function drawMotif(cell: Pick<CellDef, "beats" | "onsets">, knobs: Pick<LeadKnobs, "busy" | "tension">, melody: MelodyDef, rng: Rng): Motif {
  const steps = unitSteps(cell, melody);
  const ons = tileCell(busyCell(cell, knobs.busy, rng), cellSteps(cell), steps);
  const strong = strongOnsets(ons.map((x) => x.at));
  if (strong.length) strong[0] = strong[strong.length - 1] = true;
  for (let draw = 1; draw <= MOTIF_DRAWS; draw++) {
    const notes = drawOnce(ons, strong, knobs.tension, melody, rng);
    if (notes && motifPitches(notes) >= melody.pitches[0]) return { steps, notes, draws: draw, fallback: false };
  }
  return {
    steps,
    notes: ons.map((x, i) => ({ at: x.at, len: x.len, accent: x.accent, role: "tone", offset: FALLBACK_SHAPE[i % FALLBACK_SHAPE.length] })),
    draws: MOTIF_DRAWS,
    fallback: true,
  };
}

// ---- 4.3: realising a unit ------------------------------------------------------------------------------------------

/** A realised note: a line note and the motif role it came from. */
export interface RealizedNote extends LineNote {
  role: MotifRole;
}

/**
 * A realised unit. `anchor`: the anchor pitch used. `tries`: how many times it was realised again one rung nearer the
 * note before. `plain`: 0 the motif as drawn; 1 a plain restatement (tones only, each move one rung, every direction
 * kept); 2 every note on the chord tone nearest the note before (only when 1 still leaps too far).
 */
export interface RealizedUnit {
  notes: RealizedNote[];
  anchor: number;
  tries: number;
  plain: 0 | 1 | 2;
}

function place(notes: readonly MotifNote[], anchor: number, chordAt: (step: number) => readonly number[], ctx: Window): RealizedNote[] {
  const st = stair(ctx);
  const out: RealizedNote[] = notes.map((n) => {
    if (n.role !== "tone" && n.role !== "appoggiatura") return { at: n.at, len: n.len, accent: n.accent, role: n.role, midi: 0 };
    const l = ladder(chordAt(n.at), ctx);
    const i = Math.max(0, Math.min(l.length - 1, nearestIndex(l, anchor) + n.offset));
    return { at: n.at, len: n.len, accent: n.accent, role: n.role, midi: l[i] };
  });
  const step = (b: number, d: number): number => {
    const j = st.indexOf(b);
    return st[j + d] ?? st[j - d] ?? b;
  };
  out.forEach((n, i) => {
    if (n.role === "tone") return;
    const b = out[i + 1]?.midi ?? out[i - 1]?.midi ?? anchor;
    if (n.role === "appoggiatura") n.midi = step(n.midi, 1);
    else if (n.role === "anticipation") n.midi = b;
    else if (n.role === "neighbour") n.midi = step(b, notes[i].offset >= 0 ? 1 : -1);
    else {
      // Passing: the stair note before the tone, on the side of the tone before; past it where those two are adjacent.
      const a = out[i - 1].midi;
      const d = sign(b - a) || 1;
      const near = step(b, -d);
      n.midi = near === a ? step(b, d) : near;
    }
  });
  return out;
}

/** The unit's moves that break the leap rule (lineBreaks' `wide` and `back`), counted from the note before when given. */
function leapBreaks(notes: readonly LineNote[], chordAt: (step: number) => readonly number[], ctx: LineContext, prev?: number): { wide: number; back: number } {
  const shift = prev === undefined ? 0 : 1;
  const ns = [...(prev === undefined ? [] : [{ at: 0, len: 1, accent: false, midi: prev }]), ...notes.map((n) => ({ ...n, at: n.at + shift }))];
  const c: LineContext = { ...ctx, chordAt: (s) => chordAt(Math.max(0, s - shift)), end: false, bigAt: undefined, bigLeaps: undefined };
  const b = lineBreaks({ steps: Math.max(1, ...ns.map((n) => n.at + n.len)), notes: ns }, c);
  return { wide: b.wide, back: b.back };
}

/**
 * Realise a unit (MELODY-SPEC 4.3). A tone with offset r at step t takes the ladder of t's chord, finds the rung
 * nearest `anchor` (ties down) and moves r rungs, clamped to the ladder: a tonal sequence. A figure takes its pitch
 * from the tones beside it on the stair, so the note after it is a chord tone one stair step away (the same pitch for
 * an anticipation). A unit that breaks the leap rule (a fifth at most, an octave where `ctx.octave`, then a step back;
 * counted with lineBreaks, from `prev`, the note before the unit, when given) is realised again one rung nearer `prev`
 * (cap REALIZE_TRIES), then replaced by a plain restatement. `chordAt` and the notes' `at` count from the unit's top.
 */
export function realizeUnit(motif: Pick<Motif, "notes">, anchor: number, chordAt: (step: number) => readonly number[], ctx: LineContext, prev?: number): RealizedUnit {
  let a = anchor;
  let tries = 0;
  for (;;) {
    const notes = place(motif.notes, a, chordAt, ctx);
    const b = leapBreaks(notes, chordAt, ctx, prev);
    if (b.wide === 0) return { notes, anchor: a, tries, plain: 0 };
    if (prev === undefined || tries >= REALIZE_TRIES) break;
    const l = ladder(chordAt(0), ctx);
    const i = nearestIndex(l, a);
    const j = l[i] < prev ? i + 1 : l[i] > prev ? i - 1 : i;
    if (j === i || j < 0 || j >= l.length) break;
    a = l[j];
    tries++;
  }
  // A plain restatement: the tones alone, each move one rung in the motif's direction.
  const tones = motif.notes.map((n, i) => {
    if (n.role === "tone") return n;
    const next = motif.notes.slice(i + 1).find((x) => x.role === "tone") ?? n;
    return { ...n, role: "tone" as const, offset: n.role === "appoggiatura" ? n.offset : next.offset };
  });
  let q = 0;
  const stepped = tones.map((n, i) => ({ ...n, offset: i === 0 ? 0 : (q += sign(n.offset - tones[i - 1].offset)) }));
  const plain = place(stepped, anchor, chordAt, ctx);
  if (leapBreaks(plain, chordAt, ctx, prev).wide === 0) return { notes: plain, anchor, tries, plain: 1 };
  // Last: every note on the chord tone nearest the note before.
  const near: RealizedNote[] = [];
  for (const n of motif.notes) {
    const l = ladder(chordAt(n.at), ctx);
    const to = near.length ? near[near.length - 1].midi : prev ?? anchor;
    near.push({ at: n.at, len: n.len, accent: n.accent, role: "tone", midi: l[nearestIndex(l, to)] });
  }
  return { notes: near, anchor, tries, plain: 2 };
}
