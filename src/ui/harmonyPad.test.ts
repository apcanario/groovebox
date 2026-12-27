import { describe, expect, it } from "vitest";
import { Sequencer, STEPS_PER_BAR } from "../engine/sequencer.ts";
import { parseSong, serializeSong } from "../engine/song.ts";
import { vibeSong } from "../music/styles.ts";
import { scalePitchClasses } from "../music/scales.ts";
import { chordAt } from "../engine/sequencer.ts";
import { WIDE_TONES, WIDE_WEIGHT } from "../music/harmony.ts";
import { padFollow, padKey, padLatch, padLift, padTouch, padView, posAt, type PadCall, type PadState } from "./harmonyPad.ts";

const song = (id: string) => {
  const s = vibeSong(id);
  if (!s) throw new Error(id);
  return s;
};
/** The step of the section where each chord starts. */
const chordStarts = (s: ReturnType<typeof song>, sec: number): number[] => {
  const out: number[] = [];
  let at = 0;
  for (const c of s.sections[sec].chords) {
    out.push(at);
    at += Math.round(c.bars * STEPS_PER_BAR);
  }
  return out;
};

describe("F5 slice b: the pad's view (spec 10.4)", () => {
  for (const id of ["deepHouse", "melodicTechno", "drumAndBass"]) {
    it(`${id}: lanes from the chord now and the scale; bands fill the pad, low first; wide lanes the triad, WIDE_WEIGHT times as tall`, () => {
      const s = song(id);
      const scale = scalePitchClasses(s.key, s.mood);
      for (const st of chordStarts(s, 0)) {
        const v = padView(s, 0, st, null);
        const chord = chordAt(s, s.sections[0], st).chord;
        expect(v.touched).toBeNull();
        expect(v.lanes[0].lo).toBe(0);
        expect(v.lanes[v.lanes.length - 1].hi).toBeCloseTo(1, 9);
        for (let i = 0; i < v.lanes.length; i++) {
          const l = v.lanes[i];
          if (i) expect(l.midi).toBeGreaterThan(v.lanes[i - 1].midi);
          expect(scale.includes(l.midi % 12) || chord.tones.includes(l.midi % 12)).toBe(true);
          expect(l.wide).toBe(chord.tones.slice(0, WIDE_TONES).includes(l.midi % 12));
          if (chord.tones.includes(l.midi % 12)) expect(l.label).toMatch(/ · (root|3rd|5th|7th|9th)$/);
          else expect(l.label).not.toContain("·");
        }
        const thin = v.lanes.find((l) => !l.wide)!;
        const wide = v.lanes.find((l) => l.wide)!;
        expect(wide.hi - wide.lo).toBeCloseTo(WIDE_WEIGHT * (thin.hi - thin.lo), 9);
      }
    });
  }

  it("redraws at the chord change with the finger's height kept: the lane under it is the new chord's lane there", () => {
    const s = song("deepHouse");
    const starts = chordStarts(s, 0);
    expect(starts.length).toBeGreaterThan(1);
    const h = 0.42;
    const before = padView(s, 0, starts[1] - 1, { height: h, expression: 0.5 });
    const after = padView(s, 0, starts[1], { height: h, expression: 0.5 });
    expect(before.lanes.map((l) => l.midi)).not.toEqual(after.lanes.map((l) => l.midi));
    for (const v of [before, after]) {
      const l = v.lanes[v.touched!];
      expect(h).toBeGreaterThanOrEqual(l.lo);
      expect(h).toBeLessThan(l.hi);
    }
    // The lane drawn is the note the engine plays at that step: a held height, no new touch.
    const seq = new Sequencer(s);
    seq.start();
    seq.setHarmony({ height: h, expression: 0.5 });
    const synthTop = (r: ReturnType<Sequencer["next"]>) => r.events.filter((e) => e.inst === "synth").flatMap((e) => ("notes" in e ? e.notes : []));
    for (let i = 0; i <= starts[1]; i++) {
      const r = seq.next();
      const notes = synthTop(r);
      if (notes.length && i >= starts[1]) {
        const touched = after.lanes[after.touched!].midi;
        expect(Math.max(...notes)).toBeLessThanOrEqual(touched);
      }
    }
  });

  it("the chord strip: the chord now, the next one and the beats to go", () => {
    const s = song("deepHouse");
    const starts = chordStarts(s, 0);
    const v = padView(s, 0, starts[1] - 4, null);
    expect(v.next).not.toBeNull();
    expect(v.next!.beats).toBe(1);
    expect(v.next!.name).toBe(padView(s, 0, starts[1], null).now);
    expect(padView(s, 0, 0, null).next!.beats).toBe(Math.ceil(starts[1] / 4));
  });

  it("a point on the pad: height 0 at the bottom, expression 0 at the left, clamped", () => {
    const r = { left: 10, top: 100, width: 200, height: 400 };
    expect(posAt(10, 500, r)).toEqual({ expression: 0, height: 0 });
    expect(posAt(210, 100, r)).toEqual({ expression: 1, height: 1 });
    expect(posAt(110, 300, r)).toEqual({ expression: 0.5, height: 0.5 });
    expect(posAt(-50, 900, r)).toEqual({ expression: 0, height: 0 });
  });
});

describe("F5 slice b: touch, lift, Latch and follow send the one engine call", () => {
  const apply = (seq: Sequencer, c: PadCall | null) => c && seq.setHarmony(c[0], c[1]);

  it("release returns home without Latch; with Latch the position stays with the section and survives save and reload", () => {
    const s = song("deepHouse");
    const seq = new Sequencer(s);
    seq.start();
    let st: PadState = { finger: null, latch: false };
    const p = { height: 0.7, expression: 0.25 };
    let r = padTouch(st, p);
    st = r.state;
    apply(seq, r.call);
    expect(seq.harmonyNow()).toEqual(p);
    r = padLift(st);
    st = r.state;
    apply(seq, r.call);
    expect(seq.harmonyNow()).toBeNull();
    expect(seq.song.sections[0].harmony).toBeUndefined();
    // Latch on, touch, lift: the position stays and is stored with the section.
    const l = padLatch(st);
    st = l.state;
    apply(seq, l.call);
    expect(l.call).toBeNull();
    r = padTouch(st, p);
    st = r.state;
    apply(seq, r.call);
    r = padLift(st);
    st = r.state;
    apply(seq, r.call);
    expect(seq.harmonyNow()).toEqual(p);
    const back = parseSong(serializeSong(seq.song));
    expect(back.sections[0].harmony).toEqual(p);
    const again = new Sequencer(back);
    again.start();
    expect(again.harmonyNow()).toEqual(p);
    // Latch off: cleared, home.
    const off = padLatch({ finger: null, latch: true });
    apply(again, off.call);
    expect(off.state.latch).toBe(false);
    expect(again.harmonyNow()).toBeNull();
    expect(again.song.sections[0].harmony).toBeUndefined();
  });

  it("Latch tapped with a finger down stores it at once; a follow chip keeps the finger where it is", () => {
    const seq = new Sequencer(song("melodicTechno"));
    seq.start();
    const p = { height: 0.2, expression: 0.9 };
    let st: PadState = padTouch({ finger: null, latch: false }, p).state;
    apply(seq, [p, {}]);
    const l = padLatch(st);
    st = l.state;
    apply(seq, l.call);
    expect(seq.song.sections[0].harmony).toEqual(p);
    apply(seq, padFollow(st, "pad", true));
    expect(seq.harmonyFollow().pad).toBe(true);
    expect(seq.harmonyNow()).toEqual(p);
  });
});

describe("the pad by the keys (DT-5)", () => {
  const lanes = padView(song("melodicTechno"), 0, 0, null).lanes;
  const laneAt = (h: number): number => lanes.findIndex((l) => h >= l.lo && h <= l.hi);
  it("starts on the lowest lane, goes up lane by lane to the last and stays there", () => {
    let at = padKey("ArrowUp", lanes, null)!;
    expect(laneAt(at.height)).toBe(0);
    for (let i = 1; i < lanes.length; i++) {
      at = padKey("ArrowUp", lanes, at)!;
      expect(laneAt(at.height)).toBe(i);
    }
    expect(padKey("ArrowUp", lanes, at)).toEqual(at);
    expect(laneAt(padKey("ArrowDown", lanes, at)!.height)).toBe(lanes.length - 2);
    expect(laneAt(padKey("Home", lanes, at)!.height)).toBe(0);
    expect(padKey("End", lanes, null)!.height).toBe(at.height);
  });
  it("left and right move the expression inside 0 and 1; another key is not the pad's", () => {
    const at = { height: 0.5, expression: 0.98 };
    expect(padKey("ArrowRight", lanes, at)).toEqual({ height: 0.5, expression: 1 });
    expect(padKey("ArrowLeft", lanes, at)!.expression).toBeCloseTo(0.93);
    expect(padKey("Tab", lanes, at)).toBeNull();
  });
});
