import { describe, expect, it } from "vitest";
import { Sequencer, type StepResult } from "./sequencer.ts";
import { STYLES, vibeSong, vibeStart } from "../music/styles.ts";
import { LEAD_TRIM, PAD_TRIM } from "../music/sound.ts";
import { isLead, leadForward } from "./index.ts";

/**
 * G7, second slice (Pedro: "I can't listen to melodies"): a layer in Lead mode plays forward in the mix. Measured at
 * 412 x 915 before it, during the lead's notes: 16 to 24 dB under the other instruments and 0 to 10 dB under the pad
 * (docs/reviews/G7.md). Lead notes sound (`leadForward`, where events become sound) at LEAD_TRIM (about +2.9 dB) times
 * their planned velocity, which stays in 0..1; their spread is kept; arp, pad and drone notes are as before. The trim
 * is bounded by C4 (P2, the smoke's `walk_c4`: each layer's Lead, Arp and Pad within 6 dB of the median of the six):
 * +9 dB put the leads 8.5 and 11.4 dB over; at +2.9 dB, fresh probes put them at most 5.0 dB over. FORWARD_DB and
 * C4_CEILING_DB pin that window here; whether C4 itself holds is the smoke's.
 */
const FORWARD_DB = 2.5;
const C4_CEILING_DB = 3.5;
const TOP = Object.keys(STYLES).filter((id) => STYLES[id].top);
const BARS = 8;
const db = (v: number): number => 20 * Math.log10(v);

/** Per layer, the planned and the sounded velocity of every event over BARS bars of the vibe's start section. */
function vels(id: string): Record<string, { mode: string; vel: number; planned: number }[]> {
  const s = new Sequencer(vibeSong(id)!);
  (s as unknown as { enterSection(i: number): void }).enterSection(vibeStart(id));
  const out: Record<string, { mode: string; vel: number; planned: number }[]> = {};
  const rs: StepResult[] = Array.from({ length: BARS * 16 }, () => s.next());
  for (const r of rs) {
    const sounded = leadForward(r.events);
    r.events.forEach((e, i) => {
      if (e.inst === "layer1" || e.inst === "layer2") (out[e.inst] ??= []).push({ mode: e.mode, vel: sounded[i].vel, planned: e.vel });
    });
  }
  return out;
}

describe("G7: the lead sits forward in the mix", () => {
  it("LEAD_TRIM puts the lead forward by about +3 dB, under the ceiling C4 allows", () => {
    expect(db(LEAD_TRIM)).toBeGreaterThanOrEqual(FORWARD_DB);
    expect(db(LEAD_TRIM)).toBeLessThanOrEqual(C4_CEILING_DB);
  });
  it("the drop doubles a lead note at its planned velocity: isLead marks exactly what leadForward trims", () => {
    for (const id of TOP) {
      const s = new Sequencer(vibeSong(id)!);
      (s as unknown as { enterSection(i: number): void }).enterSection(vibeStart(id));
      for (let k = 0; k < BARS * 16; k++) {
        const ev = s.next().events;
        leadForward(ev).forEach((e, i) => expect(isLead(ev[i]) ? e.vel / LEAD_TRIM : e.vel).toBeCloseTo(ev[i].vel, 9));
      }
    }
  });
  for (const id of TOP) {
    it(`${id}: Lead-mode notes sound forward of their plan by FORWARD_DB to C4_CEILING_DB, planned in 0..1, spread kept; arp and pad notes as before`, () => {
      for (const [, es] of Object.entries(vels(id))) {
        const gen = es.filter((e) => e.mode === "generative");
        const lead = gen.map((e) => e.vel).sort((a, b) => a - b);
        if (lead.length) {
          const planned = gen.map((e) => e.planned).sort((a, b) => a - b);
          const gain = db(lead[Math.floor(lead.length / 2)]) - db(planned[Math.floor(planned.length / 2)]);
          expect(gain).toBeGreaterThanOrEqual(FORWARD_DB);
          expect(gain).toBeLessThanOrEqual(C4_CEILING_DB);
          if (lead.length > 2) expect(lead[lead.length - 1] / lead[0]).toBeGreaterThan(1.05);
          for (const e of gen) expect(e.planned > 0 && e.planned <= 1).toBe(true);
        }
        for (const e of es) if (e.mode !== "generative") expect(e.vel).toBe(e.planned);
        for (const e of es) if (e.mode === "arp") expect(e.vel).toBeLessThanOrEqual(0.8);
        for (const e of es) if (e.mode === "pad" || e.mode === "drone") expect(e.vel).toBeCloseTo(0.7 * PAD_TRIM, 6);
      }
    });
  }
});
