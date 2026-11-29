"""C13's measurement, rebuilt for row F3 (docs/reviews/F3-after.md): a steady Drift line on a sine, read from the
layer's own output, and its largest sample-to-sample jump as a share of the peak.

C13 (P6) read it with the smoke's continuity watch (`window.__groovebox.jumps`, src/engine/continuity.ts): the
largest jump over the largest sample in each quarter second, the largest of those over 3 s, on Layer 1 in Drift with
Note length 1 and Busy 0.9 on a sine; it read 0.43. This tool takes the same figure from the same layer output over a
longer stretch, from raw samples a recorder worklet keeps, and lists where each large jump falls against the notes
the layer was asked to play (its `trigger` calls, logged in the page), so a jump can be traced to a note's start, its
end, its release's end or neither. A sine's own jump is 2 pi f / rate of its peak: under 0.1 for a lead's notes.

    python3 tools/driftjump.py dist [--seconds 16]

It changes nothing in the app: it reads the built page. Not part of the smoke.
"""
import argparse
import json
import math
import os
import subprocess
import sys
import time

from playwright.sync_api import sync_playwright

sys.path.insert(0, os.path.dirname(__file__))
from shots import BAG_SEED  # noqa: E402

PORT = 4183

RECORDER = r"""
class DriftRec extends AudioWorkletProcessor {
  constructor(o) {
    super();
    this.n = o.processorOptions.n; this.l = new Float32Array(this.n); this.r = new Float32Array(this.n);
    this.i = 0; this.t0 = -1; this.done = false;
  }
  process(ins) {
    const a = ins[0];
    if (this.done || !a || !a.length) return true;
    if (this.t0 < 0) this.t0 = currentTime;
    const k = Math.min(a[0].length, this.n - this.i);
    this.l.set(a[0].subarray(0, k), this.i);
    this.r.set((a[1] || a[0]).subarray(0, k), this.i);
    this.i += k;
    if (this.i >= this.n) { this.done = true; this.port.postMessage({ t0: this.t0, sr: sampleRate, l: this.l, r: this.r }); }
    return true;
  }
}
registerProcessor("drift-rec", DriftRec);
"""

# In the page: load the case's song, play it, log the layer's triggers, record its output, and analyse there (only
# the figures come back).
RUN = r"""
async ([cfg, rec]) => {
  const E = window.__groovebox;
  const song = window.__vibeSong(cfg.vibe);
  if (cfg.version !== null) song.leadVersion = cfg.version;
  const g = song.sections.findIndex((s) => s.name === "Groove");
  const sec = song.sections[g];
  sec.on.layer1 = true;
  sec.layer1.mode = "generative";
  Object.assign(sec.layer1.gen, cfg.gen);
  song.patches.layer1.wave = "sine";
  if (song.morph) song.morph.on = false;
  E.stop && E.stop();
  E.loadSong(song, g);
  E.play();
  const inst = E.graph.instruments.layer1;
  const log = [];
  const orig = inst.trigger.bind(inst);
  inst.trigger = (notes, dur, time, vel, lead) => {
    log.push({ time, dur, notes: notes.slice(), vel, glide: lead && lead.glideFrom !== undefined ? lead.glideFrom : null, accent: !!(lead && lead.accent), now: inst.channel.level.context.currentTime, active: inst.activeVoices(), allotted: inst.allottedVoices(), fresh: inst.freshSets });
    return orig(notes, dur, time, vel, lead);
  };
  const ctx = inst.channel.level.context;
  await new Promise((r) => setTimeout(r, 1500));
  const url = URL.createObjectURL(new Blob([rec], { type: "application/javascript" }));
  if (!window.__driftRec) { await ctx.rawContext.audioWorklet.addModule(url); window.__driftRec = true; }
  const sr = ctx.sampleRate;
  const node = ctx.createAudioWorkletNode("drift-rec", { numberOfInputs: 1, numberOfOutputs: 0, channelCount: 2, channelCountMode: "explicit", processorOptions: { n: Math.round(cfg.seconds * sr) } });
  const got = new Promise((res) => (node.port.onmessage = (e) => res(e.data)));
  inst.channel.level.connect(node);
  const d = await got;
  inst.channel.level.disconnect(node);
  inst.trigger = orig;
  const env = inst.env;
  const quarter = Math.round(0.25 * d.sr);
  const ratios = [];
  const big = [];
  for (const ch of [d.l, d.r]) {
    for (let w = 0; w + quarter <= ch.length; w += quarter) {
      let j = 0, p = 0, at = 0;
      for (let i = w; i < w + quarter; i++) {
        const x = ch[i];
        if (Math.abs(x) > p) p = Math.abs(x);
        if (i > 0) { const dj = Math.abs(x - ch[i - 1]); if (dj > j) { j = dj; at = i; } }
      }
      if (p > 1e-3) ratios.push({ r: j / p, t: d.t0 + at / d.sr, jump: j, peak: p, ch: ch === d.l ? "L" : "R" });
    }
  }
  // The sine's own largest jump over its peak in each window: 2 pi f / rate for the highest note sounding in it (from
  // its start, or its glide's start note, to its release's end). A jump past it is not the wave.
  const rel = env.release;
  for (const w of ratios) {
    const t1 = w.t, t0 = w.t - 0.25;
    let f = 0;
    for (const n of log) {
      if (n.time > t1 || n.time + n.dur + rel < t0) continue;
      for (const m of n.notes) f = Math.max(f, 440 * Math.pow(2, (m - 69) / 12));
      if (n.glide !== null) f = Math.max(f, 440 * Math.pow(2, (n.glide - 69) / 12));
    }
    w.own = f > 0 ? 2 * Math.PI * f / d.sr : null;
  }
  return { t0: d.t0, sr: d.sr, ratios, log, env, cap: inst.cap, glides: inst.glides, glideDrops: inst.glideDrops, fresh: inst.freshSets, bpm: E.bpm, version: E.getSong().leadVersion, gen: E.getSong().sections[g].layer1.gen };
}
"""

# C13 as P6's smoke took it (walk_p6): the song the page opens on, its current section, Layer 1 switched to the
# generative lead, a sine, Drift with Note length 1 and Busy 0.9; the continuity watch read every quarter second. Runs
# on any build from P6 on (the engine calls it uses have not changed), so the figure can be taken before and after a fix.
C13 = r"""
async ([seconds, fresh]) => {
  const E = window.__groovebox;
  // fresh: a new watch, made while the line plays, as P6's walk made Layer 1's inside its first steady read.
  if (fresh && E.jumpWatches.has("layer1")) {
    try { E.graph.instruments.layer1.channel.level.disconnect(E.jumpWatches.get("layer1").node); } catch (e) {}
    E.jumpWatches.delete("layer1");
  }
  if (!E.playing) E.play();
  const sec = E.position().section;
  if (!E.getSong().sections[sec].on.layer1) E.toggleInstrument(sec, "layer1");
  E.setLayerMode(sec, "layer1", "generative");
  E.setParam("layer1", "wave", "sine");
  E.setGen(sec, "layer1", { style: "drift", noteLength: 1, density: 0.9 });
  const inst = E.graph.instruments.layer1;
  let top = 0;
  const orig = inst.trigger.bind(inst);
  inst.trigger = (notes, ...rest) => { for (const m of notes) top = Math.max(top, m); return orig(notes, ...rest); };
  await new Promise((r) => setTimeout(r, 1500));
  if (fresh) while ((await E.graph.instruments.layer1.activeVoices?.()) === 0) await new Promise((r) => setTimeout(r, 20));
  await E.jumps("layer1");
  const rs = [];
  for (let i = 0; i < seconds * 4; i++) {
    await new Promise((r) => setTimeout(r, 250));
    const j = await E.jumps("layer1");
    if (j && j.peak > 1e-3) rs.push(j.jump / j.peak);
  }
  inst.trigger = orig;
  const sr = inst.channel.level.context.sampleRate;
  return { rs, top, own: top ? 2 * Math.PI * 440 * Math.pow(2, (top - 69) / 12) / sr : null, style: E.getSong().style ?? null };
}
"""

CASES = [
    ("Ambient profile, as its style file sets it, new planner", {"vibe": "ambient", "version": 2, "gen": {}}),
    ("Ambient profile, Note length 1, Busy 0.9, new planner", {"vibe": "ambient", "version": 2, "gen": {"noteLength": 1, "density": 0.9}}),
    ("Generic Drift (Dub techno), Note length 1, Busy 0.9, new planner", {"vibe": "dubTechno", "version": 2, "gen": {"style": "drift", "noteLength": 1, "density": 0.9}}),
    ("Generic Drift (Dub techno), Note length 1, Busy 0.9, old planner", {"vibe": "dubTechno", "version": 1, "gen": {"style": "drift", "noteLength": 1, "density": 0.9}}),
]


def near(t: float, log: list, release: float) -> str:
    """What the jump at audio time t lies nearest: a note's start, its end (release starts) or its release's end."""
    best = None
    for n in log:
        for what, at in (("start", n["time"]), ("end", n["time"] + n["dur"]), ("release end", n["time"] + n["dur"] + release)):
            d = t - at
            if best is None or abs(d) < abs(best[0]):
                best = (d, what, n)
    if best is None:
        return "no note logged"
    d, what, n = best
    return f"{d * 1000:+.1f} ms from a note's {what} (midi {n['notes']}, dur {n['dur']:.2f} s, active {n['active']}, allotted {n['allotted']})"


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("root")
    ap.add_argument("--seconds", type=float, default=16.0)
    ap.add_argument("--json", default="")
    ap.add_argument("--fresh", action="store_true", help="with --c13: a new watch for each run, made while a note sounds")
    ap.add_argument("--c13", action="store_true", help="only C13 as P6's smoke took it, on the song the page opens on")
    a = ap.parse_args()
    server = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--directory", a.root], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    out = []
    try:
        with sync_playwright() as p:
            chrome = "/usr/bin/google-chrome"
            kw = {"executable_path": chrome} if os.path.exists(chrome) else {}
            browser = p.chromium.launch(args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"], **kw)
            page = browser.new_page(viewport={"width": 390, "height": 844})
            page.on("pageerror", lambda e: print(f"PAGE ERROR: {e}"))
            page.add_init_script(BAG_SEED)
            page.goto(f"http://localhost:{PORT}/index.html")
            page.wait_for_function("!!window.__groovebox", timeout=10000)
            page.evaluate("window.__groovebox.init()")
            page.wait_for_function("!!window.__groovebox.graph", timeout=10000)
            if a.c13:
                for rep in range(8 if a.fresh else 3):
                    r = page.evaluate(C13, [a.seconds, a.fresh])
                    rs = sorted(r["rs"])
                    own = f"{r['own']:.3f}" if r["own"] else "none"
                    first = f"{r['rs'][0]:.3f}" if r["rs"] else "none"
                    rest = f"{max(r['rs'][1:]):.3f}" if len(r["rs"]) > 1 else "none"
                    print(f"C13 as P6 took it, run {rep + 1} ({r['style']}): largest {rs[-1] if rs else 0:.3f} (first read {first}, the rest at most {rest}), median {rs[len(rs) // 2] if rs else 0:.3f}, "
                          f"reads over 0.2: {sum(x > 0.2 for x in rs)} of {len(rs)}; highest note {r['top']}, its sine's own slope {own}")
                browser.close()
                return 0
            for name, cfg in CASES:
                r = page.evaluate(RUN, [{**cfg, "seconds": a.seconds}, RECORDER])
                rs = sorted(x["r"] for x in r["ratios"])
                worst = sorted(r["ratios"], key=lambda x: -x["r"])[:6]
                rel = r["env"]["release"]
                notes = [n for n in r["log"] if r["t0"] <= n["time"] <= r["t0"] + a.seconds]
                print(f"\n{name}: lead version {r['version']}, {r['bpm']} bpm, gen {json.dumps(r['gen'])}")
                print(f"  env {r['env']}, cap {r['cap']}, glides {r['glides']}, glide drops {r['glideDrops']}, fresh sets {r['fresh']}")
                print(f"  {len(notes)} notes in {a.seconds:.0f} s; most active voices at a trigger {max([n['active'] for n in notes] or [0])}")
                if rs:
                    print(f"  jump over peak per quarter second: largest {rs[-1]:.3f}, median {rs[len(rs) // 2]:.3f}, over 0.15 in {sum(x > 0.15 for x in rs)} of {len(rs)}")
                ex = [x["r"] / x["own"] for x in r["ratios"] if x.get("own")]
                print(f"  sample rate {r['sr']}; largest jump over the sine's own slope (2 pi f / rate, highest note sounding): {max(ex) if ex else float('nan'):.2f}")
                for w in worst:
                    print(f"  {w['r']:.3f} ({w['ch']}, jump {w['jump']:.4f} at peak {w['peak']:.3f}) at {w['t'] - r['t0']:.3f} s: {near(w['t'], r['log'], rel)}")
                out.append({"name": name, **{k: r[k] for k in ("version", "bpm", "gen", "env", "cap", "glides", "glideDrops", "fresh")}, "excess": max(ex) if ex else None, "largest": rs[-1] if rs else None, "median": rs[len(rs) // 2] if rs else None, "worst": [{**w, "t": w["t"] - r["t0"], "near": near(w["t"], r["log"], rel)} for w in worst], "notes": len(notes)})
            browser.close()
    finally:
        server.terminate()
    if a.json:
        with open(a.json, "w") as f:
            json.dump(out, f, indent=1)
    return 0


if __name__ == "__main__":
    sys.exit(main())
