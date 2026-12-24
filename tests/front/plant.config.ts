// The config of vitest for one planted fault of tests/front/plants.mjs (FRONT_PLANT is its name): the same tests, with the
// change put into the file as it is read. Only `node tests/front/front.mjs plant` uses it.
import { resolve, sep } from "node:path";
import { defineConfig, mergeConfig, type UserConfig } from "vite";
import base from "../../vite.config.ts";
// @ts-expect-error a plain module of the proof, with no types
import { PLANTS } from "./plants.mjs";

const root = resolve(import.meta.dirname, "../..");
const plant = (PLANTS as { name: string; files: Record<string, (t: string) => string> }[]).find((p) => p.name === process.env.FRONT_PLANT);
if (!plant) throw new Error(`no plant ${process.env.FRONT_PLANT}`);

export default defineConfig((env) =>
  mergeConfig((base as (e: typeof env) => UserConfig)(env), {
    root,
    plugins: [
      {
        name: "plant",
        enforce: "pre",
        transform(code: string, id: string) {
          const path = id.split("?")[0];
          const change = path.startsWith(root + sep) ? plant.files[path.slice(root.length + 1)] : undefined;
          if (!change) return null;
          const next = change(code);
          if (next === code) throw new Error(`the plant in ${path} changes nothing`);
          return { code: next, map: null };
        },
      },
    ],
  }),
);
