/**
 * The notes, times and values of a seeded song in each style, with a fake audio context (restructure step GRV-1).
 * The real Engine plays; Tone's clock, the audio graph and the recorder are stand-ins (src/engine/fakes.testkit.ts): each call
 * into the graph is kept with its path and its arguments. For each vibe two songs play: the song of its file for four bars,
 * and a take drawn from a seed for eight; three vibes then play with a hand on them (a section, a switch, a macro, a new idea,
 * the drop, the harmony pad, a punch pad, a new vibe at the bar). record/run.txt.gz is the answer of the app of main:
 * each note in clear, each other call as a count and a sum for its bar.
 *   FRONT_RUN=write npx vitest run tests/front/run.test.ts     makes the record again (from a commit of main, never to make a red check green)
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { gunzipSync, gzipSync } from "node:zlib";
import { expect, it, vi } from "vitest";

const h = await vi.hoisted(async () => {
  const { fakeClock, fakeRecorder, loggedGraph } = await import("../../src/engine/fakes.testkit.ts");
  return { ...fakeClock(), ...loggedGraph(), ...fakeRecorder() };
});

vi.mock("tone", () => h.tone);
vi.mock("../../src/engine/audio.ts", () => ({ Graph: { build: async () => h.make("") } }));
vi.mock("../../src/engine/recorder.ts", () => h.recorder);

import { Engine } from "../../src/engine/index.ts";
import { STYLE_IDS, vibeSong, vibeStart } from "../../src/music/styles.ts";
import { vibeTake } from "../../src/store/vibeBag.ts";

const RECORD = new URL("./record/run.txt.gz", import.meta.url);
const sha = (s: string): string => createHash("sha256").update(s).digest("hex").slice(0, 10);
/** A value as it was given: a number in full, a stand-in of the graph by its path, a function as a word. */
const word = (v: unknown): string => {
  if (typeof v === "function") return String(v) === "" || /^(function|\(|[a-zA-Z_$][\w$]*\s*=>|async )/.test(Function.prototype.toString.call(v)) ? "fn" : `<${String(v)}>`;
  if (typeof v === "number") return Object.is(v, -0) ? "-0" : String(v);
  if (Array.isArray(v)) return `[${v.map(word).join(",")}]`;
  if (v && typeof v === "object") return `{${Object.entries(v).map(([k, x]) => `${k}:${word(x)}`).join(",")}}`;
  return String(v);
};

/** Plays `bars` bars and writes them down. `hand`: what a person does, before the bar of its number. */
async function run(name: string, e: Engine, bars: number, hand: Record<number, (e: Engine) => void> = {}): Promise<string> {
  h.transport.state = "stopped";
  h.transport.ticks = 0;
  h.ctx.currentTime = 0;
  h.calls.length = 0;
  h.draw.length = 0;
  await e.init();
  const song = e.getSong();
  const out = [`## run: ${name}`, `song ${song.key} ${song.mood} ${song.bpm} bpm, ${song.sections.length} sections, ${sha(JSON.stringify(song))}`];
  h.calls.length = 0;
  e.play();
  for (let bar = 0; bar < bars; bar++) {
    hand[bar]?.(e);
    const lines: string[] = [];
    for (let step = 0; step < 16; step++) {
      const from = h.calls.length;
      h.steps(1);
      h.frame();
      for (const c of h.calls.slice(from)) lines.push(`${step} ${c.path}(${c.args.map(word).join(", ")})`);
    }
    const notes = lines.filter((l) => /\.trigger\w*\(/.test(l));
    const pos = e.position();
    out.push(`bar ${bar + 1}: section ${pos.section}, ${lines.length} calls ${sha(lines.join("\n"))}, ${notes.length} notes`, ...notes.map((l) => `  ${l}`));
  }
  e.stop();
  out.push(`stop: ${h.calls.length} calls in all, song ${sha(JSON.stringify(e.getSong()))}`);
  return out.join("\n");
}

async function all(): Promise<string> {
  const out: string[] = [];
  for (const [i, id] of STYLE_IDS.entries()) {
    const file = new Engine();
    file.loadSong(vibeSong(id)!, vibeStart(id));
    out.push(await run(`${id}, the song of its file`, file, 4));
    const drawn = new Engine();
    drawn.loadSong(vibeTake(id, 20261224 + i * 7919, false)!, vibeStart(id));
    out.push(await run(`${id}, a take from seed ${20261224 + i * 7919}`, drawn, 8));
  }
  for (const [i, id] of [STYLE_IDS[0], STYLE_IDS[7], STYLE_IDS[STYLE_IDS.length - 1]].entries()) {
    const e = new Engine();
    e.loadSong(vibeTake(id, 99 + i, false)!, vibeStart(id));
    out.push(
      await run(`${id}, seed ${99 + i}, with a hand on it`, e, 16, {
        1: (x) => x.switchSection(2),
        2: (x) => x.toggleInstrument(x.position().section, "bass"),
        3: (x) => (x.setMacro(x.position().section, "synth", "bright", 0.9), x.setParam("bass", "cutoff", 0.7)),
        4: (x) => void x.newSeed(x.position().section, "layer1"),
        5: (x) => x.drop(),
        9: (x) => x.harmony({ height: 0.7, expression: 0.4 }, { follow: { pad: true } }),
        10: (x) => (x.harmony(null), x.punch("stutter", true)),
        11: (x) => (x.punch("stutter", false), x.setMorph({ on: true })),
        12: (x) => x.loadSong(vibeTake(STYLE_IDS[3], 5 + i, false)!, 1),
        14: (x) => (x.bpm = 133),
      }),
    );
  }
  return out.join("\n\n") + "\n";
}

it("the notes, times and values of a seeded song in each style are those of the record", async () => {
  const got = await all();
  expect(await all(), "two runs in one process differ").toBe(got);
  if (process.env.FRONT_RUN === "write") {
    writeFileSync(RECORD, gzipSync(got, { level: 9 }));
    console.log(`the record of the runs: ${got.split(/^## /m).length - 1} runs, ${got.split(/^ {2}\d/m).length - 1} notes`);
    return;
  }
  if (!existsSync(RECORD)) throw new Error("no record: FRONT_RUN=write, from a commit of main");
  const was = gunzipSync(readFileSync(RECORD)).toString();
  if (was !== got) {
    const a = was.split("\n"), b = got.split("\n"), at = a.findIndex((l, i) => l !== b[i]);
    const head = [...a.slice(0, at)].reverse().find((l) => l.startsWith("## ")) ?? "";
    throw new Error(`DIFFERENT the runs, first in "${head.slice(3)}", line ${at + 1}\n  was ${a[at]}\n  now ${b[at]}\n  ${a.filter((l, i) => l !== b[i]).length} lines of ${a.length} differ`);
  }
  expect(got.split(/^## /m).length - 1).toBe(STYLE_IDS.length * 2 + 3);
}, 120_000);
