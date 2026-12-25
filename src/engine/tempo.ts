/**
 * The tempo of the transport (GRV-6). Tone's clock works out each tick from the slope of a glide. When the two ends of
 * the glide are the same tempo but for a rounding error, that slope is noise: the clock then loses ticks, throws, or
 * finds the same tick again without end, and the page hangs. So a tempo that is there already is set, not glided to.
 */

/** What of Tone's tempo this needs. */
export interface TempoParam {
  getValueAtTime(time: number): number;
  setRampPoint(time: number): unknown;
  setValueAtTime(value: number, time: number): unknown;
  rampTo(value: number, rampTime: number, startTime: number): unknown;
}

/** Bpm. Nearer than this is the same tempo; a step of the tempo dial is 1. */
export const SAME_TEMPO = 0.001;

/** Glide to `bpm` in `seconds` from `now`; a glide still on its way to another tempo ends there. */
export function glideTempo(tempo: TempoParam, bpm: number, seconds: number, now: number): void {
  if (Math.abs(tempo.getValueAtTime(now) - bpm) >= SAME_TEMPO) {
    tempo.rampTo(bpm, seconds, now);
    return;
  }
  tempo.setRampPoint(now);
  tempo.setValueAtTime(bpm, now);
}
