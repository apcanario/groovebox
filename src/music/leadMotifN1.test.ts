/**
 * Row N1 (bundle 11e, Carried C49, C51, C52, C53): the planner's missing features, slice a. Each test fails on the
 * planner before its fix (measured counts in docs/reviews/N1.md, "Slice a").
 */
import { describe, expect, it } from "vitest";
import { motifFallbacks, resetMotifFallbacks } from "./leadMotif.ts";
import { melodyAudit4 } from "./melodyAudit.ts";

describe("lead version 4 planner, N1 slice a", () => {
  it("Minimal techno falls back to version 3 on 0 of 64 seeds at default knobs (C52b; 64 of 64 before)", () => {
    // Its pool [0, 3, 7] leaves the root and third of a chord on another degree out of the ladder: the closed ending
    // lands on the fifth there (spec 10.3), and a unit on a one-pitch-class ladder holds a pitch rather than leap.
    resetMotifFallbacks();
    melodyAudit4("minimalTechno", 64);
    expect(motifFallbacks()).toBe(0);
  });
});
