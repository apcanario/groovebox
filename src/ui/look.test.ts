/**
 * The look (spec 8.12, the signature look; U1 a): the tokens and nothing else, the two faces, capitals only in Anton,
 * no radius but the record dot, no shadow or blur, gradients only the hatch and the dot grid, opacity only 0.55, 0
 * and 1, the icon table in Sharp 400. Lane geometry, the playhead and the label flash as before.
 */
import { describe, expect, it } from "vitest";
import specText from "../../docs/SPEC.md?raw";
import indexHtml from "../../index.html?raw";
import styleCss from "../style.css?raw";
import { ICON_PATHS } from "./icon-paths.ts";
import { ICON_FOR } from "./icons.tsx";
import { flashLevel, laneRects, playhead } from "./logic.ts";

/** Every source file of the app (tests aside), as text. */
const SOURCES: Record<string, string> = {
  ...(import.meta.glob(["../**/*.{ts,tsx,css}", "!../**/*.test.ts"], { query: "?raw", import: "default", eager: true }) as Record<string, string>),
  "index.html": indexHtml,
};
/** The app's own font files. */
const ASSETS = import.meta.glob("../assets/*.{woff,woff2,ttf,otf}", { query: "?url", import: "default", eager: true });
const read = (p: string): string => (p === "docs/SPEC.md" ? specText : p === "src/style.css" ? styleCss : SOURCES[p]);

describe("icons (spec 8.12)", () => {
  /** Rows of the spec's icon table: things in the first cell, icons in the second, in the same order. */
  function specTable(): [string, string][] {
    const spec = read("docs/SPEC.md");
    const start = spec.indexOf("| Thing | Icon |");
    expect(start).toBeGreaterThan(0);
    const rows = spec.slice(start).split("\n").slice(2);
    const out: [string, string][] = [];
    for (const row of rows) {
      if (!row.startsWith("|")) break;
      const [things, icons] = row.split("|").slice(1, 3).map((c) => c.split(",").map((x) => x.trim()));
      expect(things.length).toBe(icons.length);
      things.forEach((t, i) => out.push([t, icons[i]]));
    }
    return out;
  }

  it("every thing in the spec's table has the icon the table gives it", () => {
    const table = specTable();
    expect(table.length).toBeGreaterThanOrEqual(27);
    for (const [thing, icon] of table) expect(ICON_FOR[thing as keyof typeof ICON_FOR], thing).toBe(icon);
    expect(Object.keys(ICON_FOR).sort()).toEqual(table.map(([t]) => t).sort());
  });

  it("every icon ships as SVG path data, in the 960 grid of Material Symbols", () => {
    for (const icon of Object.values(ICON_FOR)) {
      const d = ICON_PATHS[icon];
      expect(d, icon).toMatch(/^[Mm][-\d.]+/);
    }
  });
  it("the paths are Material Symbols Sharp, weight 400: three of them, byte for byte (@material-symbols/svg-400 0.50.0, sharp/)", () => {
    expect(ICON_PATHS.horizontal_rule).toBe("M160-450v-60h640v60H160Z");
    expect(ICON_PATHS.add).toBe("M450-450H200v-60h250v-250h60v250h250v60H510v250h-60v-250Z");
    expect(ICON_PATHS.undo).toBe(
      "M259-200v-60h310q70 0 120.5-46.5T740-422q0-69-50.5-115.5T569-584H274l114 114-42 42-186-186 186-186 42 42-114 114h294q95 0 163.5 64T800-422q0 94-68.5 158T568-200H259Z",
    );
  });
});

/** The stylesheet as rule blocks: the selector (or at-rule) and its declarations, at-rules' nesting flattened. */
function blocks(css: string): { sel: string; body: string; inKeyframes: boolean }[] {
  const out: { sel: string; body: string; inKeyframes: boolean }[] = [];
  const stack: string[] = [];
  let buf = "";
  for (const ch of css.replace(/\/\*[\s\S]*?\*\//g, "")) {
    if (ch === "{") {
      stack.push(buf.trim());
      buf = "";
    } else if (ch === "}") {
      const sel = stack.pop() ?? "";
      if (buf.trim()) out.push({ sel, body: buf, inKeyframes: stack.some((s) => s.startsWith("@keyframes")) || sel.startsWith("@keyframes") });
      buf = "";
    } else buf += ch;
  }
  return out;
}

const CSS = read("src/style.css");
const ROOT = CSS.slice(CSS.indexOf(":root {"), CSS.indexOf("}", CSS.indexOf(":root {")) + 1);
const HUES = ["salmon", "mint", "sky", "violet", "mustard", "red", "pistachio"];
const REMOVED = ["bg", "card", "line", "grid", "text", "dim", "mute", "coral", "orange", "teal", "blue", "purple", "yellow", "body", "pad", "r", "gap", "group"];
/** Every source file but this test, the stylesheet included. */
const FILES = Object.keys(SOURCES).filter((p) => !p.endsWith("look.test.ts"));
/**
 * The one colour literal outside the stylesheet: index.html's theme-color, the old ground. index.html is outside
 * what bundle 15 may touch in slice a; docs/reviews/U1.md carries it. Nothing else is excepted.
 */
const CARRIED_LITERAL = '<meta name="theme-color" content="#0a0a0c">';

describe("colours: the tokens of spec 8.12 and nothing else", () => {
  it("the root's colour properties are exactly --ink, --paper and the seven hues, at the spec's values", () => {
    const spec = read("docs/SPEC.md");
    const want: Record<string, string> = {};
    for (const m of spec.matchAll(/^\| `--([a-z]+)` \| `(#[0-9A-Fa-f]{6})` \|/gm)) want[m[1]] = m[2].toLowerCase();
    expect(Object.keys(want).sort()).toEqual(["ink", "paper", ...HUES].sort());
    const got: Record<string, string> = {};
    for (const m of CSS.matchAll(/--([a-z0-9-]+):\s*([^;]+);/g)) if (/#|rgb|hsl/.test(m[2])) got[m[1]] = m[2].trim().toLowerCase();
    expect(got).toEqual(want);
    for (const k of Object.keys(want)) expect(ROOT).toContain(`--${k}: `);
  });

  it("no removed token is defined or used in any source file", () => {
    expect(FILES.length).toBeGreaterThan(20);
    expect(FILES).toContain("index.html");
    const re = new RegExp(`--(${REMOVED.join("|")})(?![\\w-])`);
    for (const p of FILES) expect(SOURCES[p], p).not.toMatch(re);
  });

  it("no colour value outside the token block: no hex, rgb( or hsl(, no color-mix", () => {
    const literal = /#[0-9a-fA-F]{3,8}(?![\w-])|rgba?\(|hsla?\(|color-mix\(/;
    for (const p of FILES) {
      let text = SOURCES[p];
      if (p === "../style.css") text = text.replace(ROOT, "");
      if (p === "index.html") text = text.replace(CARRIED_LITERAL, "");
      expect(text, p).not.toMatch(literal);
    }
    expect(ROOT).toMatch(/--ink: #0b0b0b;/);
  });
});

describe("two faces (spec 8.12)", () => {
  it("no third face anywhere: no DM Sans, no Space Mono, no monospace, no font from the network", () => {
    for (const p of FILES) {
      expect(SOURCES[p], p).not.toMatch(/Space Mono|monospace|ui-monospace|--mono|fonts\.googleapis|fonts\.gstatic|dm-sans/);
      // logic.ts keeps its DM Sans width table until U1 b fits text with both faces (docs/reviews/U1.md).
      if (p !== "./logic.ts") expect(SOURCES[p], p).not.toMatch(/DM Sans/);
    }
  });

  it("every font-family is Anton or Newsreader, through two variables", () => {
    const families = blocks(CSS)
      .filter((b) => b.sel !== "@font-face")
      .flatMap((b) => [...b.body.matchAll(/font-family:\s*([^;]+);/g)].map((m) => m[1].trim()));
    expect(families.length).toBeGreaterThan(10);
    for (const f of families) expect(["var(--display)", "var(--serif)"], f).toContain(f);
    expect(ROOT).toMatch(/--display: "Anton", sans-serif;/);
    expect(ROOT).toMatch(/--serif: "Newsreader", serif;/);
    for (const p of FILES) if (!p.endsWith(".css")) expect(SOURCES[p], p).not.toMatch(/fontFamily|font-family/);
  });

  it("both faces are the app's own files, and only they", () => {
    const faces = blocks(CSS).filter((b) => b.sel === "@font-face");
    expect(faces).toHaveLength(2);
    expect(faces[0].body).toMatch(/font-family: "Anton";[\s\S]*font-weight: 400;[\s\S]*url\("\.\/assets\/anton-latin-400\.woff2"\)/);
    expect(faces[1].body).toMatch(/font-family: "Newsreader";[\s\S]*font-weight: 400 500;[\s\S]*url\("\.\/assets\/newsreader-latin-opsz-wght\.woff2"\)/);
    expect(Object.keys(ASSETS).sort()).toEqual(["../assets/anton-latin-400.woff2", "../assets/newsreader-latin-opsz-wght.woff2"]);
    // The Newsreader file has an optical-size axis (opsz 6 to 72): optical sizing is on.
    expect(blocks(CSS).find((b) => b.sel.split(",").map((s) => s.trim()).includes("body"))?.body).toMatch(/font-optical-sizing: auto;/);
  });

  it("capitals are set only where the face is Anton", () => {
    const upper = blocks(CSS).filter((b) => /text-transform:\s*uppercase/.test(b.body));
    expect(upper.length).toBeGreaterThan(0);
    for (const b of upper) expect(b.body, b.sel).toMatch(/font-family: var\(--display\);/);
    for (const p of FILES) if (!p.endsWith(".css")) expect(SOURCES[p], p).not.toMatch(/textTransform|text-transform/);
  });
});

describe("shapes (spec 8.12)", () => {
  it("no corner radius but 50% on the record dot", () => {
    const round = blocks(CSS).filter((b) => /border-radius/.test(b.body));
    expect(round.map((b) => b.sel)).toEqual([".rec i"]);
    expect(round[0].body).toMatch(/border-radius: 50%;/);
    for (const p of FILES) if (!p.endsWith(".css")) expect(SOURCES[p], p).not.toMatch(/borderRadius|border-radius/);
  });

  it("no shadow, glow, filter or blur", () => {
    for (const p of FILES) {
      if (p.endsWith(".css")) expect(SOURCES[p], p).not.toMatch(/box-shadow|text-shadow|backdrop-filter|blur\(|(^|[\s;{])filter\s*:/);
      else expect(SOURCES[p], p).not.toMatch(/boxShadow|textShadow|backdropFilter|box-shadow|text-shadow|blur\(/);
    }
  });

  /** The rules allowed a gradient: the hatch (next bar, DROP's build, a Colour stop waiting) and the XY pad's dot grid. */
  const HATCHED = [
    ".sec.pending::before, .tile.pending::before, .cell.pending::before, .tog.pending::before",
    ".drop.build .dfill",
    ".drop.pending::before",
    ".hstop.pending",
  ];
  const DOTS: string[] = [];

  it("every gradient is the hatch (hard stops, one hue and ink) or the dot grid (paper dots on ink)", () => {
    const hue = `var\\(--(?:${HUES.join("|")}|c|hc)\\)`;
    const hatch = new RegExp(`^repeating-linear-gradient\\(135deg, ${hue} 0 5px, var\\(--ink\\) 5px 11px\\)$`);
    const dots = /^radial-gradient\(var\(--paper\) [\d.]+px, var\(--ink\) [\d.]+px\)$/;
    const found = blocks(CSS).filter((b) => /gradient\(/.test(b.body));
    expect(found.map((b) => b.sel.replace(/\s+/g, " ")).sort()).toEqual([...HATCHED, ...DOTS].sort());
    for (const b of found) {
      const gs = [...b.body.matchAll(/[a-z-]*gradient\((?:[^()]|\([^()]*\))*\)/g)].map((m) => m[0]);
      expect(gs.length, b.sel).toBe(1);
      expect(DOTS.includes(b.sel) ? dots.test(gs[0]) : hatch.test(gs[0]), `${b.sel}: ${gs[0]}`).toBe(true);
    }
    for (const p of FILES) if (!p.endsWith(".css")) expect(SOURCES[p], p).not.toMatch(/gradient\(/);
  });

  it("opacity only 0.55, 0 and 1, never in a transition or @keyframes", () => {
    const all = blocks(CSS);
    const values = all.flatMap((b) => [...b.body.matchAll(/(?:^|[;\s])opacity:\s*([^;]+);/g)].map((m) => m[1].trim()));
    expect(values.length).toBeGreaterThan(5);
    for (const v of values) expect(["0.55", "0", "1"], v).toContain(v);
    for (const b of all) {
      expect(b.body, b.sel).not.toMatch(/transition[^;]*opacity/);
      if (b.inKeyframes) expect(b.body, b.sel).not.toMatch(/opacity/);
    }
    for (const p of FILES) if (!p.endsWith(".css")) expect(SOURCES[p], p).not.toMatch(/\bopacity\s*:|style\.opacity/);
  });
});

describe("lane geometry (spec 8.12)", () => {
  it("places each note by its step and length on the 16-step grid, cut at the bar's end", () => {
    const r = laneRects([
      { step: 0, len: 4, shift: 0, pitch: 60 },
      { step: 8, len: 2, shift: 0, pitch: 67 },
      { step: 14, len: 8, shift: 0, pitch: 64 },
    ]);
    expect(r).toHaveLength(3);
    expect(r[0].x).toBeCloseTo(0.375);
    expect(r[1].x).toBeCloseTo(50.375);
    expect(r[2].x + r[2].w).toBeLessThanOrEqual(100);
    expect(r[2].e).toBe(16);
    // Higher notes are drawn higher.
    expect(r[1].y).toBeLessThan(r[2].y);
    expect(r[2].y).toBeLessThan(r[0].y);
  });

  it("swing moves a note by its shift", () => {
    const [a] = laneRects([{ step: 3, len: 1, shift: 0.25, pitch: 60 }]);
    expect(a.s).toBeCloseTo(3.25);
  });

  it("drums: hats on top, clap in the middle, kick at the bottom", () => {
    const [hat, clap, kick] = laneRects([
      { step: 2, len: 1, shift: 0, voice: "hat" },
      { step: 4, len: 1, shift: 0, voice: "clap" },
      { step: 0, len: 1, shift: 0, voice: "kick" },
    ]);
    expect(hat.y).toBeLessThan(clap.y);
    expect(clap.y).toBeLessThan(kick.y);
    expect(kick.y + kick.h).toBeLessThanOrEqual(100);
  });

  it("pitched notes are a fifth of the lane tall and stay inside it", () => {
    const r = laneRects([
      { step: 0, len: 1, shift: 0, pitch: 48 },
      { step: 4, len: 1, shift: 0, pitch: 72 },
    ]);
    for (const n of r) {
      expect(n.h).toBe(20);
      expect(n.y).toBeGreaterThanOrEqual(0);
      expect(n.y + n.h).toBeLessThanOrEqual(100);
    }
    expect(r.map((n) => n.k)).toEqual(["48", "72"]);
  });

  it("chord notes stay apart: each is shorter than the gap to the next (bundle 4 review M1)", () => {
    const chord = [48, 55, 60, 64, 67].map((pitch) => ({ step: 0, len: 4, shift: 0, pitch }));
    const r = laneRects(chord).sort((a, b) => a.y - b.y);
    for (let i = 1; i < r.length; i++) expect(r[i - 1].y + r[i - 1].h).toBeLessThan(r[i].y);
    for (const n of r) expect(n.y + n.h).toBeLessThanOrEqual(100);
  });
});

describe("the playhead keeps time", () => {
  it("sits on the step heard and sweeps toward the next one, never past it", () => {
    const stepMs = 60000 / 120 / 4; // 125 ms at 120 bpm
    expect(playhead(5, 0, stepMs, false)).toBe(5);
    expect(playhead(5, 62.5, stepMs, false)).toBeCloseTo(5.5);
    expect(playhead(5, 400, stepMs, false)).toBe(6); // a late frame waits for the next step
    expect(playhead(15, 125, stepMs, false)).toBe(16);
  });
  it("with motion off it jumps from step to step", () => {
    expect(playhead(7, 100, 125, true)).toBe(7);
  });
});

describe("a label brightens on each note it plays", () => {
  const notes = [
    { step: 0, shift: 0 },
    { step: 4, shift: 0 },
    { step: 0, shift: 0, held: true },
  ];
  it("full on the note, fading over a step and a half", () => {
    expect(flashLevel(notes, 4)).toBe(1);
    expect(flashLevel(notes, 4.75)).toBeCloseTo(0.5);
    expect(flashLevel(notes, 6)).toBe(0);
    expect(flashLevel(notes, 0.5)).toBeCloseTo(2 / 3);
  });
  it("a note held over from the bar before does not flash", () => {
    expect(flashLevel([{ step: 0, shift: 0, held: true }], 0)).toBe(0);
  });
});
