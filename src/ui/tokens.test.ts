// Step G4: the values come from the token file; the stylesheet defines none. `npm run check` compares the built file with
// the token file (tools/tokens.mjs).
import { describe, expect, it } from "vitest";
import style from "../style.css?raw";

const bare = (css: string): string => css.replace(/\/\*[\s\S]*?\*\//g, "");

describe("tokens (step G4)", () => {
  it("style.css defines no custom property", () => {
    expect(bare(style)).not.toMatch(/[{;]\s*--[\w-]+\s*:/);
  });
  it("style.css holds no colour of its own, but for the black of its masks", () => {
    expect(bare(style).replace(/-webkit-mask:[^;]*;/g, "")).not.toMatch(/#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/);
  });
});
