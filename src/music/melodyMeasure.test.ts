/**
 * M1: each melody measure of MELODY-SPEC section 6 on hand-written phrases, the value worked out in a comment.
 * Scale C major throughout (heights: C4 = 5 * 7 = 35, D4 36, E4 37, F4 38, G4 39, A4 40, B4 41, C5 42).
 * Chords: C (C E G) unless a test says otherwise; `chordAt` gives the root first, then the third, then the fifth.
 */
import { describe, expect, it } from "vitest";
import { MELODY_MEASURES, measureMelody, phraseNotes, type MelodyContext } from "./melodyMeasure.ts";
import type { MeasuredNote } from "./leadMeasure.ts";
import measureSrc from "./melodyMeasure.ts?raw";
import auditSrc from "./melodyAudit.ts?raw";

const C_MAJOR = [0, 2, 4, 5, 7, 9, 11];
const C = [0, 4, 7];
const G = [7, 11, 2];
const F = [5, 9, 0];
const C4 = 60, D4 = 62, E4 = 64, F4 = 65, G4 = 67, A4 = 69, B4 = 71, C5 = 72, D5 = 74;

const n = (at: number, midi: number, len = 2): MeasuredNote => ({ at, midi, len });
/** One chord per bar from the list, looped. */
const ctx = (bars: number, unitBars: number, chords: number[][] = [C]): MelodyContext => ({
  steps: 16 * bars,
  unitSteps: 16 * unitBars,
  scale: C_MAJOR,
  chordAt: (step) => chords[Math.floor(step / 16) % chords.length],
});
const m = (notes: MeasuredNote[], c: MelodyContext) => measureMelody(notes, c);

// A one-bar motif: C4 at 0, E4 at 4, D4 at 6, G4 at 8, E4 at 12. Moves: up, down, up, down.
const MOTIF: [number, number][] = [[0, C4], [4, E4], [6, D4], [8, G4], [12, E4]];
const unit = (u: number, shift = 0) => MOTIF.map(([at, p]) => n(16 * u + at, p + shift));

describe("motifRhythm and motifShape", () => {
  it("a phrase that restates its first unit a step higher reads 1 and 1", () => {
    // Four 1-bar units; units 2 to 4 are the motif one scale step up (each pitch to the next C major note).
    const up: Record<number, number> = { [C4]: D4, [E4]: F4, [D4]: E4, [G4]: A4 };
    const step = (u: number) => MOTIF.map(([at, p]) => n(16 * u + at, up[p]));
    const r = m([...unit(0), ...step(1), ...step(2), ...step(3)], ctx(4, 1));
    // Rhythm: every later unit has positions {0,4,6,8,12}, the first's: 5/5 = 1 each, mean 1.
    expect(r.motifRhythm).toBe(1);
    // Shape: positions 4,6,8,12 (0 left out): up, down, up, down in every unit: 4/4 = 1.
    expect(r.motifShape).toBe(1);
  });

  it("a phrase whose later units reverse every move reads motifShape 0", () => {
    // The motif moves up, down, up, down; unit 2 = G4, E4, F4, D4, E4 moves down, up, down, up, on the same
    // positions, so motifRhythm 1.
    const rev: [number, number][] = [[0, G4], [4, E4], [6, F4], [8, D4], [12, E4]];
    const r = m([...unit(0), ...rev.map(([at, p]) => n(16 + at, p))], ctx(2, 1));
    expect(r.motifRhythm).toBe(1);
    // Shape: 0 of 4 positions move the first unit's way: 0.
    expect(r.motifShape).toBe(0);
  });

  it("partial overlap: rhythm is shared over union, shape over shared positions", () => {
    // Unit 1 onsets at 0, 4, 10, 12: C4, D4, C4, E4. Shared with the motif {0,4,12}; union {0,4,6,8,10,12}:
    // rhythm 3/6 = 0.5. Shape over 4 and 12: at 4 unit 1 goes C4 -> D4 up (motif up, same); at 12 C4 -> E4 up
    // (motif G4 -> E4 down, differs): 1/2 = 0.5.
    const u1 = [n(16, C4), n(20, D4), n(26, C4), n(28, E4)];
    const r = m([...unit(0), ...u1], ctx(2, 1));
    expect(r.motifRhythm).toBe(0.5);
    expect(r.motifShape).toBe(0.5);
  });

  it("two-bar units compare positions inside two bars", () => {
    // Unit length 32: the motif at 0..12 and again at 16..28 is one unit; the second unit (32..63) repeats it.
    // Rhythm 10/10 = 1; shape: 9 positions (all but 0) the same: 1.
    const r = m([...unit(0), ...unit(1), ...unit(2), ...unit(3)], ctx(4, 2));
    expect(r.motifRhythm).toBe(1);
    expect(r.motifShape).toBe(1);
  });

  it("null with one unit; motifShape null where no shared position but the first onsets", () => {
    const one = m(unit(0), ctx(1, 1));
    expect(one.motifRhythm).toBeNull();
    expect(one.motifShape).toBeNull();
    // Two units, unit 1 holds one onset at 0: rhythm 1/5 = 0.2; shape: position 0 is left out, nothing to compare.
    const r = m([...unit(0), n(16, C4)], ctx(2, 1));
    expect(r.motifRhythm).toBeCloseTo(0.2, 10);
    expect(r.motifShape).toBeNull();
  });

  it("a shorter last unit compares only the positions it can hold (a chain)", () => {
    // Steps 24, unit 16: unit 1 is 8 steps (16..23). The motif's positions under 8: {0,4,6}. Unit 1: 16 C4, 20 E4,
    // 22 D4: {0,4,6}: rhythm 3/3 = 1; shape at 4 (up) and 6 (down) both the motif's: 1.
    const r = m([...unit(0), n(16, C4), n(20, E4), n(22, D4)], { ...ctx(1, 1), steps: 24 });
    expect(r.motifRhythm).toBe(1);
    expect(r.motifShape).toBe(1);
  });
});

describe("distinct, direction, peak", () => {
  it("distinct counts MIDI pitches; the same class an octave apart is two", () => {
    // C4 E4 C4 C5: {60, 64, 72} = 3.
    expect(m([n(0, C4), n(4, E4), n(8, C4), n(12, C5)], ctx(1, 1)).distinct).toBe(3);
    expect(m([], ctx(1, 1)).distinct).toBe(0);
  });

  it("direction: last third's mean height minus the first third's, in scale steps", () => {
    // Six notes C4 D4 E4 F4 G4 A4, heights 35..40. Third = 2. First (35+36)/2 = 35.5, last (39+40)/2 = 39.5: +4.
    const rise = [C4, D4, E4, F4, G4, A4].map((p, i) => n(2 * i, p));
    expect(m(rise, ctx(1, 1)).direction).toBe(4);
    // Reversed: -4.
    const fall = [A4, G4, F4, E4, D4, C4].map((p, i) => n(2 * i, p));
    expect(m(fall, ctx(1, 1)).direction).toBe(-4);
    // Seven notes C4 E4 G4 C5 G4 E4 D4: third = 2. First (35+37)/2 = 36, last (37+36)/2 = 36.5: +0.5.
    const arch = [C4, E4, G4, C5, G4, E4, D4].map((p, i) => n(2 * i, p));
    expect(m(arch, ctx(1, 1)).direction).toBe(0.5);
  });

  it("direction is null with fewer than three notes", () => {
    expect(m([n(0, C4), n(8, G4)], ctx(1, 1)).direction).toBeNull();
  });

  it("peakAt is where the highest note first sounds; peakCount its onsets", () => {
    // Two bars (32 steps): C4 at 0, G4 at 8, C5 at 16, E4 at 20, C5 at 24. Highest C5 first at 16: 16/32 = 0.5;
    // it sounds twice.
    const r = m([n(0, C4), n(8, G4), n(16, C5), n(20, E4), n(24, C5)], ctx(2, 1));
    expect(r.peakAt).toBe(0.5);
    expect(r.peakCount).toBe(2);
  });

  it("peakAt null and peakCount 0 with no note", () => {
    const r = m([], ctx(1, 1));
    expect(r.peakAt).toBeNull();
    expect(r.peakCount).toBe(0);
  });
});

describe("non-chord tones", () => {
  it("a non-chord tone followed by a chord tone one scale step away is resolved; one followed by a leap is not", () => {
    // Over C: D4 at 2 (not C E G) then E4 at 4 (chord tone, height 37 - 36 = 1 step): resolved.
    // F4 at 9 (not a chord tone) then C5 at 12 (chord tone, 42 - 38 = 4 steps, a leap): not resolved.
    // Onsets C4 0, D4 2, E4 4, G4 8, F4 9, C5 12: NCTs D4, F4 -> nctShare 2/6, nctResolved 1/2.
    const r = m([n(0, C4), n(2, D4), n(4, E4), n(8, G4), n(9, F4), n(12, C5)], ctx(1, 1));
    expect(r.nctShare).toBeCloseTo(1 / 3, 10);
    expect(r.nctResolved).toBe(0.5);
    // On the beat: neither 2 nor 9: nctStrong 0.
    expect(r.nctStrong).toBe(0);
  });

  it("a step to another non-chord tone, and a last non-chord tone, are not resolved", () => {
    // Over C: A4 at 0 -> B4 at 4: one scale step (41 - 40 = 1), but B4 is no chord tone, so A4 is unresolved;
    // B4 at 4 -> C5 at 8 (one step, 42 - 41, to the root): resolved; A4 at 12 is the last onset: unresolved.
    // NCTs 3 (A4, B4, A4), resolved 1: 1/3 (2/3 if a step to a non-chord tone counted).
    // On the beat: 0, 4, 12 all are: nctStrong 3/3 = 1.
    const r = m([n(0, A4), n(4, B4), n(8, C5), n(12, A4)], ctx(1, 1));
    expect(r.nctShare).toBe(0.75);
    expect(r.nctResolved).toBeCloseTo(1 / 3, 10);
    expect(r.nctStrong).toBe(1);
  });

  it("an anticipation: the same pitch, a chord tone of the next onset's chord, is resolved", () => {
    // Bar 1 over C, bar 2 over G. B4 at 14 (no tone of C) then B4 at 16 (a tone of G): resolved.
    // Onsets C4 0, E4 8, B4 14, B4 16, D5 20: one NCT (B4 at 14): nctShare 1/5, nctResolved 1, nctStrong 0.
    const r = m([n(0, C4), n(8, E4), n(14, B4), n(16, B4), n(20, D5)], ctx(2, 1, [C, G]));
    expect(r.nctShare).toBeCloseTo(0.2, 10);
    expect(r.nctResolved).toBe(1);
    expect(r.nctStrong).toBe(0);
  });

  it("a non-chord tone on the beat counts as strong", () => {
    // Over C: D4 at 4 (beat) -> C4 at 6 (step down to the root): resolved; A4 at 10 (off) -> G4 at 12: resolved.
    // NCTs 2, strong 1: nctStrong 0.5, nctResolved 1, nctShare 2/5.
    const r = m([n(0, E4), n(4, D4), n(6, C4), n(10, A4), n(12, G4)], ctx(1, 1));
    expect(r.nctStrong).toBe(0.5);
    expect(r.nctResolved).toBe(1);
    expect(r.nctShare).toBeCloseTo(0.4, 10);
  });

  it("nctResolved and nctStrong are null with no non-chord tone; nctShare null with no note", () => {
    const r = m([n(0, C4), n(4, E4), n(8, G4)], ctx(1, 1));
    expect(r.nctShare).toBe(0);
    expect(r.nctResolved).toBeNull();
    expect(r.nctStrong).toBeNull();
    expect(m([], ctx(1, 1)).nctShare).toBeNull();
  });
});

describe("density and syncopation", () => {
  it("density is onsets per bar", () => {
    // Two bars, 5 onsets: 2.5.
    expect(m([n(0, C4), n(4, E4), n(8, G4), n(16, C4), n(24, E4)], ctx(2, 1)).density).toBe(2.5);
    expect(m([], ctx(2, 1)).density).toBe(0);
  });

  it("syncopation: off-beat onsets with no onset on the next beat, over all onsets", () => {
    // One bar: 0 (on), 3 (off; the next beat, 4, has an onset: not), 4 (on), 6 (off; beat 8 empty: counts),
    // 14 (off; the next beat is 16, the phrase's top, which has the onset at 0: not). 1 of 5 = 0.2.
    const r = m([n(0, C4), n(3, E4), n(4, G4), n(6, E4), n(14, D4)], ctx(1, 1));
    expect(r.syncopation).toBeCloseTo(0.2, 10);
    // No onset at 0: 2 (beat 4 empty), 6 (beat 8 empty), 14 (top empty): 3 of 3 = 1.
    expect(m([n(2, C4), n(6, E4), n(14, G4)], ctx(1, 1)).syncopation).toBe(1);
  });

  it("syncopation is null with no note", () => {
    expect(m([], ctx(1, 1)).syncopation).toBeNull();
  });
});

describe("endings", () => {
  it("endLong is the last note's length over the median of the others", () => {
    // Lengths 2, 1, 4, then the last 6. Median of 2, 1, 4 is 2: 6 / 2 = 3.
    expect(m([n(0, C4, 2), n(4, E4, 1), n(8, G4, 4), n(12, C4, 6)], ctx(1, 1)).endLong).toBe(3);
    // Others 2, 4 (even count): median 3, last 3: 1.
    expect(m([n(0, C4, 2), n(4, E4, 4), n(8, G4, 3)], ctx(1, 1)).endLong).toBe(1);
  });

  it("endLong is null with one note", () => {
    expect(m([n(0, C4, 8)], ctx(1, 1)).endLong).toBeNull();
  });

  it("endClosed is 1 on the root of the last note's chord, else 0", () => {
    // Bar 2 over G: last note G4 (root of G): 1; last note B4 (third of G): 0. Null with no note.
    expect(m([n(0, E4), n(20, G4)], ctx(2, 1, [C, G])).endClosed).toBe(1);
    expect(m([n(0, E4), n(20, B4)], ctx(2, 1, [C, G])).endClosed).toBe(0);
    expect(m([], ctx(2, 1)).endClosed).toBeNull();
  });

  it("cadencePair: first half's last onset and the phrase's last differ, and the last is root or third", () => {
    // Four bars over C G F C, unit 1 bar. First half ends before 32: last onset there G4 at 24 (G chord).
    // Last onset E4 at 56 (C chord, its third), differs from G4: 1.
    const chords = [C, G, F, C];
    const base = [n(0, C4), n(8, E4), n(16, D4), n(24, G4), n(32, A4), n(40, F4)];
    expect(m([...base, n(56, E4)], ctx(4, 1, chords)).cadencePair).toBe(1);
    // Last G4 at 56: the same pitch as the open ending: 0.
    expect(m([...base, n(56, G4)], ctx(4, 1, chords)).cadencePair).toBe(0);
    // Last D4 at 56: differs, but D is not C's root or third: 0.
    expect(m([...base, n(56, D4)], ctx(4, 1, chords)).cadencePair).toBe(0);
    // The first half ends on C4 at 24; the phrase ends over C on its root. C4 again: the same pitch, root or not: 0.
    // C5 (the root, another pitch): 1.
    const closed = [n(0, E4), n(8, G4), n(16, D4), n(24, C4), n(32, A4), n(40, F4)];
    expect(m([...closed, n(56, C4)], ctx(4, 1, chords)).cadencePair).toBe(0);
    expect(m([...closed, n(56, C5)], ctx(4, 1, chords)).cadencePair).toBe(1);
    // No onset in the first half: 0.
    expect(m([n(40, F4), n(56, C4)], ctx(4, 1, chords)).cadencePair).toBe(0);
  });

  it("cadencePair is null with one unit", () => {
    // Two bars but a two-bar unit: one unit.
    expect(m([n(0, G4), n(24, C4)], ctx(2, 2)).cadencePair).toBeNull();
    expect(m([n(0, G4), n(24, C4)], ctx(2, 1)).cadencePair).toBe(1);
  });
});

describe("the phrase as the measures see it", () => {
  it("drops notes outside the phrase and keeps the higher of two onsets on one sixteenth", () => {
    const ns = phraseNotes([n(-1, C4), n(0, C4), n(0, G4), n(4, E4), n(16, D4)], 16);
    expect(ns.map((x) => [x.at, x.midi])).toEqual([[0, G4], [4, E4]]);
  });

  it("returns all fourteen measures", () => {
    expect(Object.keys(m(unit(0), ctx(1, 1))).sort()).toEqual([...MELODY_MEASURES].sort());
  });

  it("is pure: no Math.random, no engine or Tone.js import", () => {
    for (const src of [measureSrc, auditSrc]) {
      expect(src).not.toMatch(/Math\.random/);
      expect(src).not.toMatch(/from\s+["'][^"']*(engine|tone)[^"']*["']/i);
    }
  });
});
