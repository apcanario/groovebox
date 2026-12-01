/**
 * Every knob stays audible (spec 8.5, MELODY-SPEC 4.10; row W1): the knob lines of version 4's four generic profiles
 * (Hook, Phrase, Roll, Drift) and of the twelve vibes with a `melody` block (V2: Ambient is "v3"), by the one harness
 * (knobHarness.testkit.ts) and nothing else: 64 seeds 1 + 7919 i, 32 bars (Lock over four change points), Shape at Rise
 * and Fall; audible when the ends differ on 48 of 64 or more and neither end falls back on any seed; exempt by name:
 * Minimal techno's Tension, Deep techno's Tension (V2; its count printed in the table) and every knob of Drone and Ambient
 * (`melody: "v3"`).
 *
 * The run takes about 90 s of CPU, which put `npm run check` past three minutes (W1: 3 min 4 s with it), so it is kept
 * out of `check` and run by `npm run knobs` (KNOBS=1). Under `check` only the owners line below runs and the knob
 * lines show as skipped. Each line not met is `it.fails` with its owner (owners.testkit.ts) and goes red once it holds.
 */
import { describe, expect, it } from "vitest";
import type { LeadParams } from "./lead.ts";
import { leadKnobs } from "./leadKit.ts";
import { GENERIC_MELODY } from "./leadMotif.ts";
import { GENERIC_PROFILES, changeLoops, plannedBars, type PlannedStyle } from "./leadPlanned.ts";
import { PRINT_BASE, type Playback } from "./leadPrint.ts";
import { KNOB_ENDS, knobName, knobVerdict, measureKnob, vibeKnobCase, type KnobCase } from "./knobHarness.testkit.ts";
import { marked, unowned } from "./owners.testkit.ts";

const PLANNED: PlannedStyle[] = ["hook", "phrase", "roll", "drift"];
/** leadV4.test.ts's base and song for the generic profiles. */
const BASE: LeadParams = { ...PRINT_BASE, variation: 0.5 };
const SONG: Playback = { key: "A", mood: "house", degrees: [0, 5, 3, 4] };
/** The twelve vibes with a version 4 `melody` block (Drone's and, since V2, Ambient's are "v3"). */
export const KNOB_VIBES = [
  "deepTechno", "melodicTechno", "minimalTechno", "deepHouse", "twoStep",
  "progressive", "drumAndBass", "breakbeat", "loFi", "synthwave",
  "dubTechno", "downtempo",
] as const;

/**
 * Measured at W1 on `a754acc`'s planner (ends differ on n of 64; fallbacks at the minimum / maximum). The 4-seed lines
 * this replaces had released Melodic techno Variation, 2-step Tension, Progressive and Drum and bass Tension; at 64 seeds
 * Drum and bass Tension misses (fallbacks) and goes back; the others hold. Released here because they hold at 64: Minimal
 * techno Lock, Shape, Variation; 2-step Shape, Progressive Shape and Breakbeat Shape (Rise against Fall, not Free);
 * Drum and bass Variation; Lo-fi Tension.
 */
const UNMET = new Set<string>([
  // W2 slice a (links, 4.2 step 4: Tension a count) released Hook and Roll Tension, Synthwave and Downtempo Tension,
  // and, as the motifs the new draw gives, Drift Range, Deep techno Variation, Melodic techno Range, Deep house Phrase,
  // Drum and bass Tension. It turned red, measured at W2 slice a: Drum and bass and Breakbeat Register (fallbacks 2 / 2,
  // W3), Drum and bass Variation (45, W3), Lo-fi Tension (fallbacks 0 / 6 at Tension 1, W4: every knob audible on the vibes; W2 fix).
  // W2 slice b (4.2 step 6 and Drift's held tone as a count) released Drift Variation, Deep techno Lock and Shape, Deep
  // house Shape, Breakbeat Register, Lo-fi Busy, Synthwave Shape, Dub techno Variation. Drift Tension 31 (W3; no block value moves it: V2); released by W3 slice b
  // (4.5: Drift's held tone needs no bar line).
  // Deep techno Range fallbacks 64 / 0, Phrase 0 / 64. Its Tension (31) is exempt by name since V2 (4.10; W3 slice a).
  "deepTechno:range", "deepTechno:phrase",
  // Minimal techno Busy 40; Range fallbacks 64 / 0, Phrase 0 / 64 (Tension exempt by name).
  "minimalTechno:density", "minimalTechno:range", "minimalTechno:phrase",
  // Deep house fallbacks: Range 64 / 0, Register 42 / 42.
  "deepHouse:range", "deepHouse:register",
  // 2-step Range fallbacks 64 / 0.
  "twoStep:range",
  // Progressive Range fallbacks 47 / 0, Variation 42.
  "progressive:range", "progressive:variation",
  // Drum and bass Range fallbacks 24 / 0; Register fallbacks 2 / 2, Variation 45 (W2 slice a).
  "drumAndBass:range", "drumAndBass:register", "drumAndBass:variation",
  // Breakbeat Phrase fallbacks 0 / 23, Variation 19.
  "breakbeat:phrase", "breakbeat:variation",
  // Lo-fi Shape 0 / 11, Range 8 / 0, Variation 15; Tension 52 of 64, fallbacks 0 / 6 (W2 slice a).
  "loFi:shape", "loFi:range", "loFi:variation", "loFi:tension",
  // Dub techno Phrase fallbacks 13 / 0. Its Tension (24) released by W3 slice b (4.5: Drift's held tone, no bar line).
  "dubTechno:phrase",
  // Ambient's lines ended with V2: `melody: "v3"`, every knob exempt (W3 slice a).
]);
const test = marked("knobs", UNMET);
const RUN = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.KNOBS === "1";

function genericKnobCase(style: PlannedStyle): KnobCase {
  const gen: LeadParams = { ...BASE, style };
  const pb = plannedBars(leadKnobs(gen));
  return { gen, song: SONG, melody: GENERIC_MELODY[style], phraseBars: pb, every: changeLoops(GENERIC_PROFILES[style], pb) };
}

it("every UNMET key of the knob lines has an owner", () => expect(unowned("knobs", UNMET)).toEqual([]));

describe.runIf(RUN)("every knob is audible on version 4 (4.10, 64 seeds; npm run knobs)", () => {
  for (const style of PLANNED)
    describe(`generic ${style}`, () => {
      for (const [key] of KNOB_ENDS)
        test(style, key)(`${style}, ${knobName(key)}: audible by the harness`, () => {
          expect(knobVerdict(measureKnob(genericKnobCase(style), key))).toBe("audible");
        });
    });

  for (const id of KNOB_VIBES)
    describe(id, () => {
      for (const [key] of KNOB_ENDS)
        test(id, key)(`${id}, ${knobName(key)}: audible by the harness, or exempt by name`, () => {
          expect(knobVerdict(measureKnob(vibeKnobCase(id), key))).toMatch(/^(audible|exempt)/);
        });
    });

  for (const id of ["drone", "ambient"])
    it(`${id}: every knob is exempt by name (melody "v3")`, () => {
      for (const [key] of KNOB_ENDS) expect(knobVerdict(measureKnob(vibeKnobCase(id), key, [1])), key).toMatch(/^exempt/);
    });
});
