/**
 * Row M6 (MELODY-SPEC 5, 6.1, 7, 7.1): version 4's profiles for Progressive, Drum and bass, Breakbeat, Lo-fi and
 * Synthwave, in their style files. As m5Profiles.test.ts: each vibe's lead as the audit plays it (auditLead: its seed,
 * then New idea), first phrase and the phrase after four change points at the style file's Lock, against its `bands4`
 * and the kept spec 10.3 bands (steps, chord tones, range, rest) of its `lead` profile; then the vibe-specific lines
 * of M6's Done-when. docs/reviews/M6-after.md holds the measured tables.
 *
 * A Done-when line version 4 does not meet on a vibe is `it.fails` with its numbers (UNMET below, for Carried), so it
 * goes red once it holds. No band was moved.
 */
import { describe, expect, it } from "vitest";
import { buildChord } from "./chords.ts";
import type { MelodyDef } from "./data.ts";
import { LEAD_SHAPES, PHRASE_BARS, type LeadParams } from "./lead.ts";
import { AUDIT_SEEDS, auditLead } from "./leadAudit.ts";
import { motifFallbacks, resetMotifFallbacks } from "./leadMotif.ts";
import { changeLoops, profileFrom } from "./leadPlanned.ts";
import { playLead, type PlayedNote } from "./leadPrint.ts";
import { phraseBars } from "./leadStyles.ts";
import { measureMelody } from "./melodyMeasure.ts";
import { scalePitchClasses } from "./scales.ts";
import { melodyAudit4, type MelodyPhraseAudit } from "./melodyAudit.ts";
import { outside4 } from "./profiles4.testkit.ts";
import { STYLES } from "./styles.ts";

export const M6_VIBES = ["progressive", "drumAndBass", "breakbeat", "loFi", "synthwave"] as const;

const melodyOf = (id: string): MelodyDef => {
  const m = STYLES[id].melody;
  if (!m || m === "v3") throw new Error(`${id}: no melody block`);
  return m;
};

const everyOf = (id: string) => changeLoops(profileFrom(STYLES[id].lead!), phraseBars(auditLead(id).gen));

/** Lines version 4 does not meet, measured at M6 (docs/reviews/M6-after.md). Each goes red once it holds. */
const UNMET = new Set<string>([
  ...["progressive", "drumAndBass", "breakbeat", "loFi", "synthwave"].flatMap((id) => [`${id}:bands`, `${id}:bands-lock`]),
  // Breakbeat fell back on 2 of 64 seeds at default knobs; 0 since N1 slice a (released).
  // Knobs, on the audit's lead and seeds (its own, 1, 77, 1234), 32 bars. Notes the same at both ends (seeds of 4),
  // N3 slice b (64 seeds, 1 + 7919 i, in brackets): Progressive Shape 4 (64); Drum and bass Variation 1 (12); Breakbeat
  // Shape 2 (35), Variation 4 (45); Lo-fi Tension 1 (6), Variation 2 (49); Synthwave Shape 2 (53), Tension 2 (36) (Hook: its
  // units hold one height, C49b). Released by N3 slice b (`accented` true, docs/reviews/N3.md): Progressive Tension
  // (64: 0 the same) and Drum and bass Tension (64: 0 the same, but Tension 1 falls back on 4 of 64).
  // Progressive's Shape (N2, MELODY-SPEC 5: Shape acts on the anchors only and Free keeps the profile's rise): its ends
  // (rise, free) give the same notes on 4 of 4 seeds by the spec, so 4.10's line cannot hold here until V1 rules on
  // 4.10 (docs/reviews/11e-fable-handoff.md, "From N2"). Rise against Fall differ on 4 of 4 ("Progressive: Shape Rise
  // and Fall give different notes", below).
  "progressive:knob:shape",
  "drumAndBass:knob:variation",
  // Breakbeat Tension released by N1 slice c (its figures before a half bar, with no anticipation in the profile).
  "breakbeat:knob:shape", "breakbeat:knob:variation",
  "loFi:knob:tension", "loFi:knob:variation",
  "synthwave:knob:shape", "synthwave:knob:tension",
  // An end falls back to version 3 (seeds of 4 at the minimum / maximum), after N1 slice a: Range 3 / 0 on
  // Progressive and Drum and bass (C49d); Lo-fi Shape 0 / 1. (Breakbeat Busy 0 / 2, Range 0 / 1 and Register 1 / 1
  // are 0 / 0 since N1 slice a and released; Breakbeat Phrase 0 / 2 is 0 / 0 since N1 slice c and released.)
  "progressive:knob:range", "drumAndBass:knob:range",
  "loFi:knob:shape",
  // Drum and bass: since N1 slice b every one of the 8 seeds holds exactly one leap of a sixth or an octave (0 of 8
  // before: bigLeapBars was not placed, C49g), with spec 10.3's step back (lineBreaks), but the step back is a scale
  // step (2 semitones at most) on 1 of 8 (827372443); on 7 it is a chord tone 3 to 5 semitones away. A scale step on
  // 7 of 8 (all but 214686028) would leave Shape's ends the same on seed 1 (docs/reviews/N1.md, "Slice b"). After the
  // N1 review's fix (unit starts first): still 1 of 8 (827372443); 22 of 64 seeds (23 before the fix).
  "drumAndBass:bigLeap",
  // Lo-fi: direction +2.00 to +3.67 on all 8 seeds (N3) at the style file's Shape valley. The rise comes from restating the
  // motif over the chords under it (IV, V, i, i), not from the anchors (valley over 2 units is flat). No melody-block
  // value turns it (15 tried, at most 2 of 8 negative). N2 (MELODY-SPEC 5): the band is judged at Shape fall and the
  // style file's Shape becomes fall, an edit left to N3 ("loFi:shape-fall"). Measured at N2 on c6ea8f9,
  // Shape fall: direction -6.25 .. -3.50, negative on 8 of 8 and inside -7 .. -1 on 64 of 64 (min -7.00), but
  // 1 of 8 seeds (12075339) and 6 of 64 fall back to version 3 ("loFi:direction-fall").
  "loFi:direction", "loFi:shape-fall", "loFi:direction-fall",
  // Synthwave's played lengths: since N2 (MELODY-SPEC 5) judged at Slide 0, where bars 1 to 3 match on 8 of 8 (at the
  // style file's Slide 0.15 they differ on 4 of 8, 2.5 against 4 steps: Slide holds a note into the next bar; a test
  // below keeps that count).
]);

/** The bands each vibe misses at 8 seeds, L0 and L4 alike (docs/reviews/M6-after.md, "Misses"); a new miss, or an entry no seed misses any more, turns red. */
const MISSED: Record<string, string[]> = {
  progressive: ["motifShape", "direction", "nctShare", "syncopation", "steps (kept)"],
  // N3 slice b removed entries that miss on none of the 8 seeds at L0 or L4: Drum and bass distinct and range (kept),
  // Breakbeat steps (kept), Lo-fi nctResolved.
  drumAndBass: ["motifShape", "peakCount", "nctShare", "steps (kept)"],
  breakbeat: ["motifShape", "distinct", "nctShare", "nctResolved", "syncopation"],
  // Lo-fi's motifShape left with N2 and is back with W1 slice a: V1 judges a two-unit Phrase's low end on B's first
  // half (7.1), under 0.6 on 4 of 8 seeds until W3 makes B keep A's first half (4.5). Owner: W3.
  loFi: ["motifShape", "direction", "nctShare", "steps (kept)"],
  synthwave: ["nctShare", "syncopation", "steps (kept)"],
};
const missedNames = (out: string[]): string[] => [...new Set(out.map((s) => s.split(" ")[0] + (s.endsWith("(kept)") ? " (kept)" : "")))];
const test = (id: string, key: string) => (UNMET.has(`${id}:${key}`) ? it.fails : it);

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
const full = (ns: PlayedNote[]): string =>
  ns.map((n) => `${n.at}:${n.midi}:${n.vel.toFixed(4)}:${n.len.toFixed(4)}:${n.accent ?? ""}:${n.repeat ?? ""}:${n.glideFrom ?? ""}`).join(" ");

/** Each of the audit's 8 seeds' first phrase on version 4 (knobs over the audit's), with the count of phrases that fell back to version 3. */
function firstPhrases(id: string, knobs: Partial<LeadParams> = {}): { seed: number; steps: number; notes: PlayedNote[]; fallbacks: number }[] {
  const { gen, song } = auditLead(id);
  const bars = phraseBars(gen);
  return melodyAudit4(id).map((r) => {
    resetMotifFallbacks();
    const notes = playLead({ ...gen, ...knobs, seed: r.seed }, bars, song, { version: 4, vibe: id });
    return { seed: r.seed, steps: 16 * bars, notes, fallbacks: motifFallbacks() };
  });
}
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

describe("version 4 profiles, M6 (MELODY-SPEC 5, 7)", () => {
  it("motifShape's low end is judged on the units that can restate: a Phrase's B is left out, a two-unit Phrase's B judged on its first half (7.1, V1)", () => {
    // Lo-fi is A, B: B keeps A's first half (4.5, V1), so the low end is judged on that half, on every seed.
    for (const r of melodyAudit4("loFi")) {
      expect(r.floorJudged, `seed ${r.seed}`).toBe(true);
      expect(r.floorShape, `seed ${r.seed}`).not.toBeNull();
    }
    // Drum and bass is A, A', A, B: judged without B, the low end reads another value on some seed (counting B would
    // change the judgement), and every seed still has a unit to judge.
    const rows = melodyAudit4("drumAndBass");
    expect(rows.every((r) => r.floorShape !== null)).toBe(true);
    expect(rows.some((r) => r.floorShape !== r.melody.motifShape)).toBe(true);
    // The unit left out is B, the last (N2-review m2): on every seed floorShape is the phrase measured on its notes
    // before the last unit, and on some seed it is not the phrase measured without the first unit (A).
    const { gen, song } = auditLead("drumAndBass");
    const steps = 16 * phraseBars(gen);
    const unit = 16 * melodyOf("drumAndBass").motifBars!;
    expect(steps / unit, "Drum and bass is four units").toBe(4);
    const scale = scalePitchClasses(song.key, song.mood);
    const chordAt = (from: number) => (step: number) =>
      buildChord(song.key, song.mood, song.degrees[Math.floor((step + from) / 16) % song.degrees.length]).tones;
    let notA = 0;
    for (const r of rows) {
      expect(r.floorJudged, `seed ${r.seed}`).toBe(true);
      const ns = playLead({ ...gen, seed: r.seed }, steps / 16, song, { version: 4, vibe: "drumAndBass" });
      const withoutB = measureMelody(ns.filter((n) => n.at < steps - unit), { steps: steps - unit, scale, chordAt: chordAt(0), unitSteps: unit });
      expect(r.floorShape, `seed ${r.seed}: B left out`).toBe(withoutB.motifShape);
      const withoutA = measureMelody(
        ns.filter((n) => n.at >= unit).map((n) => ({ ...n, at: n.at - unit })),
        { steps: steps - unit, scale, chordAt: chordAt(unit), unitSteps: unit },
      );
      if (withoutA.motifShape !== r.floorShape) notA++;
    }
    expect(notA, "seeds where leaving out A would read another value").toBeGreaterThan(0);
  });

  it("a null floorShape is a miss on every judged form, a two-unit Phrase included (7.1, V1)", () => {
    // Drum and bass (A, A', A, B: A' and A can restate) with one seed's floorShape made null: outside4 names it.
    const rows = melodyAudit4("drumAndBass");
    const blanked: MelodyPhraseAudit[] = rows.map((r, i) => (i === 0 ? { ...r, floorShape: null } : r));
    expect(outside4(blanked, STYLES.drumAndBass)).toContain(
      `motifShape none not in ${melodyOf("drumAndBass").bands4.motifShape!.join("..")} seed ${rows[0].seed} (restating units)`,
    );
    // Lo-fi (A, B): judged on B's first half (V1), so a null floorShape is a miss there too.
    const lofi = melodyAudit4("loFi");
    for (const r of lofi) expect(r.floorJudged, `seed ${r.seed}`).toBe(true);
    const lofiBlanked: MelodyPhraseAudit[] = lofi.map((r, i) => (i === 0 ? { ...r, floorShape: null } : r));
    expect(outside4(lofiBlanked, STYLES.loFi)).toContain(
      `motifShape none not in ${melodyOf("loFi").bands4.motifShape!.join("..")} seed ${lofi[0].seed} (restating units)`,
    );
  });

  it("version 3's rows are judged on the whole phrase: the B exemption is version 4's form only (N2-review m3)", () => {
    for (const id of ["drumAndBass", "loFi"]) {
      for (const r of melodyAudit4(id, AUDIT_SEEDS, { version: 3 })) {
        expect(r.floorShape, `${id} seed ${r.seed}`).toBe(r.melody.motifShape);
        expect(r.floorJudged, `${id} seed ${r.seed}`).toBe(true);
      }
    }
  });

  it("the floors hold on the style files: motifShape from 0.6 up, distinct from 3 up (7.1)", () => {
    for (const id of M6_VIBES) {
      const b = melodyOf(id).bands4;
      expect(b.motifShape![0], id).toBeGreaterThanOrEqual(0.6);
      expect(b.distinct![0], id).toBeGreaterThanOrEqual(3);
    }
  });

  for (const id of M6_VIBES)
    describe(id, () => {
      test(id, "bands")(`${AUDIT_SEEDS} seeds' first phrase sit inside every bands4 band and the kept bands`, () => {
        expect(outside4(melodyAudit4(id), STYLES[id])).toEqual([]);
      });

      test(id, "bands-lock")("the phrase after four change points at the style file's Lock sits inside them too", () => {
        expect(outside4(melodyAudit4(id, AUDIT_SEEDS, { loop: 4 * everyOf(id) }), STYLES[id])).toEqual([]);
      });

      it("no band misses beyond the ones M6-after records, at L0 and L4, and every recorded miss still misses", () => {
        const seen = new Set<string>();
        for (const loop of [0, 4 * everyOf(id)]) {
          const names = missedNames(outside4(melodyAudit4(id, AUDIT_SEEDS, { loop }), STYLES[id]));
          for (const n of names) expect(MISSED[id], `${id} L${loop / everyOf(id)}`).toContain(n);
          for (const n of names) seen.add(n);
        }
        // N3 review F1: a recorded miss that none of the 8 seeds misses at L0 or L4 is stale and turns this red.
        for (const n of MISSED[id]) expect([...seen], `${id}: "${n}" in MISSED no longer misses`).toContain(n);
      });

      test(id, "v3")("version 3 on the same seeds falls outside at least one bands4 band (7.1)", () => {
        const rows = melodyAudit4(id, AUDIT_SEEDS, { version: 3 });
        const def = { ...STYLES[id], lead: { ...STYLES[id].lead!, bands: {} } };
        expect(outside4(rows, def).length).toBeGreaterThan(0);
      });

      test(id, "fallback")("the fallback to version 3's planner is used on 0 of 64 seeds", () => {
        resetMotifFallbacks();
        melodyAudit4(id, 64);
        expect(motifFallbacks()).toBe(0);
      });

      for (const [key, min, max] of KNOBS)
        test(id, `knob:${key}`)(`${key === "density" ? "Busy" : key}: its minimum and maximum give different notes, both planned by version 4`, () => {
          const { gen, song } = auditLead(id);
          for (const seed of [gen.seed, 1, 77, 1234]) {
            const p = { ...gen, seed };
            const play = (v: unknown, end: string) => {
              resetMotifFallbacks();
              const ns = full(playLead({ ...p, [key]: v }, 32, song, { version: 4, vibe: id }));
              expect(motifFallbacks(), `seed ${seed} ${end}: fell back to version 3`).toBe(0);
              return ns;
            };
            expect(play(min, "minimum"), `seed ${seed}`).not.toEqual(play(max, "maximum"));
          }
        });
    });

  it("Progressive: Shape Free gives Rise's notes, planned by version 4 (MELODY-SPEC 5: Free keeps the profile's rise)", () => {
    const { gen, song } = auditLead("progressive");
    for (const seed of [gen.seed, 1, 77, 1234]) {
      const play = (shape: string) => {
        resetMotifFallbacks();
        const ns = full(playLead({ ...gen, seed, shape: shape as LeadParams["shape"] }, 32, song, { version: 4, vibe: "progressive" }));
        expect(motifFallbacks(), `seed ${seed} ${shape}: fell back to version 3`).toBe(0);
        return ns;
      };
      expect(play("free"), `seed ${seed}`).toBe(play("rise"));
    }
  });

  it("Progressive: Shape Rise and Fall give different notes, both planned by version 4 (Shape acts on the anchors, 4.6)", () => {
    const { gen, song } = auditLead("progressive");
    for (const seed of [gen.seed, 1, 77, 1234]) {
      const play = (shape: string) => {
        resetMotifFallbacks();
        const ns = full(playLead({ ...gen, seed, shape: shape as LeadParams["shape"] }, 32, song, { version: 4, vibe: "progressive" }));
        expect(motifFallbacks(), `seed ${seed} ${shape}: fell back to version 3`).toBe(0);
        return ns;
      };
      expect(play("fall"), `seed ${seed}`).not.toEqual(play("rise"));
    }
  });

  test("progressive", "rise")("Progressive: on all 8 seeds the last quarter sits higher than the first, on version 4's plan", () => {
    for (const { seed, steps, notes, fallbacks } of firstPhrases("progressive")) {
      expect(fallbacks, `seed ${seed}: fell back to version 3`).toBe(0);
      const first = notes.filter((n) => n.at < steps / 4).map((n) => n.midi);
      const last = notes.filter((n) => n.at >= (3 * steps) / 4).map((n) => n.midi);
      expect(mean(last), `seed ${seed}`).toBeGreaterThan(mean(first));
    }
  });

  test("progressive", "peak")("Progressive: on all 8 seeds the highest note first sounds after the phrase's middle", () => {
    for (const { seed, steps, notes, fallbacks } of firstPhrases("progressive")) {
      expect(fallbacks, `seed ${seed}: fell back to version 3`).toBe(0);
      const top = Math.max(...notes.map((n) => n.midi));
      expect(notes.find((n) => n.midi === top)!.at, `seed ${seed}`).toBeGreaterThan(steps / 2);
    }
  });

  test("drumAndBass", "bigLeap")(
    "Drum and bass: each 8 bars hold exactly one leap of a sixth or an octave, and the note after it steps back",
    () => {
      for (const { seed, steps, notes, fallbacks } of firstPhrases("drumAndBass")) {
        expect(fallbacks, `seed ${seed}: fell back to version 3`).toBe(0);
        expect(steps, "the phrase is 8 bars").toBe(128);
        // A leap of 8 semitones or more; it must be a sixth (8, 9) or an octave (12).
        const big: number[] = [];
        for (let i = 1; i < notes.length; i++) if (Math.abs(notes[i].midi - notes[i - 1].midi) >= 8) big.push(i);
        expect(big.length, `seed ${seed}: leaps of a sixth or more`).toBe(1);
        const i = big[0];
        const d = notes[i].midi - notes[i - 1].midi;
        expect([8, 9, 12], `seed ${seed}: leap ${d}`).toContain(Math.abs(d));
        expect(i + 1, `seed ${seed}: a note after the leap`).toBeLessThan(notes.length);
        const back = notes[i + 1].midi - notes[i].midi;
        expect(Math.sign(back), `seed ${seed}: steps back`).toBe(-Math.sign(d));
        // A step of Drum and bass's scale (no pentatonic pool): 1 or 2 semitones. A pool would need scaleHeight steps.
        expect(Math.abs(back), `seed ${seed}: a step`).toBeLessThanOrEqual(2);
      }
    },
  );

  test("loFi", "direction")("Lo-fi: direction is negative on all 8 seeds, on version 4's plan", () => {
    for (const r of melodyAudit4("loFi")) expect(r.melody.direction, `seed ${r.seed}`).toBeLessThan(0);
    for (const { seed, fallbacks } of firstPhrases("loFi")) expect(fallbacks, `seed ${seed}: fell back to version 3`).toBe(0);
  });

  // N2 (MELODY-SPEC 5): Lo-fi's direction band is judged at Shape fall, and the style file's Shape is fall. The field
  // is N3's edit (its Lo-fi retune), so this is `it.fails` until then.
  test("loFi", "shape-fall")("Lo-fi: the style file's Shape is fall (MELODY-SPEC 5)", () => {
    expect(auditLead("loFi").gen.shape).toBe("fall");
  });

  test("loFi", "direction-fall")("Lo-fi: at Shape fall, direction sits in its band on all 8 seeds, on version 4's plan", () => {
    const { gen, song } = auditLead("loFi");
    const band = melodyOf("loFi").bands4.direction!;
    const bars = phraseBars(gen);
    const scale = scalePitchClasses(song.key, song.mood);
    const chordAt = (step: number) => buildChord(song.key, song.mood, song.degrees[Math.floor(step / 16) % song.degrees.length]).tones;
    for (const { seed } of melodyAudit4("loFi")) {
      resetMotifFallbacks();
      const ns = playLead({ ...gen, seed, shape: "fall" }, bars, song, { version: 4, vibe: "loFi" });
      expect(motifFallbacks(), `seed ${seed}: fell back to version 3`).toBe(0);
      const d = measureMelody(ns, { steps: 16 * bars, scale, chordAt, unitSteps: 16 * melodyOf("loFi").motifBars! }).direction!;
      expect(d, `seed ${seed}`).toBeGreaterThanOrEqual(band[0]);
      expect(d, `seed ${seed}`).toBeLessThanOrEqual(band[1]);
    }
  });

  // N2 (MELODY-SPEC 5): the row's line judges onsets at the style file's knobs; played lengths are judged at Slide 0.
  for (const withLen of [false, true])
    test("synthwave", withLen ? "motif-len" : "motif")(
      `Synthwave: the four bars hold the motif in bars 1 to 3 note for note in rhythm (${withLen ? "onsets and played lengths, at Slide 0" : "onsets"})`,
      () => {
        for (const { seed, steps, notes, fallbacks } of firstPhrases("synthwave", withLen ? { slide: 0 } : {})) {
          expect(fallbacks, `seed ${seed}: fell back to version 3`).toBe(0);
          expect(steps, "the phrase is 4 bars").toBe(64);
          const bar = (b: number) =>
            notes.filter((n) => Math.floor(n.at / 16) === b).map((n) => `${n.at % 16}${withLen ? `:${n.len.toFixed(3)}` : ""}`).join(" ");
          expect(bar(0).length, `seed ${seed}: bar 1 has notes`).toBeGreaterThan(0);
          expect(bar(1), `seed ${seed}: bar 2`).toBe(bar(0));
          expect(bar(2), `seed ${seed}: bar 3`).toBe(bar(0));
        }
      },
    );

  it("Synthwave at the style file's Slide: bars 1 to 3's played lengths differ on 4 of 8 seeds (the onsets hold; N2-review m6)", () => {
    let differ = 0;
    for (const { seed, notes, fallbacks } of firstPhrases("synthwave")) {
      expect(fallbacks, `seed ${seed}: fell back to version 3`).toBe(0);
      const bar = (b: number) => notes.filter((n) => Math.floor(n.at / 16) === b).map((n) => `${n.at % 16}:${n.len.toFixed(3)}`).join(" ");
      if (bar(1) !== bar(0) || bar(2) !== bar(0)) differ++;
    }
    expect(auditLead("synthwave").gen.slide, "the style file's Slide").toBeCloseTo(0.15, 6);
    expect(differ).toBe(4);
  });
});
