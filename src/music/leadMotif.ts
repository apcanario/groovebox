/**
 * Lead version 4 (docs/MELODY-SPEC.md): the motif and its realisation (row M2, sections 4.1 to 4.3). A motif is the
 * cell's first unit given a pitch shape, stored as offsets and roles, never as notes; `realizeUnit` restates it on the
 * chords under a unit, at an anchor pitch. Moves, forms, contour, cadence and `planMotifPhrase` are row M3. Not called
 * by any lead yet. Pure and seeded: every draw comes from random.ts, streams 41 to 49. No audio dependency.
 */
import type { CellDef, MelodyDef } from "./data.ts";
import { BACK_MAX, busyCell, cellSteps, LEAP_OVER, lineBreaks, strongOnsets, tileCell, windowNotes, type LeadKnobs, type LineContext, type LineNote, type Onset } from "./leadKit.ts";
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
// With no note before (a song's first unit) the redo moves the anchor one rung down, then one rung up: with the anchor
// itself, all three rungs of a triad, which `triadFeasible` counts on.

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
 * not tested by ear. Drift's cells hold one or two long notes a unit (two or three after Busy), so two pitches.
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
    pitches: [2, 3],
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

/**
 * Whether a run of tone offsets can keep spec 10.3's leap rule on a triad ladder from at least one of its three rungs
 * (MELODY-SPEC 4.3; row M2 review S2): on a triad one rung in three is a fourth, a leap (over LEAP_OVER) after which
 * the next move steps back; two rungs are a fifth from the root and wider than a fifth elsewhere. A motif that passes
 * is realised without a plain restatement on one chord, because the redo of 4.3 reaches all three rungs.
 */
export function triadFeasible(t: readonly number[]): boolean {
  for (let phase = 0; phase < 3; phase++) {
    let pending = 0;
    let ok = true;
    for (let i = 1; i < t.length && ok; i++) {
      const d = t[i] - t[i - 1];
      const p = (((phase + t[i - 1]) % 3) + 3) % 3;
      const wide = Math.abs(d) > 2 || (d === 2 && p !== 0) || (d === -2 && p !== 2);
      const leap = Math.abs(d) === 2 || (d === 1 && p === 2) || (d === -1 && p === 0);
      if (wide) ok = false;
      else if (pending) {
        if (sign(d) !== pending || Math.abs(d) !== 1) ok = false;
        pending = 0;
      } else if (leap) pending = -sign(d);
    }
    if (ok) return true;
  }
  return false;
}

/** How much more a rung not yet used weighs in the walk, so a motif reaches its pitches. */
const UNUSED_WEIGHT = 4;

/** Move weights of the walk: steps of one rung most likely, wider ones rare (two rungs over a triad is a fifth from the root only). */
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
  // A dead end steps back one onset and draws it again, at most 2n times a draw.
  const o: number[] = [0];
  const tried: number[][] = [[]];
  let backs = 0;
  while (o.length < n) {
    const i = o.length;
    const last = i === n - 1;
    const moved = o.some((x) => x !== 0);
    const cands: number[] = [];
    for (let c = -reach; c <= reach; c++) {
      const t = [...o, c];
      if (tried[i]?.includes(c)) continue;
      if (!walkOk(t, reach, net, false) || !triadFeasible(t)) continue;
      if (last && !net.includes(c)) continue;
      if (last && !moved && c === 0) continue;
      cands.push(c);
    }
    if (!cands.length) {
      if (i === 1 || ++backs > 2 * n) return null;
      tried.length = i;
      (tried[i - 1] ??= []).push(o.pop() as number);
      continue;
    }
    // A rung not yet used weighs more (UNUSED_WEIGHT), so the motif reaches its pitches without wide moves.
    const c = weighted(cands, (c) => MOVE_WEIGHT(c - o[i - 1]) * (o.includes(c) ? 1 : UNUSED_WEIGHT), rng);
    o.push(c);
    tried[i + 1] = [];
  }
  const notes: MotifNote[] = ons.map((x, i) => ({ at: x.at, len: x.len, accent: x.accent, role: "tone", offset: o[i] }));
  const ok = (): boolean => walkOk(toneOffsets(notes), reach, net, true) && triadFeasible(toneOffsets(notes));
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
 * The unit's onsets (4.2 steps 1 and 2): the cell after `busyCell`, laid over the unit. Where Busy leaves fewer than
 * two, the cell's last onset is kept as well, and a single onset left is split in two (as Busy fills), so the motif
 * has the two structural onsets step 2 asks for.
 */
export function motifOnsets(cell: Pick<CellDef, "beats" | "onsets">, busy: number, melody: Pick<MelodyDef, "motifBars">, rng: Rng): Onset[] {
  const steps = unitSteps(cell, melody);
  let thin = busyCell(cell, busy, rng);
  const last = cell.onsets[cell.onsets.length - 1];
  if (thin.length < 2 && last && !thin.some((o) => o.at === last.at)) thin = [...thin, { at: last.at, len: last.len, accent: !!last.accent }];
  if (thin.length === 1 && thin[0].len >= 2) {
    const h = Math.floor(thin[0].len / 2);
    thin = [{ ...thin[0], len: h }, { at: thin[0].at + h, len: thin[0].len - h, accent: false }];
  }
  return tileCell(thin, cellSteps(cell), steps);
}

/**
 * The motif (MELODY-SPEC 4.2): the unit's onsets (`motifOnsets`); its structural (strong) onsets as tones on a seeded
 * walk of rungs; weak onsets as figures with a chance that rises with Tension (none at 0); above Tension 0.66, where
 * the profile allows, one appoggiatura. Drawn again while it holds fewer than `pitches[0]` or more than `pitches[1]`
 * pitches (cap MOTIF_DRAWS), then set to FALLBACK_SHAPE. `draws` counts the draws made. Every draw comes from `rng`.
 */
export function drawMotif(cell: Pick<CellDef, "beats" | "onsets">, knobs: Pick<LeadKnobs, "busy" | "tension">, melody: MelodyDef, rng: Rng): Motif {
  const steps = unitSteps(cell, melody);
  const ons = motifOnsets(cell, knobs.busy, melody, rng);
  const strong = strongOnsets(ons.map((x) => x.at));
  if (strong.length) strong[0] = strong[strong.length - 1] = true;
  let draws = 0;
  while (draws < MOTIF_DRAWS) {
    draws++;
    const notes = drawOnce(ons, strong, knobs.tension, melody, rng);
    const p = notes ? motifPitches(notes) : 0;
    if (notes && p >= melody.pitches[0] && p <= melody.pitches[1]) return { steps, notes, draws, fallback: false };
  }
  return {
    steps,
    notes: ons.map((x, i) => ({ at: x.at, len: x.len, accent: x.accent, role: "tone", offset: FALLBACK_SHAPE[i % FALLBACK_SHAPE.length] })),
    draws,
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
 * note before. `plain`: 0 the motif as drawn; 1 a plain restatement (tones only, each move one rung in the motif's
 * direction, turning back after a leap). `breaks`: the leap rule's breaks (`wide` plus `back`) left in the notes
 * returned, 0 unless even the plain restatement could not keep it: a counted failure for the phrase's fallback (M3).
 */
export interface RealizedUnit {
  notes: RealizedNote[];
  anchor: number;
  tries: number;
  plain: 0 | 1;
  breaks: number;
}

const sameChord = (a: readonly number[], b: readonly number[]): boolean => {
  const x = [...new Set(a.map(pc))].sort((p, q) => p - q);
  const y = [...new Set(b.map(pc))].sort((p, q) => p - q);
  return x.length === y.length && x.every((v, i) => v === y[i]);
};

function place(notes: readonly MotifNote[], anchor: number, chordAt: (step: number) => readonly number[], ctx: Window): RealizedNote[] {
  const st = stair(ctx);
  const out: RealizedNote[] = notes.map((n) => {
    if (n.role !== "tone") return { at: n.at, len: n.len, accent: n.accent, role: n.role, midi: 0 };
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
    const next = out[i + 1];
    const b = next?.midi ?? out[i - 1]?.midi ?? anchor;
    // An appoggiatura sits one stair step above the tone it resolves to (the next onset, which takes its rung).
    if (n.role === "appoggiatura") n.midi = step(b, 1);
    else if (n.role === "anticipation") {
      // An anticipation only before a tone on a new chord (4.2 step 4); before the same chord it is a neighbour.
      if (next && sameChord(chordAt(n.at), chordAt(next.at))) {
        n.role = "neighbour";
        n.midi = step(b, 1);
      } else n.midi = b;
    } else if (n.role === "neighbour") n.midi = step(b, notes[i].offset >= 0 ? 1 : -1);
    else {
      // Passing: the stair note before the tone, on the side of the tone before. Where the two tones are one stair step
      // apart (or the same pitch) there is no note between: the figure is a neighbour of the tone after it.
      const a = out[i - 1].midi;
      const d = sign(b - a) || 1;
      const near = step(b, -d);
      if (near === a || a === b) {
        n.role = "neighbour";
        n.midi = a === b ? near : step(b, d);
      } else n.midi = near;
    }
  });
  return out;
}

/** The unit's breaks of the leap rule (lineBreaks' `wide` plus `back`), counted from the note before when given. */
function leapBreaks(notes: readonly LineNote[], chordAt: (step: number) => readonly number[], ctx: LineContext, prev?: number): number {
  const shift = prev === undefined ? 0 : 1;
  const ns = [...(prev === undefined ? [] : [{ at: 0, len: 1, accent: false, midi: prev }]), ...notes.map((n) => ({ ...n, at: n.at + shift }))];
  const c: LineContext = { ...ctx, chordAt: (s) => chordAt(Math.max(0, s - shift)), end: false, bigAt: undefined, bigLeaps: undefined };
  const b = lineBreaks({ steps: Math.max(1, ...ns.map((n) => n.at + n.len)), notes: ns }, c);
  return b.wide + b.back;
}

/**
 * The plain restatement (4.3): the motif's tones alone, from the rung nearest `start`, each move one rung of its chord's
 * ladder in the motif's direction (a repeat stays), except that after a move over LEAP_OVER (from `prev` too) the next
 * move turns back, as spec 10.3's step back asks: onto a chord tone a fourth away at most, else one stair step. `flips`
 * counts the moves that turned against the motif's direction.
 */
function plainRestatement(motif: readonly MotifNote[], start: number, chordAt: (step: number) => readonly number[], ctx: Window, prev?: number): { notes: RealizedNote[]; flips: number } {
  const tones = motif.map((n, i) => {
    if (n.role === "tone") return n;
    const next = motif.slice(i + 1).find((x) => x.role === "tone") ?? n;
    return { ...n, offset: n.role === "appoggiatura" ? n.offset : next.offset };
  });
  const out: RealizedNote[] = [];
  const stairs = stair(ctx);
  let pending = 0;
  let flips = 0;
  tones.forEach((n, i) => {
    const l = ladder(chordAt(n.at), ctx);
    const p = i === 0 ? prev : out[i - 1].midi;
    let m: number;
    if (i === 0) m = l[nearestIndex(l, start)];
    else {
      const want = sign(n.offset - tones[i - 1].offset);
      const d = pending || want;
      if (d !== want) flips++;
      const q = p as number;
      const way = d > 0 ? l.filter((x) => x > q) : d < 0 ? l.filter((x) => x < q).reverse() : [];
      m = way.length ? way[0] : l[nearestIndex(l, q)];
      // The step back after a leap: onto a chord tone a fourth away at most, else one stair step (spec 10.3).
      if (pending && Math.abs(m - q) > BACK_MAX) m = stairs[stairs.indexOf(q) + pending] ?? m;
    }
    if (p !== undefined) pending = pending ? 0 : Math.abs(m - p) > LEAP_OVER ? -sign(m - p) : 0;
    out.push({ at: n.at, len: n.len, accent: n.accent, role: "tone", midi: m });
  });
  return { notes: out, flips };
}

/**
 * Realise a unit (MELODY-SPEC 4.3). A tone with offset r at step t takes the ladder of t's chord, finds the rung
 * nearest `anchor` (ties down) and moves r rungs, clamped to the ladder: a tonal sequence. A figure takes its pitch
 * from the tones beside it on the stair, so the note after it is a chord tone one stair step away (the same pitch for
 * an anticipation). A unit that breaks the leap rule (a fifth at most, an octave where `ctx.octave`, then a step back
 * after a move over LEAP_OVER; both counted with lineBreaks, from `prev`, the note before the unit, when given) is
 * realised again one rung nearer `prev` (cap REALIZE_TRIES), then replaced by a plain restatement at the anchor reached,
 * else at the rung nearest `prev`. `chordAt` and the notes' `at` count from the unit's top.
 */
export function realizeUnit(motif: Pick<Motif, "notes">, anchor: number, chordAt: (step: number) => readonly number[], ctx: LineContext, prev?: number): RealizedUnit {
  let a = anchor;
  let tries = 0;
  for (;;) {
    const notes = place(motif.notes, a, chordAt, ctx);
    if (leapBreaks(notes, chordAt, ctx, prev) === 0) return { notes, anchor: a, tries, plain: 0, breaks: 0 };
    if (tries >= REALIZE_TRIES) break;
    const l = ladder(chordAt(0), ctx);
    const i = nearestIndex(l, a);
    // Nearer the note before; with none (the song's first unit), one rung down, then one rung up from the anchor.
    const k = nearestIndex(l, anchor);
    const j = prev === undefined ? (tries === 0 ? k - 1 : k + 1) : l[i] < prev ? i + 1 : l[i] > prev ? i - 1 : i;
    if (j === i || j < 0 || j >= l.length) break;
    a = l[j];
    tries++;
  }
  // The plain restatement at the anchor reached, then a rung either side of it, then at the note before: the first that
  // keeps the leap rule and every move's direction, else the first that keeps the leap rule, else the fewest breaks.
  const l = ladder(chordAt(motif.notes[0]?.at ?? 0), ctx);
  const k = nearestIndex(l, a);
  const starts = [l[k], l[k - 1], l[k + 1], ...(prev === undefined ? [] : [prev])].filter((x): x is number => x !== undefined);
  let best: (RealizedUnit & { flips: number }) | null = null;
  for (const start of starts) {
    const { notes, flips } = plainRestatement(motif.notes, start, chordAt, ctx, prev);
    const breaks = leapBreaks(notes, chordAt, ctx, prev);
    if (!best || breaks < best.breaks || (breaks === best.breaks && flips < best.flips)) best = { notes, anchor: start, tries, plain: 1, breaks, flips };
    if (breaks === 0 && flips === 0) break;
  }
  const { flips: _, ...unit } = best as RealizedUnit & { flips: number };
  return unit;
}
