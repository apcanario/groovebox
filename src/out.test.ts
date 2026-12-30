import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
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
  it("an earlier build, but no root of a repo with an index.html, and no link to the app", () => {
    const box = mkdtempSync(join(tmpdir(), "grv-out-"));
    try {
      const make = (name: string, folders: string[], files: string[]): string => {
        for (const f of folders) mkdirSync(join(box, name, f), { recursive: true });
        for (const f of files) writeFileSync(join(box, name, f), "");
        return join(box, name);
      };
      const app = make("app", ["src", "assets"], ["index.html"]);
      const said = (out: string): string => refused(out, app, "/nowhere/theme");
      expect(said(make("built", ["assets"], ["index.html"]))).toBe("");
      for (const [name, folders, files] of [["repo", ["assets", ".git"], ["index.html"]], ["site", ["assets"], ["index.html", "package.json"]], ["page", ["css"], ["index.html"]]] as const) expect(said(make(name, [...folders], [...files])), name).toMatch(/no earlier build/);
      symlinkSync(app, join(box, "link"));
      expect(said(join(box, "link"))).toMatch(/holds the app/);
      expect(said(join(box, "link/new"))).toMatch(/stands in one/);
    } finally {
      rmSync(box, { recursive: true, force: true });
    }
  });
  it("a new folder, also with a name that begins as theirs", () => {
    for (const out of ["/nowhere/out", "/nowhere/app-2", "/nowhere/..groove"]) expect(why(out), out).toBe("");
  });
});
