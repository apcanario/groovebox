import { describe, expect, it } from "vitest";
import { Sequencer, type StepResult } from "./sequencer.ts";
import { STYLES, vibeSong, vibeStart } from "../music/styles.ts";
import { FOLLOW_DEFAULT } from "../music/harmony.ts";

/**
 * G7 (Pedro: "The harmony isn't doing anything"): with the follow chips as they start, a finger held anywhere on the
 * harmony pad changes the chord heard and the lead's pitches, in every top vibe. Before G7 the lanes sat in the
 * voiced root's own octave (A3..G#4), the Synth is voiced under the touched note and the Pad chip was off: in the
 * upper half of the pad the Synth played as at home and no pad moved (docs/reviews/G7.md).
 */
const TOP = Object.keys(STYLES).filter((id) => STYLES[id].top);
/** 21 heights over the pad, bottom to top; at least 15 of them must move what is heard. */
const HEIGHTS = Array.from({ length: 21 }, (_, i) => i / 20);
const AT_LEAST = 15;
const BARS = 8;

/** Per instrument, the top note of every event over BARS bars of the vibe's start section, a finger at `h` (null: home). */
function play(id: string, h: number | null): Record<string, number[]> {
  const song = vibeSong(id)!;
  const s = new Sequencer(song);
  (s as unknown as { enterSection(i: number): void }).enterSection(vibeStart(id));
  if (h !== null) s.setHarmony({ height: h, expression: 0.5 });
  const out: Record<string, number[]> = {};
  const rs: StepResult[] = Array.from({ length: BARS * 16 }, () => s.next());
  for (const r of rs)
    for (const e of r.events)
      if ("notes" in e && e.notes && e.notes.length) (out[e.inst] ??= []).push(Math.max(...e.notes));
  return out;
}

/** Share of events whose top note differs from home (paired in order; a shorter list counts its missing as changed). */
function moved(home: number[], at: number[]): number {
  const n = Math.max(home.length, at.length);
  if (!n) return 0;
  let d = 0;
  for (let i = 0; i < n; i++) if (home[i] !== at[i]) d++;
  return d / n;
}

describe("G7: a finger on the harmony pad changes what is heard", () => {
  it("the follow chips start with Lead, Arp, Synth and Pad on", () => {
    expect(FOLLOW_DEFAULT).toEqual({ lead: true, arp: true, synth: true, pad: true });
  });
  for (const id of TOP) {
    it(`${id}: at ${AT_LEAST} or more of 21 heights the pad layer (where one sounds), the chord heard and each line move on half their notes`, () => {
      const song = vibeSong(id)!;
      const sec = song.sections[vibeStart(id)];
      const home = play(id, null);
      const on = (k: string): boolean => sec.on[k as "synth"];
      const pads = ["layer1", "layer2"].filter((k) => on(k) && ["pad", "drone"].includes(sec[k as "layer1"].mode));
      const chord = ["synth", ...pads].filter(on);
      const lines = ["layer1", "layer2"].filter((k) => on(k) && ["generative", "arp"].includes(sec[k as "layer1"].mode));
      expect(chord.length).toBeGreaterThan(0);
      const count = { pad: 0, chord: 0, line: {} as Record<string, number> };
      for (const h of HEIGHTS) {
        const at = play(id, h);
        if (pads.some((k) => moved(home[k] ?? [], at[k] ?? []) >= 0.5)) count.pad++;
        if (chord.some((k) => moved(home[k] ?? [], at[k] ?? []) >= 0.5)) count.chord++;
        for (const k of lines) if (moved(home[k] ?? [], at[k] ?? []) >= 0.5) count.line[k] = (count.line[k] ?? 0) + 1;
      }
      // Before G7: the pad layer moved at 0 of 21 heights in every vibe (the Pad chip off; on, 0 to 11).
      if (pads.length) expect(count.pad, `${id}: the pad layer moved at ${count.pad} of 21 heights`).toBeGreaterThanOrEqual(AT_LEAST);
      // Before G7: the chord heard moved at 10 or 14 of 21 heights in eleven of the fifteen vibes.
      expect(count.chord, `${id}: the chord heard moved at ${count.chord} of 21 heights`).toBeGreaterThanOrEqual(AT_LEAST);
      for (const k of lines) expect(count.line[k] ?? 0, `${id} ${k}: the line moved at ${count.line[k] ?? 0} of 21 heights`).toBeGreaterThanOrEqual(AT_LEAST);
    });
  }
});
