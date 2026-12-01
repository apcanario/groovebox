/**
 * Row W2 slice a (MELODY-SPEC 4.2 steps 2, 4 and 5 as V1 rewrote them, 4.3's free-link bullet): pillars and links,
 * free links as a count (round(Tension x tension x E), clamped, at least one from 0.15), off-beat first, the kept
 * `chordTones` band as the cap on beats, the kinds by what stands either side. 64 seeds throughout.
 */
import { describe, expect, it } from "vitest";
import { buildChord } from "./chords.ts";
import { CELL_LIST } from "./cells.ts";
import type { MelodyDef } from "./data.ts";
import { nextSeed } from "./lead.ts";
import { auditLead } from "./leadAudit.ts";
import { leadKnobs, strongOnsets, type LeadKnobs } from "./leadKit.ts";
import { measurePhrase } from "./leadMeasure.ts";
import { drawMotif, figureRoles, suspendMotif, toneOffsets, triadFeasible, walkOk, FREE_AT_LEAST, freeLinks, GENERIC_MELODY, isPillar, motifCell, motifRng, planMotifPhrase, type Motif } from "./leadMotif.ts";
import { changeLoops, checkMelodyBlock, GENERIC_PROFILES, leadProfile, type LeadProfile, type PlanInput, type PlannedStyle } from "./leadPlanned.ts";
import { playLead } from "./leadPrint.ts";
import { phraseBars } from "./leadStyles.ts";
import { scalePitchClasses } from "./scales.ts";

import { STYLES } from "./styles.ts";
import { melodyAudit4Loops } from "./melodyAudit.ts";
import { BLOCK_IDS } from "./melodyTable.testkit.ts";

const STYLES4: PlannedStyle[] = ["hook", "phrase", "roll", "drift"];
const SEEDS64 = Array.from({ length: 64 }, (_, i) => 1 + 7919 * i);
const BANDED = ["deepTechno", "melodicTechno", "minimalTechno", "deepHouse", "drumAndBass", "twoStep", "breakbeat", "loFi", "downtempo", "synthwave"];
/** The twelve vibes with a version 4 block (V2, W3 slice a: Ambient left them, `melody: "v3"`). */
const TWELVE = [...BANDED, "progressive", "dubTechno"];
const pc = (m: number): number => ((m % 12) + 12) % 12;
const FREE = new Set(["passing", "neighbour", "anticipation"]);
const freeOf = (m: Motif): number => m.notes.filter((n) => FREE.has(n.role)).length;

/** A vibe's version 4 profile, its knobs and the cells its motif is drawn from. */
function vibeCase(id: string): { k: LeadKnobs; profile: LeadProfile; melody: MelodyDef } {
  const def = STYLES[id];
  const k = leadKnobs(auditLead(id).gen);
  const profile = leadProfile(id, k.style as PlannedStyle, CELL_LIST, def.lead, 4, def.melody);
  return { k, profile, melody: profile.melody as MelodyDef };
}
function genericCase(style: PlannedStyle): { k: LeadKnobs; profile: LeadProfile; melody: MelodyDef } {
  return { k: leadKnobs({ style, seed: 1 } as never), profile: GENERIC_PROFILES[style], melody: GENERIC_MELODY[style] };
}
function motifOf(c: { k: LeadKnobs; profile: LeadProfile; melody: MelodyDef }, seed: number, tension: number, melody = c.melody): Motif {
  const fit = c.profile.cells.filter((x) => x.styles.includes(c.profile.style));
  return drawMotif(motifCell(fit, seed), { busy: c.k.busy, tension }, melody, motifRng(seed), undefined, c.profile.chordFloor);
}
const CASES = (): [string, { k: LeadKnobs; profile: LeadProfile; melody: MelodyDef }][] => [
  ...STYLES4.map((s): [string, ReturnType<typeof genericCase>] => [`generic ${s}`, genericCase(s)]),
  ...TWELVE.map((id): [string, ReturnType<typeof vibeCase>] => [id, vibeCase(id)]),
];

describe("W2 slice a: links (MELODY-SPEC 4.2 as V1 rewrote it)", () => {
  it("the count: round(Tension x tension x E), clamped to 0 .. E, at least one from 0.15 where E is 1 or more", () => {
    expect(FREE_AT_LEAST).toBe(0.15);
    expect(freeLinks(0, 1, 4)).toBe(0);
    expect(freeLinks(0.1, 1, 4)).toBe(0);
    expect(freeLinks(0.15, 1, 4)).toBe(1);
    expect(freeLinks(0.2, 1, 1)).toBe(1);
    expect(freeLinks(0.5, 1, 3)).toBe(2);
    expect(freeLinks(1, 1, 3)).toBe(3);
    expect(freeLinks(1, 3, 3)).toBe(3);
    expect(freeLinks(0.5, 2, 4)).toBe(4);
    expect(freeLinks(0.2, 0.5, 4)).toBe(0);
    expect(freeLinks(1, 0, 4)).toBe(0);
    expect(freeLinks(1, 1, 0)).toBe(0);
  });

  it("pillars: the first onset, and the last where the unit holds three or more; every other onset a link", () => {
    expect([0, 1].map((i) => isPillar(i, 2))).toEqual([true, false]);
    expect([0, 1, 2].map((i) => isPillar(i, 3))).toEqual([true, false, true]);
    expect([0, 1, 2, 3].map((i) => isPillar(i, 4))).toEqual([true, false, false, true]);
  });

  it("the kinds by what stands either side: equal a neighbour, different passing, before a half bar an anticipation may be drawn", () => {
    expect(figureRoles(4, 1, 1)).toEqual(["neighbour"]);
    expect(figureRoles(4, 0, 2)).toEqual(["passing"]);
    expect(figureRoles(16, -1, 0)).toEqual(["passing", "anticipation"]);
  });

  it("the free links of a unit are round(Tension x tension x E) clamped, with the floor of one, on 64 seeds at Tension 0.2, 0.5 and 1 (generic profiles and twelve vibes)", () => {
    for (const [name, c] of CASES())
      for (const t of [0.2, 0.5, 1])
        for (const seed of SEEDS64) {
          const m = motifOf(c, seed, t);
          if (m.fallback) continue;
          expect(m.eligible, `${name} ${seed}`).toBeTypeOf("number");
          expect(freeOf(m), `${name} ${seed} T${t} E${m.eligible}`).toBe(freeLinks(t, c.melody.tension ?? 1, m.eligible as number));
        }
  });

  it("Drift's held tones are round(Tension x tension x E) of its E holdable tones, on 64 seeds at Tension 0.2, 0.5 and 1 (generic Drift and the Drift vibes)", () => {
    // E is read as the tones Tension 1 holds on the same draw: `held` counts every holdable tone, and a split that no
    // longer fits beside another is skipped (1 seed of Ambient at Tension 1, W2 fix), so `held` is E's upper bound.
    const drift = CASES().filter(([, c]) => c.profile.style === "drift");
    // Generic Drift and Dub techno (W3 slice a: Ambient's `melody` is "v3", V2).
    expect(drift.length).toBeGreaterThanOrEqual(2);
    const holds = (c: ReturnType<typeof genericCase>, seed: number, t: number, at: number): { m: Motif; n: number } => {
      const fit = c.profile.cells.filter((x) => x.styles.includes(c.profile.style));
      const rng = motifRng(seed);
      const d = drawMotif(motifCell(fit, seed), { busy: c.k.busy, tension: t }, c.melody, rng, undefined, c.profile.chordFloor);
      const melody = d.reach !== undefined ? { ...c.melody, reach: d.reach } : c.melody;
      const m = suspendMotif(d, at, melody, rng);
      const ap = (ns: readonly { role: string }[]): number => ns.filter((n) => n.role === "appoggiatura").length;
      return { m, n: ap(m.notes) - ap(d.notes) };
    };
    let some = 0;
    for (const [name, c] of drift)
      for (const t of [0.2, 0.5, 1])
        for (const seed of SEEDS64) {
          const { m, n } = holds(c, seed, t, t);
          const e = holds(c, seed, t, 1).n;
          expect(m.held, `${name} ${seed}`).toBeTypeOf("number");
          expect(e, `${name} ${seed}`).toBeLessThanOrEqual(m.held as number);
          expect(n, `${name} ${seed} T${t} E${e}`).toBe(freeLinks(t, c.melody.tension ?? 1, e));
          some += n;
        }
    expect(some).toBeGreaterThan(0);
  });

  it("every eligible link is counted: at Tension 1, tension 1 and pitches [1, 99], a motif with no free link has no link a kind fits and step 3's walk keeps when freed (generic profiles and twelve vibes, 64 seeds)", () => {
    // E is what drawOnce reports itself; this reads it from outside. At Tension 1 every eligible link goes free, so a
    // motif with none free must have no link that a kind with a weight above 0 fits and whose freeing keeps the walk
    // (MELODY-SPEC 4.2 steps 3 and 4). Only such motifs are judged: where links went free, the walk a later link was
    // judged on held tones since freed (their offsets are gone), so the greedy order cannot be read back from outside.
    // No `chordFloor`, no appoggiatura (W2 fix, M2).
    let judged = 0;
    let links = 0;
    for (const [name, c] of CASES()) {
      const melody: MelodyDef = { ...c.melody, pitches: [1, 99], tension: 1, accented: false };
      const net = melody.net ?? [-1, 0, 1];
      const fit = c.profile.cells.filter((x) => x.styles.includes(c.profile.style));
      for (const seed of SEEDS64) {
        const m = drawMotif(motifCell(fit, seed), { busy: c.k.busy, tension: 1 }, melody, motifRng(seed));
        if (m.fallback || freeOf(m) > 0) continue;
        judged++;
        const ns = m.notes;
        const reach = m.reach ?? Math.max(0, Math.floor(melody.reach ?? 2));
        ns.forEach((_, i) => {
          if (isPillar(i, ns.length) || i + 1 >= ns.length) return;
          links++;
          const kinds = figureRoles(ns[i + 1].at, ns[i - 1].offset, ns[i + 1].offset).filter((r) => melody.figures[r] > 0);
          const without = toneOffsets(ns.filter((_, j) => j !== i));
          const keeps = walkOk(without, reach, net, true) && triadFeasible(without);
          expect(kinds.length > 0 && keeps, `${name} ${seed} link ${i}`).toBe(false);
        });
      }
    }
    expect(judged).toBeGreaterThan(0);
    expect(links).toBeGreaterThan(0);
  });

  it("no free link is a pillar or stands beside another, and each leads to a tone in its unit", () => {
    for (const [name, c] of CASES())
      for (const seed of SEEDS64) {
        const ns = motifOf(c, seed, 1).notes;
        ns.forEach((n, i) => {
          if (!FREE.has(n.role)) return;
          expect(isPillar(i, ns.length), `${name} ${seed} ${i}`).toBe(false);
          expect(ns[i + 1]?.role, `${name} ${seed} ${i}`).toBe("tone");
          expect(FREE.has(ns[i - 1].role), `${name} ${seed} ${i}`).toBe(false);
        });
      }
  });

  it("with every figures weight 0 no link is ever free (Minimal techno), and `tension` multiplies Tension", () => {
    const mt = vibeCase("minimalTechno");
    for (const seed of SEEDS64) expect(freeOf(motifOf(mt, seed, 1)), `${seed}`).toBe(0);
    const g = genericCase("hook");
    const plain: MelodyDef = { ...g.melody, pitches: [1, 99], accented: false };
    let some = 0;
    for (const seed of SEEDS64) {
      expect(freeOf(motifOf(g, seed, 1, { ...plain, tension: 0 })), `${seed}`).toBe(0);
      const twice = motifOf(g, seed, 0.5, { ...plain, tension: 2 });
      expect(freeOf(twice), `${seed}`).toBe(twice.eligible);
      some += freeOf(twice);
    }
    expect(some).toBeGreaterThan(0);
  });

  it("off-beat links go first: where a link on a strong onset is free, every off-beat link free at Tension 1 is free too", () => {
    let strongFree = 0;
    for (const style of STYLES4) {
      const g = genericCase(style);
      // One draw whatever Tension is (pitches never refuse it, no accented figure), so the two motifs share every draw.
      const plain: MelodyDef = { ...g.melody, pitches: [1, 99], accented: false };
      for (const t of [0.2, 0.35, 0.5, 0.75])
        for (const seed of SEEDS64) {
          const a = motifOf(g, seed, t, plain).notes;
          const all = motifOf(g, seed, 1, plain).notes;
          const strong = strongOnsets(a.map((n) => n.at));
          const freeAt = (ns: typeof a): number[] => ns.flatMap((n, i) => (FREE.has(n.role) ? [i] : []));
          for (const i of freeAt(a)) expect(freeAt(all), `${style} ${seed} T${t}`).toContain(i);
          if (freeAt(a).some((i) => strong[i])) {
            strongFree++;
            for (const i of freeAt(all).filter((i) => !strong[i])) expect(freeAt(a), `${style} ${seed} T${t}`).toContain(i);
          }
        }
    }
    expect(strongFree).toBeGreaterThan(0);
  });

  // W2 slice b released it: generic Phrase, major, seed 182138 played a plain restatement's step back off the chord
  // (a stair step after a tritone on a diminished triad); the restatement now turns such a leap the other way.
  it("at Tension 0 no link is free and every onset is a chord tone, on the four generic profiles (three moods) and twelve vibes, 64 seeds", () => {
    for (const [name, c] of CASES()) for (const seed of SEEDS64) expect(freeOf(motifOf(c, seed, 0)), `${name} ${seed}`).toBe(0);
    for (const style of STYLES4)
      for (const mood of ["dark", "major", "deep"] as const) {
        const chords = [0, 5, 2, 6].map((d) => buildChord("F", mood, d).tones);
        const input: PlanInput = { scale: scalePitchClasses("F", mood), tonic: 5, chordAt: (s) => chords[Math.floor(s / 16) % 4] };
        for (const seed of SEEDS64) {
          const r = planMotifPhrase(leadKnobs({ style, seed, tension: 0 } as never), GENERIC_PROFILES[style], input, seed);
          for (const n of r.line.notes) expect(input.chordAt(n.at).map(pc), `${style} ${mood} ${seed} at ${n.at}`).toContain(pc(n.midi));
        }
      }
    for (const id of TWELVE) {
      const { gen, song } = auditLead(id);
      const bars = phraseBars(gen);
      const chordAt = (s: number): number[] => buildChord(song.key, song.mood, song.degrees[Math.floor(s / 16) % song.degrees.length]).tones.map(pc);
      for (let s = gen.seed, i = 0; i < 64; s = nextSeed(s), i++)
        for (const n of playLead({ ...gen, seed: s, tension: 0 }, bars, song, { version: 4, vibe: id })) expect(chordAt(n.at), `${id} ${s} at ${n.at}`).toContain(pc(n.midi));
    }
  });

  it("strong onsets on chord tones stay at or above each banded vibe's kept low end on 64 of 64 at Tension 1", () => {
    for (const id of BANDED) {
      const { gen, song } = auditLead(id);
      const bars = phraseBars(gen);
      const low = STYLES[id].lead!.bands.chordTones![0];
      const scale = scalePitchClasses(song.key, song.mood);
      const chordAt = (s: number): number[] => buildChord(song.key, song.mood, song.degrees[Math.floor(s / 16) % song.degrees.length]).tones;
      for (let s = gen.seed, i = 0; i < 64; s = nextSeed(s), i++) {
        const ns = playLead({ ...gen, seed: s, tension: 1 }, bars, song, { version: 4, vibe: id }).map((n) => ({ at: n.at, len: n.len, midi: n.midi }));
        const ct = measurePhrase(ns, { steps: 16 * bars, scale, chordAt }).chordTones;
        expect(ct ?? 1, `${id} ${s}`).toBeGreaterThanOrEqual(low);
      }
    }
  });
});

describe("W2 slice c: melody.tension in a style file", () => {
  it("is a field, a multiplier from 0.5 to 3; the style files' values sit inside it", () => {
    const m = STYLES.synthwave.melody as MelodyDef;
    for (const t of [0.5, 1, 2.5, 3]) expect(checkMelodyBlock({ ...m, tension: t })).toEqual([]);
    for (const t of [0, 0.4, 3.1, Number.NaN]) expect(checkMelodyBlock({ ...m, tension: t })).toContain("melody.tension: a multiplier 0.5..3");
    const set = Object.entries(STYLES).filter(([, d]) => typeof d.melody === "object" && (d.melody as MelodyDef).tension !== undefined);
    // W4 slice a (MELODY-SPEC 5, V2: W4 sets `tension` on every block but Minimal techno): Deep techno, Melodic techno
    // and Deep house join W2's four; W4 slice b adds Downtempo, Dub techno, Lo-fi and Progressive (docs/reviews/W4.md,
    // rewritten tests).
    expect(set.map(([id]) => id).sort()).toEqual(["breakbeat", "deepHouse", "deepTechno", "downtempo", "drumAndBass", "dubTechno", "loFi", "melodicTechno", "progressive", "synthwave", "twoStep"]);
  });
});

describe("W2 Done-when: no unresolved link on the twelve vibes, before or after Lock", () => {
  // The generic profiles' line is leadV4.test.ts's (the planned phrase, and 16 Lock changes at Lock 0). Here the
  // twelve vibes with a block (W3 slice a: Ambient is "v3"), through the lead, as the audit hears it (`nctResolved` < 1: a non-chord tone not left
  // by step to a chord tone): 64 seeds at Tension 0.35, 0.5 and 1, the first phrase at the style file's Lock and
  // every phrase through the 16th Lock change at Lock 0. A change point comes every `changeLoops` loops: every style
  // file has changeBars 8, so 1 loop on the 8-bar vibes and 2 on the 4-bar vibes (32 phrases there, 16 changes).
  // Measured 0 on every vibe (W2 slice c; the 16 changes on the 4-bar vibes, W2 fix).
  it("no seed holds an unresolved link at Tension 0.35, 0.5 and 1, first phrase and after each of 16 Lock changes at Lock 0", () => {
    const bad: string[] = [];
    for (const id of BLOCK_IDS) {
      const { gen } = auditLead(id);
      const every = changeLoops(vibeCase(id).profile, phraseBars(gen));
      const loops = Array.from({ length: 16 * every }, (_, i) => i + 1);
      for (const tension of [0.35, 0.5, 1]) {
        const play: typeof playLead = (g, ...rest) => playLead({ ...g, tension }, ...rest);
        const off = (rows: { seed: number; melody: { nctResolved: number | null } }[], at: string) => {
          for (const r of rows) if (r.melody.nctResolved !== null && r.melody.nctResolved < 1 - 1e-9) bad.push(`${id} T${tension} ${at} seed ${r.seed}`);
        };
        off(melodyAudit4Loops(id, 64, { play, loops: [0] })[0], "first");
        melodyAudit4Loops(id, 64, { play, lock: 0, loops }).forEach((rows, i) => off(rows, `Lock 0 loop ${i + 1}`));
      }
    }
    expect(bad).toEqual([]);
  }, 300000);
});
