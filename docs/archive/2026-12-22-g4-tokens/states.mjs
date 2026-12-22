// The states of the computed-style capture for step G4 (toolkit tokens/capture.mjs): 12 screens, each in look 3 and look 6.
export const widths = [[375, 812], [1280, 800]];
const BASE = `try { localStorage.setItem('groovebox.fixedSong','1'); localStorage.setItem('groovebox.motion','off');
 if (!localStorage.getItem('groovebox.vibeBag')) localStorage.setItem('groovebox.vibeBag', JSON.stringify({seed:1,bag:['dubTechno'],last:null})); } catch {}
 { let n = 0; crypto.randomUUID = () => "10000000-0000-4000-8000-" + String(++n).padStart(12, "0"); }`;
export const ready = async (p) => {
  await p.evaluate(() => Promise.all([...document.fonts].map((f) => f.load())));
  for (let i = 0; i < 300; i++) { if (await p.evaluate(() => (window.__run(20), !!document.querySelector(".shell, .lab")))) return; await p.waitForTimeout(10); }
  throw new Error("the app did not start");
};
const idle = async (p, run) => { for (let i = 0; i < 3; i++) { await p.waitForTimeout(40); await run(60); } };
// Every face loaded, the fit of the labels run again on the final layout (src/ui/fit.ts), one full layout.
const settle = async (p, run) => {
  await p.evaluate(async () => { await Promise.all([...document.fonts].map((f) => f.load())); await document.fonts.ready; dispatchEvent(new Event("resize")); });
  await idle(p, run);
  await p.evaluate(() => { const s = document.documentElement.style; s.caretColor = "transparent"; s.zoom = "1.01"; void document.body.offsetWidth; s.zoom = ""; dispatchEvent(new Event("resize")); });
  await idle(p, run); await run(1000); await p.waitForTimeout(150);
};
const tap = (sel) => async (p, run) => {
  const l = p.locator(sel).filter({ visible: true });
  if (!(await l.count())) { console.log(`MISSING ${sel} at ${p.viewportSize().width}`); return; }
  await l.first().click({ timeout: 8000 }); await idle(p, run);
};
const seq = (...f) => async (p, run) => { for (const g of f) await g(p, run); };
const simple = tap('[data-appmode="simple"]'), adv = tap('[data-appmode="advanced"]');
const tab = (t) => tap(`[data-tab="${t}"]`);
const all = {
  play: seq(simple, tab("play")),
  picker: seq(simple, tab("play"), tap("#vibe-open")),
  "play-on": seq(simple, tab("play"), tap('[data-now="layer2"]'), tap("#play"), async (p, run) => { await run(2500); }),
  "play-adv": seq(adv, tab("play")),
  chords: seq(adv, tab("chords")),
  drums: seq(adv, tab("drums")),
  bass: seq(adv, tab("bass")),
  synth: seq(adv, tab("synth")),
  layer1: seq(adv, tab("layer1")),
  layer2: seq(adv, tab("layer2")),
  mix: seq(adv, tab("mix")),
  lab: async (p, run) => { await p.goto(new URL("#lab", p.url()).href).catch(() => {}); await p.waitForTimeout(1500); await ready(p); await idle(p, run); },
};
const only = process.env.ONLY?.split(","), looks = process.env.LOOKS?.split(",") ?? ["3", "6"];
export const states = Object.fromEntries(looks.flatMap((look) => Object.entries(all).filter(([k]) => !only || only.includes(k)).map(([k, go]) =>
  [`look${look}-${k}`, { init: `${BASE} try { localStorage.setItem('groovebox.look','${look}'); } catch {}`,
    go: async (p, run) => { await idle(p, run); await go(p, run); await settle(p, run); } }])));
