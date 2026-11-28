/** F3: the five measures of spec 10.3 on hand-made phrases. */
import { describe, expect, it } from "vitest";
import { measurePhrase, scaleHeight, type MeasureContext, type MeasuredNote } from "./leadMeasure.ts";

const A_MINOR = [9, 11, 0, 2, 4, 5, 7];
const AM = [9, 0, 4];
const ctx = (steps: number, chord: number[] = AM): MeasureContext => ({ steps, scale: A_MINOR, chordAt: () => chord });
const n = (at: number, midi: number, len = 1): MeasuredNote => ({ at, midi, len });

describe("leadMeasure (F3, spec 10.3)", () => {
  it("scale height counts scale steps, across octaves and outside the scale", () => {
    expect(scaleHeight(69, A_MINOR) - scaleHeight(57, A_MINOR)).toBe(7); // A4 to A3: an octave
    expect(scaleHeight(72, A_MINOR) - scaleHeight(71, A_MINOR)).toBe(1); // B to C
    expect(scaleHeight(70, A_MINOR)).toBe(scaleHeight(71, A_MINOR) - 0.5); // A#: half way to B
  });

  it("steps: share of pitch changes that are one scale step; repeats are not moves", () => {
    // A B C C E: moves A-B step, B-C step, C-E leap (two steps); C-C is not a move.
    const m = measurePhrase([n(0, 69), n(4, 71), n(8, 72), n(10, 72), n(12, 76)], ctx(16));
    expect(m.steps).toBeCloseTo(2 / 3);
    expect(measurePhrase([n(0, 69), n(4, 69)], ctx(16)).steps).toBeNull();
  });

  it("chord tones: beats and each bar's first and last onset are strong", () => {
    // Onsets 1 (first, B: not a chord tone), 4 (beat, A), 6 (weak, D), 9 (last, E).
    const m = measurePhrase([n(1, 71), n(4, 69), n(6, 74), n(9, 76)], ctx(16));
    expect(m.chordTones).toBeCloseTo(2 / 3);
    // The chord changes: bar 2 is F: E misses it, C does not.
    const two: MeasureContext = { steps: 32, scale: A_MINOR, chordAt: (s) => (s < 16 ? AM : [5, 9, 0]) };
    expect(measurePhrase([n(0, 69), n(16, 76), n(20, 72)], two).chordTones).toBeCloseTo(2 / 3);
    expect(measurePhrase([], ctx(16)).chordTones).toBeNull();
  });

  it("bar reuse: share of later bars with the first bar's onsets, whatever their pitches", () => {
    const notes = [n(0, 69), n(6, 72), n(16, 76), n(22, 74), n(32, 69), n(48, 69), n(54, 72)];
    expect(measurePhrase(notes, ctx(64)).barReuse).toBeCloseTo(2 / 3);
    expect(measurePhrase([n(0, 69)], ctx(16)).barReuse).toBeNull();
  });

  it("range in scale steps", () => {
    expect(measurePhrase([n(0, 69), n(4, 76), n(8, 72)], ctx(16)).range).toBe(4);
    expect(measurePhrase([n(0, 69)], ctx(16)).range).toBe(0);
  });

  it("rest: the share of the phrase no note covers; overlaps count once, the phrase's end cuts a note", () => {
    expect(measurePhrase([n(0, 69, 4), n(2, 72, 4), n(12, 76, 8)], ctx(16)).rest).toBeCloseTo(6 / 16);
    expect(measurePhrase([], ctx(16)).rest).toBe(1);
    expect(measurePhrase([n(0, 69, 0.8)], ctx(16)).rest).toBeCloseTo(1 - 0.8 / 16);
  });

  it("ignores notes outside the phrase", () => {
    const m = measurePhrase([n(0, 69, 4), n(16, 81, 4)], ctx(16));
    expect(m.range).toBe(0);
    expect(m.rest).toBeCloseTo(12 / 16);
  });
});
