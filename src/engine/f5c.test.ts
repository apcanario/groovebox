import { describe, expect, it } from "vitest";
import { Sequencer, chordAt, type NoteEvent, type StepResult } from "./sequencer.ts";
import { cloneSong, type Song } from "./song.ts";
import { vibeSong } from "../music/styles.ts";
import { scalePitchClasses } from "../music/scales.ts";
import { openUp, touchedNote, voiceUnder } from "../music/harmony.ts";

/**
 * F5 slice c (spec 10.4, "sliding glides sounding notes to the new pitch; nothing is retriggered"): a Synth chord and
 * a plain pad already sounding follow a move of the finger at once, as a `bend` (a glide, no attack); with the pad off
 * no bend is ever made.
 */
const VIBES = ["deepHouse", "melodicTechno", "drumAndBass"] as const;
const run = (seq: Sequencer, steps: number): StepResult[] => Array.from({ length: steps }, () => seq.next());
/** Synth held for the whole chord, layer 1 a plain pad (no Swoop), layer 2 off: one attack each per chord. */
function heldSong(id: string): Song {
  const s = cloneSong(vibeSong(id)!);
  for (const sec of s.sections) {
    for (const k of Object.keys(sec.on) as (keyof typeof sec.on)[]) sec.on[k] = k === "synth" || k === "layer1" || k === "bass";
    sec.synth.rhythm = "sustained";
    sec.layer1.mode = "pad";
    sec.layer1.pad.swoop = 0;
    // voiced low (inversions down), so the pad has room to open upward inside the octave of lanes
    sec.layer1.pad.voicing = 0;
  }
  return s;
}
const bends = (r: StepResult) => r.events.filter((e) => e.inst !== "drums" && e.inst !== "bass" && e.bend) as Exclude<NoteEvent, { inst: "drums" } | { inst: "bass" }>[];
const attacks = (rs: StepResult[], inst: string) => rs.flatMap((r, i) => r.events.filter((e) => e.inst === inst && !("glide" in e && e.glide !== undefined)).map(() => i));

describe("F5 slice c: a chord already sounding follows the finger at once", () => {
  for (const id of VIBES) {
    it(`${id}: a move mid-chord bends the Synth and a plain pad, no new attack; release bends them home`, () => {
      const s = heldSong(id);
      const plain = new Sequencer(cloneSong(s));
      const held = new Sequencer(cloneSong(s));
      plain.start();
      held.start();
      held.setHarmony(null, { follow: { synth: true, pad: true } });
      const scale = scalePitchClasses(s.key, s.mood);
      const a = run(plain, 3);
      const b = run(held, 3);
      expect(b.flatMap(bends)).toEqual([]);
      // the finger lands on step 3, mid-chord (the chord started on step 0)
      held.setHarmony({ height: 1, expression: 0.5 });
      const sec = s.sections[0];
      const pos = chordAt(s, sec, 3);
      expect(pos.starts).toBe(false);
      const target = touchedNote(pos.chord, scale, 1);
      const [r] = run(held, 1);
      a.push(...run(plain, 1));
      b.push(r);
      const bs = bends(r);
      const synth = bs.find((e) => e.inst === "synth")!;
      const pad = bs.find((e) => e.inst === "layer1")!;
      expect(synth.notes).toEqual(voiceUnder(pos.chord.notes, target));
      expect(synth.glide).toBeGreaterThan(0);
      expect(Math.max(...synth.notes)).toBeLessThanOrEqual(target);
      // the pad opens upward to the touched note
      const struck = (b[0].events.find((e) => e.inst === "layer1") as { notes: number[] }).notes;
      expect(openUp(struck, target)).not.toEqual(struck);
      expect(pad.notes).toEqual(openUp(struck, target));
      // held still: nothing more until the chord changes
      const c1 = run(held, 2);
      a.push(...run(plain, 2));
      expect(c1.flatMap(bends)).toEqual([]);
      // the lift returns home: bends back to the chord as written
      held.setHarmony(null);
      const [h] = run(held, 1);
      a.push(...run(plain, 1));
      const home = bends(h).find((e) => e.inst === "synth")!;
      expect(home.notes).toEqual((b[0].events.find((e) => e.inst === "synth") as { notes: number[] }).notes);
      expect(home.glide).toBeGreaterThan(0.1); // over one beat
      b.push(...c1, h);
      // no new attack anywhere: the same attack steps as without the pad, for every instrument
      for (const inst of ["synth", "layer1", "bass"]) expect(attacks(b, inst)).toEqual(attacks(a, inst));
    });
  }

  it("the chips decide: with Synth and Pad off nothing bends; a swooping pad glides (held), never bends", () => {
    const s = heldSong("deepHouse");
    const seq = new Sequencer(cloneSong(s));
    seq.start();
    seq.setHarmony(null, { follow: { synth: false, pad: false } });
    run(seq, 3);
    seq.setHarmony({ height: 0.9, expression: 0.5 });
    expect(run(seq, 4).flatMap(bends)).toEqual([]);
    let glided = 0;
    for (const id of VIBES) {
      const sw = heldSong(id);
      for (const sec of sw.sections) sec.layer1.pad.swoop = 0.5;
      const q = new Sequencer(sw);
      q.start();
      q.setHarmony(null, { follow: { pad: true, synth: false } });
      run(q, 3);
      q.setHarmony({ height: 1, expression: 0.5 });
      const [r] = run(q, 1);
      expect(bends(r)).toEqual([]);
      const g = r.events.find((e) => e.inst === "layer1");
      if (g) {
        expect("hand" in g && g.hand).toBe(true);
        expect("glide" in g && g.glide).toBeGreaterThan(0);
        glided++;
      }
    }
    expect(glided).toBeGreaterThan(0);
  });

  it("with the pad off a whole progression in three vibes makes no bend and no hand glide", () => {
    for (const id of VIBES) {
      const seq = new Sequencer(cloneSong(vibeSong(id)!));
      seq.start();
      for (const r of run(seq, 256)) for (const e of r.events) {
        expect("bend" in e && e.bend).toBeFalsy();
        expect("hand" in e && e.hand).toBeFalsy();
      }
    }
  });
});
