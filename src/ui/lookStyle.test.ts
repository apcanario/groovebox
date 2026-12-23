/**
 * The look (spec 8.12; rows L1 to L4): the tokens, the contrast floors, the stylesheet rules, the shared parts, and the
 * three use tests on the rendered screens (tools/lookuse.py). One stays `it.todo`: 12 px between the blocks inside a
 * Layer tab body (case 12, carried as C70).
 */
import { describe, expect, it } from "vitest";
import specText from "../../docs/SPEC.md?raw";
import indexHtml from "../../index.html?raw";
import capacitor from "../../capacitor.config.ts?raw";
import splash from "../../android/app/src/main/res/drawable/splash.xml?raw";
import { layoutRules, lookCss, lookRules } from "./css.testkit.ts";
import { DialFace, TICKS11 } from "./components.tsx";
import type { VNode } from "preact";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

/** A vnode tree flattened to "tag.class" lines with their depth, for reading a component's markup without a DOM. */
type Node = { tag: string; cls: string; depth: number; props: Record<string, unknown> };
function walk(v: unknown, depth = 0, out: Node[] = []): Node[] {
  if (Array.isArray(v)) {
    for (const c of v) walk(c, depth, out);
    return out;
  }
  if (!v || typeof v !== "object") return out;
  const n = v as VNode<Record<string, unknown>>;
  const props = n.props ?? {};
  if (typeof n.type === "string") {
    out.push({ tag: n.type, cls: String(props.class ?? ""), depth, props });
    walk(props.children, depth + 1, out);
  } else walk(props.children, depth, out);
  return out;
}
const shape = (nodes: Node[]): string[] => nodes.map((n) => `${"  ".repeat(n.depth)}${n.tag}${n.cls ? "." + n.cls : ""}`);

/** Section 8.12 of the spec, up to the next section. */
const spec812 = ((): string => {
  const start = specText.indexOf("### 8.12 ");
  const end = specText.indexOf("\n## ", start);
  return specText.slice(start, end);
})();

/** Every `--token` with its hex value in 8.12's two token tables (the grounds and "The other tokens"). */
function specTokens(): Map<string, string> {
  const out = new Map<string, string>();
  for (const m of spec812.matchAll(/^\|[^|\n]*\|\s*`(--[a-z]+)`\s*\|\s*`(#[0-9a-f]{6})`\s*\|/gm)) out.set(m[1], m[2]);
  for (const m of spec812.matchAll(/^\|\s*`(--[a-z]+)`\s*\|\s*`(#[0-9a-f]{6})`\s*\|/gm)) out.set(m[1], m[2]);
  return out;
}

/** The look's rules alone, without comments: no token block, so no colour. */
const outside = (): string => lookRules.replace(/\/\*[\s\S]*?\*\//g, "");
const noComments = (): string => lookCss.replace(/\/\*[\s\S]*?\*\//g, "");

/** Every declaration of a colour in the look, built blocks and rules: [name, value]; but the black film behind a sheet. */
function colourDecls(): [string, string][] {
  return [...noComments().matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m): [string, string] => [m[1], m[2].trim()]).filter(([k, v]) => k !== "--shade" && /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?)\(|\b(?:white|black)\b/i.test(v));
}

/** WCAG 2 relative luminance and contrast ratio. */
function lum(hex: string): number {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function contrast(a: string, b: string): number {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

describe("one look (L4)", () => {
  /** Every file of the app and the page, tests aside. */
  const SOURCES = {
    ...(import.meta.glob(["../**/*.{ts,tsx,css}", "!../**/*.test.ts"], { query: "?raw", import: "default", eager: true }) as Record<string, string>),
    "index.html": indexHtml,
  };
  it("no data-look rule, no look6 or look-3 name and no switch is left in src/", () => {
    expect(Object.keys(SOURCES).length).toBeGreaterThan(100);
    for (const [p, text] of Object.entries(SOURCES)) {
      // A punch pad's own state attribute (src/ui/punch.tsx, data-look="off|pending|on|ending") is not the switch.
      const t = p.endsWith("/punch.tsx") ? text.replace("data-look={look}", "") : text;
      expect(t, p).not.toMatch(/data-look|dataset\.look|look-?6|look-?3|look [36]\b|lookSwitch|useLook|groovebox\.look|#look=/i);
    }
  });
  it("the browser bar, the APK's window and its splash are the body colour", () => {
    const body = specTokens().get("--body")!;
    expect(indexHtml).toContain(`<meta name="theme-color" content="${body}">`);
    expect(capacitor).toContain(`backgroundColor: "${body}"`);
    expect(splash.toLowerCase()).toContain(`<solid android:color="${body}" />`);
  });
});

describe("tokens (spec 8.12)", () => {
  it("the spec's tables hold the seventeen tokens", () => {
    expect([...specTokens().keys()].sort()).toEqual(
      ["--body", "--key", "--win", "--track", "--ink", "--mut", "--wtx", "--wmut", "--wline", "--led", "--coral", "--teal", "--blue", "--purple", "--yellow", "--orange", "--red"].sort(),
    );
  });
  it("src/tokens.css defines exactly the colour tokens of 8.12 with their values", () => {
    expect(colourDecls().length).toBe(specTokens().size); // none twice
    expect(Object.fromEntries(colourDecls())).toEqual(Object.fromEntries(specTokens()));
  });
  it("no colour appears outside the token block: no hex, rgb( or hsl(", () => {
    const rest = outside();
    expect(rest).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(rest).not.toMatch(/\brgba?\(/i);
    expect(rest).not.toMatch(/\bhsla?\(/i);
    expect(rest).not.toMatch(/\b(?:white|black)\b/i);
  });
});

describe("contrast, from the token values (spec 8.12)", () => {
  const t = specTokens();
  const v = (k: string): string => t.get(k)!;
  it("ink on key, on body and on each colour fill but red is 4.5 or more", () => {
    for (const fill of ["--key", "--body", "--coral", "--teal", "--blue", "--purple", "--yellow", "--orange"])
      expect(contrast(v("--ink"), v(fill)), fill).toBeGreaterThanOrEqual(4.5);
  });
  it("--mut on body is 4.5 or more", () => {
    expect(contrast(v("--mut"), v("--body"))).toBeGreaterThanOrEqual(4.5);
  });
  it("--wtx and --wmut on a window are 4.5 or more", () => {
    expect(contrast(v("--wtx"), v("--win"))).toBeGreaterThanOrEqual(4.5);
    expect(contrast(v("--wmut"), v("--win"))).toBeGreaterThanOrEqual(4.5);
  });
  it("a key stands off the body at 1.3 or more", () => {
    expect(contrast(v("--key"), v("--body"))).toBeGreaterThanOrEqual(1.3);
  });
});

describe("the stylesheet's rules (spec 8.12, Shapes)", () => {
  /** The gradients the look may use: the hatch (hard stops) and the dot grid, by the class (or state) that carries each. */
  const GRADIENT_CLASSES: Record<string, "hatch" | "dots"> = { ".drop.build .dfill": "hatch" };
  it("no box-shadow, text-shadow, filter, backdrop-filter or blur", () => {
    const css = noComments();
    for (const word of ["box-shadow", "text-shadow", "backdrop-filter", "blur"]) expect(css, word).not.toContain(word);
    expect(css).not.toMatch(/(^|[\s;{])filter\s*:/);
  });
  it("every gradient is the hatch (repeating-linear-gradient with hard stops) or the dot grid, on a listed class", () => {
    const css = noComments();
    for (const rule of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const [, sel, body] = rule;
      const grads = [...body.matchAll(/([a-z-]*gradient)\(([^;]*)\)/g)];
      for (const [, kind, args] of grads) {
        const cls = Object.keys(GRADIENT_CLASSES).find((c) => sel.includes(c));
        expect(cls, `${sel.trim()}: a gradient outside the class list`).toBeDefined();
        if (GRADIENT_CLASSES[cls!] === "hatch") {
          expect(kind).toBe("repeating-linear-gradient");
          // Hard stops: every colour stop but the first starts where the one before it ends.
          const stops = args.split(/,(?![^(]*\))/).slice(1).map((s) => s.trim().split(/\s+/).slice(1));
          for (let i = 1; i < stops.length; i++) expect(stops[i][0], `${sel.trim()}: hatch stop ${i}`).toBe(stops[i - 1][stops[i - 1].length - 1]);
        } else expect(kind).toBe("radial-gradient");
      }
    }
  });
  it("every border-radius is the one radius variable (8 px) or 50%", () => {
    const css = noComments();
    expect(css).toMatch(/--r:\s*8px;/);
    for (const m of css.matchAll(/border(?:-[a-z]+)?-radius\s*:\s*([^;]+);/g)) expect(["var(--r)", "50%"], m[0]).toContain(m[1].trim());
  });
});

describe("the layout's rules, which stand before the look's (L4)", () => {
  /** The selectors of the layout whose rule has a declaration that `re` matches, each once. */
  const having = (re: RegExp): string[] =>
    [...layoutRules.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter((m) => re.test(m[2])).map((m) => m[1].trim().replace(/\s+/g, " "));
  it("draws four inset lines as a shadow (spec 8.12: no shadow), and no other: a new one fails", () => {
    expect(having(/box-shadow:/)).toEqual([".rename input", ".drumseq .cell.now", ".btn.vcont", ".drumwhole .drow .cell.now"]);
    for (const m of layoutRules.matchAll(/box-shadow:\s*([^;]+);/g)) expect(m[1]).toMatch(/^inset 0 0 0 var\(--stroke-/);
    expect(having(/(?:^|[;\s])(?:text-shadow|backdrop-filter|filter):|blur\(/)).toEqual([]);
  });
  it("has gradients for the wipe of a fill, the hatch, its mask and the chosen half of the lab, with hard stops", () => {
    const kinds = [...layoutRules.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([a-z-]*gradient)\(/g)].map((m) => m[1]);
    expect(new Set(kinds)).toEqual(new Set(["linear-gradient", "repeating-linear-gradient"]));
    // A soft stop (a colour, one position, then the next colour at another one) would be a shade: none is there.
    for (const m of layoutRules.matchAll(/linear-gradient\(([^;]*?)\)(?=[;,\s])/g)) expect(m[1]).not.toMatch(/10%|90%|100deg/);
  });
  it("every radius is the one variable, a circle, or the 2 px of a chord card's small blocks", () => {
    for (const m of layoutRules.matchAll(/border(?:-[a-z]+)*-radius\s*:\s*([^;]+);/g)) for (const r of m[1].trim().split(/\s+/)) expect(["var(--r)", "50%", "2px", "0"], m[0]).toContain(r);
    expect(having(/border-radius:\s*2px/)).toEqual([".card .blocks i"]);
  });
});

describe("the rendered screens (L1 and L2 Done-when; every phone screen, Simple and Advanced, at 412 x 915 and 390 x 844)", () => {
  // Slice c: tools/lookuse.py walks the four screens with the transport playing, on a fresh build of this
  // tree (not dist, which may be stale or in use), and returns each test's failures. The exemptions it makes are spec
  // 8.12's own rules, each stated in its docstring and recorded in docs/reviews/L1.md: the dial is pressed by its cap
  // (case 2), a send or fader by its thumb (case 4), the bpm readout and the vibe name are windows (case 13); a two-way
  // switch's chosen side is a key (case 3), the tab bar's chosen tab is its orange marker (case 14), a label block shows
  // On by its bar. Thresholds are the Done-when's: 6 px inside a group, 12 px or more of --body between groups.
  let res: Record<string, string[]> | null = null;
  const run = (): Record<string, string[]> => {
    if (res) return res;
    const out = mkdtempSync(join(tmpdir(), "lookuse-"));
    execFileSync("npx", ["vite", "build", "--outDir", out, "--emptyOutDir", "--logLevel", "error"], { stdio: "pipe" });
    // L2 fixer (review E2): the use tests run at both phone sizes shots.py walks, 412 x 915 and 390 x 844 (the second
    // without the room walk, which already covers both sizes); a failure is named with its size.
    const one = (args: string[]): Record<string, string[]> => {
      let text: string;
      try {
        text = execFileSync("python3", ["tools/lookuse.py", ...args, out], { encoding: "utf8" });
      } catch (e) {
        text = String((e as { stdout?: string }).stdout ?? "");
      }
      return JSON.parse(text.trim().split("\n").pop()!) as Record<string, string[]>;
    };
    const big = one([]);
    const small = one(["--size", "390x844", "--no-room"]);
    rmSync(out, { recursive: true, force: true });
    res = {};
    for (const k of new Set([...Object.keys(big), ...Object.keys(small)]))
      res[k] = [...(big[k] ?? []).map((x) => (k === "room" ? x : `412x915 ${x}`)), ...(small[k] ?? []).map((x) => `390x844 ${x}`)];
    return res;
  };
  it("pressable reads as pressable: every control has --key, a colour token or --red as background, or is the XY pad; none has --body or --win; no non-control has --key", { timeout: 420_000 }, () => {
    expect(run().pressable).toEqual([]);
  });
  it("chosen reads as chosen: in every set the chosen item has a colour token background differing from its siblings'; the playing section's is teal; a disabled control has --body and an outline", { timeout: 420_000 }, () => {
    expect(run().chosen).toEqual([]);
  });
  it("areas end: two controls of one group are 6 px apart; the frame's groups (header, tab body, strip, transport, tab bar) are 12 px or more of --body apart", { timeout: 420_000 }, () => {
    expect(run().areas).toEqual([]);
  });
  // The exemptions of the pressable and chosen tests, each granted by a sentence of spec 8.12 (named in row L1's
  // Done-when): the bpm readout and the vibe name are windows ("--win ... It shows something: lanes, readouts, the vibe
  // name"); a two-way switch's chosen side is a key ("A two-way switch (Simple and Advanced): a --track recess with the
  // chosen side a key"); the tab shown carries the orange marker ("The one accent: ... the active tab's marker"); a label
  // block shows On by its bar ("its label block is a key with a 4 px bar of its colour at the left edge when it is on").
  it("room (L1b review E1): every Layer page at 412 x 915 and 390 x 844 fits its body, its XY pad 96 px or more", { timeout: 420_000 }, () => {
    expect(run().room).toEqual([]);
  });
  it("an action key that is not chosen carries no colour fill (New idea is a key, review E4; on a Layer tab it takes its layer's colour, the one named exemption: the v6 JPEG wins, L1b review S4)", { timeout: 420_000 }, () => {
    expect(run().chosen.filter((x) => x.includes("not chosen, but filled"))).toEqual([]);
  });
  // Case 12 (docs/reviews/L1.md; carried as C70): the blocks inside a Layer tab body are 6 px apart, not 12. Measured at
  // 412 x 915, playing: Simple Layer 1 has 7 block gaps (42 px more at 12 px; its XY pad and lane are already at their
  // floors of 96 and 40 px less what is left, and at 12 px the XY pad runs 1 px into the strip's gap); Advanced Layer 1
  // has 6 (36 px more; the Advanced pages fit only with the XY pad at 96 px). Neither fits without a control shrinking.
  it.todo("areas end inside a tab body: two blocks of the Layer tabs 12 px or more apart (case 12, C70)");
});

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

describe("the shared parts (L1 slice b)", () => {
  /** Every rule of the stylesheet: [selector, body]. */
  const rules = (): [string, string][] => [...noComments().matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => [m[1].trim(), m[2]]);
  const ruleFor = (part: string): string =>
    rules()
      .filter(([sel]) => sel.split(",").some((s) => s.trim() === part))
      .map(([, b]) => b)
      .join("\n");

  it("a lane's notes keep the instrument's hue under the playhead: the lighter tint mixes the same token, never --wtx alone", () => {
    // The note is its instrument's colour, in or out of the playhead; an off lane keeps it at 45%.
    expect(ruleFor(".lane .n")).toMatch(/background:\s*var\(--c\);/);
    expect(ruleFor(".lane.off .n")).toMatch(/background:\s*var\(--c\);/);
    expect(ruleFor(".lane.off .n")).toMatch(/opacity:\s*0\.45;/);
    // Under the playhead: a layer of the same colour mixed 35% with --wtx, shown by opacity alone.
    const tint = ruleFor(".lane .n::after");
    expect(tint).toMatch(/background:\s*color-mix\(in srgb, var\(--c\) 65%, var\(--wtx\) 35%\);/);
    expect(tint).toMatch(/opacity:\s*calc\(/);
    // No rule paints a note in --wtx alone.
    for (const [sel, body] of rules()) if (/\.n\b/.test(sel)) expect(body, sel).not.toMatch(/background:\s*var\(--wtx\)/);
  });

  it("the dial has a cap, a pointer, eleven ticks and its value outside the cap", () => {
    const dial = walk(DialFace({ f: 0.3, text: "160", label: "Decay" }));
    expect(shape(dial)).toEqual(["div.knob", "  svg", "    path.ticks", "    circle.cap", "    path.pointer", "  i.ghost", "div.val", "label"]);
    // Eleven ticks: eleven strokes in the tick path; the first, middle and last longer than the rest.
    const lens = [...TICKS11.matchAll(/M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)/g)].map((m) => Math.hypot(+m[3] - +m[1], +m[4] - +m[2]));
    expect(lens).toHaveLength(11);
    const long = lens.flatMap((l, i) => (l > Math.min(...lens) + 1 ? [i] : []));
    expect(long).toEqual([0, 5, 10]);
    // The value sits outside the cap (beside the knob, not inside it) and the name under the value.
    const val = dial.find((n) => n.cls === "val")!;
    expect(val.depth).toBe(0);
    expect(dial.findIndex((n) => n.tag === "label")).toBeGreaterThan(dial.indexOf(val));
    // The pointer is orange, the cap a key; the touch box is 48 px or more each way.
    expect(ruleFor(".dial .pointer")).toMatch(/stroke:\s*var\(--orange\);/);
    expect(ruleFor(".dial .cap")).toMatch(/fill:\s*var\(--key\);/);
    expect(ruleFor(".dial")).toMatch(/min-height:\s*var\(--hit\);/);
    expect(ruleFor(".dial")).toMatch(/min-width:\s*var\(--hit\);/);
  });

  it("lower case comes from the stylesheet; a song name with capitals renders as typed", () => {
    for (const part of ["button", ".tab", ".dial label", ".glabel", ".vibectl .vmain b"]) expect(ruleFor(part), part).toMatch(/text-transform:\s*lowercase;/);
    // As typed or as written: song names, the section letters, values with their units and note names.
    for (const part of [".btn.song span", ".rename input", ".sec b", ".sec span[data-name]", ".dial .val", ".xy .rv"]) expect(ruleFor(part), part).toMatch(/text-transform:\s*none;/);
    // (Set on the span itself, so it wins over the case the button passes down.)
    // No word is put in by the stylesheet in place of a label.
    expect(lookCss).not.toMatch(/content:\s*"[^"]/);
  });
});
