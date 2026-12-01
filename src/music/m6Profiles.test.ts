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
import { BACK_MAX } from "./leadKit.ts";
import { describe, expect, it } from "vitest";
import { buildChord } from "./chords.ts";
import type { MelodyDef } from "./data.ts";
import type { LeadParams } from "./lead.ts";
import { AUDIT_SEEDS, auditLead } from "./leadAudit.ts";
import { motifFallbacks, resetMotifFallbacks } from "./leadMotif.ts";
import { playLead, type PlayedNote } from "./leadPrint.ts";
import { phraseBars } from "./leadStyles.ts";
import { measureMelody } from "./melodyMeasure.ts";
import { scalePitchClasses } from "./scales.ts";
import { melodyAudit4, type MelodyPhraseAudit } from "./melodyAudit.ts";
import { marked, unowned } from "./owners.testkit.ts";
import { LAB_ONLY, afterLockMisses, outside4 } from "./profiles4.testkit.ts";
import { STYLES } from "./styles.ts";

export const M6_VIBES = ["progressive", "drumAndBass", "breakbeat", "loFi", "synthwave"] as const;

const melodyOf = (id: string): MelodyDef => {
  const m = STYLES[id].melody;
  if (!m || m === "v3") throw new Error(`${id}: no melody block`);
  return m;
};


/**
 * Lines version 4 does not meet (M6; knob lines in knobLines.test.ts since W1). Each goes red once it holds;
 * each has its owner in owners.testkit.ts. Progressive is lab only (MELODY-SPEC 5, 7; V1): no band line.
 */
const UNMET = new Set<string>([
  // W4 slice c set every bands4 band once from the 64-seed table (7.1); left: motifShape's floor and the kept bands,
  // open, owner V3 (docs/reviews/W4.md). synthwave:bands released (Synthwave `net` [0], choice 8).
  ...["drumAndBass", "breakbeat", "loFi"].flatMap((id) => [`${id}:bands`, `${id}:bands-lock`]),
  "synthwave:bands-lock",
  // Drum and bass's big leap: released by W3 slice b, its step back read as 4.3 reads it (a chord tone a fourth away
  // at most counts; was a scale step only, met on 1 of 8).
  // W2 slice a (links, 4.2): seed 703686095 (lab only, no band; section 5's rise and late peak): last quarter mean 69.3
  // against the first's 70.3, top first at step 46 of 128. Released by W4 slice c (`net` [1], `tail`, `pitches` [3, 6];
  // choice 9): 8 of 8 on both lines.
  // Lo-fi's direction band and N2's Shape `fall` were dropped by V1 (MELODY-SPEC 5, 7): their marks and tests are deleted.
]);

/**
 * The bands each banded vibe misses at 8 seeds, first phrase and every loop to the fourth change point at both Locks
 * (W1); a new miss, or an entry no seed misses any more, turns red. Density, syncopation, nctStrong and Lo-fi's
 * direction are no longer judged (section 7, V1) and left the lists. Joined at W1 by what the loops after the first
 * change point miss: Drum and bass distinct, range (kept), motifRhythm (Lock 0); Breakbeat motifRhythm, steps (kept);
 * Lo-fi motifRhythm, rest (kept) (Lock 0); Synthwave motifRhythm, motifShape, cadencePair (Lock 0).
 * Owner: an entry has none of its own; it is held by the vibe's `bands` (or `bands-lock`) mark in UNMET (V3 since W4 slice c), tested below.
 */
const MISSED: Record<string, string[]> = {
  // W2 slice a (links, 4.2): Drum and bass no longer misses nctShare or distinct; Lo-fi gains distinct (Lock 0).
  // W4 slice b (`peak` "any", docs/reviews/W4.md): Drum and bass misses cadencePair after Lock (2 of its loop lines).
  // W4 slice c (bands4 set from the 64-seed table, 7.1): what is left is motifShape's floor and the kept bands.
  drumAndBass: ["range (kept)", "motifShape"],
  // W2 slice b (4.2 step 6, the plain restatement's step back on the chord): Breakbeat no longer misses nctResolved,
  // Synthwave no longer misses cadencePair.
  // W3 slice d (4.5: a developed slot always differs; 4.8: every Lock candidate tried): Breakbeat no longer misses
  // distinct.
  breakbeat: ["motifShape"],
  // Lo-fi's motifShape: V1 judges a two-unit Phrase's low end on B's first half (7.1), under 0.6 on 4 of 8 seeds until
  // B keeps A's first half (4.5), the planner work of W3; the entry is held by loFi:bands (W4).
  loFi: ["motifShape", "rest (kept)"],
  // W3 slice a: "steps (kept)" left Drum and bass, Breakbeat and Lo-fi; kept Steps is not judged on version 4 (6.1, V2).
  // W2 slice c (`melody.tension` 2.5): Synthwave no longer misses nctShare or steps (kept).
  synthwave: ["motifShape"],
};
const missedNames = (out: string[]): string[] => [...new Set(out.map((s) => s.split(" ")[0] + (s.endsWith("(kept)") ? " (kept)" : "")))];
const test = marked("m6", UNMET);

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

  it("every UNMET key has an owner", () => expect(unowned("m6", UNMET)).toEqual([]));
  it("every MISSED entry is held by its vibe's bands or bands-lock mark, in UNMET and owned (V3)", () => {
    const keys = Object.keys(MISSED).map((id) => (UNMET.has(`${id}:bands`) ? `${id}:bands` : `${id}:bands-lock`));
    expect(keys.filter((k) => !UNMET.has(k))).toEqual([]);
    expect(unowned("m6", keys)).toEqual([]);
  });

  it("the floors hold on the banded style files: motifShape from 0.6 up, distinct from 3 up (7.1)", () => {
    for (const id of M6_VIBES.filter((v) => !LAB_ONLY.includes(v))) {
      const b = melodyOf(id).bands4;
      expect(b.motifShape![0], id).toBeGreaterThanOrEqual(0.6);
      expect(b.distinct![0], id).toBeGreaterThanOrEqual(3);
    }
  });

  for (const id of M6_VIBES)
    describe(id, () => {
      if (!LAB_ONLY.includes(id)) {
        test(id, "bands")(`${AUDIT_SEEDS} seeds' first phrase sit inside every bands4 band and the kept bands`, () => {
          expect(outside4(melodyAudit4(id), STYLES[id])).toEqual([]);
        });

        test(id, "bands-lock")("every loop up to the fourth change point, at the style file's Lock and at Lock 0, sits inside them too (7.1)", () => {
          expect(afterLockMisses(id)).toEqual([]);
        });

        it("no band misses beyond the ones recorded, first phrase and every loop to the fourth change point at both Locks, and every recorded miss still misses", () => {
          const names = new Set([...missedNames(outside4(melodyAudit4(id), STYLES[id])), ...missedNames(afterLockMisses(id).map((m) => m.replace(/^L\d+@[\d.]+: /, "")))]);
          for (const n of names) expect(MISSED[id], id).toContain(n);
          for (const n of MISSED[id]) expect([...names], `${id}: "${n}" in MISSED no longer misses`).toContain(n);
        });

        test(id, "v3")("version 3 on the same seeds falls outside at least one bands4 band (7.1)", () => {
          const rows = melodyAudit4(id, AUDIT_SEEDS, { version: 3 });
          const def = { ...STYLES[id], lead: { ...STYLES[id].lead!, bands: {} } };
          expect(outside4(rows, def).length).toBeGreaterThan(0);
        });
      }

      test(id, "fallback")("the fallback to version 3's planner is used on 0 of 64 seeds", () => {
        resetMotifFallbacks();
        melodyAudit4(id, 64);
        expect(motifFallbacks()).toBe(0);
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
        // W3 slice b (4.3 as V1 wrote it): a scale step, or a chord tone a fourth away at most, as lineBreaks reads spec
        // 10.3 (was: a scale step, 2 semitones at most). The chord-tone reading is judged in leadMotifN1.test.ts.
        expect(Math.abs(back), `seed ${seed}: a step, or a chord tone a fourth away at most`).toBeLessThanOrEqual(BACK_MAX);
      }
    },
  );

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
