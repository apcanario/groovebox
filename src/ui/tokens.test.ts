// Step G4: the values of both looks come from the token files; the stylesheets define none. `npm run check` compares the
// built files with the token files (tools/tokens.mjs).
import { describe, expect, it } from "vitest";
import look6 from "../look6.css?raw";
import style from "../style.css?raw";

const bare = (css: string): string => css.replace(/\/\*[\s\S]*?\*\//g, "");

describe("tokens (step G4)", () => {
  it("no stylesheet defines a custom property", () => {
    for (const css of [style, look6]) expect(bare(css)).not.toMatch(/[{;]\s*--[\w-]+\s*:/);
  });
  it("style.css holds no colour of its own, but for the black of its masks", () => {
    expect(bare(style).replace(/-webkit-mask:[^;]*;/g, "")).not.toMatch(/#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/);
  });
});
