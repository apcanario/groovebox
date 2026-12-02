import { describe, expect, it } from "vitest";
import { Sequencer, chordAt, STEPS_PER_BAR, type NoteEvent, type StepResult } from "./sequencer.ts";
import { cloneSong, parseSong, serializeSong, validateSong, defaultSong, type Song } from "./song.ts";
import { LogWriter } from "./eventlog.ts";
import { vibeSong } from "../music/styles.ts";
import { scalePitchClasses } from "../music/scales.ts";
import {
  arpAround,
  expressionOffset,
  harmonyLanes,
  laneAt,
  laneBands,
  LANE_SPAN,
  leadSteps,
  openUp,
  releaseSeconds,
  shiftInScale,
  touchedNote,
  voiceUnder,
  WIDE_TONES,
  WIDE_WEIGHT,
} from "../music/harmony.ts";

const VIBES = ["deepHouse", "melodicTechno", "drumAndBass"] as const;
const pc = (m: number) => ((m % 12) + 12) % 12;
const run = (seq: Sequencer, steps: number): StepResult[] => Array.from({ length: steps }, () => seq.next());
const loopSteps = (song: Song, s: number) => song.sections[s].chords.reduce((a, c) => a + Math.round(c.bars * STEPS_PER_BAR), 0);
const song = (id: string): Song => {
  const s = vibeSong(id);
  if (!s) throw new Error(`no vibe ${id}`);
  return s;
};
/** Attacks of an instrument: every event that starts notes (a glide starts none). */
const attacks = (rs: StepResult[], inst: string) =>
  rs.flatMap((r, i) => r.events.filter((e) => e.inst === inst && !("glide" in e && e.glide !== undefined)).map(() => i));

describe("F5 lanes (spec 10.4)", () => {
  for (const id of VIBES) {
    it(`${id}: every lane in the scale, every wide lane a tone of the chord sounding then, over a full progression`, () => {
      const s = song(id);
      const scale = scalePitchClasses(s.key, s.mood);
      for (let si = 0; si < s.sections.length; si++) {
        const sec = s.sections[si];
        for (let step = 0; step < loopSteps(s, si); step += 4) {
          const { chord } = chordAt(s, sec, step);
          const lanes = harmonyLanes(chord, scale);
          expect(lanes.length).toBeGreaterThanOrEqual(6);
          expect(lanes[lanes.length - 1].midi - lanes[0].midi).toBe(LANE_SPAN); // an octave, root to root (slice c)
          for (const l of lanes) {
            expect(scale.includes(pc(l.midi)) || chord.tones.includes(pc(l.midi))).toBe(true);
            expect(scale).toContain(pc(l.midi));
            if (l.wide) expect(chord.tones.slice(0, WIDE_TONES)).toContain(pc(l.midi));
            else expect(chord.tones.slice(0, WIDE_TONES)).not.toContain(pc(l.midi));
          }
          for (const t of chord.tones.slice(0, WIDE_TONES)) expect(lanes.some((l) => l.wide && pc(l.midi) === t)).toBe(true);
          // every height lands on a lane, low at the bottom
          let prev = -Infinity;
          for (let h = 0; h <= 1.0001; h += 0.05) {
            const m = laneAt(lanes, h).midi;
            expect(m).toBeGreaterThanOrEqual(prev);
            prev = m;
          }
        }
      }
    });
  }

  it("redrawn on a chord change with the height kept: the same height reads the new chord's lane", () => {
    const s = song("deepHouse");
    const scale = scalePitchClasses(s.key, s.mood);
    const sec = s.sections[0];
    const a = chordAt(s, sec, 0).chord;
    const b = chordAt(s, sec, Math.round(sec.chords[0].bars * STEPS_PER_BAR)).chord;
    const la = harmonyLanes(a, scale);
    const lb = harmonyLanes(b, scale);
    // the band at a height is a lane of each chord in turn
    for (const h of [0.1, 0.4, 0.7]) {
      expect(la).toContainEqual(laneAt(la, h));
      expect(lb).toContainEqual(laneAt(lb, h));
    }
    const bands = laneBands(la);
    expect(bands[0].lo).toBe(0);
    expect(bands[bands.length - 1].hi).toBeCloseTo(1);
    // a wide lane is WIDE_WEIGHT thin ones (slice c: 3)
    const wi = la.findIndex((l) => l.wide);
    const ti = la.findIndex((l) => !l.wide);
    expect(bands[wi].hi - bands[wi].lo).toBeCloseTo(WIDE_WEIGHT * (bands[ti].hi - bands[ti].lo));
  });

  it("voicings: the synth's top note is the touched note or the chord tone under it; pad opens upward; arp centres", () => {
    const chord = [57, 60, 64]; // A minor
    expect(Math.max(...voiceUnder(chord, 76))).toBe(76); // E5 is a chord tone
    expect(Math.max(...voiceUnder(chord, 74))).toBe(72); // D5 is not: C5 under it
    expect(voiceUnder(chord, 74).map(pc).sort()).toEqual(chord.map(pc).sort());
    expect(openUp(chord, 60)).toEqual(chord); // under the top: unchanged
    const open = openUp(chord, 84);
    expect(open[0]).toBe(57);
    expect(Math.max(...open)).toBe(84);
    const arp = arpAround(chord, 2, 72);
    expect(arp[0]).toBeGreaterThanOrEqual(60);
    expect(arp[0]).toBeLessThan(72);
    expect(shiftInScale(60, 2, [9, 11, 0, 2, 4, 5, 7])).toBe(64);
    expect(leadSteps(72, 72, [9, 11, 0, 2, 4, 5, 7])).toBe(0);
    expect(expressionOffset(0.5)).toEqual({ cents: 0, gain: 1 });
    expect(expressionOffset(0).cents).toBeLessThan(0);
    expect(expressionOffset(1).cents).toBeGreaterThan(0);
  });
});

/** A song where every instrument plays and layer 1 holds a drone, layer 2 a lead. */
function busySong(id: string): Song {
  const s = cloneSong(song(id));
  for (const sec of s.sections) {
    for (const k of Object.keys(sec.on) as (keyof typeof sec.on)[]) sec.on[k] = true;
    sec.layer1.mode = "drone";
    sec.layer2.mode = "generative";
  }
  return s;
}

describe("F5 engine follow (sequencer)", () => {
  it("a held height gives a new pitch at the chord change with no new attack (event log: one move)", () => {
    for (const id of VIBES) {
      const s = busySong(id);
      const plain = new Sequencer(cloneSong(s));
      const held = new Sequencer(cloneSong(s));
      plain.start();
      held.start();
      const log = new LogWriter();
      log.push(0, "harmony", [{ height: 0.6, expression: 0.5 }]);
      held.setHarmony({ height: 0.6, expression: 0.5 }, { follow: { pad: true } });
      const steps = loopSteps(s, 0);
      const a = run(plain, steps);
      const b = run(held, steps);
      expect(log.events).toHaveLength(1);
      // the pad adds no attack: every followed instrument starts notes on the same steps as without it
      for (const inst of ["synth", "layer2", "bass", "drums"]) expect(attacks(b, inst)).toEqual(attacks(a, inst));
      // the held drone glides at chord changes, never restarting
      expect(attacks(b, "layer1")).toEqual([0]);
      const scale = scalePitchClasses(s.key, s.mood);
      const sec = s.sections[0];
      let changed = 0;
      for (let i = 1; i < steps; i++) {
        const pos = chordAt(s, sec, i);
        if (!pos.starts) continue;
        const before = touchedNote(chordAt(s, sec, i - 1).chord, scale, 0.6);
        const after = touchedNote(pos.chord, scale, 0.6);
        if (before !== after) {
          changed++;
          const synth = b[i].events.find((e) => e.inst === "synth") as Extract<NoteEvent, { inst: "synth" }> | undefined;
          if (synth) expect(Math.max(...synth.notes)).toBeLessThanOrEqual(after);
          const drone = b[i].events.find((e) => e.inst === "layer1");
          if (drone && "glide" in drone) expect(drone.hold).toBeFalsy();
        }
      }
      expect(changed).toBeGreaterThan(0);
    }
  });

  it("with the pad held the bass's notes are identical to a run without it", () => {
    for (const id of VIBES) {
      const s = busySong(id);
      const plain = new Sequencer(cloneSong(s));
      const held = new Sequencer(cloneSong(s));
      plain.start();
      held.start();
      held.setHarmony({ height: 0.9, expression: 1 }, { follow: { lead: true, arp: true, synth: true, pad: true } });
      const n = loopSteps(s, 0) * 2;
      const bass = (rs: StepResult[]) => rs.map((r) => r.events.filter((e) => e.inst === "bass"));
      const a = run(plain, n);
      const b = run(held, n);
      expect(bass(b)).toEqual(bass(a));
      // and the followers did move
      expect(JSON.stringify(b.map((r) => r.events))).not.toEqual(JSON.stringify(a.map((r) => r.events)));
    }
  });

  it("release brings every followed value home within one beat", () => {
    const s = busySong("melodicTechno");
    for (const sec of s.sections) sec.layer2.mode = "arp";
    const plain = new Sequencer(cloneSong(s));
    const held = new Sequencer(cloneSong(s));
    plain.start();
    held.start();
    held.setHarmony({ height: 1, expression: 0 }, { follow: { pad: true } });
    const pre = run(plain, 21);
    run(held, 21);
    held.setHarmony(null);
    expect(held.harmonyNow()).toBeNull();
    const a = run(plain, 64);
    const b = run(held, 64);
    // the held drone glides home over at most one beat; everything else is home from the next step
    const g = b[0].events.find((e) => e.inst === "layer1");
    expect(g && "glide" in g ? g.glide : undefined).toBeLessThanOrEqual(releaseSeconds(s.bpm));
    const home = [...pre, a[0]].flatMap((r) => r.events).filter((e) => e.inst === "layer1").pop();
    const notesOf = (e: NoteEvent | undefined) => (e && "notes" in e ? e.notes : undefined);
    expect(notesOf(g)).toEqual(notesOf(home));
    const strip = (rs: StepResult[]) => rs.slice(1).map((r) => r.events.filter((e) => e.inst !== "layer1"));
    expect(strip(b)).toEqual(strip(a));
    // the expression offset is taken off: home adds nothing
    expect(expressionOffset(0.5)).toEqual({ cents: 0, gain: 1 });
    expect(releaseSeconds(120)).toBe(0.5);
  });

  it("a latched position survives a section switch and a save and reload; old songs load unchanged", () => {
    const s = busySong("deepHouse");
    expect(s.sections.length).toBeGreaterThan(1);
    const seq = new Sequencer(s);
    seq.start();
    const pos = { height: 0.3, expression: 0.8 };
    seq.setHarmony(pos, { latch: true });
    seq.setHarmony(null, { latch: true });
    expect(seq.harmonyNow()).toEqual(pos);
    seq.switchSection(1);
    run(seq, STEPS_PER_BAR);
    expect(seq.section).toBe(1);
    expect(seq.harmonyNow()).toBeNull();
    seq.switchSection(0);
    run(seq, STEPS_PER_BAR);
    expect(seq.harmonyNow()).toEqual(pos);
    const back = parseSong(serializeSong(seq.song));
    expect(validateSong(back)).toEqual([]);
    expect(back.sections[0].harmony).toEqual(pos);
    const again = new Sequencer(back);
    again.start();
    expect(again.harmonyNow()).toEqual(pos);
    // latch off clears it
    again.setHarmony(null, { latch: false });
    expect(again.harmonyNow()).toBeNull();
    // old songs: no harmony anywhere, valid, and the round trip adds none
    const old = defaultSong();
    expect(validateSong(old)).toEqual([]);
    expect(parseSong(serializeSong(old)).sections.every((x) => x.harmony === undefined)).toBe(true);
    // a bad latch is refused
    const bad = cloneSong(old) as unknown as { sections: Record<string, unknown>[] };
    bad.sections[0].harmony = { height: 2, expression: 0.5 };
    expect(validateSong(bad).some((e) => e.includes("harmony"))).toBe(true);
  });
});
