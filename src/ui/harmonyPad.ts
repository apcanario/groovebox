/**
 * F5 slice b (spec 10.4): the harmony pad's screen logic, pure. The lanes and the chord strip from the song and the
 * step heard; where a finger is on the pad; and what each touch, lift, Latch and follow chip sends to the one engine
 * call. The lanes use the engine's own bands (`laneBands`), so the lane drawn under a height is the lane it plays.
 */
import {
  NOTE_NAMES,
  chordAt,
  harmonyLanes,
  laneBands,
  laneIndexAt,
  scalePitchClasses,
  WIDE_WEIGHT,
  type HarmonyFollow,
  type HarmonyPos,
  type Lane,
  type Song,
} from "../engine/index.ts";
import { chordName } from "./logic.ts";

const STEPS_PER_BEAT = 4;

export interface PadLane extends Lane {
  /** The lane's band, bottom and top, 0..1 of the pad's height. */
  lo: number;
  hi: number;
  /** The note's name; on a wide lane with its role ("E · 3rd"). */
  label: string;
}

export interface PadView {
  /** Low first. */
  lanes: PadLane[];
  /** The chord sounding now, its name ("Am"), and the next one with the beats to go to it (null: one chord only). */
  now: string;
  next: { name: string; beats: number } | null;
  /** The lane the acting position plays (the finger, else the latch); null at home. */
  touched: number | null;
}

/** The pad for the section heard, `sectionStep` steps in (0 when stopped), with the acting position. */
export function padView(song: Song, section: number, sectionStep: number, pos: HarmonyPos | null): PadView {
  const sec = song.sections[section] ?? song.sections[0];
  const at = chordAt(song, sec, sectionStep);
  const scale = scalePitchClasses(song.key, song.mood);
  const raw = harmonyLanes(at.chord, scale);
  const bands = laneBands(raw);
  const lanes = raw.map((l, i) => {
    const n = NOTE_NAMES[l.midi % 12];
    return { ...l, ...bands[i], label: l.role ? `${n} · ${l.role}` : n };
  });
  const name = (c: { notes: readonly number[]; label: string }): string => chordName(c.notes[0] % 12, c.label, NOTE_NAMES);
  const total = sec.chords.reduce((a, c) => a + Math.round(c.bars * 16), 0);
  let next: PadView["next"] = null;
  if (sec.chords.length > 1 || at.remaining < total) {
    const after = chordAt(song, sec, sectionStep + at.remaining);
    next = { name: name(after.chord), beats: Math.ceil(at.remaining / STEPS_PER_BEAT) };
  }
  return { lanes, now: name(at.chord), next, touched: pos ? laneIndexAt(raw, pos.height) : null };
}

/**
 * F6 slice b (spec 10.6): the most lane units (a thin lane 1, a wide lane WIDE_WEIGHT) any chord of the song gives, so
 * the desk sizes the lanes once per song and a chord change never resizes them under a held finger.
 */
export function songLaneUnits(song: Song): number {
  const scale = scalePitchClasses(song.key, song.mood);
  let most = 0;
  for (const sec of song.sections) {
    let step = 0;
    for (const c of sec.chords) {
      const lanes = harmonyLanes(chordAt(song, sec, step).chord, scale);
      most = Math.max(most, lanes.reduce((a, l) => a + (l.wide ? WIDE_WEIGHT : 1), 0));
      step += Math.round(c.bars * 16);
    }
  }
  return most;
}

/** A point on the pad (client coordinates) as a position: height 0 at the bottom, expression 0 at the left. */
export function posAt(x: number, y: number, rect: { left: number; top: number; width: number; height: number }): HarmonyPos {
  const c = (v: number): number => Math.max(0, Math.min(1, v));
  return { expression: c((x - rect.left) / Math.max(1, rect.width)), height: c(1 - (y - rect.top) / Math.max(1, rect.height)) };
}

/** The pad's own state: the finger on it (null: none) and the Latch switch. */
export interface PadState {
  finger: HarmonyPos | null;
  latch: boolean;
}

/** One engine call: `engine.harmony(...call)`. */
export type PadCall = [HarmonyPos | null, { latch?: boolean; follow?: Partial<HarmonyFollow> }];

/** A finger lands or slides: it acts at once; the latch is stored only when it lifts. */
export function padTouch(s: PadState, pos: HarmonyPos): { state: PadState; call: PadCall } {
  return { state: { ...s, finger: pos }, call: [pos, {}] };
}

/**
 * The finger lifts. Latch on: the position stays, stored with the section. Latch off: home over one beat, or back to
 * a latched position the section already holds (the engine's rule).
 */
export function padLift(s: PadState): { state: PadState; call: PadCall } {
  return { state: { ...s, finger: null }, call: [null, s.latch ? { latch: true } : {}] };
}

/**
 * Latch tapped. On: a finger on the pad now is stored at once; with none, the next lift stores. Off: the section's
 * latched position is cleared and the pad returns home over one beat (the finger, if any, keeps playing).
 */
export function padLatch(s: PadState): { state: PadState; call: PadCall | null } {
  if (!s.latch) return { state: { ...s, latch: true }, call: s.finger ? [s.finger, { latch: true }] : null };
  return { state: { ...s, latch: false }, call: [s.finger, { latch: false }] };
}

/** A follow chip tapped: the finger (if any) keeps its place. */
export function padFollow(s: PadState, key: keyof HarmonyFollow, on: boolean): PadCall {
  return [s.finger, { follow: { [key]: on } }];
}

/** The follow chips, in the spec's order (10.4's table); the bass is shown locked. */
export const FOLLOW_CHIPS: { key: keyof HarmonyFollow; label: string }[] = [
  { key: "lead", label: "Lead" },
  { key: "arp", label: "Arp" },
  { key: "synth", label: "Synth" },
  { key: "pad", label: "Pad" },
];

/** The part of the pad's width that one press of the left or right arrow moves. */
const KEY_EXPRESSION = 0.05;

/**
 * DT-5: where an arrow key moves the finger on the pad: up and down to the middle of the next lane, left and right one step
 * of expression, Home and End the lowest and the highest lane. With no finger down it starts at the middle of the lowest
 * lane. null: not a key of the pad.
 */
export function padKey(key: string, lanes: readonly PadLane[], at: HarmonyPos | null): HarmonyPos | null {
  const mid = (i: number): number => (lanes[i].lo + lanes[i].hi) / 2;
  const last = lanes.length - 1;
  if (last < 0 || !["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End"].includes(key)) return null;
  const expression = at?.expression ?? 0.5;
  if (key === "Home") return { expression, height: mid(0) };
  if (key === "End") return { expression, height: mid(last) };
  if (!at) return { expression, height: mid(0) };
  if (key === "ArrowLeft") return { ...at, expression: Math.max(0, expression - KEY_EXPRESSION) };
  if (key === "ArrowRight") return { ...at, expression: Math.min(1, expression + KEY_EXPRESSION) };
  const lane = Math.max(0, lanes.findIndex((l) => at.height <= l.hi));
  return { expression, height: mid(Math.max(0, Math.min(last, lane + (key === "ArrowUp" ? 1 : -1)))) };
}
