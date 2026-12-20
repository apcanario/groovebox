/**
 * L1 (spec 8.13): look 6 behind the switch. The Done-when tests of row L1. Slice a holds the switch, the tokens, the
 * contrast floors and the stylesheet rules; the tests on rendered screens are `it.todo` until slices b and c land, and
 * the slice that makes each one checkable fills it (a todo is reported as such, never as a pass).
 */
import { describe, expect, it } from "vitest";
import specText from "../../docs/SPEC.md?raw";
import look6Css from "../look6.css?raw";
import { currentLook, hashLook } from "./lookSwitch.ts";

/** Section 8.13 of the spec, up to the next section. */
const spec813 = ((): string => {
  const start = specText.indexOf("### 8.13 ");
  const end = specText.indexOf("\n## ", start);
  return specText.slice(start, end);
})();

/** Every `--token` with its hex value in 8.13's two token tables (the grounds and "The other tokens"). */
function specTokens(): Map<string, string> {
  const out = new Map<string, string>();
  for (const m of spec813.matchAll(/^\|[^|\n]*\|\s*`(--[a-z]+)`\s*\|\s*`(#[0-9a-f]{6})`\s*\|/gm)) out.set(m[1], m[2]);
  for (const m of spec813.matchAll(/^\|\s*`(--[a-z]+)`\s*\|\s*`(#[0-9a-f]{6})`\s*\|/gm)) out.set(m[1], m[2]);
  return out;
}

/** The stylesheet split at its token block. */
const BLOCK = /\/\* tokens: begin \*\/([\s\S]*?)\/\* tokens: end \*\//;
const block = (): string => BLOCK.exec(look6Css)?.[1] ?? "";
/** The stylesheet without comments, and without its token block. */
const outside = (): string => look6Css.replace(BLOCK, "").replace(/\/\*[\s\S]*?\*\//g, "");
const noComments = (): string => look6Css.replace(/\/\*[\s\S]*?\*\//g, "");

function cssTokens(): Map<string, string> {
  const out = new Map<string, string>();
  for (const m of block().matchAll(/(--[a-z]+):\s*([^;]+);/g)) out.set(m[1], m[2].trim());
  return out;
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

describe("the switch (spec 8.13)", () => {
  it("reads #look=6 and #look=3 from the address, and nothing else", () => {
    expect(hashLook("#look=6")).toBe(6);
    expect(hashLook("#look=3")).toBe(3);
    expect(hashLook("")).toBeNull();
    expect(hashLook("#lab")).toBeNull();
    expect(hashLook("#look=5")).toBeNull();
    expect(hashLook("#look=66")).toBeNull();
  });
  it("the address overrides the stored choice for the visit; with neither, Classic", () => {
    expect(currentLook("#look=6", 3)).toBe(6);
    expect(currentLook("#look=3", 6)).toBe(3);
    expect(currentLook("", 6)).toBe(6);
    expect(currentLook("", 3)).toBe(3);
  });
  it("every rule of look 6 is scoped under [data-look=\"6\"]", () => {
    const selectors = [...noComments().matchAll(/([^{}]+)\{/g)].map((m) => m[1].trim());
    expect(selectors.length).toBeGreaterThan(0);
    for (const sel of selectors) for (const part of sel.split(",")) expect(part.trim(), part).toMatch(/^:root\[data-look="6"\]/);
  });
});

describe("tokens (spec 8.13)", () => {
  it("the spec's tables hold the seventeen tokens", () => {
    expect([...specTokens().keys()].sort()).toEqual(
      ["--body", "--key", "--win", "--track", "--ink", "--mut", "--wtx", "--wmut", "--wline", "--led", "--coral", "--teal", "--blue", "--purple", "--yellow", "--orange", "--red"].sort(),
    );
  });
  it("src/look6.css defines exactly the tokens of 8.13 with their values", () => {
    expect(Object.fromEntries(cssTokens())).toEqual(Object.fromEntries(specTokens()));
  });
  it("no colour appears outside the token block: no hex, rgb( or hsl(", () => {
    const rest = outside();
    expect(rest).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(rest).not.toMatch(/\brgba?\(/i);
    expect(rest).not.toMatch(/\bhsla?\(/i);
    expect(rest).not.toMatch(/\b(?:white|black)\b/i);
  });
});

describe("contrast, from the token values (spec 8.13)", () => {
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

describe("the stylesheet's rules (spec 8.13, Shapes)", () => {
  /** The gradients look 6 may use: the hatch (hard stops) and the dot grid, by the class (or state) that carries each. */
  const GRADIENT_CLASSES: Record<string, "hatch" | "dots"> = {};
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
    expect(css).toMatch(/--r6:\s*8px;/);
    for (const m of css.matchAll(/border(?:-[a-z]+)?-radius\s*:\s*([^;]+);/g)) expect(["var(--r6)", "50%"], m[0]).toContain(m[1].trim());
  });
});

describe("the rendered screens (L1 Done-when; Play and Layer 1, Simple and Advanced, at 412 x 915)", () => {
  // TODO(L1 slice b or c): these need the shared parts (b) and the frame, Play and Layer (c) in look 6; whichever
  // slice makes one checkable writes it here, on the rendered markup or in tools/shots.py --look 6 with a test that
  // runs it. None may be left a todo at L1's close.
  it.todo("pressable reads as pressable: every control has --key, a colour token or --red as background, or is the XY pad; none has --body or --win; no non-control has --key (slice c)");
  it.todo("chosen reads as chosen: in every set the chosen item has a colour token background differing from its siblings'; the playing section's is teal; a disabled control has --body and an outline (slice c)");
  it.todo("areas end: two controls of one group are 6 px apart; two groups are 12 px or more of --body apart (slice c)");
  it.todo("a lane's notes keep the instrument's hue under the playhead: the lighter tint mixes the same token, never --wtx alone (slice b)");
  it.todo("the dial in look 6 has a pointer, eleven ticks, its value outside the cap and a 48 px touch box; in look 3 its markup is as before (slice b)");
  it.todo("lower case comes from the stylesheet: a song name with capitals renders as typed (slice b)");
});
