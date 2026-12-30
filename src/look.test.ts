import { describe, expect, it } from "vitest";
import { APP_NAME, LOOK, fileName, word } from "./look.ts";
import own from "./theme/own.ts";
import { BAG_KEY, FIXED_KEY } from "./store/vibeBag.ts";
import modeSrc from "./ui/mode.ts?raw";
import motionSrc from "./ui/motion.ts?raw";
import idbSrc from "./store/idb.ts?raw";
import { VIEWS, TABS } from "./ui/theme.tsx";
import { SizeWatch } from "./ui/size.ts";

describe("the theme of the app itself (HK-61)", () => {
  it("is empty: grv is what src/look.ts says", () => {
    expect(own).toEqual({});
    expect(APP_NAME).toBe("grv");
    expect({ ...LOOK, icon: 0, file: 0, size: 0, start: 0, drawn: 0 }).toEqual({
      key: "groovebox", slots: {}, words: {}, icon: 0, file: 0, links: {}, lab: true, wordmark: "phone", mode: "pair", drop: "play", morph: "drop",
      harmony: "strip", heads: "end", transport: "pads", clips: "live", dials: "turn", chips: 5, scrolls: "", guard: false, fit: true, size: 0, start: 0, drawn: 0,
    });
    expect(LOOK.icon("casino")).toBeNull();
    expect(word("DROP")).toBe("DROP");
    expect(VIEWS).toEqual(TABS);
  });

  it("keeps each name in the storage, so what people saved opens as before", () => {
    expect([BAG_KEY, FIXED_KEY]).toEqual(["groovebox.vibeBag", "groovebox.fixedSong"]);
    expect(modeSrc).toContain("const KEY = `${LOOK.key}.mode`;");
    expect(motionSrc).toContain("const KEY = `${LOOK.key}.motion`;");
    expect(idbSrc).toContain("const DB = LOOK.key;");
  });

  it("keeps the name of a take", () => {
    for (const name of ["Deep house 2026-12-30 19-20.mp3", "grv 2026-12-30 19-20.mp3", "grv jam 2026-12-30 19-20.mp3"]) expect(fileName(name)).toBe(name);
  });

  it("other limits of a theme count before those of the app, and null leaves them", () => {
    let at = { w: 1000, h: 500 };
    const watch = new SizeWatch(() => at, null, (w, h) => (w >= 900 && h >= 481 ? "landscape" : null));
    expect(watch.current).toBe("landscape");
    at = { w: 844, h: 390 };
    watch.update();
    expect(watch.current).toBe("phone");
    expect(new SizeWatch(() => ({ w: 1000, h: 500 })).current).toBe("phone");
  });
});
