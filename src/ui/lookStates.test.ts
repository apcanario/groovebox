/** The states of the look (spec 8.12, L2), in a file of its own: it and lookStyle.test.ts each play the app for a minute or two, side by side. */
import { expect, it, describe } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

describe("every state with motion moving, with the Still switch and with reduce-motion (L2 Done-when; review S4)", () => {
  // tools/lookstates.py walks the 17 states of L2 slice c three times on a fresh build of this tree (about 2 minutes),
  // as tools/dropcheck.py's motion-off check runs in the smoke: the use tests on each, each state's sign (editing
  // included: a section edited with its yellow outline, review E3), and nothing moving with motion off.
  it("every state reads by fill, bar and hatch, and nothing moves with motion off", { timeout: 420_000 }, () => {
    const out = mkdtempSync(join(tmpdir(), "lookstates-"));
    execFileSync("npx", ["vite", "build", "--outDir", out, "--emptyOutDir", "--logLevel", "error"], { stdio: "pipe" });
    let text: string;
    try {
      text = execFileSync("python3", ["tools/lookstates.py", out], { encoding: "utf8" });
    } catch (e) {
      text = String((e as { stdout?: string }).stdout ?? "");
    }
    rmSync(out, { recursive: true, force: true });
    const res = JSON.parse(text.slice(text.indexOf("{"))) as Record<string, string[]>;
    for (const k of ["pressable", "chosen", "areas", "signs", "still"]) expect(res[k], k).toEqual([]);
    expect(res.seen).toHaveLength(51);
  });
});
