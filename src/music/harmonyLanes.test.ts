import { describe, expect, it } from "vitest";
import { chordAt, STEPS_PER_BAR } from "../engine/sequencer.ts";
import { cloneSong, defaultSong, type Song } from "../engine/song.ts";
import { STYLE_IDS, vibeSong } from "./styles.ts";
import { PROGRESSIONS, PROGRESSION_IDS, progressionChords } from "./progressions.ts";
import { scalePitchClasses } from "./scales.ts";
import { harmonyLanes, laneBands, LANE_LIFT, LANE_SPAN, WIDE_TONES, WIDE_WEIGHT } from "./harmony.ts";

/**
 * F5 slice c (spec 10.4, Done-when "wide lanes at least 48 px tall on every size"): the shortest pad of the sizes
 * the shots walks hold to the rule is the tablet portrait panel at 600 x 960, 267 px of lanes (measured, slice c).
 * Phones under Pedro's floor (a Samsung S25+ class screen; 360 x 640) are not held to it.
 */
const SHORTEST_PAD_PX = 267;
const pc = (m: number) => ((m % 12) + 12) % 12;
const loopSteps = (song: Song, s: number) => song.sections[s].chords.reduce((a, c) => a + Math.round(c.bars * STEPS_PER_BAR), 0);

/** Every chord every vibe plays, and every progression of the library in a song of its mood. */
function* everyChord(): Generator<{ where: string; chord: { notes: number[]; tones: number[] }; scale: number[] }> {
  const songs: [string, Song][] = [["default", defaultSong()]];
  for (const id of STYLE_IDS) songs.push([id, vibeSong(id)!]);
  for (const pid of PROGRESSION_IDS) {
    const p = PROGRESSIONS[pid];
    const base = songs.find(([, s]) => s.mood === p.mood)?.[1];
    if (!base) continue;
    const s = cloneSong(base);
    s.sections[0].chords = progressionChords(p);
    songs.push([`progression ${pid}`, s]);
  }
  for (const [where, s] of songs) {
    const scale = scalePitchClasses(s.key, s.mood);
    for (let si = 0; si < s.sections.length; si++)
      for (let step = 0; step < loopSteps(s, si); step += 4) {
        const { chord } = chordAt(s, s.sections[si], step);
        yield { where: `${where} s${si} step ${step}`, chord: chord as { notes: number[]; tones: number[] }, scale };
      }
  }
}

describe("F5 slice c: the lane span and the cap on wide lanes", () => {
  it("an octave root to root; wide lanes are the triad's tones only, every lane in the scale or a chord tone", () => {
    let n = 0;
    for (const { where, chord, scale } of everyChord()) {
      const lanes = harmonyLanes(chord, scale);
      expect(lanes[0].midi, where).toBe(chord.notes[0] + LANE_LIFT); // G7: the root an octave over the voicing
      expect(lanes[lanes.length - 1].midi - lanes[0].midi, where).toBe(LANE_SPAN);
      const wide = lanes.filter((l) => l.wide);
      expect(wide.length, where).toBeLessThanOrEqual(WIDE_TONES + 1);
      for (const l of lanes) {
        expect(scale.includes(pc(l.midi)) || chord.tones.includes(pc(l.midi)), where).toBe(true);
        const ti = chord.tones.indexOf(pc(l.midi));
        expect(l.wide, where).toBe(ti >= 0 && ti < WIDE_TONES);
      }
      for (const t of chord.tones.slice(0, WIDE_TONES)) expect(wide.some((l) => pc(l.midi) === t), where).toBe(true);
      n++;
    }
    expect(n).toBeGreaterThan(100);
  });

  it(`every wide lane is at least 48 px on a ${SHORTEST_PAD_PX} px pad, for every chord of every vibe and progression`, () => {
    let worst = Infinity;
    let at = "";
    for (const { where, chord, scale } of everyChord()) {
      const lanes = harmonyLanes(chord, scale);
      const bands = laneBands(lanes);
      for (let i = 0; i < lanes.length; i++)
        if (lanes[i].wide && (bands[i].hi - bands[i].lo) * SHORTEST_PAD_PX < worst) {
          worst = (bands[i].hi - bands[i].lo) * SHORTEST_PAD_PX;
          at = where;
        }
    }
    expect(worst, `shortest wide lane ${worst.toFixed(1)} px at ${at}`).toBeGreaterThanOrEqual(48);
  });

  it("bands: wide lanes WIDE_WEIGHT times a thin one, filling 0..1", () => {
    const lanes = harmonyLanes({ notes: [57, 60, 64], tones: [9, 0, 4] }, [9, 11, 0, 2, 4, 5, 7]);
    expect(lanes.map((l) => l.midi)).toEqual([69, 71, 72, 74, 76, 77, 79, 81]); // G7: A4 to A5
    expect(lanes.map((l) => l.wide)).toEqual([true, false, true, false, true, false, false, true]);
    const b = laneBands(lanes);
    expect(b[0].lo).toBe(0);
    expect(b[b.length - 1].hi).toBeCloseTo(1, 12);
    expect((b[0].hi - b[0].lo) / (b[1].hi - b[1].lo)).toBeCloseTo(WIDE_WEIGHT, 9);
    // a 7th is a thin lane with its role
    const seventh = harmonyLanes({ notes: [57, 60, 64, 67], tones: [9, 0, 4, 7] }, [9, 11, 0, 2, 4, 5, 7]);
    const g = seventh.find((l) => l.midi === 79)!;
    expect(g.wide).toBe(false);
    expect(g.role).toBe("7th");
  });
});
