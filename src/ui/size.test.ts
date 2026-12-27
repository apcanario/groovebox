import { describe, expect, it } from "vitest";
import sizeSource from "./size.ts?raw";
import { rulesCss } from "./css.testkit.ts";
import tokensCss from "../tokens.css?raw";
import { pxPerMm as labPxPerMm, Y700_LONG_MM as LAB_LONG_MM } from "../lab/lab.ts";
import {
  arcTop,
  DESKTOP_MIN_TEXT_PX,
  DESKTOP_QUERY,
  inOwnReach,
  inReach,
  leftReach,
  mmToPx,
  openingPanel,
  parseForced,
  PERFORM_MIN_MM,
  performMinPx,
  performSized,
  pxPerMm,
  pxToMm,
  reachArc,
  rightReach,
  ROOMY_PORTRAIT_PX,
  ROOMY_PX,
  roomyFor,
  sideOf,
  sizeClass,
  SizeWatch,
  tabletPanel,
  Y700_LONG_MM,
  Y700_PX_PER_MM,
  Y700_REACH_MM,
  Y700_SHORT_MM,
  Y700_VIEWPORT,
} from "./size.ts";

describe("size class (spec 9.1)", () => {
  it("chooses the layout at the sizes T1 names", () => {
    expect(sizeClass(360, 640)).toBe("phone");
    expect(sizeClass(412, 915)).toBe("phone");
    expect(sizeClass(390, 844)).toBe("phone");
    expect(sizeClass(800, 1280)).toBe("portrait");
    expect(sizeClass(768, 1024)).toBe("portrait");
    expect(sizeClass(1280, 800)).toBe("landscape");
    expect(sizeClass(1024, 768)).toBe("landscape");
  });

  it("holds the table's edges", () => {
    expect(sizeClass(599, 1000)).toBe("phone");
    expect(sizeClass(600, 1000)).toBe("portrait");
    expect(sizeClass(600, 960)).toBe("portrait");
    expect(sizeClass(799, 600)).toBe("phone");
    expect(sizeClass(800, 600)).toBe("landscape");
    expect(sizeClass(960, 600)).toBe("landscape");
  });

  it("gives the desk to a tablet the dock does not fit (T1 review S1)", () => {
    expect(sizeClass(900, 900)).toBe("landscape");
    expect(sizeClass(880, 620)).toBe("landscape");
    expect(sizeClass(800, 800)).toBe("landscape");
    expect(sizeClass(820, 940)).toBe("landscape");
    expect(sizeClass(884, 1104)).toBe("portrait");
  });

  it("gives the phone layout to a small tablet that neither fits (D7, item 022)", () => {
    expect(sizeClass(700, 700)).toBe("phone");
    expect(sizeClass(600, 600)).toBe("phone");
    expect(sizeClass(700, 940)).toBe("phone");
    expect(sizeClass(799, 959)).toBe("phone");
    // One px more on the side that counts, and the tablet layouts are back.
    expect(sizeClass(799, 960)).toBe("portrait");
    expect(sizeClass(800, 799)).toBe("landscape");
  });

  it("keeps a phone turned sideways a phone", () => {
    expect(sizeClass(915, 412)).toBe("phone");
    expect(sizeClass(640, 360)).toBe("phone");
  });

  it("treats an unmeasured window as a phone", () => {
    expect(sizeClass(0, 0)).toBe("phone");
    expect(sizeClass(NaN, 800)).toBe("phone");
  });

  it("reads a forced class from the URL", () => {
    expect(parseForced("?size=landscape")).toBe("landscape");
    expect(parseForced("?hint=playback&size=portrait")).toBe("portrait");
    expect(parseForced("?size=phone")).toBe("phone");
    expect(parseForced("?size=big")).toBeNull();
    expect(parseForced("")).toBeNull();
  });

  it("keeps the last panel while Play is chosen on a tablet", () => {
    expect(tabletPanel("play", "chords")).toBe("chords");
    expect(tabletPanel("play", "bass")).toBe("bass");
    expect(tabletPanel("mix", "bass")).toBe("mix");
    expect(tabletPanel("layer2", "chords")).toBe("layer2");
  });
});

describe("the opening panel (F6, spec 10.6)", () => {
  it("opens tablet landscape on Harmony and tablet portrait on Chords", () => {
    expect(openingPanel("landscape")).toBe("harmony");
    expect(openingPanel("portrait")).toBe("chords");
    expect(openingPanel("phone")).toBe("chords");
  });

  it("the Y700 viewport is the desk, so it opens on Harmony; Play keeps it", () => {
    const layout = sizeClass(Y700_VIEWPORT.w, Y700_VIEWPORT.h);
    expect(layout).toBe("landscape");
    expect(tabletPanel("play", openingPanel(layout))).toBe("harmony");
    expect(tabletPanel("play", openingPanel(sizeClass(800, 1280)))).toBe("chords");
    expect(tabletPanel("play", openingPanel(sizeClass(768, 1024)))).toBe("chords");
  });
});

describe("millimetre sizing on the Y700 (F6, spec 10.6)", () => {
  it("stores the assumed viewport and reach (F6 Choices) and the screen's size", () => {
    expect(Y700_VIEWPORT).toEqual({ w: 1280, h: 800 });
    expect(Y700_REACH_MM).toEqual({ left: 65, right: 65 });
    expect(Y700_LONG_MM).toBe(189.5);
    expect(Y700_SHORT_MM).toBe(118.5);
    expect(PERFORM_MIN_MM).toBe(10);
  });

  it("agrees with the lab's reach test conversion", () => {
    expect(Y700_LONG_MM).toBe(LAB_LONG_MM);
    expect(pxPerMm(1280, 800)).toBeCloseTo(labPxPerMm(1280), 12);
  });

  it("gives pixels per millimetre from the long side, in either orientation", () => {
    expect(Y700_PX_PER_MM).toBeCloseTo(1280 / 189.5, 12);
    expect(Y700_PX_PER_MM).toBeCloseTo(6.7546, 3);
    expect(pxPerMm(800, 1280)).toBe(pxPerMm(1280, 800));
    // 16:10: the short side gives the same figure within a percent.
    expect(800 / Y700_SHORT_MM / Y700_PX_PER_MM).toBeGreaterThan(0.99);
    expect(800 / Y700_SHORT_MM / Y700_PX_PER_MM).toBeLessThan(1.01);
    expect(pxPerMm(0, 800)).toBe(0);
    expect(pxPerMm(NaN, 800)).toBe(0);
  });

  it("converts both ways", () => {
    expect(mmToPx(10)).toBeCloseTo(67.546, 2);
    expect(pxToMm(mmToPx(37))).toBeCloseTo(37, 9);
    expect(mmToPx(10, 4)).toBe(40);
    expect(pxToMm(40, 4)).toBe(10);
    expect(pxToMm(40, 0)).toBe(0);
  });

  it("10 mm is 68 px on the Y700, and the 48 px floor is under it", () => {
    expect(performMinPx()).toBe(68);
    expect(performMinPx(4)).toBe(40);
    expect(performMinPx(6.7)).toBe(67);
    expect(performMinPx()).toBeGreaterThan(48);
  });

  it("measures a control by its short side", () => {
    expect(performSized(68, 200)).toBe(true);
    expect(performSized(200, 68)).toBe(true);
    expect(performSized(67, 200)).toBe(false);
    expect(performSized(200, 48)).toBe(false);
    expect(performSized(40, 40, 4)).toBe(true);
    expect(performSized(39.9, 40, 4)).toBe(false);
  });
});

describe("reach arcs (F6, spec 10.6)", () => {
  const W = Y700_VIEWPORT.w;
  const H = Y700_VIEWPORT.h;
  const R = 65 * Y700_PX_PER_MM; // about 439 px

  it("centres each thumb's arc on its bottom corner, 65 mm across", () => {
    const l = leftReach();
    const r = rightReach();
    expect(l).toMatchObject({ side: "left", cx: 0, cy: H });
    expect(r).toMatchObject({ side: "right", cx: W, cy: H });
    expect(l.r).toBeCloseTo(R, 9);
    expect(r.r).toBeCloseTo(R, 9);
    expect(R).toBeCloseTo(439.05, 1);
  });

  it("takes another viewport and reach", () => {
    const a = reachArc("right", 1000, 600, 50, 5);
    expect(a).toEqual({ side: "right", cx: 1000, cy: 600, r: 250 });
    expect(leftReach(1000, 625, 80).r).toBeCloseTo(80 * (1000 / 189.5), 9);
    expect(reachArc("left", 1280, 800, -5).r).toBe(0);
  });

  it("holds points inside, on and outside the arc", () => {
    const l = leftReach();
    expect(inReach(l, 0, H)).toBe(true);
    expect(inReach(l, R, H)).toBe(true);
    expect(inReach(l, 0, H - R)).toBe(true);
    expect(inReach(l, R + 1, H)).toBe(false);
    expect(inReach(l, 0, H - R - 1)).toBe(false);
    // The diagonal: 0.7 of the radius each way is inside, 0.72 is not.
    expect(inReach(l, 0.7 * R, H - 0.7 * R)).toBe(true);
    expect(inReach(l, 0.72 * R, H - 0.72 * R)).toBe(false);
    const r = rightReach();
    expect(inReach(r, W - 100, H - 100)).toBe(true);
    expect(inReach(r, 100, H - 100)).toBe(false);
    expect(inReach(l, W - 100, H - 100)).toBe(false);
  });

  it("is mirror-symmetric between the two thumbs", () => {
    const l = leftReach();
    const r = rightReach();
    for (const [x, y] of [
      [50, 790],
      [300, 500],
      [420, 700],
      [10, 370],
    ]) {
      expect(inReach(r, W - x, y)).toBe(inReach(l, x, y));
      expect(arcTop(r, W - x)).toBeCloseTo(arcTop(l, x)!, 9);
    }
  });

  it("gives the arc's top edge by column, null past its reach", () => {
    const a = reachArc("left", 1000, 600, 50, 5); // r = 250
    expect(arcTop(a, 0)).toBe(350);
    expect(arcTop(a, 150)).toBe(400); // 600 - sqrt(250^2 - 150^2)
    expect(arcTop(a, 250)).toBe(600);
    expect(arcTop(a, 251)).toBeNull();
    const b = reachArc("right", 1000, 600, 50, 5);
    expect(arcTop(b, 850)).toBe(400);
    expect(arcTop(b, 700)).toBeNull();
    // A point at the top edge is inside; a pixel above is not.
    expect(inReach(a, 150, 400)).toBe(true);
    expect(inReach(a, 150, 399)).toBe(false);
  });

  it("gives each control the thumb of its own half", () => {
    expect(sideOf(0, W)).toBe("left");
    expect(sideOf(639, W)).toBe("left");
    expect(sideOf(640, W)).toBe("right");
    expect(sideOf(1279, W)).toBe("right");
    const l = leftReach();
    const r = rightReach();
    expect(inOwnReach(200, 700, W, l, r)).toBe(true);
    expect(inOwnReach(1100, 700, W, l, r)).toBe(true);
    // The middle of the screen is past both thumbs at 65 mm.
    expect(inOwnReach(600, 700, W, l, r)).toBe(false);
    expect(inOwnReach(700, 700, W, l, r)).toBe(false);
    // The top corners are out of reach.
    expect(inOwnReach(20, 20, W, l, r)).toBe(false);
    expect(inOwnReach(1260, 20, W, l, r)).toBe(false);
  });
});

describe("roomy panels (T1 review M5)", () => {
  it("pages the XY pad and the sends on tablet portrait under 640 px of body, elsewhere under 560 px", () => {
    expect(ROOMY_PORTRAIT_PX).toBe(640);
    expect(ROOMY_PX).toBe(560);
    // 800 x 1280: the panel has about 575 px, so the XY pad and the sends get their page.
    expect(roomyFor("portrait", 575)).toBe(false);
    expect(roomyFor("portrait", 640)).toBe(true);
    expect(roomyFor("landscape", 575)).toBe(true);
    expect(roomyFor("phone", 559)).toBe(false);
    expect(roomyFor("phone", 560)).toBe(true);
  });
});

describe("SizeWatch", () => {
  const watch = (sizes: { w: number; h: number }[], forced: Parameters<typeof SizeWatch.prototype.force>[0] = null) => {
    let i = 0;
    return new SizeWatch(() => sizes[Math.min(i++, sizes.length - 1)], forced);
  };

  it("follows rotation live and tells listeners only when the class changes", () => {
    const sizes = [
      { w: 800, h: 1280 },
      { w: 800, h: 1279 },
      { w: 1280, h: 800 },
      { w: 1280, h: 800 },
      { w: 800, h: 1280 },
    ];
    const w = watch(sizes);
    const heard: string[] = [];
    w.on((c) => heard.push(c));
    expect(w.current).toBe("portrait");
    for (let k = 1; k < sizes.length; k++) w.update();
    expect(heard).toEqual(["landscape", "portrait"]);
    expect(w.current).toBe("portrait");
  });

  it("can be forced and released", () => {
    const w = watch([{ w: 390, h: 844 }]);
    const heard: string[] = [];
    const off = w.on((c) => heard.push(c));
    w.force("landscape");
    expect(w.current).toBe("landscape");
    expect(w.forced).toBe("landscape");
    w.update(); // a resize does not undo a forced class
    expect(w.current).toBe("landscape");
    w.force(null);
    expect(w.current).toBe("phone");
    off();
    w.force("portrait");
    expect(heard).toEqual(["landscape", "phone"]);
  });

  it("starts from a forced class", () => {
    expect(watch([{ w: 390, h: 844 }], "portrait").current).toBe("portrait");
  });
});

describe("the size layer imports nothing", () => {
  it("no import at all: no engine, no Tone.js", () => {
    expect(sizeSource).not.toMatch(/^import /m);
    expect(sizeSource).not.toMatch(/from ["'][^"']*(engine|tone)/i);
  });
});

describe("the desktop (DT-5)", () => {
  it("is one query in the code, the stylesheet and the tokens, for a wide screen with a mouse only", () => {
    expect(DESKTOP_QUERY).toBe("(min-width: 900px) and (hover: hover) and (pointer: fine)");
    expect(rulesCss).toContain(`@media ${DESKTOP_QUERY} {`);
    expect(tokensCss).toContain(`@media ${DESKTOP_QUERY} {`);
  });
  it("draws no text size under 14 px: every smaller token has the least size there", () => {
    const small = [...tokensCss.slice(0, tokensCss.indexOf("@media")).matchAll(/(--type-[\w-]+): ([\d.]+)px/g)].filter((m) => Number(m[2]) < DESKTOP_MIN_TEXT_PX).map((m) => m[1]);
    expect(small.length).toBeGreaterThan(3);
    const at = tokensCss.indexOf(`@media ${DESKTOP_QUERY} {\n  .shell.tablet, .vibes {`);
    const block = tokensCss.slice(at, tokensCss.indexOf("\n  }\n}", at));
    for (const name of small) expect(block, name).toContain(`${name}: ${DESKTOP_MIN_TEXT_PX}px`);
  });
});
