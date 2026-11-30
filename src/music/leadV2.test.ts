/**
 * F3 slice c (spec 10.3): Hook, Phrase, Roll and Drift on the new planner (lead version 2), generic profiles. Rhythm
 * first, strong onsets on chord tones, bounded leaps, a phrase ending, one change at a time under Lock, every knob of
 * spec 8.5 audible. Pulse is the same in both versions.
 */
import { describe, expect, it } from "vitest";
import { buildChord } from "./chords.ts";
import { LEAD_SHAPES, PHRASE_BARS, nextSeed, type LeadParams } from "./lead.ts";
import { MAX_LEAP, OCTAVE, leadKnobs, lineDiff, type Line } from "./leadKit.ts";
import { GENERIC_PROFILES, LEAD_VERSION, changeLoops, leadProfile, plannedBars, type PlannedStyle } from "./leadPlanned.ts";
import { PRINT_BASE, playLead, type Playback, type PlayedNote } from "./leadPrint.ts";
import { Lead } from "./leadStyles.ts";
import { MOODS, inScale, scalePitchClasses } from "./scales.ts";
import { STYLE_IDS, STYLES, TOP_IDS, vibeSong } from "./styles.ts";
import { Sequencer } from "../engine/sequencer.ts";
import { serializeSong, parseSong, validateSong } from "../engine/song.ts";

const PLANNED: PlannedStyle[] = ["hook", "phrase", "roll", "drift"];
const BASE: LeadParams = { ...PRINT_BASE, variation: 0.5 };
/** One chord per bar, four bars: a 4-bar phrase sits on the same chords every loop. */
const SONG: Playback = { key: "A", mood: "house", degrees: [0, 5, 3, 4] };
const SEEDS = [1, 77, 1234, 90210];
const V2 = { version: 2 };
const play = (p: LeadParams, bars: number, song: Playback = SONG, vibe?: string): PlayedNote[] => playLead(p, bars, song, { ...V2, vibe });
const full = (ns: PlayedNote[]): string =>
  ns.map((n) => `${n.at}:${n.midi}:${n.vel.toFixed(4)}:${n.len.toFixed(4)}:${n.accent ?? ""}:${n.repeat ?? ""}:${n.glideFrom ?? ""}`).join(" ");
const chordOf = (song: Playback, at: number) => buildChord(song.key, song.mood, song.degrees[Math.floor(at / 16) % song.degrees.length]);
const pc = (m: number) => ((m % 12) + 12) % 12;

/** The notes of loop `l` of a phrase `steps` long, as a Line (onsets relative to the phrase's top). */
function loopLine(ns: PlayedNote[], steps: number, l: number): Line {
  return { steps, notes: ns.filter((n) => Math.floor(n.at / steps) === l).map((n) => ({ at: n.at % steps, len: Math.round(n.len), accent: false, midi: n.midi })) };
}

const KNOBS: [keyof LeadParams, unknown, unknown][] = [
  ["density", 0, 1],
  ["lock", 0, 1],
  ["shape", LEAD_SHAPES[0], LEAD_SHAPES[LEAD_SHAPES.length - 1]],
  ["range", 0, 1],
  ["register", 0, 1],
  ["tension", 0, 1],
  ["noteLength", 0, 1],
  ["phrase", PHRASE_BARS[0], PHRASE_BARS[PHRASE_BARS.length - 1]],
  ["variation", 0, 1],
  ["repeats", 0, 1],
  ["slide", 0, 1],
  ["accent", 0, 1],
];

describe("lead version 2 (F3, spec 10.3)", () => {
  for (const style of PLANNED) {
    describe(style, () => {
      const p: LeadParams = { ...BASE, style };
      const steps = 16 * plannedBars(leadKnobs(p));
      // Chords that come round with the phrase, so every loop sits on the same chords.
      const LOOP: Playback = { ...SONG, degrees: SONG.degrees.slice(0, steps / 16) };

      it("the same seed gives the same notes; another seed, other notes", () => {
        for (const seed of SEEDS) expect(full(play({ ...p, seed }, 32))).toEqual(full(play({ ...p, seed }, 32)));
        expect(full(play({ ...p, seed: 5 }, 16))).not.toEqual(full(play({ ...p, seed: 6 }, 16)));
      });

      it("plays other notes than the old planner", () => {
        for (const seed of SEEDS) expect(full(play({ ...p, seed }, 16))).not.toEqual(full(playLead({ ...p, seed }, 16, SONG)));
      });

      it("is always in key, for every mood, tension, range and register", () => {
        for (const mood of MOODS)
          for (const seed of SEEDS)
            for (const [tension, range, register] of [
              [0, 0, 0],
              [0.5, 0.5, 0.5],
              [1, 1, 1],
              [1, 0, 1],
            ]) {
              const q = { ...p, seed, tension, range, register, lock: 0.3, slide: 0.6, repeats: 0.5 };
              for (const n of play(q, 32, { key: "C#", mood, degrees: [0, 3, 6, 2, 5, 1, 4] })) {
                expect(inScale(n.midi, "C#", mood)).toBe(true);
                if (n.glideFrom !== undefined) expect(inScale(n.glideFrom, "C#", mood)).toBe(true);
              }
            }
      });

      it("at Tension 0, strong onsets take a tone of the chord sounding then; the phrase ends on its root, third or fifth", () => {
        for (const seed of SEEDS) {
          const ns = play({ ...p, seed, tension: 0, lock: 1 }, 2 * steps / 16);
          const line = loopLine(ns, steps, 0);
          const ats = line.notes.map((n) => n.at);
          line.notes.forEach((n, i) => {
            const bar = Math.floor(n.at / 16);
            const strong = n.at % 4 === 0 || i === 0 || Math.floor(ats[i - 1] / 16) !== bar || i === ats.length - 1 || Math.floor(ats[i + 1] / 16) !== bar;
            if (strong) expect(chordOf(SONG, n.at).tones, `seed ${seed} at ${n.at}`).toContain(pc(n.midi));
          });
          const last = line.notes[line.notes.length - 1];
          expect(chordOf(SONG, last.at).tones.slice(0, 3)).toContain(pc(last.midi));
        }
      });

      it("moves a fifth at most (an octave where the profile allows one)", () => {
        for (const seed of SEEDS)
          for (const tension of [0, 0.35, 1]) {
            const line = loopLine(play({ ...p, seed, tension, lock: 1 }, steps / 16), steps, 0);
            for (let i = 1; i < line.notes.length; i++) {
              const d = Math.abs(line.notes[i].midi - line.notes[i - 1].midi);
              expect(d <= MAX_LEAP || (GENERIC_PROFILES[style].octave && d === OCTAVE), `seed ${seed} move ${d}`).toBe(true);
            }
          }
      });

      it("a phrase ends: rest follows its last note before the phrase comes round", () => {
        for (const seed of SEEDS) {
          const line = loopLine(play({ ...p, seed, lock: 1, slide: 0 }, steps / 16), steps, 0);
          const last = line.notes[line.notes.length - 1];
          expect(last.at + last.len, `seed ${seed}`).toBeLessThan(steps);
        }
      });

      it("loops unchanged when Lock is frozen", () => {
        for (const seed of SEEDS) {
          const ns = play({ ...p, seed, lock: 1 }, (4 * steps) / 16, LOOP);
          const first = full(ns.filter((n) => n.at < steps).map((n) => ({ ...n, glideFrom: undefined })));
          for (let l = 1; l < 4; l++)
            expect(full(ns.filter((n) => Math.floor(n.at / steps) === l).map((n) => ({ ...n, at: n.at % steps, glideFrom: undefined }))), `seed ${seed} loop ${l}`).toEqual(first);
        }
      });

      it("over chords that take longer than a phrase, each run of chords keeps its own line, frozen", () => {
        const long: Playback = { ...SONG, degrees: [0, 5, 3, 4, 2, 6, 1, 0].slice(0, (2 * steps) / 16) };
        for (const seed of SEEDS) {
          const ns = play({ ...p, seed, lock: 1, slide: 0 }, (4 * steps) / 16, long);
          const at = (l: number) => full(ns.filter((n) => Math.floor(n.at / steps) === l).map((n) => ({ ...n, at: n.at % steps })));
          expect(at(2), `seed ${seed}`).toEqual(at(0));
          expect(at(3), `seed ${seed}`).toEqual(at(1));
        }
      });

      it("under Lock, one loop differs from the one before by at most one note, onset or ending", () => {
        let changed = 0;
        for (const seed of [...SEEDS, 3, 4, 5, 6]) {
          const ns = play({ ...p, seed, lock: 0.5, slide: 0, repeats: 0 }, (6 * steps) / 16, LOOP);
          for (let l = 1; l < 6; l++) {
            const d = lineDiff(loopLine(ns, steps, l - 1), loopLine(ns, steps, l));
            const total = d.notes + d.onsets + d.ending;
            // A split onset counts as one onset added; a dropped one as one removed.
            expect(total, `seed ${seed} loop ${l}`).toBeLessThanOrEqual(1);
            changed += total;
          }
        }
        expect(changed).toBeGreaterThan(0);
      });

      it("at Lock 0, exactly one note, onset or ending changes at every change point, nothing between (F3 review S2)", () => {
        const every = changeLoops(GENERIC_PROFILES[style], steps / 16);
        const loops = 1 + 4 * every;
        for (const seed of [...SEEDS, 3, 4, 5, 6]) {
          const ns = play({ ...p, seed, lock: 0, slide: 0, repeats: 0 }, (loops * steps) / 16, LOOP);
          let points = 0;
          for (let l = 1; l < loops; l++) {
            const d = lineDiff(loopLine(ns, steps, l - 1), loopLine(ns, steps, l));
            const total = d.notes + d.onsets + d.ending;
            expect(total, `seed ${seed} loop ${l}`).toBe(l % every === 0 ? 1 : 0);
            points += total;
          }
          expect(points, `seed ${seed}`).toBe(4);
        }
      });

      it("over chords twice the phrase at Lock 0, each run of chords changes at its own change points (F3 review S1)", () => {
        const long: Playback = { ...SONG, degrees: [0, 5, 3, 4, 2, 6, 1, 0].slice(0, (2 * steps) / 16) };
        const every = changeLoops(GENERIC_PROFILES[style], steps / 16);
        const visits = 1 + 4 * every;
        for (const seed of [...SEEDS, 3, 4]) {
          const ns = play({ ...p, seed, lock: 0, slide: 0, repeats: 0 }, (2 * visits * steps) / 16, long);
          const perRun = [0, 0];
          // Loop l plays run l % 2 on its visit l / 2; it is compared with that run's visit before.
          for (let l = 2; l < 2 * visits; l++) {
            const d = lineDiff(loopLine(ns, steps, l - 2), loopLine(ns, steps, l));
            const total = d.notes + d.onsets + d.ending;
            expect(total, `seed ${seed} loop ${l}`).toBe(Math.floor(l / 2) % every === 0 ? 1 : 0);
            perRun[l % 2] += total;
          }
          expect(perRun, `seed ${seed}`).toEqual([4, 4]);
        }
      });

      it("New idea redraws the phrase", () => {
        for (const seed of SEEDS) expect(full(play({ ...p, seed: nextSeed(seed), lock: 1 }, steps / 16))).not.toEqual(full(play({ ...p, seed, lock: 1 }, steps / 16)));
      });

      it("plays with varied velocity", () => {
        for (const seed of SEEDS) expect(new Set(play({ ...p, seed, accent: 0 }, 16).map((n) => n.vel.toFixed(3))).size).toBeGreaterThan(1);
      });

      for (const [key, min, max] of KNOBS)
        it(`${key === "density" ? "Busy" : key}: its minimum and maximum give different notes (spec 8.5)`, () => {
          for (const seed of SEEDS) expect(full(play({ ...p, seed, [key]: min }, 32)), `seed ${seed}`).not.toEqual(full(play({ ...p, seed, [key]: max }, 32)));
        });

      it("clones play the same notes from where they were copied", () => {
        const lead = new Lead(42, 0, V2);
        const scale = scalePitchClasses("A", "house");
        const tones = (i: number) => chordOf(SONG, i).tones;
        const ctx = (i: number) => ({ chordTones: tones(i), scale, ahead: (d: number) => tones(i + d) });
        const q = { ...p, seed: 42, lock: 0.2 };
        for (let i = 0; i < 40; i++) lead.step(i % 16, q, ctx(i));
        const copy = lead.clone();
        for (let i = 40; i < 200; i++) expect(copy.step(i % 16, q, ctx(i))).toEqual(lead.step(i % 16, q, ctx(i)));
      });

      it("rewound (a section entered again), plays the phrase as Lock left it, from its top", () => {
        const scale = scalePitchClasses("A", "house");
        const tones = (i: number) => chordOf(LOOP, i).tones;
        const ctx = (i: number) => ({ chordTones: tones(i), scale, ahead: (d: number) => tones(i + d) });
        const q = { ...p, seed: 11, lock: 0 };
        const lead = new Lead(11, 0, V2);
        const phrase = (from: number) => Array.from({ length: steps }, (_, i) => lead.step(i % 16, q, ctx(from + i)));
        phrase(0);
        const last = phrase(steps);
        lead.rewind();
        expect(phrase(0)).toEqual(last);
      });

      it("stays on the chords when the chords under a phrase change mid-phrase", () => {
        const lead = new Lead(9, 0, V2);
        const scale = scalePitchClasses("A", "house");
        // Planned over i throughout; from bar 2 the chord is iv, unannounced.
        const i0 = buildChord("A", "house", 0).tones;
        const iv = buildChord("A", "house", 3).tones;
        for (let i = 0; i < steps; i++) {
          const now = i >= 32 ? iv : i0;
          const e = lead.step(i % 16, { ...p, seed: 9, tension: 0 }, { chordTones: now, scale, ahead: () => i0 });
          if (e && i % 4 === 0) expect(now).toContain(pc(e.midi));
          if (e) expect(scale).toContain(pc(e.midi));
        }
      });
    });
  }

  it("Pulse plays the same notes in both versions", () => {
    for (const seed of SEEDS) {
      const p = { ...BASE, style: "pulse" as const, seed, lock: 0.4, accent: 0.3, slide: 0.3 };
      expect(full(play(p, 32))).toEqual(full(playLead(p, 32, SONG)));
    }
  });

  it("every vibe falls back to a generic profile for each planned style, with its own cells where it has them", () => {
    for (const style of PLANNED) {
      expect(leadProfile(undefined, style)).toBe(GENERIC_PROFILES[style]);
      expect(leadProfile("tropicalHouse", style)).toBe(GENERIC_PROFILES[style]);
    }
    expect(leadProfile("deepHouse", "hook").cells.every((c) => c.vibes.includes("deepHouse"))).toBe(true);
    expect(leadProfile("ambient", "drift").cells.every((c) => c.vibes.includes("ambient"))).toBe(true);
  });
});

describe("leadVersion on the song (spec 10.3)", () => {
  it("a top vibe's new jam stores the new version; the other vibes store none (spec 10.2)", () => {
    for (const id of STYLE_IDS) {
      const s = vibeSong(id)!;
      expect(s.leadVersion, id).toBe(TOP_IDS.includes(id) ? LEAD_VERSION : undefined);
      expect(validateSong(s), id).toEqual([]);
    }
  });

  it("survives a save and a load; an unknown version is refused", () => {
    const s = vibeSong("deepHouse")!;
    expect(parseSong(serializeSong(s)).leadVersion).toBe(LEAD_VERSION);
    expect(LEAD_VERSION).toBe(3);
    // A jam saved under F3 keeps its version 2 through a save and a load (F4).
    expect(parseSong(serializeSong({ ...s, leadVersion: 2 })).leadVersion).toBe(2);
    expect(validateSong({ ...s, leadVersion: 5 })).toContain("leadVersion: one of 1, 2, 3, 4");
    expect(validateSong({ ...s, leadVersion: "2" })).toContain("leadVersion: one of 1, 2, 3, 4");
  });

  it("every vibe plays a lead in every planned style on the new planner, in the engine", () => {
    for (const id of STYLE_IDS)
      for (const style of PLANNED) {
        const song = { ...vibeSong(id)!, leadVersion: 2 as const };
        const g = song.sections[STYLES[id].start ?? 1] ?? song.sections[0];
        g.on.layer1 = true;
        g.layer1.mode = "generative";
        g.layer1.gen = { ...g.layer1.gen, style };
        const seq = new Sequencer(song);
        seq.switchSection(song.sections.indexOf(g));
        seq.start();
        const scale = scalePitchClasses(song.key, song.mood);
        let notes = 0;
        for (let i = 0; i < 16 * 16; i++)
          for (const e of seq.next().events)
            if (e.inst === "layer1" && e.mode === "generative") {
              notes++;
              expect(scale, `${id} ${style}`).toContain(pc(e.notes[0]));
            }
        expect(notes, `${id} ${style}`).toBeGreaterThan(0);
      }
  });
});
