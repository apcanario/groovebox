/**
 * GRV-1: src/ui/file-out.js is the engine `file-out`, written in the form of the toolkit's engines in
 * docs/plans/grv-1/engines/file-out/ (its interface file and its interface test are there). The toolkit does not hold it
 * yet, so it has no lock: this test holds the copy of the app equal to that file, byte for byte. When the toolkit has
 * the engine: take it into src/engines/ with take.py, and delete this copy and this test.
 */
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("the app's file-out.js is the engine of docs/plans/grv-1/engines/file-out/, byte for byte", () => {
  const here = readFileSync(new URL("./file-out.js", import.meta.url));
  const there = readFileSync(new URL("../../docs/plans/grv-1/engines/file-out/file-out.js", import.meta.url));
  expect(here.equals(there)).toBe(true);
});
