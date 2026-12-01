/**
 * Test-only (imported by knobLines.test.ts, w1Harness.test.ts and melodyTable.testkit.ts, never by the app): the one
 * knob harness of MELODY-SPEC 4.10 (row W1). A knob is audible on a profile when, over the 64 seeds 1 + 7919 i, its two
 * ends give different notes on 48 seeds or more and neither end falls back to version 3's planner on any seed. Each
 * seed plays 32 bars; Lock plays four of the profile's change points where that is longer. Shape's ends are Rise and
 * Fall (Free is the profile's own choice). Exempt by name, and nothing else: Tension on a profile whose `figures`
 * weights are all 0 (Minimal techno), and every knob on `melody: "v3"` (Drone).
 */
import type { MelodyDef } from "./data.ts";
import { PHRASE_BARS, type LeadParams } from "./lead.ts";
import { auditLead } from "./leadAudit.ts";
import { motifFallbacks, resetMotifFallbacks } from "./leadMotif.ts";
import { changeLoops, profileFrom } from "./leadPlanned.ts";
import { playLead, type Playback, type PlayedNote } from "./leadPrint.ts";
import { phraseBars } from "./leadStyles.ts";
import { STYLES } from "./styles.ts";

export const KNOB_SEEDS: readonly number[] = Array.from({ length: 64 }, (_, i) => 1 + 7919 * i);
/** 4.10, 7.1: the floor of seeds on which the ends must differ. */
export const AUDIBLE_AT = 48;
export const KNOB_BARS = 32;

/** The twelve knobs and their two ends (4.10: Shape at Rise and Fall). */
export const KNOB_ENDS: readonly [keyof LeadParams, unknown, unknown][] = [
  ["density", 0, 1],
  ["lock", 0, 1],
  ["shape", "rise", "fall"],
  ["range", 0, 1],
  ["register", 0, 1],
  ["tension", 0, 1],
  ["noteLength", 0, 1],
  ["phrase", PHRASE_BARS[0], PHRASE_BARS[PHRASE_BARS.length - 1]],
  ["variation", 0, 1],
  ["repeats", 0, 1],
  ["slide", 0, 1],
  ["accent", 0, 1],
];

export const knobName = (key: keyof LeadParams): string => (key === "density" ? "Busy" : key);

/** What one end plays on one seed: the notes, and whether version 4 fell back to version 3's planner. */
export type KnobPlay = (p: LeadParams, bars: number) => { notes: PlayedNote[]; fellBack: boolean };

export interface KnobCase {
  /** The lead's knobs (the audit lead's, or a generic profile's); the seed is replaced by each of KNOB_SEEDS. */
  gen: LeadParams;
  song: Playback;
  /** The vibe whose style file is planned; none for a generic profile. */
  vibe?: string;
  /** The melody block planned (exemptions are read from it). */
  melody: MelodyDef | "v3" | undefined;
  /** The phrase's bars and the loops between Lock's change points, at the lead's knobs. */
  phraseBars: number;
  every: number;
  /** Test hook: plays an end (default: playLead on version 4, counting fallbacks). */
  play?: KnobPlay;
}

export interface KnobResult {
  key: keyof LeadParams;
  bars: number;
  /** Seeds on which the two ends give different notes. */
  differ: number;
  /** Seeds on which the minimum, the maximum fell back to version 3. */
  fbMin: number;
  fbMax: number;
  exempt: string | null;
  audible: boolean;
}

/** Every field a note has, so that a knob acting on velocity, length, accent, repeat or glide is heard. */
export const fullNotes = (ns: readonly PlayedNote[]): string =>
  ns.map((n) => `${n.at}:${n.midi}:${n.vel.toFixed(4)}:${n.len.toFixed(4)}:${n.accent ?? ""}:${n.repeat ?? ""}:${n.glideFrom ?? ""}`).join(" ");

/**
 * Vibes whose Tension is exempt by name (MELODY-SPEC 4.10, V2): Deep techno's pool is its tonic seventh chord, with one
 * pair a scale step apart, so a figure exists on about half the seeds and no value changes that. The count is still
 * measured and printed in the table; it is not judged.
 */
export const TENSION_EXEMPT: Readonly<Record<string, string>> = { deepTechno: "Tension: the pool is one chord" };

/** 4.10's exemptions; null when the knob is judged. */
export function knobExempt(key: keyof LeadParams, melody: MelodyDef | "v3" | undefined, vibe?: string): string | null {
  if (melody === "v3") return 'melody "v3": version 3\'s planner';
  if (key === "tension" && melody && Object.values(melody.figures).every((w) => w === 0)) return "Tension: figures all 0";
  if (key === "tension" && vibe && TENSION_EXEMPT[vibe]) return TENSION_EXEMPT[vibe];
  return null;
}

/** The bars a knob is played over: 32, or for Lock four change points (and the phrase that hears the fourth) where longer. */
export function knobBars(c: Pick<KnobCase, "phraseBars" | "every">, key: keyof LeadParams): number {
  return key === "lock" ? Math.max(KNOB_BARS, (4 * c.every + 1) * c.phraseBars) : KNOB_BARS;
}

export function defaultPlay(song: Playback, vibe?: string): KnobPlay {
  return (p, bars) => {
    resetMotifFallbacks();
    const notes = playLead(p, bars, song, { version: 4, vibe });
    return { notes, fellBack: motifFallbacks() > 0 };
  };
}

/** One knob on one profile over the 64 seeds. */
export function measureKnob(c: KnobCase, key: keyof LeadParams, seeds: readonly number[] = KNOB_SEEDS): KnobResult {
  const ends = KNOB_ENDS.find((k) => k[0] === key);
  if (!ends) throw new Error(`${String(key)}: not a knob`);
  const bars = knobBars(c, key);
  const exempt = knobExempt(key, c.melody, c.vibe);
  const play = c.play ?? defaultPlay(c.song, c.vibe);
  let differ = 0;
  let fbMin = 0;
  let fbMax = 0;
  for (const seed of seeds) {
    const a = play({ ...c.gen, seed, [key]: ends[1] }, bars);
    const b = play({ ...c.gen, seed, [key]: ends[2] }, bars);
    if (a.fellBack) fbMin++;
    if (b.fellBack) fbMax++;
    if (fullNotes(a.notes) !== fullNotes(b.notes)) differ++;
  }
  return { key, bars, differ, fbMin, fbMax, exempt, audible: differ >= Math.min(AUDIBLE_AT, seeds.length) && fbMin === 0 && fbMax === 0 };
}

/** The line as one string, for an assertion that names its numbers. */
export const knobVerdict = (r: KnobResult): string =>
  r.exempt ? `exempt (${r.exempt})` : r.audible ? "audible" : `not audible: differ on ${r.differ} of 64, fallbacks ${r.fbMin} / ${r.fbMax}`;

/** A vibe's audit lead (its style file's knobs, the Groove's chords), as the harness plays it. */
export function vibeKnobCase(id: string): KnobCase {
  const { gen, song } = auditLead(id);
  const pb = phraseBars(gen);
  return { gen, song, vibe: id, melody: STYLES[id].melody, phraseBars: pb, every: changeLoops(profileFrom(STYLES[id].lead!), pb) };
}
