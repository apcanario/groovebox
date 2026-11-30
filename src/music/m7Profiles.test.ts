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
import { buildChord } from "./chords.ts";
import type { Band, MelodyDef, StyleDef } from "./data.ts";
import { LEAD_SHAPES, PHRASE_BARS, type LeadParams } from "./lead.ts";
import { AUDIT_SEEDS, auditLead } from "./leadAudit.ts";
import { leadKnobs, lineDiff, type Line } from "./leadKit.ts";
import { MEASURES } from "./leadMeasure.ts";
import { motifFallbacks, resetMotifFallbacks } from "./leadMotif.ts";
import { changeLoops, checkLeadProfile, profileFrom } from "./leadPlanned.ts";
import { playLead, type Playback, type PlayedNote } from "./leadPrint.ts";
import { phraseBars } from "./leadStyles.ts";
import { melodyAudit4 as audit4, melodyAudit4Table, type MelodyPhraseAudit } from "./melodyAudit.ts";
import { MELODY_MEASURES, measureMelody } from "./melodyMeasure.ts";
import { scalePitchClasses } from "./scales.ts";
import { STYLES, TOP_IDS, checkStyle } from "./styles.ts";
import after from "../../docs/reviews/M7-after.md?raw";

export const M7_VIBES = ["dubTechno", "ambient", "downtempo"] as const;
/** The two whose Done-when is M5's first six lines. */
const FULL = ["dubTechno", "downtempo"] as const;
const COUNTED = ["cadencePair", "endClosed"];

const melodyOf = (id: string): MelodyDef => {
  const m = STYLES[id].melody;
  if (!m || m === "v3") throw new Error(`${id}: no melody block`);
  return m;
};

/**
 * MELODY-SPEC 7.1 (N2): `motifShape`'s low end is judged on the units that can restate the motif. A Phrase's `B` (its
 * last unit, 4.5: `answer` or `fragment`) redraws the shape by design and is left out, so a two-unit Phrase (A, B) has
 * no unit to judge and `floorShape` is null; the high end is judged on every unit (`melody.motifShape`, section 6).
 * Each row is the audit's (`audit4`), its phrase played again as the audit plays it (the whole-phrase motifShape must
 * match, so the notes are the same) and measured without the B unit. Other styles have no B: `floorShape` is the whole.
 */
type FloorRow = MelodyPhraseAudit & { floorShape: number | null };
function melodyAudit4(id: string, seeds = AUDIT_SEEDS, opts: { loop?: number; version?: number } = {}): FloorRow[] {
  const rows = audit4(id, seeds, opts);
  const { gen, song } = auditLead(id);
  if (leadKnobs(gen).style !== "phrase") return rows.map((r) => ({ ...r, floorShape: r.melody.motifShape }));
  const steps = 16 * phraseBars(gen);
  const loop = Math.max(0, Math.floor(opts.loop ?? 0));
  const from = steps * loop;
  const unit = 16 * (STYLES[id].melody as MelodyDef).motifBars!;
  const scale = scalePitchClasses(song.key, song.mood);
  const chordAt = (step: number) => buildChord(song.key, song.mood, song.degrees[Math.floor((step + from) / 16) % song.degrees.length]).tones;
  return rows.map((r) => {
    const ns = playLead({ ...gen, seed: r.seed }, (steps / 16) * (loop + 1), song, { version: opts.version ?? 4, vibe: id })
      .filter((n) => n.at >= from)
      .map((n) => ({ ...n, at: n.at - from }));
    const whole = measureMelody(ns, { steps, scale, chordAt, unitSteps: unit }).motifShape;
    if (whole !== r.melody.motifShape) throw new Error(`${id} seed ${r.seed}: not the audit's phrase`);
    const floorShape = measureMelody(ns.filter((n) => n.at < steps - unit), { steps: steps - unit, scale, chordAt, unitSteps: unit }).motifShape;
    return { ...r, floorShape };
  });
}

/** The bands a vibe's seeds break (none when inside them all): bands4, then the kept bands of its lead profile (as M5). */
function outside4(rows: readonly MelodyPhraseAudit[], def: StyleDef): string[] {
  const out: string[] = [];
  const m = def.melody as MelodyDef;
  const check = (name: string, x: number | null, b: Band, who: string) => {
    if (x === null || x < b[0] - 1e-9 || x > b[1] + 1e-9) out.push(`${name} ${x === null ? "none" : x.toFixed(2)} not in ${b[0]}..${b[1]}${who}`);
  };
  for (const k of MELODY_MEASURES) {
    const b = m.bands4[k];
    if (!b) continue;
    if (COUNTED.includes(k)) {
      check(k, rows.filter((r) => r.melody[k] === 1).length / rows.length, b, " (share of seeds)");
      continue;
    }
    for (const r of rows) {
      // 7.1 (N2): motifShape's low end on the units that can restate (floorShape, null: not judged), its high end on all.
      if (k === "motifShape" && "floorShape" in r) {
        const f = (r as FloorRow).floorShape;
        if (f !== null && f < b[0] - 1e-9) check(k, f, b, ` seed ${r.seed} (restating units)`);
        else if (r.melody[k] === null || r.melody[k]! > b[1] + 1e-9) check(k, r.melody[k], b, ` seed ${r.seed}`);
        continue;
      }
      if (r.melody[k] !== null || !["nctResolved", "nctStrong"].includes(k)) check(k, r.melody[k], b, ` seed ${r.seed}`);
    }
  }
  for (const k of MEASURES) {
    const b = def.lead!.bands[k];
    if (!b || k === "barReuse") continue; // replaced by motifRhythm and motifShape at version 4 (MELODY-SPEC 6.1)
    for (const r of rows) check(k, r.lead[k], b, ` seed ${r.seed} (kept)`);
  }
  return out;
}

const everyOf = (id: string) => changeLoops(profileFrom(STYLES[id].lead!), phraseBars(auditLead(id).gen));

/** Lines version 4 does not meet, measured at M7 (docs/reviews/M7-after.md). Each goes red once it holds. */
const UNMET = new Set<string>([
  // Bands at 8 seeds (L0; L4 where the vibe has it): Dub techno kept Steps 0.20 to 0.25 on 8 of 8 (band 0.4 .. 1; at
  // L4 also distinct 1, kept Range 1); Ambient (after row N1's chain) nctShare 8, kept Steps 8, endLong 1 (seed
  // 1975980065, 0.875), density and nctStrong 0; Downtempo (after N1 slice c) nctShare 8, kept Steps 5, distinct 1 (L4:
  // 2); its motifShape 7 left with N2 (7.1: A, B has no unit that can restate). docs/reviews/M7-after.md, "Misses" (checked against the code below).
  "dubTechno:bands", "dubTechno:bands-lock", "ambient:bands", "downtempo:bands", "downtempo:bands-lock",
  // Knobs, on the audit's lead and seeds (its own, 1, 77, 1234), 32 bars: Tension gives the same notes at both ends on
  // 4 of 4 seeds on Downtempo and 3 of 4 on Dub techno (the figure limit of C51 and C52: at the style file's Tension
  // nctShare is 0 on 8 of 8 seeds on both); no end falls back.
  "dubTechno:knob:tension", "downtempo:knob:tension",
  // N2 (MELODY-SPEC 5): Downtempo's B is `answer` or `fragment`, `rest` dropped from its profile. The style file still
  // weighs answer 1, rest 1 (fragment none): its `melody` block is N3's to retune, so this line is open until then.
  "downtempo:b-moves",
  // Ambient's chain (4.9): released by row N1 slice d (onChain in leadMotif.ts); before it the onsets differed from
  // version 3's on 8 of 8 seeds (first phrase: 73 onsets on version 3, 59 on version 4, 19 shared).
]);

/** The bands each vibe misses at 8 seeds, L0 and L4 (docs/reviews/M7-after.md, "Misses"); a new miss turns red. */
const MISSED: Record<string, string[]> = {
  dubTechno: ["steps (kept)", "distinct", "range (kept)"],
  // endLong: row N1 slice d (the chain, 4.9) plays version 3's chain lengths, whose closing note is 0.875 of the longest
  // before it on seed 1975980065 (floor 1; version 3 gives the same 0.875 there; 8 of 64 seeds under 1 on both versions). Before the
  // chain: 1.1 .. 2.4 on the 8 seeds, 0 of 64 under. A measured miss, no band moved (docs/reviews/N1.md, slice d).
  ambient: ["nctShare", "nctStrong", "density", "steps (kept)", "endLong"],
  // motifShape left with N2: its low end is judged on the units that can restate and A, B has none (7.1).
  downtempo: ["distinct", "nctShare", "steps (kept)"],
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
  it("Downtempo: motifShape's low end is judged on the units that can restate, and A, B has none (7.1, N2)", () => {
    const rows = melodyAudit4("downtempo");
    const b = melodyOf("downtempo").bands4.motifShape!;
    // A, B: no unit after the first that can restate, so the low end is not judged on any seed.
    for (const r of rows) expect(r.floorShape, `seed ${r.seed}`).toBeNull();
    // Judged on every unit (B included), 7 of 8 seeds sit under the low end: were the line false, motifShape would be
    // back among the misses that "no band misses beyond..." reads (its MISSED list no longer holds it).
    expect(rows.filter((r) => r.melody.motifShape! < b[0]).length).toBe(7);
    expect(missedNames(outside4(rows, STYLES.downtempo))).not.toContain("motifShape");
  });

  it("the floors hold on the style files: motifShape from 0.6 up where banded, distinct from 3 up (7.1)", () => {
    for (const id of M7_VIBES) {
      const b = melodyOf(id).bands4;
      if (id !== "ambient") expect(b.motifShape![0], id).toBeGreaterThanOrEqual(0.6);
      else expect(b.motifShape, "Ambient: motifShape not banded (section 7)").toBeUndefined();
      expect(b.distinct![0], id).toBeGreaterThanOrEqual(3);
    }
  });

  for (const id of M7_VIBES)
    describe(id, () => {
      test(id, "bands")(`${AUDIT_SEEDS} seeds' first phrase sit inside every bands4 band and the kept bands`, () => {
        expect(outside4(melodyAudit4(id), STYLES[id])).toEqual([]);
      });

      if (id !== "ambient")
        test(id, "bands-lock")("the phrase after four change points at the style file's Lock sits inside them too", () => {
          expect(outside4(melodyAudit4(id, AUDIT_SEEDS, { loop: 4 * everyOf(id) }), STYLES[id])).toEqual([]);
        });

      it("no band misses beyond the ones M7-after records, at L0 and L4", () => {
        for (const loop of [0, 4 * everyOf(id)]) {
          const names = missedNames(outside4(melodyAudit4(id, AUDIT_SEEDS, { loop }), STYLES[id]));
          for (const n of names) expect(MISSED[id], `${id} L${loop / everyOf(id)}`).toContain(n);
        }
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
    });

  for (const id of FULL)
    describe(`${id}: every knob`, () => {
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

  // Ambient's knobs are not M7's lines; this one holds a carried miss of row N1 (C49d, docs/reviews/N1.md, "Slice d:
  // Done-when status"): Phrase at its minimum falls back to version 3 on 1 of 4 seeds (the audit's lead, seeds its own,
  // 1, 77, 1234, 32 bars); every other knob end of Ambient is planned (0 of 4).
  it.fails("Ambient: Phrase at both ends is planned by version 4 (C49d; 1 of 4 seeds falls back at the minimum)", () => {
    const { gen, song } = auditLead("ambient");
    for (const seed of [gen.seed, 1, 77, 1234])
      for (const phrase of [PHRASE_BARS[0], PHRASE_BARS[PHRASE_BARS.length - 1]]) {
        resetMotifFallbacks();
        playLead({ ...gen, seed, phrase }, 32, song, { version: 4, vibe: "ambient" });
        expect(motifFallbacks(), `seed ${seed} phrase ${phrase}`).toBe(0);
      }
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
