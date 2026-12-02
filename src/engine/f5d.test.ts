/** F5 slice d (spec 10.4): Colour, the five-stop strip that moves the song's mood on the bar line. */
import { describe, expect, it } from "vitest";
import { Sequencer, STEPS_PER_BAR, type StepResult } from "./sequencer.ts";
import { cloneSong, defaultSong, parseSong, serializeSong, validateSong, type Song } from "./song.ts";
import { LogWriter } from "./eventlog.ts";
import { STYLES, TOP_IDS, checkStyle, vibeSong } from "../music/styles.ts";
import { MOODS, MOOD_TABLE, scalePitchClasses } from "../music/scales.ts";
import { COLOUR_STOPS, SCALE_BRIGHTNESS, colourMood, colourMoods, songColour, validClamp } from "../music/colour.ts";

const pc = (m: number) => ((m % 12) + 12) % 12;
const song = (id: string): Song => {
  const s = vibeSong(id);
  if (!s) throw new Error(`no vibe ${id}`);
  return s;
};
const notesOf = (r: StepResult): number[] =>
  r.events.flatMap((e) => ("notes" in e && Array.isArray(e.notes) ? (e.notes as number[]) : "note" in e && typeof e.note === "number" ? [e.note] : []));

describe("F5 Colour stops (spec 10.4)", () => {
  it("each stop is the home mood's scale moved darker or brighter by its count, stop 0 the home mood", () => {
    for (const home of MOODS) {
      const moods = colourMoods(home);
      expect(moods).toHaveLength(5);
      expect(moods[2]).toBe(home);
      const rank = SCALE_BRIGHTNESS[MOOD_TABLE[home].scale];
      COLOUR_STOPS.forEach((stop, i) => {
        const m = moods[i];
        const exists = Object.values(SCALE_BRIGHTNESS).includes(rank + stop);
        expect(m !== null, `${home} ${stop}`).toBe(exists);
        if (m) expect(SCALE_BRIGHTNESS[MOOD_TABLE[m].scale]).toBe(rank + stop);
      });
    }
    // House (minor, extended) goes darker to Dark and brighter to Deep, then Major.
    expect(colourMoods("house")).toEqual([null, "dark", "house", "deep", "major"]);
    // Between moods of one rank the home's voicing wins: Deep one darker is House, not Minor.
    expect(colourMood("deep", -1)).toBe("house");
  });

  it("a clamp shuts the stops outside it; stop 0 is always there", () => {
    expect(colourMoods("house", [0, 1])).toEqual([null, null, "house", "deep", null]);
    expect(colourMood("house", -1, [0, 1])).toBeNull();
    expect(validClamp([0, 0])).toBe(true);
    expect(validClamp([1, 2])).toBe(false);
    expect(validClamp([-3, 1])).toBe(false);
    expect(validClamp([0.5, 1])).toBe(false);
  });

  it("every top vibe's style file clamps its colour, the clamp holding 0 and at least one other stop with a mood", () => {
    for (const id of TOP_IDS) {
      const def = STYLES[id];
      expect(checkStyle(def, id), id).toEqual([]);
      expect(validClamp(def.colour), id).toBe(true);
      const live = colourMoods(def.mood, def.colour).filter((m) => m !== null);
      expect(live.length, id).toBeGreaterThanOrEqual(2);
    }
  });
});

describe("F5 Colour in a song", () => {
  it("old songs (no colour) load with their mood, at stop 0", () => {
    for (const s of [defaultSong(), song("deepHouse"), song("melodicTechno")]) {
      const json = serializeSong(s);
      expect(json).not.toContain('"colour"');
      const back = parseSong(json);
      expect(back.mood).toBe(s.mood);
      expect(back.colour).toBeUndefined();
      expect(songColour(back)).toEqual({ home: s.mood, stop: 0 });
    }
  });

  it("a coloured song saves and reloads with its mood and home; a bad colour is refused", () => {
    const seq = new Sequencer(song("twoStep"));
    expect(seq.setColour(1)).toBe(true); // stopped: at once
    expect(seq.song.mood).toBe("deep");
    const back = parseSong(serializeSong(seq.song));
    expect(back.mood).toBe("deep");
    expect(back.colour).toEqual({ home: "house", stop: 1 });
    const bad = cloneSong(seq.song) as Song & { colour: unknown };
    bad.colour = { home: "house", stop: 3 };
    expect(validateSong(bad).some((e) => e.startsWith("colour"))).toBe(true);
    bad.colour = { home: "nope", stop: 1 };
    expect(validateSong(bad).some((e) => e.startsWith("colour"))).toBe(true);
    // Back to stop 0: the song is as an old song again.
    expect(seq.setColour(0)).toBe(true);
    expect(seq.song.mood).toBe("house");
    expect(seq.song.colour).toBeUndefined();
  });

  it("a stop outside the vibe's clamp is refused; a mood picked by hand is the new home", () => {
    const seq = new Sequencer(song("deepTechno")); // dark, clamp [0, 1]
    expect(seq.setColour(-1)).toBe(false);
    expect(seq.setColour(2)).toBe(false);
    expect(seq.setColour(1)).toBe(true);
    expect(seq.song.mood).toBe("minor");
    seq.setKeyMood(seq.song.key, "deep");
    expect(seq.song.colour).toBeUndefined();
    expect(songColour(seq.song)).toEqual({ home: "deep", stop: 0 });
  });
});

describe("F5 Colour lands on the bar line (event log)", () => {
  for (const id of ["twoStep", "deepHouse", "melodicTechno"]) {
    it(`${id}: a stop chosen mid-bar changes nothing until the next bar line, then the scale is the new mood's, root unchanged`, () => {
      const s = song(id);
      const seq = new Sequencer(cloneSong(s));
      seq.start();
      const log = new LogWriter();
      const before: StepResult[] = [];
      for (let i = 0; i < 5; i++) before.push(seq.next());
      const stop = (STYLES[id].colour as [number, number])[1];
      expect(stop).toBeGreaterThan(0);
      const want = colourMood(s.mood, stop, STYLES[id].colour)!;
      expect(want).not.toBe(s.mood);
      log.push(5 / 4, "setColour", [stop]);
      expect(seq.setColour(stop)).toBe(true);
      expect(seq.pending().colour).toBe(stop);
      // The rest of the bar plays the old mood.
      for (let i = 5; i < STEPS_PER_BAR; i++) {
        before.push(seq.next());
        expect(seq.song.mood, `step ${i}`).toBe(s.mood);
      }
      const oldScale = scalePitchClasses(s.key, s.mood);
      for (const r of before) for (const n of notesOf(r)) expect(oldScale).toContain(pc(n));
      // The bar line: the new mood, the key unchanged, the queue empty.
      const after: StepResult[] = [];
      for (let i = 0; i < 2 * STEPS_PER_BAR; i++) after.push(seq.next());
      expect(seq.song.mood).toBe(want);
      expect(seq.song.key).toBe(s.key);
      expect(seq.song.colour).toEqual({ home: s.mood, stop });
      expect(seq.pending().colour).toBeUndefined();
      const newScale = scalePitchClasses(s.key, want);
      const heard = after.flatMap(notesOf);
      expect(heard.length).toBeGreaterThan(0);
      for (const n of heard) expect(newScale).toContain(pc(n));
      // The log holds the one move, at the beat it was made; the change is heard from the bar line (beat 4).
      expect(log.events).toEqual([{ b: 1.25, op: "setColour", a: [stop] }]);
    });
  }

  it("the same stop chosen again before the bar line cancels it", () => {
    const seq = new Sequencer(song("twoStep"));
    seq.start();
    seq.next();
    seq.setColour(1);
    seq.setColour(1);
    for (let i = 0; i < 2 * STEPS_PER_BAR; i++) seq.next();
    expect(seq.song.mood).toBe("house");
  });
});
