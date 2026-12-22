/**
 * Row W1, slice b (MELODY-SPEC 4.10, 7, 7.1): the tests of the test harness itself. The knob harness fails on a profile
 * forced to ignore a knob and on one forced to fall back on one seed; the after-Lock line turns red when a planner
 * breaks a band only on loop 2; the fixture guard (the audit lead's knobs and song are the ones stored in the version 1
 * to 3 fixture); no `bands4` holds a band V1 dropped; every expected failure has an owner.
 */
import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import type { MelodyDef } from "./data.ts";
import type { LeadParams } from "./lead.ts";
import { auditLead } from "./leadAudit.ts";
import { playLead } from "./leadPrint.ts";
import { phraseBars } from "./leadStyles.ts";
import { KNOB_ENDS, defaultPlay, knobExempt, knobVerdict, measureKnob, vibeKnobCase, type KnobPlay } from "./knobHarness.testkit.ts";
import { BLOCK_IDS, knobsSection } from "./melodyTable.testkit.ts";
import { OWNERS, ownerBody, unowned } from "./owners.testkit.ts";
import { DROPPED, NOT_JUDGED, afterLockMisses, everyOf } from "./profiles4.testkit.ts";
import { STYLES, TOP_FOURTEEN } from "./styles.ts";
import fixture from "./fixtures/m4-v123-leads-7e0c701.json";

describe("the knob harness (MELODY-SPEC 4.10)", () => {
  const c = vibeKnobCase("melodicTechno");

  it("a knob the harness hears on Melodic techno: Accent, 64 seeds", () => {
    expect(knobVerdict(measureKnob(c, "accent"))).toBe("audible");
  });

  it("fails on a profile forced to ignore the knob", () => {
    const base = defaultPlay(c.song, c.vibe);
    const deaf: KnobPlay = (p, bars) => base({ ...p, accent: c.gen.accent }, bars);
    const r = measureKnob({ ...c, play: deaf }, "accent");
    expect(r.differ).toBe(0);
    expect(r.audible).toBe(false);
  });

  it("fails on a profile forced to fall back on one seed, at one end", () => {
    const base = defaultPlay(c.song, c.vibe);
    const one: KnobPlay = (p, bars) => {
      const r = base(p, bars);
      return p.seed === 1 + 7919 * 5 && p.accent === 1 ? { ...r, fellBack: true } : r;
    };
    const r = measureKnob({ ...c, play: one }, "accent");
    expect([r.fbMin, r.fbMax]).toEqual([0, 1]);
    expect(r.differ).toBe(64);
    expect(knobVerdict(r)).toBe("not audible: differ on 64 of 64, fallbacks 0 / 1");
  });

  it("is audible at 48 of 64 and not at 47", () => {
    const base = defaultPlay(c.song, c.vibe);
    const same = (n: number): KnobPlay => (p, bars) => {
      const i = ((p.seed - 1) / 7919) | 0;
      return base(i < n ? { ...p, accent: c.gen.accent } : p, bars);
    };
    expect(measureKnob({ ...c, play: same(16) }, "accent").audible).toBe(true);
    expect(measureKnob({ ...c, play: same(17) }, "accent").audible).toBe(false);
  });

  it("Shape's ends are Rise and Fall; Lock plays four change points where longer than 32 bars", () => {
    expect(KNOB_ENDS.find((k) => k[0] === "shape")!.slice(1)).toEqual(["rise", "fall"]);
    const dt = vibeKnobCase("deepTechno");
    expect(measureKnob(dt, "lock", [1]).bars).toBe((4 * dt.every + 1) * dt.phraseBars);
    expect(measureKnob(dt, "accent", [1]).bars).toBe(32);
  });

  it("exempts by name only: Minimal techno's and Deep techno's Tension, and every knob of Drone and Ambient (melody \"v3\")", () => {
    expect(knobVerdict(measureKnob(vibeKnobCase("minimalTechno"), "tension", [1]))).toMatch(/^exempt/);
    expect(knobVerdict(measureKnob(vibeKnobCase("deepTechno"), "tension", [1]))).toMatch(/^exempt/);
    for (const id of ["drone", "ambient"]) for (const [key] of KNOB_ENDS) expect(measureKnob(vibeKnobCase(id), key, []).exempt, `${id} ${key}`).not.toBeNull();
    for (const id of TOP_FOURTEEN.filter((x) => x !== "drone" && x !== "ambient"))
      for (const [key] of KNOB_ENDS) {
        const named = key === "tension" && (id === "minimalTechno" || id === "deepTechno");
        expect(measureKnob(vibeKnobCase(id), key, []).exempt !== null, `${id} ${key}`).toBe(named);
      }
  });

  it("Deep techno's Tension is exempt and still counted, and the table prints its count; a figureless exemption prints none (4.10, V2)", () => {
    const r = measureKnob(vibeKnobCase("deepTechno"), "tension", [1, 7920]);
    expect(r.exempt).not.toBeNull();
    expect(r.differ).toBeGreaterThanOrEqual(0);
    const ti = KNOB_ENDS.findIndex(([k]) => k === "tension");
    const knobs = Object.fromEntries(
      BLOCK_IDS.map((id) => [id, KNOB_ENDS.map(([k]) => ({ key: k, bars: 32, differ: 31, fbMin: 0, fbMax: 0, exempt: knobExempt(k, STYLES[id].melody, id), audible: true }))]),
    );
    const row = (name: string) => knobsSection(knobs).split("\n").find((l) => l.startsWith(`| ${name} |`))!.split(" | ");
    expect(row(STYLES.deepTechno.name)[ti + 1]).toBe("exempt (31)");
    expect(row(STYLES.minimalTechno.name)[ti + 1]).toBe("exempt");
  });
});

describe("the after-Lock line (MELODY-SPEC 7.1)", () => {
  const id = "synthwave";
  it("reads every loop to the fourth change point, at the style file's Lock and at Lock 0", () => {
    // The style file holding one band no phrase meets (distinct 99 .. 99; no kept band), for the length of the test, so
    // every loop read at every Lock shows up as a miss, whatever the real planner's misses are.
    const def = STYLES[id];
    const m = def.melody as MelodyDef;
    const bands = m.bands4;
    const kept = def.lead!.bands;
    const every = everyOf(id);
    const lockOf = auditLead(id).gen.lock;
    try {
      def.lead!.bands = {};
      m.bands4 = { distinct: [99, 99] };
      const out = afterLockMisses(id);
      const loops = new Set(out.map((x) => x.split(":")[0]));
      const want: string[] = [];
      for (const lock of [lockOf, 0]) for (let l = 1; l <= 4 * every; l++) want.push(`L${l}@${lock}`);
      expect([...loops].sort()).toEqual([...new Set(want)].sort());
    } finally {
      m.bands4 = bands;
      def.lead!.bands = kept;
    }
  });

  it("turns red when a planner breaks a band only on loop 2", () => {
    // The style file holding one band that every loop of the real planner meets (distinct 1 .. 12; no kept band), for
    // the length of the test. The forced planner plays loop 2 at a new pitch per note, past 12.
    const def = STYLES[id];
    const m = def.melody as MelodyDef;
    const bands = m.bands4;
    const kept = def.lead!.bands;
    const steps = 16 * phraseBars(auditLead(id).gen);
    const forced = (...a: Parameters<typeof playLead>) =>
      playLead(...a).map((n, i) => (Math.floor(n.at / steps) === 2 ? { ...n, midi: 30 + i } : n));
    try {
      def.lead!.bands = {};
      m.bands4 = { distinct: [1, 12] };
      expect(afterLockMisses(id), "the real planner, at most 12 pitches a loop").toEqual([]);
      const out = afterLockMisses(id, { play: forced });
      expect(out.length).toBeGreaterThan(0);
      expect(out.every((s) => s.startsWith("L2@")), out.join("; ")).toBe(true);
    } finally {
      m.bands4 = bands;
      def.lead!.bands = kept;
    }
  });
});

type FixtureEntry = { gen: LeadParams; song: unknown };
describe("the fixture guard (V1; m4-v123-leads-7e0c701.json)", () => {
  const F = fixture as unknown as Record<string, FixtureEntry>;
  it("holds the fourteen top vibes", () => {
    expect(Object.keys(F).sort()).toEqual([...TOP_FOURTEEN].sort());
  });
  for (const id of TOP_FOURTEEN)
    it(`${id}: the audit lead's knobs and song are the fixture's gen and song`, () => {
      const { gen, song } = auditLead(id);
      expect(JSON.parse(JSON.stringify(gen))).toEqual(F[id].gen);
      expect(JSON.parse(JSON.stringify(song))).toEqual(F[id].song);
    });
});

describe("section 7 as V1 left it, in the style files", () => {
  it("no bands4 holds a band V1 dropped (density, syncopation, nctStrong; Lo-fi's direction; every band of the lab-only three)", () => {
    for (const id of TOP_FOURTEEN) {
      const m = STYLES[id].melody;
      if (!m || m === "v3") continue;
      const keys = Object.keys(m.bands4);
      for (const k of NOT_JUDGED) expect(keys, `${id} ${k}`).not.toContain(k);
      const dropped = DROPPED[id] ?? [];
      if (dropped.includes("*")) expect(keys, id).toEqual([]);
      for (const k of dropped) expect(keys, `${id} ${k}`).not.toContain(k);
    }
  });

  it("Melodic techno's peakAt starts at 0.25", () => {
    expect((STYLES.melodicTechno.melody as MelodyDef).bands4.peakAt![0]).toBe(0.25);
  });
});

describe("no mark without an owner (MELODY-SPEC 7.1)", () => {
  it("a key with no owner is named by unowned, and its marked body fails", () => {
    expect(unowned("w1", ["no-such:key"])).toEqual(["no-such:key"]);
    expect(() => ownerBody("w1:no-such:key", () => {})()).toThrow(/no owner/);
    let ran = false;
    void ownerBody("knobs:minimalTechno:density", () => {
      ran = true;
    })();
    expect(ran).toBe(true);
  });

  it("every owner is V3 (a line listed as open, 7.1, V2; W2 to W4 are done, W4 slice c)", () => {
    for (const [k, v] of Object.entries(OWNERS)) expect(["V3"], k).toContain(v);
  });

  it("C60 in backlog/ names every key owned by V3 (7.1; W4 slice c)", () => {
    // One file per item since step P12; docs/BACKLOG.md is made from them.
    const file = readdirSync("backlog").find((f) => /^\d+-c60-/.test(f)) ?? "";
    const c60 = readFileSync((globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.C60_BACKLOG ?? `backlog/${file}`, "utf8")
      .split("\n").find((l) => l.startsWith("**C60.")) ?? "";
    const keys = Object.keys(OWNERS).filter((k) => OWNERS[k] === "V3");
    expect(keys.filter((k) => !c60.includes(`\`${k}\``))).toEqual([]);
  });

  it("no test file of src/ holds a bare it.fails: marks go through owned or marked", () => {
    const dirs = ["src/music", "src/lab", "src/engine", "src/store", "src/ui"];
    const bad: string[] = [];
    for (const d of dirs) {
      let files: string[] = [];
      try {
        files = readdirSync(d);
      } catch {
        continue;
      }
      for (const f of files.filter((x) => x.endsWith(".test.ts") || x.endsWith(".test.tsx"))) {
        const src = readFileSync(`${d}/${f}`, "utf8");
        if (/\bit\.fails\(|\btest\.fails\(/.test(src)) bad.push(`${d}/${f}`);
      }
    }
    expect(bad).toEqual([]);
  });
});
