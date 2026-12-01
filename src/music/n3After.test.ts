/**
 * Row N3 (MELODY-SPEC 7, 7.1): the table of the fourteen top vibes after N3, docs/reviews/N3-after.md. Each cell is
 * one of the first six lines of M5's Done-when (seven columns: bands at the first phrase, bands after four change
 * points, version 3 outside a band, the two floors, fallbacks of 64, every knob audible, only the `melody` block),
 * measured here as m5, m6 and m7Profiles.test.ts measure it, "met" or "unmet" with its numbers and the `it.fails` key
 * that holds it (the key `<vibe>:<line>` of that file's UNMET set). The test fails when the file differs from what the
 * code gives, and a second test proves the check bites.
 */
import { describe, expect, it } from "vitest";
import type { MelodyDef } from "./data.ts";
import { LEAD_SHAPES, PHRASE_BARS, type LeadParams } from "./lead.ts";
import { AUDIT_SEEDS, auditLead } from "./leadAudit.ts";
import { motifFallbacks, resetMotifFallbacks } from "./leadMotif.ts";
import { changeLoops, profileFrom } from "./leadPlanned.ts";
import { playLead, type PlayedNote } from "./leadPrint.ts";
import { phraseBars } from "./leadStyles.ts";
import { melodyAudit4 } from "./melodyAudit.ts";
import { outside4 } from "./profiles4.testkit.ts";
import { STYLES, TOP_IDS } from "./styles.ts";
import after from "../../docs/reviews/N3-after.md?raw";

/** Which profile test holds each vibe's lines. */
const FILE: Record<string, string> = {
  deepTechno: "m5", melodicTechno: "m5", minimalTechno: "m5", deepHouse: "m5", twoStep: "m5",
  progressive: "m6", drumAndBass: "m6", breakbeat: "m6", loFi: "m6", synthwave: "m6",
  dubTechno: "m7", ambient: "m7", downtempo: "m7", drone: "m7",
};

/**
 * FNV-1a over each top vibe's style file without its `melody` block, as at `5a31f9b` (the commit before N3; `git diff
 * 5a31f9b -- src/styles` after N3 is `melody` lines only). A changed field outside the block changes the hash.
 */
const OUTSIDE_MELODY: Record<string, string> = {
  deepTechno: "2ab98fd1",
  melodicTechno: "55d5893e",
  minimalTechno: "7e3a33a6",
  dubTechno: "bcfa1783",
  deepHouse: "590167a1",
  progressive: "8f85bd68",
  drumAndBass: "99dc7c76",
  twoStep: "f4cc4866",
  breakbeat: "90864f8b",
  loFi: "45d7ab7b",
  ambient: "5536d6ae",
  drone: "7242313b",
  downtempo: "d744474d",
  synthwave: "fc0df9c9",
};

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

/** Lines the profile tests do not hold for a vibe (M7's Done-when: Ambient has no L4 line and no knob line). */
const NOT_A_LINE: Record<string, string[]> = { ambient: ["bands-lock", "knobs"] };

/** Notes beside a vibe's row, for what the numbers cannot say. */
const NOTE: Record<string, string> = {
  loFi: "Shape `fall` (N2's pick) not applied: it changes version 3's Lo-fi line (`leadAudit.test.ts`, F4-after), slice b reverted it; `loFi:shape-fall`, `loFi:direction-fall` stay `it.fails` (handoff)",
  ambient: "M7's lines for Ambient: bands L0, version 3, floors, fallbacks, the chain (met); Phrase's minimum falls back on 1 of 4 (C49d, `it.fails`)",
  drone: "`melody: \"v3\"`: plays version 3's notes note for note (met); M5's lines do not apply",
};

const full = (ns: PlayedNote[]): string =>
  ns.map((n) => `${n.at}:${n.midi}:${n.vel.toFixed(4)}:${n.len.toFixed(4)}:${n.accent ?? ""}:${n.repeat ?? ""}:${n.glideFrom ?? ""}`).join(" ");

export function fnv(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}
export const outsideMelody = (id: string): string => {
  const { melody: _m, ...rest } = STYLES[id];
  return fnv(JSON.stringify(rest));
};

/** Seeds outside each band, as "nctShare 8, kept steps 5"; empty when none. */
function bandCounts(id: string, loop: number): string {
  const rows = melodyAudit4(id, AUDIT_SEEDS, { loop });
  const n = new Map<string, number>();
  const name = (s: string) => {
    const b = s.split(" ")[0];
    return s.endsWith("(kept)") ? `kept ${b.toLowerCase()}` : b;
  };
  for (const r of rows)
    for (const m of new Set(outside4([r], STYLES[id]).filter((s) => !s.endsWith("(share of seeds)")).map(name))) n.set(m, (n.get(m) ?? 0) + 1);
  // The counted bands (endClosed, cadencePair) are judged on the share of seeds.
  for (const s of outside4(rows, STYLES[id]).filter((x) => x.endsWith("(share of seeds)"))) {
    const [k, v] = s.split(" ");
    n.set(`${k} ${Math.round(Number(v) * rows.length)} of ${rows.length}`, 0);
  }
  return [...n].map(([m, c]) => (c ? `${m} ${c}` : m)).join(", ");
}

/** One vibe's row: seven cells, each "met" or "unmet: <numbers>, `<key>`". */
function row(id: string): string {
  const def = STYLES[id];
  const f = FILE[id];
  const key = (line: string) => `\`${id}:${line}\` (${f})`;
  const unmet = (numbers: string, line: string) => `unmet: ${numbers}; ${key(line)}`;
  const hash = OUTSIDE_MELODY[id] === outsideMelody(id) ? "met" : `unmet: hash ${outsideMelody(id)}`;
  if (def.melody === "v3") return `| ${def.name} | n/a | n/a | n/a | n/a | n/a | n/a | ${hash} | ${NOTE[id] ?? ""} |`;
  const m = def.melody as MelodyDef;
  const skip = NOT_A_LINE[id] ?? [];

  const l0 = bandCounts(id, 0);
  const every = changeLoops(profileFrom(def.lead!), phraseBars(auditLead(id).gen));
  const l4 = skip.includes("bands-lock") ? null : bandCounts(id, 4 * every);
  const c0 = l0 ? unmet(l0, "bands") : "met";
  const c4 = l4 === null ? "not a line" : l4 ? unmet(l4 === l0 ? "as L0" : l4, "bands-lock") : "met";

  const v3rows = melodyAudit4(id, AUDIT_SEEDS, { version: 3 });
  const v3out = outside4(v3rows, { ...def, lead: { ...def.lead!, bands: {} } }).length;
  const cv3 = v3out > 0 ? "met" : unmet("version 3 inside every band", "v3");

  const floorDistinct = id === "minimalTechno" ? 2 : 3;
  const floors: string[] = [];
  if (m.bands4.motifShape && m.bands4.motifShape[0] < 0.6) floors.push(`motifShape from ${m.bands4.motifShape[0]}`);
  if (id !== "ambient" && !m.bands4.motifShape) floors.push("motifShape not banded");
  if (!m.bands4.distinct || m.bands4.distinct[0] < floorDistinct) floors.push(`distinct from ${m.bands4.distinct?.[0]}`);
  const cfl = floors.length ? `unmet: ${floors.join(", ")}` : "met";

  resetMotifFallbacks();
  melodyAudit4(id, 64);
  const fb = motifFallbacks();
  const cfb = fb === 0 ? "met (0)" : unmet(`${fb} of 64`, "fallback");

  let ck = "not a line";
  if (!skip.includes("knobs")) {
    const { gen, song } = auditLead(id);
    const seeds = [gen.seed, 1, 77, 1234];
    const misses: string[] = [];
    for (const [k, min, max] of KNOBS) {
      let same = 0;
      let fa = 0;
      let fz = 0;
      for (const seed of seeds) {
        const p = { ...gen, seed };
        resetMotifFallbacks();
        const a = full(playLead({ ...p, [k]: min }, 32, song, { version: 4, vibe: id }));
        if (motifFallbacks()) fa++;
        resetMotifFallbacks();
        const b = full(playLead({ ...p, [k]: max }, 32, song, { version: 4, vibe: id }));
        if (motifFallbacks()) fz++;
        if (a === b) same++;
      }
      const what = [same ? `same ${same}` : "", fa || fz ? `fb ${fa}/${fz}` : ""].filter(Boolean).join(", ");
      if (what) misses.push(`${k} ${what}`);
    }
    ck = misses.length ? `unmet (of 4 seeds): ${misses.join("; ")}; keys \`${id}:knob:<knob>\` (${f})` : "met (of 4 seeds)";
  }
  return `| ${def.name} | ${c0} | ${c4} | ${cv3} | ${cfl} | ${cfb} | ${ck} | ${hash} | ${NOTE[id] ?? ""} |`;
}

export function n3AfterTable(): string {
  return [
    "| Vibe | Bands, first phrase (8 seeds) | Bands, after four change points | Version 3 outside a band | Floors | Fallback, 64 seeds | Every knob audible | Only the `melody` block | Note |",
    "|---|---|---|---|---|---|---|---|---|",
    ...TOP_IDS.map(row),
  ].join("\n");
}

describe("the table of the fourteen after N3 (docs/reviews/N3-after.md)", () => {
  it("N3-after.md holds the table the code gives over the fourteen style files", () => {
    const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
    if (env?.N3_AFTER) {
      console.log("\n" + TOP_IDS.map((id) => `  ${id}: "${outsideMelody(id)}",`).join("\n"));
    }
    const table = n3AfterTable();
    if (env?.N3_AFTER) console.log("\n" + table);
    expect(table.split("\n").length).toBe(2 + TOP_IDS.length);
    expect(after.replace(/\r/g, "")).toContain(table);
  }, 120000);

  it("the check fails when a profile changes the table", () => {
    const m = STYLES.downtempo.melody as MelodyDef;
    const keep = m.pitches;
    try {
      (m as { pitches: [number, number] }).pitches = [4, 4];
      expect(after.replace(/\r/g, "")).not.toContain(row("downtempo"));
    } finally {
      (m as { pitches: [number, number] }).pitches = keep;
    }
  });

  it("the check fails when a field outside the melody block changes", () => {
    const def = STYLES.downtempo as { name: string };
    const keep = def.name;
    try {
      def.name = keep + " x";
      expect(outsideMelody("downtempo")).not.toBe(OUTSIDE_MELODY.downtempo);
    } finally {
      def.name = keep;
    }
  });
});
