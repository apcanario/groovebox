/** S2 slice a: the draw. A vibe opens a fresh take (key, bpm, chords, layer seeds); what makes the vibe stays its own. */
import { describe, expect, it } from "vitest";
import { validateSong, type Song } from "../engine/song.ts";
import { MOOD_TABLE, NOTE_NAMES, SCALES } from "./scales.ts";
import { createRng } from "./random.ts";
import { STYLES, STYLE_IDS, drawVibe, rollVibe, styleSong, vibeBpmRange, vibeProgressions, vibeSong } from "./styles.ts";

const SEEDS = Array.from({ length: 20 }, (_, i) => 1000 + i * 7919);

/** What a draw changes: key, bpm, each section's chords and both layer seeds. */
const take = (s: Song): string =>
  JSON.stringify([s.key, s.bpm, s.sections.map((x) => [x.chords, x.layer1.gen.seed, x.layer2.gen.seed])]);

const draw = (id: string, seed: number): Song => {
  const s = drawVibe(id, seed);
  if (!s) throw new Error(`no draw for ${id}`);
  return s;
};

describe("S2 draw", () => {
  it("covers the 25 vibes", () => {
    expect(STYLE_IDS.length).toBe(25);
  });

  it("is null for an unknown vibe", () => {
    expect(drawVibe("nope", 1)).toBeNull();
  });

  for (const id of STYLE_IDS) {
    describe(id, () => {
      const def = STYLES[id];
      const fixed = styleSong(id, def);
      const songs = SEEDS.map((seed) => draw(id, seed));

      it("20 seeds give at least 15 different songs", () => {
        expect(new Set(songs.map(take)).size).toBeGreaterThanOrEqual(15);
      });

      it("the same seed gives the same song", () => {
        for (const seed of SEEDS.slice(0, 5)) expect(draw(id, seed)).toEqual(draw(id, seed));
      });

      it("every drawn song validates and keeps what makes the vibe", () => {
        const [lo, hi] = vibeBpmRange(def);
        const degrees = SCALES[MOOD_TABLE[def.mood].scale].length;
        for (const s of songs) {
          expect(validateSong(s)).toEqual([]);
          expect(NOTE_NAMES).toContain(s.key);
          expect(Number.isInteger(s.bpm)).toBe(true);
          expect(s.bpm).toBeGreaterThanOrEqual(lo);
          expect(s.bpm).toBeLessThanOrEqual(hi);
          expect(s.mood).toBe(fixed.mood);
          expect(s.style).toBe(id);
          expect(s.patches).toEqual(fixed.patches);
          expect(s.fx).toEqual(fixed.fx);
          expect(s.mix).toEqual(fixed.mix);
          expect(s.leadVersion).toBe(fixed.leadVersion);
          s.sections.forEach((sec, i) => {
            const f = fixed.sections[i];
            expect(sec.name).toBe(f.name);
            expect(sec.on).toEqual(f.on);
            expect(sec.drums).toEqual(f.drums);
            expect(sec.bass).toEqual(f.bass);
            expect(sec.synth).toEqual(f.synth);
            for (const l of ["layer1", "layer2"] as const) {
              const { seed: _a, ...gen } = sec[l].gen;
              const { seed: _b, ...fgen } = f[l].gen;
              expect(gen).toEqual(fgen);
              expect(sec[l].mode).toBe(f[l].mode);
              expect(sec[l].arp).toEqual(f[l].arp);
              expect(sec[l].pad).toEqual(f[l].pad);
              expect(sec[l].drone).toEqual(f[l].drone);
            }
            for (const c of sec.chords) {
              expect(Number.isInteger(c.degree)).toBe(true);
              expect(c.degree).toBeGreaterThanOrEqual(0);
              expect(c.degree).toBeLessThan(degrees);
            }
          });
        }
      });

      it("sections that share chords in the file share the drawn ones", () => {
        const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
        for (const s of songs)
          for (let i = 0; i < 4; i++)
            for (let j = i + 1; j < 4; j++)
              if (same(def.sections[i].chords, def.sections[j].chords)) expect(s.sections[i].chords).toEqual(s.sections[j].chords);
      });

      it("the layer seeds differ from the fixed song's", () => {
        expect(songs.some((s) => s.sections[0].layer1.gen.seed !== fixed.sections[0].layer1.gen.seed)).toBe(true);
      });

      if (vibeProgressions(id, def).length)
        it("draws chords other than the file's on some seeds", () => {
          const own = JSON.stringify(fixed.sections.map((s) => s.chords));
          expect(songs.some((s) => JSON.stringify(s.sections.map((x) => x.chords)) !== own)).toBe(true);
        });
      else
        it("keeps its own chords (no progression of its mood)", () => {
          for (const s of songs) expect(s.sections.map((x) => x.chords)).toEqual(fixed.sections.map((x) => x.chords));
        });
    });
  }

  it("styleSong and vibeSong still return the file's song", () => {
    for (const id of STYLE_IDS) expect(vibeSong(id)).toEqual(styleSong(id, STYLES[id]));
  });

  it("lists the vibes with no progression of their mood: none, so every vibe draws chords other than the file's", () => {
    const none = STYLE_IDS.filter((id) => !vibeProgressions(id, STYLES[id]).length);
    console.log(`S2: vibes with no progression of their mood: ${none.join(", ") || "none"}`);
    expect(none).toEqual([]);
  });

  // S2 slice c: the scripts' functions keep what they returned before the row.
  it("styleSong is the fixed song: two calls agree, and no draw of any seed is it", () => {
    for (const id of STYLE_IDS) {
      const fixed = styleSong(id, STYLES[id]);
      expect(styleSong(id, STYLES[id])).toEqual(fixed);
      for (const seed of SEEDS.slice(0, 5)) expect(draw(id, seed)).not.toEqual(fixed);
    }
  });

  it("rollVibe still rolls key and bpm only, on the fixed song", () => {
    for (const id of STYLE_IDS) {
      const fixed = styleSong(id, STYLES[id]);
      const [lo, hi] = vibeBpmRange(STYLES[id]);
      for (const seed of SEEDS.slice(0, 5)) {
        const s = rollVibe(id, createRng(seed))!;
        expect(s).toEqual(rollVibe(id, createRng(seed)));
        expect({ ...s, key: fixed.key, bpm: fixed.bpm }).toEqual(fixed);
        expect(NOTE_NAMES).toContain(s.key);
        expect(s.bpm).toBeGreaterThanOrEqual(lo);
        expect(s.bpm).toBeLessThanOrEqual(hi);
      }
    }
  });
});
