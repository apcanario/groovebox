/** F5 review fixes on the sequencer, the log and the song: S1, S2, S3, S6, M1, M4, M5 and the lane-is-the-note pin. */
import { describe, expect, it } from "vitest";
import { Sequencer, STEPS_PER_BAR, chordAt, type NoteEvent, type StepResult } from "./sequencer.ts";
import { cloneSong, parseSong, serializeSong, type Song } from "./song.ts";
import { LogWriter } from "./eventlog.ts";
import { STYLES, vibeSong } from "../music/styles.ts";
import { colourMood } from "../music/colour.ts";
import { scalePitchClasses } from "../music/scales.ts";
import { SYNTH_HOLD } from "../music/presets.ts";
import { releaseSeconds, voiceUnder } from "../music/harmony.ts";
import { padView } from "../ui/harmonyPad.ts";

const pc = (m: number) => ((m % 12) + 12) % 12;
const song = (id: string): Song => {
  const s = vibeSong(id);
  if (!s) throw new Error(`no vibe ${id}`);
  return cloneSong(s);
};
const of = (r: StepResult, inst: string): NoteEvent[] => r.events.filter((e) => e.inst === inst);
const isBend = (e: NoteEvent): boolean => "bend" in e && e.bend === true;
const notesOf = (e: NoteEvent): number[] => ("notes" in e ? e.notes : "midi" in e ? [e.midi] : []);

describe("F5 fix S1: a lead or arp note already sounding glides with the pad", () => {
  for (const kind of ["generative", "arp"] as const) {
    it(`${kind}: a move while a note sounds bends it at once to a scale note, nothing restarts`, () => {
      let found = 0;
      for (const id of ["deepHouse", "melodicTechno", "drumAndBass"]) {
        const s = song(id);
        for (const sec of s.sections) {
          sec.on.layer2 = true;
          sec.layer2.mode = kind;
          sec.layer2.arp = { ...sec.layer2.arp, rate: 4, gate: 1 };
        }
        const seq = new Sequencer(s);
        seq.start();
        seq.setHarmony({ height: 0.2, expression: 0.5 }, { follow: { lead: true, arp: true } });
        const scale = scalePitchClasses(s.key, s.mood);
        let h = 0.2;
        for (let i = 0; i < 8 * STEPS_PER_BAR; i++) {
          const r = seq.next();
          const lead = of(r, "layer2").filter((e) => !isBend(e));
          if (!lead.length || !("len" in lead[0]) || lead[0].len < 2) continue;
          const was = notesOf(lead[0])[0];
          h = h < 0.5 ? 0.85 : 0.2;
          seq.setHarmony({ height: h, expression: 0.5 });
          const r2 = seq.next();
          i++;
          const next = of(r2, "layer2");
          if (next.some((e) => !isBend(e))) continue; // a new note of its own starts here: nothing to bend
          const bend = next.find(isBend);
          expect(bend, `${id} step ${i}`).toBeDefined();
          const to = notesOf(bend!)[0];
          expect(to).not.toBe(was);
          expect(scale).toContain(pc(to));
          if (kind === "arp") expect(pc(to)).toBe(pc(was)); // an arp note keeps its pitch class
          found++;
        }
      }
      expect(found).toBeGreaterThan(3);
    });
  }
});

describe("F5 fix S2: a lead slide starts from the pitch that sounded", () => {
  it("every glideFrom is the pitch the line's last note sounded at, through moves between notes", () => {
    let slides = 0;
    for (const id of ["deepHouse", "melodicTechno", "drumAndBass", "progressive", "twoStep"]) {
      const s = song(id);
      for (const sec of s.sections) {
        sec.on.layer2 = true;
        sec.layer2.mode = "generative";
      }
      const plain = new Sequencer(cloneSong(s));
      const seq = new Sequencer(s);
      plain.start();
      seq.start();
      seq.setHarmony({ height: 0.2, expression: 0.5 }, { follow: { lead: true } });
      let last: number | null = null;
      let h = 0.2;
      for (let i = 0; i < 16 * STEPS_PER_BAR; i++) {
        const p = of(plain.next(), "layer2").find((e) => !isBend(e));
        const r = seq.next();
        for (const e of of(r, "layer2")) {
          if (!isBend(e) && "glideFrom" in e && e.glideFrom !== undefined && p && "glideFrom" in p && p.glideFrom !== undefined && last !== null) {
            expect(e.glideFrom, `${id} step ${i}`).toBe(last);
            slides++;
          }
          last = notesOf(e)[0];
        }
        if (of(r, "layer2").length) {
          h = h < 0.5 ? 0.8 : 0.2;
          seq.setHarmony({ height: h, expression: 0.5 });
        }
      }
    }
    expect(slides).toBeGreaterThan(0);
  });
});

describe("F5 fix S3: a follow chip switched off takes its instrument home", () => {
  it("the drone glides home over the release's beat on the next step; the Synth's sounding chord bends home", () => {
    for (const id of ["deepHouse", "melodicTechno", "drumAndBass"]) {
      const s = song(id);
      const hold = [...SYNTH_HOLD][0];
      for (const sec of s.sections) {
        sec.on.layer1 = true;
        sec.on.synth = true;
        sec.layer1.mode = "drone";
        sec.synth.rhythm = hold;
      }
      const plain = new Sequencer(cloneSong(s));
      const seq = new Sequencer(s);
      plain.start();
      seq.start();
      seq.setHarmony({ height: 0.95, expression: 0.5 }, { follow: { pad: true, synth: true } });
      const home = notesOf(of(plain.next(), "layer1")[0]);
      for (let i = 0; i < 5; i++) seq.next();
      seq.setHarmony({ height: 0.95, expression: 0.5 }, { follow: { pad: false, synth: false } });
      const r = seq.next();
      const drone = of(r, "layer1")[0];
      expect(drone, id).toBeDefined();
      expect(notesOf(drone)).toEqual(home);
      expect("hand" in drone && drone.hand).toBe(true);
      expect("glide" in drone && drone.glide).toBe(releaseSeconds(s.bpm));
      const synth = of(r, "synth").find(isBend);
      expect(synth, id).toBeDefined();
      const pos = chordAt(s, s.sections[0], 6);
      expect(notesOf(synth!)).toEqual(pos.chord.notes);
      // Home stays home: nothing more moves until the next chord.
      expect(of(seq.next(), "layer1")).toEqual([]);
    }
  });
});

describe("F5 fix S6: Colour lands exactly on the bar line", () => {
  for (const id of ["twoStep", "deepHouse", "melodicTechno"]) {
    it(`${id}: the step after the bar line plays the new mood, and that step applies the colour`, () => {
      const s = song(id);
      const seq = new Sequencer(cloneSong(s));
      seq.start();
      for (let i = 0; i < 5; i++) seq.next();
      const stop = (STYLES[id].colour as [number, number])[1];
      const want = colourMood(s.mood, stop, STYLES[id].colour)!;
      expect(seq.setColour(stop)).toBe(true);
      for (let i = 5; i < STEPS_PER_BAR; i++) {
        const r = seq.next();
        expect(r.applied?.colour, `step ${i}`).toBeUndefined();
        expect(seq.song.mood).toBe(s.mood);
      }
      const line = seq.next();
      expect(line.step).toBe(0);
      expect(line.bar).toBe(1);
      expect(line.applied?.colour).toBe(stop);
      expect(seq.song.mood).toBe(want);
    });
  }
});

describe("F5 fix M1: the top vibes' Colour clamps, pinned (fifteen since F7)", () => {
  it("each top vibe's clamp is the one F5 gave it", () => {
    const want: Record<string, [number, number]> = {
      ambient: [-2, 0],
      breakbeat: [-1, 1],
      deepHouse: [-2, 1],
      deepTechno: [0, 1],
      downtempo: [-1, 2],
      drone: [0, 2],
      drumAndBass: [-1, 1],
      dubTechno: [-1, 1],
      loFi: [-1, 1],
      melodicTechno: [-1, 1],
      minimalTechno: [0, 1],
      progressive: [-1, 1],
      // F7 (spec 10.2): Signature, dark to neutral.
      signature: [-1, 0],
      synthwave: [-1, 1],
      twoStep: [-1, 2],
    };
    const got = Object.fromEntries(Object.entries(STYLES).filter(([, d]) => d.colour !== undefined).map(([k, d]) => [k, d.colour]));
    expect(got).toEqual(want);
  });
});

describe("F5 fix M4: a latch or a follow switch never merges into a plain move", () => {
  it("a Latch store within a 32nd of a plain move is kept, and so is a follow switch", () => {
    const log = new LogWriter();
    log.push(1, "harmony", [{ height: 0.5, expression: 0.5 }, { latch: true }]);
    log.push(1.01, "harmony", [{ height: 0.6, expression: 0.5 }]);
    log.push(1.02, "harmony", [{ height: 0.6, expression: 0.5 }, { follow: { pad: true } }]);
    log.push(1.03, "harmony", [{ height: 0.7, expression: 0.5 }]);
    log.push(1.04, "harmony", [{ height: 0.8, expression: 0.5 }]);
    expect(log.events.map((e) => e.a)).toEqual([
      [{ height: 0.5, expression: 0.5 }, { latch: true }],
      [{ height: 0.6, expression: 0.5 }],
      [{ height: 0.6, expression: 0.5 }, { follow: { pad: true } }],
      [{ height: 0.8, expression: 0.5 }],
    ]);
  });
});

describe("F5 fix M5: a song saved before F5", () => {
  it("loads with its own mood, no colour, no harmony, and plays in its own scale", () => {
    // Written as a pre-F5 save: a vibe's song with the F5 fields taken out and a mood that is not its vibe's.
    const base = song("deepHouse");
    const raw = JSON.parse(serializeSong(base)) as Record<string, unknown> & { sections: Record<string, unknown>[] };
    delete raw.colour;
    for (const sec of raw.sections) delete sec.harmony;
    raw.mood = base.mood === "dark" ? "major" : "dark";
    const text = JSON.stringify(raw);
    expect(text).not.toContain('"colour"');
    expect(text).not.toContain('"harmony"');
    const s = parseSong(text);
    expect(s.mood).toBe(raw.mood);
    expect(s.colour).toBeUndefined();
    const seq = new Sequencer(s);
    seq.start();
    const scale = scalePitchClasses(s.key, s.mood);
    for (let i = 0; i < 4 * STEPS_PER_BAR; i++) {
      const r = seq.next();
      expect(r.applied?.colour).toBeUndefined();
      for (const e of r.events) for (const n of notesOf(e)) if (e.inst !== "drums" && e.inst !== "bass") expect(scale).toContain(pc(n));
    }
    expect(seq.song.mood).toBe(raw.mood);
  });
});

describe("F5 fix (S4, harmonyPad): the lane drawn is the top note the Synth plays", () => {
  it("with the Synth following, the chord's top note is exactly voiceUnder's top for the lane under the finger", () => {
    const s = song("deepHouse");
    for (const sec of s.sections) {
      sec.on.synth = true;
      sec.synth.rhythm = [...SYNTH_HOLD][0];
    }
    const h = 0.42;
    const seq = new Sequencer(cloneSong(s));
    seq.start();
    seq.setHarmony({ height: h, expression: 0.5 }, { follow: { synth: true } });
    let checked = 0;
    for (let i = 0; i < 4 * STEPS_PER_BAR; i++) {
      const r = seq.next();
      const synth = of(r, "synth").filter((e) => !isBend(e));
      if (!synth.length) continue;
      const v = padView(s, 0, r.sectionStep!, { height: h, expression: 0.5 });
      const touched = v.lanes[v.touched!].midi;
      const pos = chordAt(s, s.sections[0], r.sectionStep!);
      const top = Math.max(...voiceUnder(pos.chord.notes, touched));
      for (const e of synth) {
        // A stab plays some of the chord: its top is never above the voiced top, and the full chord's top is it.
        expect(Math.max(...notesOf(e))).toBeLessThanOrEqual(top);
        if (notesOf(e).length === pos.chord.notes.length) {
          expect(Math.max(...notesOf(e))).toBe(top);
          checked++;
        }
      }
    }
    expect(checked).toBeGreaterThan(0);
  });
});
