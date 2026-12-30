import { describe, expect, it } from "vitest";
import { refused } from "../tools/out.mjs";

// It asks the function alone: no build is started, so a fault here empties nothing.
describe("which folder a build with a theme may empty (tools/out.mjs)", () => {
  const why = (out: string): string => refused(out, "/nowhere/app", "/nowhere/theme");
  it("not one that holds the app or the theme, and not one in them", () => {
    for (const out of ["/", "/nowhere", "/nowhere/app", "/nowhere/app/src", "/nowhere/theme", "/nowhere/theme/front"]) expect(why(out), out).toMatch(/holds the app or the theme/);
  });
  it("not one with files of another kind, and no file", () => {
    expect(why(import.meta.dirname)).toMatch(/no earlier build/);
    expect(why(import.meta.filename)).toMatch(/no folder/);
  });
  it("a new folder, also with a name that begins as theirs", () => {
    for (const out of ["/nowhere/out", "/nowhere/app-2", "/nowhere/..groove"]) expect(why(out), out).toBe("");
  });
});
