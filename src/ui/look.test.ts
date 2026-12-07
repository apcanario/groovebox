/**
 * The look (spec 8.12, the signature look; U1 a): the tokens and nothing else, the two faces, capitals only in Anton,
 * no radius but the record dot, no shadow or blur, gradients only the hatch and the dot grid, opacity only 0.55, 0
 * and 1, the icon table in Sharp 400. Lane geometry and the playhead as before. U1 c: the frame's motion (no label
 * flash, no beat ring, the hatch on --beat, beat marks, record, the tab bar without a marker).
 */
import { describe, expect, it } from "vitest";
import specText from "../../docs/SPEC.md?raw";
import indexHtml from "../../index.html?raw";
import styleCss from "../style.css?raw";
import { Fragment, h, type VNode } from "preact";
import { DialFace, SendFace } from "./components.tsx";
import { ICON_PATHS } from "./icon-paths.ts";
import { ICON_FOR } from "./icons.tsx";
import * as logic from "./logic.ts";
import { beatLights, ELLIPSIS_PX, laneRects, playhead, textPx } from "./logic.ts";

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
 * The one colour literal outside the stylesheet: index.html's theme-color, which must be the value of --ink (the
 * browser reads it before the stylesheet). Nothing else is excepted.
 */
const INK = /--ink: (#[0-9a-fA-F]{6});/.exec(ROOT)?.[1] ?? "";
const THEME_COLOR = `<meta name="theme-color" content="${INK}">`;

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
    // U1 review M5: no alias of a colour at the root either (`--accent: var(--red)` would be a tenth colour property).
    const colours = new Set(Object.keys(want));
    const aliases = [...ROOT.matchAll(/--([a-z0-9-]+):\s*var\(--([a-z0-9-]+)\)\s*;/g)].filter((m) => colours.has(m[2])).map((m) => m[1]);
    expect(aliases).toEqual([]);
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
      if (p === "index.html") text = text.replace(THEME_COLOR, "");
      expect(text, p).not.toMatch(literal);
    }
    expect(ROOT).toMatch(/--ink: #0b0b0b;/);
  });

  it("index.html's theme-color is the value of --ink", () => {
    expect(INK).toBe("#0b0b0b");
    expect(read("index.html")).toContain(THEME_COLOR);
  });
});

describe("two faces (spec 8.12)", () => {
  it("no third face anywhere: no DM Sans, no Space Mono, no monospace, no font from the network", () => {
    for (const p of FILES) {
      expect(SOURCES[p], p).not.toMatch(/Space Mono|monospace|ui-monospace|--mono|fonts\.googleapis|fonts\.gstatic|dm-sans/);
      expect(SOURCES[p], p).not.toMatch(/DM Sans/);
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
    expect(round.map((b) => b.sel)).toEqual([".rec > i"]);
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
    ".drop.build .dhatch, .drop.wind .dhatch",
    ".drop.pending::before",
    ".hstop.pending",
  ];
  const DOTS = [".xy"];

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

describe("the frame's motion (spec 8.12, U1 c)", () => {
  const src = (name: string): string => SOURCES[Object.keys(SOURCES).find((k) => k.endsWith(`/ui/${name}`) || k === `./${name}`)!];
  const motion = src("motion.ts");
  const tsx = FILES.filter((p) => p.endsWith(".tsx")).map((p) => SOURCES[p]).join("\n");
  it("an instrument's label does nothing: no label flash in the motion loop, the markup or the stylesheet", () => {
    expect(motion).toBeTruthy();
    expect(motion).not.toMatch(/--f-|flashLevel/);
    expect("flashLevel" in logic).toBe(false);
    for (const p of FILES) expect(SOURCES[p], p).not.toMatch(/--f-\$\{|var\(--f-|class="flash"|\.flash\b/);
  });
  it("no beat ring and no tab marker: no element or rule for either", () => {
    expect(tsx).not.toMatch(/class="(dring|marker)"/);
    expect(CSS).not.toMatch(/\.dring|\.marker/);
  });
  it("the hatch marches on --beat, one stripe a beat: every hatched rule's position reads --beat and nothing else", () => {
    const hatched = blocks(CSS).filter((b) => /repeating-linear-gradient/.test(b.body));
    expect(hatched.length).toBeGreaterThanOrEqual(3);
    for (const b of hatched) expect(b.body, b.sel).toMatch(/background-position:\s*calc\(var\(--beat\) \* 15\.556px\) 0;/);
    expect(CSS).not.toMatch(/background-position:[^;]*var\(--p\b/);
    // 15.556 px is one tile of the pattern across: 11 px of stripe and gap at 135 degrees (11 x the square root of 2).
    expect(Math.abs(11 * Math.SQRT2 - 15.556)).toBeLessThan(0.001);
  });
  it("nothing animates opacity and nothing has a transition but none", () => {
    for (const b of blocks(CSS)) {
      const t = /(?:^|[;\s])transition:\s*([^;]+);/.exec(b.body);
      if (t) expect(t[1].trim(), b.sel).toBe("none");
      expect(b.body, b.sel).not.toMatch(/animation[^;]*opacity/);
    }
  });
  it("beat marks fill in turn and empty on the bar line: a full row is beat four", () => {
    expect(beatLights(false, 0)).toEqual([false, false, false, false]);
    expect(beatLights(true, 0)).toEqual([true, false, false, false]);
    expect(beatLights(true, 5)).toEqual([true, true, false, false]);
    expect(beatLights(true, 15)).toEqual([true, true, true, true]);
    expect(beatLights(true, 16)).toEqual([true, false, false, false]);
    const mark = blocks(CSS).find((b) => b.sel === ".beats i")!.body;
    expect(mark).toMatch(/width: 11px;/);
    expect(mark).toMatch(/border: 1\.5px solid var\(--paper\);/);
    expect(mark).toMatch(/background: var\(--ink\);/);
    expect(blocks(CSS).find((b) => b.sel === ".beats i.on")!.body).toMatch(/background: var\(--paper\);/);
  });
  it("record: a red ring on the ground; recording, a red tile whose ink dot is cut out on each beat, by a whole step", () => {
    const find = (sel: string) => blocks(CSS).find((b) => b.sel === sel)?.body ?? "";
    expect(find(".rec > i")).toMatch(/border-radius: 50%;[\s\S]*border: var\(--outline\) solid var\(--red\);/);
    expect(find(".rec.recording,\n.rec.finishing")).toMatch(/background: var\(--red\);/);
    expect(find(".rec.recording.cut > i")).toMatch(/visibility: hidden;/);
    expect(find(".still .rec.recording.cut > i")).toMatch(/visibility: visible;/);
    expect(src("App.tsx")).toMatch(/rec\.state === "recording" && pos\.playing && pos\.step % 4 === 0 \? " cut"/);
  });
  it("the tab in use is filled paper with ink, and the strip's words are Newsreader 500", () => {
    const find = (sel: string) => blocks(CSS).find((b) => b.sel === sel)?.body ?? "";
    expect(find(".tab.on")).toMatch(/background: var\(--paper\);[\s\S]*color: var\(--ink\);/);
    expect(find(".sec span")).toMatch(/font-family: var\(--serif\);[\s\S]*font-weight: 500;/);
    expect(find(".sec span")).not.toMatch(/text-transform/);
  });
});


/**
 * Draw a vnode tree to markup, calling function components (the faces below have no hooks). Enough for the shared
 * parts: elements, their class, style and data, text.
 */
function markup(v: unknown): string {
  if (v === null || v === undefined || v === false || v === true) return "";
  if (typeof v === "string" || typeof v === "number") return String(v);
  if (Array.isArray(v)) return v.map(markup).join("");
  const n = v as VNode<Record<string, unknown>>;
  if (n.type === Fragment) return markup(n.props.children);
  if (typeof n.type === "function") return markup((n.type as (p: unknown) => unknown)(n.props));
  const attrs = Object.entries(n.props)
    .filter(([k]) => k !== "children")
    .map(([k, x]) => ` ${k}="${typeof x === "object" ? JSON.stringify(x).replace(/"/g, "'") : String(x)}"`)
    .join("");
  return `<${n.type}${attrs}>${markup(n.props.children)}</${n.type}>`;
}
/** A throwaway DOM-free parse of `markup`'s output: every element's tag and class, in order. */
const elements = (m: string): { tag: string; cls: string }[] =>
  [...m.matchAll(/<([a-z0-9]+)([^>]*)>/g)].map((x) => ({ tag: x[1], cls: /\bclass="([^"]*)"/.exec(x[2])?.[1] ?? "" }));

describe("the dial (spec 8.12, U1 b)", () => {
  const draw = (value: number, bipolar = false): string =>
    markup(h(DialFace, { value, min: 0, max: 1, color: "var(--violet)", bipolar, text: String(Math.round(value * 100)), label: "Cutoff" }));

  it("has no tick and no pointer element, at any value", () => {
    for (const v of [0, 0.37, 0.5, 1]) {
      for (const bip of [false, true]) {
        const m = draw(v, bip);
        expect(m).not.toMatch(/tick|pointer|needle/i);
        const paths = elements(m).filter((e) => e.tag === "path");
        // The track, and the value's arc when it has a length: nothing else is drawn in the ring.
        expect(paths.every((e) => e.cls === "track" || e.cls === "arc"), m).toBe(true);
        expect(paths.filter((e) => e.cls === "track")).toHaveLength(1);
        expect(paths.filter((e) => e.cls === "arc").length).toBeLessThanOrEqual(1);
        expect(elements(m).filter((e) => e.tag === "line" || e.tag === "circle" || e.tag === "polyline")).toHaveLength(0);
      }
    }
  });

  it("a dial with a ghost has one line: one ghost element, and the stylesheet draws it as one 2 px paper line", () => {
    const m = draw(0.6);
    expect(elements(m).filter((e) => /\bghost\b/.test(e.cls))).toHaveLength(1);
    const rules = blocks(CSS).filter((b) => /\.dial \.ghost/.test(b.sel));
    const ghost = rules.find((b) => b.sel === ".dial .ghost")!;
    expect(ghost.body).toMatch(/height: 2px;/);
    expect(ghost.body).not.toMatch(/border|background/);
    const line = rules.find((b) => b.sel === ".dial .ghost::before")!;
    expect(line.body).toMatch(/background: var\(--paper\);/);
    expect(rules.filter((b) => /::after/.test(b.sel))).toHaveLength(0);
  });

  it("the track is 2 px in paper and the value's arc 11 px, square cut; no tick or pointer rule is left", () => {
    const track = blocks(CSS).find((b) => b.sel === ".dial .track")!.body;
    expect(track).toMatch(/stroke: var\(--paper\);/);
    expect(track).toMatch(/stroke-width: 2;/);
    expect(blocks(CSS).find((b) => b.sel === ".dial .arc")!.body).toMatch(/stroke-width: 11;/);
    expect(blocks(CSS).find((b) => b.sel === ".dial .knob path")!.body).toMatch(/stroke-linecap: butt;/);
    expect(CSS).not.toMatch(/\.dial \.(ticks|pointer)/);
  });
});

describe("the send bar (spec 8.12, C47)", () => {
  it("the fill and the ink name sit in a track; the value is outside it, on the ground", () => {
    for (const v of [0, 0.5, 1]) {
      const m = markup(h(SendFace, { label: "Reverb", value: v, color: "var(--mint)" }));
      const track = m.indexOf('class="strack"');
      const value = m.indexOf("<b");
      expect(track).toBeGreaterThan(0);
      // The value follows the track's close: the fill, both names, then </div>, then the value.
      expect(m.slice(track, value)).toMatch(/class="fill".*class="sname".*<\/div>$|class="sname".*class="fill".*class="sname on".*<\/span><\/div>$/);
      expect(m.slice(value)).toBe(`<b>${Math.round(v * 100)}</b></div>`);
      expect(m).toContain(`inset(0 ${100 - v * 100}% 0 0)`);
    }
  });
});

describe("text fit with both faces (spec 8.12)", () => {
  it("the glyph table is an upper bound for Anton in capitals and for Newsreader 500 (tools/glyph_widths.py)", () => {
    // A few widths read from that tool's run (Chrome, the app's files, 10 px): the table holds at least each face's.
    const anton: Record<string, number> = { W: 7.33, M: 7.67, "%": 10.78, "0": 5.16, m: 7.67 };
    const newsreader: Record<string, number> = { W: 10.95, M: 10.81, "%": 8.66, "0": 6.41, m: 9.62 };
    for (const ch of Object.keys(anton)) {
      expect(textPx(ch)).toBeGreaterThanOrEqual(anton[ch]);
      expect(textPx(ch)).toBeGreaterThanOrEqual(newsreader[ch]);
      expect(textPx(ch)).toBeLessThanOrEqual(Math.max(anton[ch], newsreader[ch]) + 0.25);
    }
    expect(ELLIPSIS_PX).toBeGreaterThanOrEqual(7.5);
  });
});

/**
 * U2 a (spec 8.12, "Screen by screen" and "Motion"): Play, the vibe control, DROP and Morph, the harmony pad, read from
 * the stylesheet's rules. The computed colours of every element on those screens, in every DROP state, are checked in
 * the browser by tools/shots.py's PLAY_HUES.
 */
describe("Play, DROP and the harmony pad (spec 8.12, U2 a)", () => {
  const body = (sel: string): string => {
    const b = blocks(CSS).filter((x) => x.sel.replace(/\s+/g, " ") === sel);
    expect(b.length, sel).toBeGreaterThan(0);
    return b.map((x) => x.body).join(";");
  };
  it("a queued tile, cell or switch keeps its words in paper, never in its hue (a hue on the ground is a live value only)", () => {
    for (const b of blocks(CSS).filter((x) => /\.(tile|cell|tog|sec|hstop)[^,]*\.pending/.test(x.sel)))
      expect(b.body, b.sel).not.toMatch(/(^|[;\s])color:\s*var\(--c\)/);
    expect(body(".tile.pending > span")).toMatch(/color: var\(--paper\)/);
  });
  it("row heads are ground tiles with paper words", () => {
    const r = body(".rowhead");
    expect(r).toMatch(/background: var\(--ink\)/);
    expect(r).toMatch(/(^|[;\s])color: var\(--paper\)/);
  });
  it("DROP: four ink segments that count down (none at 55%), paper when on, the hatch under a paper fill a bar at a time", () => {
    expect(body(".drop .segs i")).toMatch(/opacity: 0;/);
    expect(body(".drop .segs i.lit, .drop.off .segs i")).toMatch(/opacity: 1;/);
    expect(body(".drop.on")).toMatch(/background: var\(--paper\)[\s\S]*color: var\(--ink\)/);
    expect(body(".drop.build .dfill, .drop.wind .dfill")).toMatch(/background: var\(--paper\)/);
    // A bar at a time: the fill reads the bar index only, never the place in the bar (--p).
    for (const sel of [".drop.build .dfill", ".drop.wind .dfill"]) {
      expect(body(sel)).toMatch(/--di/);
      expect(body(sel)).not.toMatch(/--p\b/);
    }
  });
  it("the transport's units sit beside their numbers, in Newsreader 500", () => {
    expect(body(".pill")).toMatch(/flex-direction: row/);
    expect(body(".pill span")).toMatch(/font-family: var\(--serif\)[\s\S]*font-weight: 500/);
  });
  it("the vibe control's tiles sit on paper rules", () => {
    expect(body(".vibectl")).toMatch(/background: var\(--paper\)/);
  });
  it("the harmony pad: Now on pistachio, Next on the ground; lanes on rules; a stop with no mood a dash at 55%; Bass's content at 55%", () => {
    expect(body(".hstrip .hnow")).toMatch(/background: var\(--pistachio\)[\s\S]*color: var\(--ink\)/);
    expect(body(".hstrip .hnext")).toMatch(/background: var\(--ink\)/);
    expect(body(".hlane + .hlane::after")).toMatch(/background: var\(--paper\)/);
    expect(body(".hstop.none .hdash")).toMatch(/opacity: 0.55/);
    expect(body(".hstop.none, .hstop.none:disabled")).toMatch(/opacity: 1/);
    expect(body(".hchips .chip.locked > span")).toMatch(/opacity: 0.55/);
    expect(body(".hchips .chip.locked:disabled")).toMatch(/opacity: 1/);
    const harmony = Object.entries(SOURCES).find(([p]) => p.endsWith("/harmony.tsx"))?.[1] ?? "";
    expect(harmony).toMatch(/class="hdash">–</);
  });
});

describe("the desk and the dock (spec 8.12, U3 a)", () => {
  const CSS = read("src/style.css").replace(/\/\*[\s\S]*?\*\//g, "");
  const all = (sel: string): string =>
    [...CSS.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
      .filter((m) => m[1].split(",").map((s) => s.trim().replace(/\s+/g, " ")).includes(sel))
      .map((m) => m[2])
      .join(";");
  it("a pad's level is a 4 px ink bar moved by a transform from --m (var(--m-<instrument>)), never a colour", () => {
    const pulse = all(".deskgrid .cell .pulse");
    expect(pulse).toMatch(/width: 4px/);
    expect(pulse).toMatch(/background: var\(--ink\)/);
    expect(pulse).toMatch(/transform: scaleY\(var\(--m, 0\)\)/);
    for (const m of CSS.matchAll(/([a-z-]+):[^;]*var\(--m[,)-]/g)) expect(m[1]).toBe("transform");
    const pads = Object.entries(SOURCES).find(([p]) => p.endsWith("/DeskPads.tsx"))?.[1] ?? "";
    expect(pads).toMatch(/"--m": `var\(--m-\$\{id\}\)`/);
  });
  it("the header, the halves, the rail, the punch pads, the grid, the strip and the deck sit on paper rules", () => {
    expect(all(".shell.tablet > .hdr")).toMatch(/background: var\(--paper\)/);
    expect(all(".tablet .desk")).toMatch(/background: var\(--paper\)/);
    expect(all(".tablet.landscape .desk")).toMatch(/gap: var\(--rule\)/);
    for (const sel of [".tablet .rail", ".tablet .punchslot", ".tablet .deskgrid", ".tablet .secs", ".tablet .deck"])
      expect(all(sel), sel).toMatch(/background: var\(--paper\)/);
    expect(all(".tablet .rail .tab:not(.on)")).toMatch(/background: var\(--ink\)/);
  });
  it("row heads of the desk: icon in paper, what the row plays in Newsreader 500, sentence case", () => {
    expect(all(".rowhead.deskrow b .ic")).toMatch(/color: var\(--paper\)/);
    const sub = all(".rowhead.deskrow > span");
    expect(sub).toMatch(/font-family: var\(--serif\)[\s\S]*font-weight: 500[\s\S]*text-transform: none/);
  });
});
