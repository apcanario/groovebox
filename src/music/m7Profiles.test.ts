/**
 * Row M7 (MELODY-SPEC 4.9, 5, 6.1, 7, 7.1): version 4's profiles for Dub techno, Ambient and Downtempo in their style
 * files, and `melody: "v3"` on Drone. As m5Profiles.test.ts and m6Profiles.test.ts: each vibe's lead as the audit plays
 * it (auditLead: its seed, then New idea), first phrase and the phrase after four change points at the style file's
 * Lock, against its `bands4` and the kept spec 10.3 bands (steps, chord tones, range, rest) of its `lead` profile; then
 * the vibe-specific lines of M7's Done-when, `checkLeadProfile` on the `melody` block, and the table of all fourteen
 * top vibes at version 4 that docs/reviews/M7-after.md holds.
 *
 * A Done-when line version 4 does not meet is `it.fails` with its numbers (UNMET below, for Carried), so it goes red
 * once it holds. No band was moved.
 */
import { describe, expect, it } from "vitest";
import type { MelodyDef } from "./data.ts";
import type { LeadParams } from "./lead.ts";
import { AUDIT_SEEDS, auditLead } from "./leadAudit.ts";
import { lineDiff, type Line } from "./leadKit.ts";
import { motifFallbacks, resetMotifFallbacks } from "./leadMotif.ts";
import { checkLeadProfile } from "./leadPlanned.ts";
import { playLead, type Playback, type PlayedNote } from "./leadPrint.ts";
import { phraseBars } from "./leadStyles.ts";
import { melodyAudit4, melodyAudit4Table } from "./melodyAudit.ts";
import { KNOB_ENDS, knobName, knobVerdict, measureKnob, vibeKnobCase } from "./knobHarness.testkit.ts";
import { marked, unowned } from "./owners.testkit.ts";
import { LAB_ONLY, afterLockMisses, everyOf, outside4 } from "./profiles4.testkit.ts";
import { STYLES, TOP_IDS, checkStyle } from "./styles.ts";
import after from "../../docs/reviews/M7-after.md?raw";

export const M7_VIBES = ["dubTechno", "ambient", "downtempo"] as const;
const COUNTED = ["cadencePair", "endClosed"];

const melodyOf = (id: string): MelodyDef => {
  const m = STYLES[id].melody;
  if (!m || m === "v3") throw new Error(`${id}: no melody block`);
  return m;
};


/**
 * Lines version 4 does not meet (M7; knob lines re-measured by the one harness at W1). Each goes red once it holds;
 * each has its owner in owners.testkit.ts. Dub techno and Ambient are lab only (MELODY-SPEC 5, 7; V1): no band line.
 */
const UNMET = new Set<string>([
  // Downtempo (after N1 slice c): nctShare 8, kept Steps 5, distinct 1; motifShape 7 (7.1, B's first half, W1 slice a).
  "downtempo:bands", "downtempo:bands-lock",
  // Knobs by the harness (4.10, W1: 64 seeds 1 + 7919 i; ends differ on n of 64; fallbacks min / max):
  // Dub techno Tension 24, Phrase fallbacks 13 / 0, Variation 47; Ambient Tension 25, Phrase fallbacks 2 / 0 (C49d;
  // its 4-seed `it.fails` is replaced by this line); Downtempo Tension 7.
  "dubTechno:knob:tension", "dubTechno:knob:phrase", "dubTechno:knob:variation",
  "ambient:knob:tension", "ambient:knob:phrase",
  "downtempo:knob:tension",
]);

/**
 * The bands Downtempo misses at 8 seeds, first phrase and every loop to the fourth change point at both Locks (W1); a
 * new miss, or an entry no seed misses any more, turns red. Joined at W1 by endClosed (loops after a change point).
 * motifShape: V1 judges a two-unit Phrase's low end on B's first half (7.1), under 0.6 on 7 of 8 seeds until W3.
 */
const MISSED: Record<string, string[]> = {
  downtempo: ["motifShape", "distinct", "nctShare", "steps (kept)", "endClosed"],
};
const missedNames = (out: string[]): string[] => [...new Set(out.map((s) => s.split(" ")[0] + (s.endsWith("(kept)") ? " (kept)" : "")))];
const test = marked("m7", UNMET);

const full = (ns: PlayedNote[]): string =>
  ns.map((n) => `${n.at}:${n.midi}:${n.vel.toFixed(4)}:${n.len.toFixed(4)}:${n.accent ?? ""}:${n.repeat ?? ""}:${n.glideFrom ?? ""}`).join(" ");
/** A note with its pitch left out (and the glide, which only says where the pitch came from). */
const rhythm = (ns: PlayedNote[]): string => ns.map((n) => `${n.at}:${n.vel.toFixed(4)}:${n.len.toFixed(4)}:${n.accent ?? ""}:${n.repeat ?? ""}`).join(" ");
function loopLine(ns: PlayedNote[], steps: number, l: number): Line {
  return { steps, notes: ns.filter((n) => Math.floor(n.at / steps) === l).map((n) => ({ at: n.at % steps, len: Math.round(n.len), accent: false, midi: n.midi })) };
}
function looped(id: string): { gen: LeadParams; loop: Playback; steps: number } {
  const { gen, song } = auditLead(id);
  const steps = 16 * phraseBars(gen);
  return { gen, loop: { ...song, degrees: song.degrees.slice(0, steps / 16) }, steps };
}
/**
 * One vibe's row of M7-after's "Misses" table as the code gives it: per band, the seeds outside it (a kept band as
 * "kept <band>"), at 8 and 64 seeds, first phrase (L0) and after four change points (L4); "as L0" where L4 is the same.
 */
function missesRow(id: string): string {
  const cell = (seeds: number, loop: number): string => {
    const n = new Map<string, number>();
    for (const r of melodyAudit4(id, seeds, { loop }))
      for (const m of missedNames(outside4([r], STYLES[id])).filter((x) => !COUNTED.includes(x)))
        n.set(m, (n.get(m) ?? 0) + 1);
    return [...n].map(([m, c]) => `${m.endsWith(" (kept)") ? "kept " + m.replace(" (kept)", "").toLowerCase() : m} ${c}`).join(", ") || "none";
  };
  const l4 = 4 * everyOf(id);
  const [a, b, c, d] = [cell(AUDIT_SEEDS, 0), cell(AUDIT_SEEDS, l4), cell(64, 0), cell(64, l4)];
  return `| ${STYLES[id].name} | ${a} | ${b === a ? "as L0" : b} | ${c} | ${d === c ? "as L0" : d} |`;
}

const seedsOf = (id: string): number[] => melodyAudit4(id, AUDIT_SEEDS, { version: 3 }).map((r) => r.seed);

describe("version 4 profiles, M7 (MELODY-SPEC 5, 7)", () => {
  it("Downtempo: motifShape's low end is judged on B's first half, A, B being a two-unit Phrase (7.1, V1)", () => {
    const rows = melodyAudit4("downtempo");
    const b = melodyOf("downtempo").bands4.motifShape!;
    // A, B: B keeps A's first half (4.5, V1), so the low end is judged on that half on every seed.
    for (const r of rows) expect(r.floorJudged, `seed ${r.seed}`).toBe(true);
    // Until W3 builds 4.5's B, B's first half does not restate A's: 7 of 8 seeds sit under the low end or have no
    // position to compare (a null floorShape, a miss on a judged form), and motifShape is among the misses that "no
    // band misses beyond..." reads. Owner: W3.
    expect(rows.filter((r) => r.floorShape === null || r.floorShape < b[0]).length).toBe(7);
    expect(missedNames(outside4(rows, STYLES.downtempo))).toContain("motifShape");
  });

  it("every UNMET key has an owner", () => expect(unowned("m7", UNMET)).toEqual([]));

  it("the floors hold on Downtempo, the one banded vibe here: motifShape from 0.6 up, distinct from 3 up (7.1)", () => {
    const b = melodyOf("downtempo").bands4;
    expect(b.motifShape![0]).toBeGreaterThanOrEqual(0.6);
    expect(b.distinct![0]).toBeGreaterThanOrEqual(3);
  });

  for (const id of M7_VIBES)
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

  for (const id of M7_VIBES)
    describe(`${id}: every knob`, () => {
      for (const [key] of KNOB_ENDS)
        test(id, `knob:${key}`)(`${knobName(key)}: audible by the harness (64 seeds, 48 differ, no fallback; 4.10)`, () => {
          expect(knobVerdict(measureKnob(vibeKnobCase(id), key))).toMatch(/^(audible|exempt)/);
        });
    });

  it("Drone: every knob is exempt by name (melody \"v3\", 4.10)", () => {
    for (const [key] of KNOB_ENDS) expect(knobVerdict(measureKnob(vibeKnobCase("drone"), key, [1])), key).toMatch(/^exempt/);
  });

  test("downtempo", "b-moves")("Downtempo's B weighs `answer` or `fragment` and gives `rest` none (MELODY-SPEC 5)", () => {
    const { moves } = melodyOf("downtempo");
    expect((moves.answer ?? 0) + (moves.fragment ?? 0), "answer or fragment").toBeGreaterThan(0);
    expect(moves.rest ?? 0, "rest").toBe(0);
  });

  test("downtempo", "lock")("Downtempo's Lock never changes an onset, on version 4's plan (4.8)", () => {
    const id = "downtempo";
    const { gen, loop, steps } = looped(id);
    const every = everyOf(id);
    let points = 0;
    for (const seed of melodyAudit4(id).map((r) => r.seed)) {
      // Lock 0 so every change point changes something. Slide and Repeats act per note and add no onsets of their own;
      // they are set to 0 to keep the line plain (the test also holds at the style file's own Slide and Repeats).
      resetMotifFallbacks();
      const ns = playLead({ ...gen, seed, lock: 0, slide: 0, repeats: 0 }, ((1 + 8 * every) * steps) / 16, loop, { version: 4, vibe: id });
      expect(motifFallbacks(), `seed ${seed}: fell back to version 3`).toBe(0);
      for (let l = 1; l <= 8 * every; l++) {
        const d = lineDiff(loopLine(ns, steps, l - 1), loopLine(ns, steps, l));
        expect(d.onsets, `seed ${seed} loop ${l}`).toBe(0);
        if (d.notes || d.ending) points++;
      }
    }
    expect(points, "Lock changed something").toBeGreaterThan(0);
  });

  test("ambient", "chain")("Ambient: its onsets are version 3's on the same seeds, step for step; only pitches differ (4.9)", () => {
    const { gen, song } = auditLead("ambient");
    const bars = 4 * phraseBars(gen);
    let differ = 0;
    for (const seed of seedsOf("ambient")) {
      resetMotifFallbacks();
      const v4 = playLead({ ...gen, seed }, bars, song, { version: 4, vibe: "ambient" });
      expect(motifFallbacks(), `seed ${seed}: fell back to version 3`).toBe(0);
      const v3 = playLead({ ...gen, seed }, bars, song, { version: 3, vibe: "ambient" });
      expect(rhythm(v4), `seed ${seed}`).toBe(rhythm(v3));
      if (full(v4) !== full(v3)) differ++;
    }
    expect(differ, "version 4 changes the pitches on some seed").toBeGreaterThan(0);
  });

  it("Drone: melody is \"v3\", with no bands4", () => {
    expect(STYLES.drone.melody).toBe("v3");
  });

  it("Drone at version 4 plays version 3's notes, note for note (8 seeds, four phrases, Lock and knob ends)", () => {
    const { gen, song } = auditLead("drone");
    const bars = 4 * phraseBars(gen);
    for (const seed of seedsOf("drone"))
      for (const over of [{}, { lock: 0 }, { lock: 1 }, { tension: 1 }, { density: 1 }, { shape: "free" as const }, { phrase: 4 as const }]) {
        const p = { ...gen, seed, ...over };
        resetMotifFallbacks();
        const v4 = playLead(p, bars, song, { version: 4, vibe: "drone" });
        expect(motifFallbacks(), "Drone does not go through the motif planner").toBe(0);
        expect(full(v4), `seed ${seed} ${JSON.stringify(over)}`).toBe(full(playLead(p, bars, song, { version: 3, vibe: "drone" })));
      }
  });

  describe("checkLeadProfile reads the melody block", () => {
    it("all fourteen top vibes' style files validate, melody blocks included", () => {
      expect(TOP_IDS.length).toBe(14);
      for (const id of TOP_IDS) {
        expect(checkStyle(STYLES[id], id), id).toEqual([]);
        expect(checkLeadProfile(STYLES[id].lead!, undefined, STYLES[id].melody), id).toEqual([]);
      }
    });

    it("a broken block is caught, field by field", () => {
      const lead = STYLES.downtempo.lead!;
      const good = melodyOf("downtempo");
      expect(checkLeadProfile(lead, undefined, "v3")).toEqual([]);
      expect(checkLeadProfile(lead, undefined, good)).toEqual([]);
      const broken = {
        ...good,
        motifBars: 3,
        pitches: [5, 3],
        reach: -1,
        net: [],
        moves: { answer: 1, leap: 2, rest: -1 },
        contours: { arch: 1, spiral: 1 },
        stride: 0,
        peak: "twice",
        figures: { passing: 1.5, neighbour: 0, anticipation: 0 },
        accented: "yes",
        closed: "low",
        bands4: { motifShape: [0.9, 0.6], loudness: [0, 1] },
      } as unknown as MelodyDef;
      const out = checkLeadProfile(lead, undefined, broken);
      for (const f of [
        "motifBars", "pitches", "reach", "net", "moves.leap", "moves.rest", "contours.spiral", "stride", "peak", "figures", "accented", "closed",
        "bands4.motifShape", "bands4.loudness",
      ])
        expect(out.some((s) => s.startsWith(`melody.${f}:`)), f).toBe(true);
      expect(checkLeadProfile(lead, undefined, "v4" as unknown as MelodyDef)).toEqual(['melody: "v3" or a version 4 profile']);
      // Through the style file's own check too.
      expect(checkStyle({ ...STYLES.downtempo, melody: broken }, "downtempo").some((s) => s.startsWith("melody."))).toBe(true);
    });

    // One field broken at a time on the good block: each is refused alone, and only under its own field.
    const ONE: [string, Record<string, unknown>][] = [
      ["motifBars", { motifBars: 3 }],
      ["pitches", { pitches: [5, 3] }],
      ["reach", { reach: -1 }],
      ["net", { net: [] }],
      ["moves", { moves: { answer: 1, leap: 2 } }],
      ["contours", { contours: { arch: 1, spiral: 1 } }],
      ["stride", { stride: 0 }],
      ["peak", { peak: "twice" }],
      ["figures", { figures: { passing: 1.5, neighbour: 0, anticipation: 0 } }],
      ["accented", { accented: "yes" }],
      ["closed", { closed: "low" }],
      ["bands4", { bands4: { motifShape: [0.9, 0.6] } }],
      // A misspelt optional field, a malformed one, an extra figure, a counted band outside 0..1 (M7 review S3).
      ["contour", { contour: { fall: 1 } }],
      ["contours", { contours: 5 }],
      ["figures", { figures: { passing: 1, neighbour: 0, anticipation: 0, suspension: 1 } }],
      ["bands4", { bands4: { ...melodyOf("downtempo").bands4, endClosed: [6, 8] } }],
      ["bands4", { bands4: { ...melodyOf("downtempo").bands4, cadencePair: [-0.5, 1] } }],
    ];
    for (const [field, change] of ONE)
      it(`one field broken alone is refused under it: ${JSON.stringify(change).slice(0, 60)}`, () => {
        const out = checkLeadProfile(STYLES.downtempo.lead!, undefined, { ...melodyOf("downtempo"), ...change } as unknown as MelodyDef);
        expect(out.length).toBeGreaterThan(0);
        for (const s of out) expect(s.startsWith(`melody.${field}`), s).toBe(true);
      });

    for (const field of ["pitches", "moves", "figures", "bands4"] as const)
      it(`a block without its required ${field} is refused under it`, () => {
        const m = { ...melodyOf("downtempo") } as Partial<MelodyDef>;
        delete m[field];
        const out = checkLeadProfile(STYLES.downtempo.lead!, undefined, m as MelodyDef);
        expect(out.length).toBeGreaterThan(0);
        for (const s of out) expect(s.startsWith(`melody.${field}`), s).toBe(true);
      });

    it("a melody with no lead profile is refused by the style file's check", () => {
      expect(checkStyle({ ...STYLES.downtempo, lead: undefined }, "downtempo")).toContain("melody: needs a lead profile");
    });

    it("the melody block's errors are kept when lead.style is bad too", () => {
      const out = checkLeadProfile({ ...STYLES.downtempo.lead!, style: "bad" as never }, undefined, { ...melodyOf("downtempo"), stride: 0 });
      expect(out).toContain("lead.style: Hook, Phrase, Roll or Drift");
      expect(out.some((s) => s.startsWith("melody.stride:"))).toBe(true);
    });
  });

  describe("the table of all fourteen at version 4 (docs/reviews/M7-after.md)", () => {
    it("M7-after.md holds the table version 4 gives over the fourteen style files", () => {
      const table = melodyAudit4Table();
      expect(table.split("\n").length).toBe(2 + TOP_IDS.length);
      const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
      if (env?.MELODY_AUDIT) console.log("\n" + table);
      expect(after.replace(/\r/g, "")).toContain(table);
    });

    it("M7-after.md's Misses rows are the seeds version 4 puts outside each band (row N1 review, S1)", () => {
      const rows = M7_VIBES.map(missesRow);
      const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
      if (env?.MELODY_AUDIT) console.log("\n" + rows.join("\n"));
      for (const r of rows) expect(after.replace(/\r/g, "")).toContain(r);
    });

    it("the Misses check fails when a profile changes a row", () => {
      const m = STYLES.downtempo.melody as MelodyDef;
      const keep = m.pitches;
      try {
        (m as { pitches: [number, number] }).pitches = [4, 4];
        expect(after.replace(/\r/g, "")).not.toContain(missesRow("downtempo"));
      } finally {
        (m as { pitches: [number, number] }).pitches = keep;
      }
    });

    it("the check fails when a profile changes the table", () => {
      const m = STYLES.downtempo.melody as MelodyDef;
      const keep = m.pitches;
      try {
        (m as { pitches: [number, number] }).pitches = [4, 4];
        expect(after.replace(/\r/g, "")).not.toContain(melodyAudit4Table());
      } finally {
        (m as { pitches: [number, number] }).pitches = keep;
      }
    });
  });
});
