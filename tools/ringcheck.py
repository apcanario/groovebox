#!/usr/bin/env python3
"""Ring's Follow, recorded sample by sample (item 003, row GR-7). By hand, not a part of the smoke: about a minute and a half.

    npx vite build && python3 tools/ringcheck.py dist [layer1] [--keep DIR]

It plays the first song at three tempos, side by side, Layer 1 an arp, and records an instrument on both sides of its
first effect slot, with Ring on. Into
the slot go two channels: left, the instrument's own sound; right, a constant of 1. Ring multiplies both by one carrier,
so on the right the carrier itself comes out, with nothing round it. Four figures for each recording:

  step    the largest step between two samples of the carrier, over that of a sine at the highest note it had then (own
          notes, 60 ms round them). A click is over CLICK_FACTOR, the 2.5 of tools/smoke.py.
  splash  the loudest moment of the carrier over 6 kHz, in dB of the carrier. Its own notes stop at 2 kHz; a cut in the
          wave goes over all frequencies. A click is over SPLASH_DB.
  rest    the instrument's sound after Ring less (sound before x carrier), its peak in dB of the sound before: what Ring
          adds that is not the carrier. A fault is over REST_DB.
  old     what the check of the smoke read before 25 Dec 2026 would say of the same carrier: the largest step of a turn up, over
          that of the half seconds before and after. It is over 2.5 where the turn has a high note and they do not.

The last recordings cut the carrier on purpose (its oscillator stopped and started again), so the measure is seen to find a
click. Exit 1: a click in a good recording, a rest over its line, a recording that is not measured, or more than one cut in ten not found.
"""
import base64
import contextlib
import math
import multiprocessing
import os
import subprocess
import sys
import time

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

SPLASH_HZ = 6000.0
SPLASH_DB = -40.0
REST_DB = -100.0
TEMPOS = (70, 122, 174)
RATES = (1, 2, 4)  # the arp's steps from note to note, in sixteenths

REC = """async (id) => {
  const g = window.__groovebox.graph, ch = g.instruments[id].channel, ctx = ch.input.context, c = ctx.rawContext;
  if (!window.__rec) {
    const src = `registerProcessor('ring-rec', class extends AudioWorkletProcessor {
      constructor() { super(); this.on = null; this.port.onmessage = (e) => { this.on = e.data ? { t0: currentTime, b: [] } : (this.port.postMessage(this.on), null); }; }
      process(inp) { if (this.on) { const z = new Float32Array(128);
        const f = new Float32Array(512); [inp[0][0], inp[1][0], inp[1][1], inp[0][1]].forEach((x, i) => f.set(x || z, i * 128)); this.on.b.push(f); } return true; } });`;
    await c.audioWorklet.addModule(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
    const probe = c.createChannelMerger(2), one = c.createConstantSource(), node = ctx.createAudioWorkletNode('ring-rec', { numberOfInputs: 2, numberOfOutputs: 1 });
    one.connect(probe, 0, 1); one.start();
    window.__rec = { probe, one, node };
  }
  const { probe, node } = window.__rec;
  g.fxProbe(probe, [id]);
  ch.gate.connect(probe, 0, 0);
  probe.connect(node, 0, 0); ch.fx.slots[0].output.connect(node, 0, 1); node.connect(c.destination);
  window.__notes = [];
  const tell = g.fxNote;
  g.fxNote = function (i, hz, t) { if (i === id) window.__notes.push([Math.max(t, c.currentTime + 0.03), hz]); return tell.call(this, i, hz, t); };
  return c.sampleRate;
}"""

# Plays one case for `s` seconds: the knobs `lo`, then by turns `hi` and `lo` every `each` seconds; `cut` cuts the carrier.
TAKE = """async (a) => {
  const e = window.__groovebox, g = e.graph, slot = g.instruments[a.id].channel.fx.slots[0], c = g.instruments[a.id].channel.input.context.rawContext;
  const wait = (t) => new Promise((r) => { const go = () => (c.currentTime >= t ? r() : setTimeout(go, 4)); go(); });
  e.setFx(a.id, 0, { effect: 'ring', knobs: a.lo, on: true });
  await wait(c.currentTime + 0.6);
  window.__notes.splice(0, Math.max(0, window.__notes.length - 4));
  const node = window.__rec.node, turns = [], cuts = [];
  node.port.postMessage(1);
  const start = c.currentTime;
  for (let n = 0, t = start + 0.6; t < start + a.s - 0.6; t += a.each, n++) {
    await wait(t);
    if (a.cut) { const f = slot.cur.fx; f.stop(); f.start(0); cuts.push(c.currentTime); }
    else if (a.hi) { const k = n % 2 ? a.lo : a.hi; e.setFx(a.id, 0, { knobs: k }); turns.push([c.currentTime, k]); }
  }
  await wait(start + a.s);
  const got = await new Promise((r) => { node.port.onmessage = (m) => r(m.data); node.port.postMessage(0); });
  const f = new Float32Array(got.b.length * 512); got.b.forEach((x, i) => f.set(x, i * 512));
  const u = new Uint8Array(f.buffer); let s = '';
  for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768));
  return { t0: got.t0, data: btoa(s), notes: window.__notes.slice(), turns, cuts };
}"""


def db(x: float) -> float:
    return 20 * math.log10(max(x, 1e-12))


def ring_hz(v: float) -> float:
    return 30 * (2000 / 30) ** v  # ringHz of src/music/effects.ts


def splash(c: np.ndarray, rate: float) -> np.ndarray:
    """The carrier over SPLASH_HZ, sample by sample (a windowed-sinc high-pass, its ends left out)."""
    n = np.arange(-200, 201)
    low = 2 * SPLASH_HZ / rate * np.sinc(2 * SPLASH_HZ / rate * n) * np.blackman(401)
    hp = -low / low.sum()
    hp[200] += 1
    out = np.abs(np.convolve(c, hp, "same"))
    out[:400] = out[-400:] = 0
    return out


def own_step(rate: float, size: int, t0: float, notes: list, turns: list, lo: list) -> np.ndarray:
    """At each sample, the largest step a unit sine makes at the highest pitch the carrier may have there: every setting and
    note that holds within 60 ms (a glide has a time constant of 4 or 7.5 ms)."""
    t = [(-1e9, lo)] + [(x, k) for x, k in turns]
    top = np.zeros(size)
    ends = [x for x, _k in t[1:]] + [1e9]
    nends = [x for x, _h in notes[1:]] + [1e9]
    for (a, k), b in zip(t, ends):
        for (na, hz), nb in zip([(-1e9, notes[0][1])] + notes[1:] if notes else [(-1e9, 1.0)], nends):
            f = ring_hz(k[1]) ** (1 - k[2]) * hz ** k[2]
            i = max(0, int((max(a, na) - 0.06 - t0) * rate))
            j = min(size, int((min(b, nb) + 0.1 - t0) * rate))
            if j > i:
                top[i:j] = np.maximum(top[i:j], f)
    return 2 * np.pi * top / rate


def figures(x, y, c, rate, r, lo) -> dict:
    d = np.abs(np.diff(c))
    own = own_step(rate, len(c), r["t0"], r["notes"], r["turns"], lo)
    level = float(np.abs(c).max())
    sp = splash(c, rate)
    rest = float(np.abs(y - x * c).max())
    # The old check, as the smoke read it until 25 Dec 2026: a 110 Hz sine through the carrier, steps over peak.
    probe = np.sin(2 * np.pi * 110 * np.arange(len(c)) / rate) * c
    q = int(0.25 * rate)

    def ratio(i, n):
        s = probe[max(0, i):i + n]
        return float(np.abs(np.diff(s)).max() / np.abs(s).max()) if len(s) > 100 else 0.0

    old = 0.0
    for t, k in r["turns"]:
        if k == lo:
            continue  # that check read a knob turned up only
        i = int((t - r["t0"]) * rate)
        ref = max(ratio(j, q) for j in (i - 2 * q, i - q, i + int(0.6 * rate), i + int(0.6 * rate) + q))
        old = max(old, ratio(i, int(0.6 * rate)) / max(ref, 2 * math.pi * 110 / rate))
    return {"step": float((d / own[1:]).max() / level), "splash": db(float(sp.max()) / level), "sp": sp / level,
            "rest": db(rest / max(1e-9, float(np.abs(x).max()))), "peak": float(np.abs(x).max()), "old": old}


def cases() -> list:
    out = []
    for arp in RATES:
        for f in (0.0, 0.5, 1.0):
            out.append((arp, f"Follow {f:g}", dict(lo=[1, 0.4, f], hi=None, s=3, each=1)))
        out.append((arp, "Follow 0, 1 turned", dict(lo=[1, 0, 0], hi=[1, 0, 1], s=9, each=1.2)))
        out.append((arp, "Follow 0, 0.5 turned", dict(lo=[1, 1, 0], hi=[1, 1, 0.5], s=5, each=0.37)))
    out.append((2, "CUT", dict(lo=[1, 0, 1], hi=None, s=8, each=0.31, cut=True)))
    return out


def play(bpm: int, inst: str, keep: str | None) -> tuple:
    """Every case at one tempo, in a browser of its own: the lines to print, the failures, the cuts made and found."""
    from playwright.sync_api import sync_playwright

    import smoke
    from smoke import BAG_SEED

    lines, failures, seen, found = [], [], 0, 0
    with sync_playwright() as p:
        chrome = "/usr/bin/google-chrome"
        browser = p.chromium.launch(args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"],
                                    **({"executable_path": chrome} if os.path.exists(chrome) else {}))
        page = browser.new_page(viewport={"width": 390, "height": 844})
        page.on("pageerror", lambda e: failures.append(f"page error: {e}"))
        page.add_init_script(BAG_SEED)
        page.goto(f"http://localhost:{smoke.PORT}/index.html")
        smoke.wait_for(page, "!!window.__groovebox", 5.0)
        with contextlib.redirect_stdout(None):
            smoke.open_app(page, failures)
        smoke.fx_song(page, failures, 1)
        rate = page.evaluate(REC, inst)
        for arp, name, how in cases():
            page.evaluate("(a) => { const e = window.__groovebox; e.bpm = a[0]; if (a[2].startsWith('layer')) e.setArp(1, a[2], { rate: a[1] }); }", [bpm, arp, inst])
            r = page.evaluate(TAKE, {"id": inst, **how})
            w = np.frombuffer(base64.b64decode(r["data"]), dtype="<f4").reshape(-1, 4, 128).astype(float)
            x, y, c, one = (w[:, i].reshape(-1) for i in range(4))
            if keep:
                os.makedirs(keep, exist_ok=True)
                np.savez_compressed(f"{keep}/{inst}-{bpm}-{arp}-{name.replace(' ', '')}.npz", x=x, y=y, c=c)
            m = figures(x, y, c, rate, r, how["lo"])
            hz = [h for _t, h in r["notes"]] or [0]
            lines.append(f"{bpm:4d}  {arp:3d}  {name:21s} {len(hz):5d}  {min(hz):6.0f} to {max(hz):5.0f}  {m['step']:5.2f}  "
                         f"{m['splash']:8.1f}  {m['rest']:7.1f}  {m['old']:5.2f}")
            where = f"{bpm} bpm, a note each {arp} sixteenths, {name}"
            if one.min() != 1 or m["peak"] < 1e-3 or not r["notes"]:
                failures.append(f"{where}: not measured (a silent instrument, no note told, or a gap in the constant)")
            if m["rest"] > REST_DB:
                failures.append(f"{where}: Ring adds {m['rest']:.1f} dB that is not its carrier")
            if how.get("cut"):
                for t in r["cuts"]:
                    i = int((t - r["t0"]) * rate)
                    seen += 1
                    found += bool(m["sp"][max(0, i - 2000):i + 6000].max() > 10 ** (SPLASH_DB / 20))
            elif m["step"] > smoke.CLICK_FACTOR or m["splash"] > SPLASH_DB:
                failures.append(f"{where}: a click (step {m['step']:.2f}, splash {m['splash']:.1f} dB)")
        browser.close()
    return lines, failures, seen, found


def main() -> int:
    import smoke

    args = sys.argv[1:]
    keep = args.pop(args.index("--keep") + 1) if "--keep" in args else None
    args = [a for a in args if a != "--keep"]
    root = args[0] if args else "dist"
    inst = args[1] if len(args) > 1 else "layer1"
    server = subprocess.Popen([sys.executable, "-m", "http.server", str(smoke.PORT), "--directory", root],
                              stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    try:
        with multiprocessing.get_context("spawn").Pool(len(TEMPOS)) as pool:
            got = pool.starmap(play, [(bpm, inst, keep) for bpm in TEMPOS])
    finally:
        server.terminate()
        server.wait()
    print(f"{inst}. A click: step over {smoke.CLICK_FACTOR}, or splash over {SPLASH_DB:.0f} dB")
    print(" bpm  arp  setting               notes  Hz of the notes   step  splash dB  rest dB    old")
    for lines, _f, _s, _n in got:
        print("\n".join(lines))
    failures = [f for _l, fs, _s, _n in got for f in fs]
    seen, found = sum(g[2] for g in got), sum(g[3] for g in got)
    print(f"cuts made on purpose: {found} of {seen} found")
    if not seen or found < 0.9 * seen:
        failures.append(f"only {found} of {seen} cuts found: the measure cannot see a click")
    for f in failures:
        print(" -", f)
    print("RING", "FAILED" if failures else "PASSED")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
