/**
 * Every knob stays audible (spec 8.5, MELODY-SPEC 4.10; row W1): the knob lines of version 4's four generic profiles
 * (Hook, Phrase, Roll, Drift) and of the thirteen vibes with a `melody` block, by the one harness
 * (knobHarness.testkit.ts) and nothing else: 64 seeds 1 + 7919 i, 32 bars (Lock over four change points), Shape at Rise
 * and Fall; audible when the ends differ on 48 of 64 or more and neither end falls back on any seed; exempt by name:
 * Minimal techno's Tension and Drone's every knob.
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
/** The thirteen vibes with a version 4 `melody` block (Drone's is "v3"). */
export const KNOB_VIBES = [
  "deepTechno", "melodicTechno", "minimalTechno", "deepHouse", "twoStep",
  "progressive", "drumAndBass", "breakbeat", "loFi", "synthwave",
  "dubTechno", "ambient", "downtempo",
] as const;

/**
 * Measured at W1 on `a754acc`'s planner (ends differ on n of 64; fallbacks at the minimum / maximum). The 4-seed lines
 * this replaces had released Melodic techno Variation, 2-step Tension, Progressive and Drum and bass Tension; at 64 seeds
 * Drum and bass Tension misses (fallbacks) and goes back; the others hold. Released here because they hold at 64: Minimal
 * techno Lock, Shape, Variation; 2-step Shape, Progressive Shape and Breakbeat Shape (Rise against Fall, not Free);
 * Drum and bass Variation; Lo-fi Tension.
 */
const UNMET = new Set<string>([
  // Generic profiles: Hook Tension 27, Roll Tension 43, Drift Tension 17 (figures on weak onsets only, 4.2 as it was);
  // Drift Range 46, Variation 44. No end falls back.
  "hook:tension", "roll:tension", "drift:tension", "drift:range", "drift:variation",
  // Deep techno Lock 28 (36 bars), Shape 28, Tension 30, Variation 45; Range fallbacks 64 / 0, Phrase 0 / 64.
  "deepTechno:lock", "deepTechno:shape", "deepTechno:tension", "deepTechno:variation", "deepTechno:range", "deepTechno:phrase",
  // Melodic techno Range fallbacks 1 / 0.
  "melodicTechno:range",
  // Minimal techno Busy 40; Range fallbacks 64 / 0, Phrase 0 / 64 (Tension exempt by name).
  "minimalTechno:density", "minimalTechno:range", "minimalTechno:phrase",
  // Deep house fallbacks: Shape 0 / 4, Range 64 / 0, Register 42 / 42, Phrase 0 / 2.
  "deepHouse:shape", "deepHouse:range", "deepHouse:register", "deepHouse:phrase",
  // 2-step Range fallbacks 64 / 0.
  "twoStep:range",
  // Progressive Range fallbacks 47 / 0, Variation 42.
  "progressive:range", "progressive:variation",
  // Drum and bass Range fallbacks 24 / 0, Tension 0 / 4.
  "drumAndBass:range", "drumAndBass:tension",
  // Breakbeat Phrase fallbacks 0 / 23, Variation 19.
  "breakbeat:phrase", "breakbeat:variation",
  // Lo-fi Busy fallbacks 0 / 2, Shape 0 / 11, Range 8 / 0, Variation 15.
  "loFi:density", "loFi:shape", "loFi:range", "loFi:variation",
  // Synthwave Shape 24, Tension 28 (Hook: its units hold one height, C49b).
  "synthwave:shape", "synthwave:tension",
  // Dub techno Tension 24, Phrase fallbacks 13 / 0, Variation 47.
  "dubTechno:tension", "dubTechno:phrase", "dubTechno:variation",
  // Ambient Tension 25, Phrase fallbacks 2 / 0 (C49d; replaces m7's 4-seed `it.fails` on Phrase's minimum).
  "ambient:tension", "ambient:phrase",
  // Downtempo Tension 7.
  "downtempo:tension",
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

  it("Drone: every knob is exempt by name (melody \"v3\")", () => {
    for (const [key] of KNOB_ENDS) expect(knobVerdict(measureKnob(vibeKnobCase("drone"), key, [1])), key).toMatch(/^exempt/);
  });
});
