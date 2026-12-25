// Build the app, serve it and open it on a phone or a desk, with time held still (still.js). For the tests alone.
import { createServer } from 'node:http';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, symlinkSync } from 'node:fs';
import { homedir } from 'node:os';
import { createRequire } from 'node:module';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

export const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = resolve(HERE, '../..'), WORK = join(ROOT, '.gate/front');
const STILL = readFileSync(join(HERE, 'still.js'), 'utf8');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png' };
const touch = (width, height) => ({ viewport: { width, height }, isMobile: true, hasTouch: true });
// p390: the phone. desk: a tablet on its side, the wide layout of the app (spec 9.2), with fingers and with keys.
export const SCREENS = { p390: touch(390, 844), desk: touch(1280, 800) };

let made = 0;
/**
 * The built app of a folder, or of 'git:<commit>'. plant: { 'src/file': text => text }, a change that is not on the disk.
 * A commit is built one time and kept in .gate/front/<commit>; a plant is built in a folder of its own.
 */
export async function build(from = ROOT, plant = null) {
  let root = resolve(from), out;
  if (String(from).startsWith('git:')) {
    const sha = from.slice(4), src = join(WORK, `src-${sha}`); out = join(WORK, sha);
    if (existsSync(join(out, 'index.html'))) return out;
    rmSync(src, { recursive: true, force: true }); mkdirSync(src, { recursive: true });
    execFileSync('sh', ['-c', `git archive ${sha} | tar -x -C "${src}"`], { cwd: ROOT });
    symlinkSync(join(ROOT, 'node_modules'), join(src, 'node_modules'));
    root = src;
  } else out = join(WORK, plant ? `plant-${process.pid}-${++made}` : `tree-${process.pid}`);
  const { build: vite } = await import('vite');
  const seenFiles = new Set(), plugin = plant && { name: 'plant', enforce: 'pre', transform(code, id) {
    const file = id.split('?')[0].startsWith(root + sep) ? id.split('?')[0].slice(root.length + 1) : null, change = file && plant[file];
    if (!change) return null;
    const next = change(code); if (next === code) throw new Error(`the plant in ${file} changes nothing`);
    seenFiles.add(file); return { code: next, map: null };
  } };
  await vite({ root, configFile: join(root, 'vite.config.ts'), logLevel: 'error', plugins: plugin ? [plugin] : [], build: { outDir: out, emptyOutDir: true, reportCompressedSize: false } });
  for (const f of Object.keys(plant ?? {})) if (!seenFiles.has(f)) throw new Error(`the plant names ${f}, which the build does not read`);
  if (String(from).startsWith('git:')) rmSync(root, { recursive: true, force: true });
  return out;
}

/** Serve a built folder, as GitHub Pages does: under /groovebox/, not at the root of its host. */
export async function serve(dist) {
  const root = resolve(dist), kept = new Map();
  const read = file => { if (!kept.has(file)) { const path = resolve(root, file); if (!path.startsWith(root + sep)) throw new Error('outside'); kept.set(file, readFileSync(path)); } return kept.get(file); };
  const server = createServer((req, res) => { const path = decodeURIComponent(new URL(req.url, 'http://x').pathname), file = path.startsWith('/groovebox/') ? path.slice(11) || 'index.html' : '';
    try { if (!file) throw new Error('not the app'); const body = read(file); res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }); res.end(body); }
    catch { res.writeHead(path === '/favicon.ico' ? 204 : 404); res.end(); } });
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  return { url: `http://127.0.0.1:${server.address().port}/groovebox/index.html`, close: () => server.close() };
}

// One raster thread and no partial tiles: without these a picture of the same page differs by some edge pixels.
// The browser of this version of playwright-core is fetched when it is not there (as esc does it): the gate's own Chromium is
// that of the Python package, another version.
const ARGS = ['--disable-partial-raster', '--num-raster-threads=1', '--disable-gpu', '--disable-lcd-text', '--disable-skia-runtime-opts', '--font-render-hinting=none', '--autoplay-policy=no-user-gesture-required'];
// Chromium, in this order: the one of this playwright-core; one that a Playwright of Python has put on the machine (the gate
// installs that for the smoke, so nothing is fetched there); else the headless shell of this playwright-core is fetched.
function found() {
  const dirs = [process.env.PLAYWRIGHT_BROWSERS_PATH, join(homedir(), '.cache/ms-playwright')].filter(d => d && existsSync(d));
  const all = dirs.flatMap(d => readdirSync(d).filter(n => /^chromium(_headless_shell)?-\d+$/.test(n)).map(n => [+n.split('-')[1], join(d, n)])).sort((a, b) => b[0] - a[0]);
  for (const [, dir] of all) for (const sub of readdirSync(dir)) for (const exe of ['headless_shell', 'chrome-headless-shell', 'chrome']) if (existsSync(join(dir, sub, exe))) return join(dir, sub, exe);
  return process.env.FRONT_CHROMIUM || null;
}
export const browser = () => chromium.launch({ args: ARGS }).catch(e => {
  if (!/Executable doesn't exist/.test(e.message)) throw e;
  const exe = found(); if (exe) return chromium.launch({ args: ARGS, executablePath: exe });
  execFileSync(process.execPath, [join(dirname(createRequire(import.meta.url).resolve('playwright-core/package.json')), 'cli.js'), 'install', '--only-shell', 'chromium'], { stdio: 'inherit' });
  return chromium.launch({ args: ARGS });
});

// The calls of the engine that a hand can make (src/engine/eventlog.ts LOG_OPS, and the transport): each one is a line.
const OPS = `(() => { const e = window.__groovebox, say = window.__still.say, num = v => typeof v === 'number' ? +v.toFixed(4) : v;
  const short = v => JSON.stringify(v, (k, x) => num(x))?.replace(/"/g, '') ?? 'undefined';
  for (const k of ['play', 'stop', 'record', 'setParam', 'setParams', 'setMix', 'switchSection', 'toggleInstrument', 'toggleInstrumentInPlaying', 'setKeyMood', 'setChords', 'setProgression', 'setDrumPreset', 'toggleDrumStep', 'revertDrums', 'setBassRhythm', 'setSynthRhythm', 'setLayerMode', 'setArp', 'setPad', 'setDrone', 'setGen', 'newSeed', 'prevSeed', 'setSwing', 'setMacro', 'releaseMacros', 'setFx', 'renameSection', 'addSection', 'copySection', 'deleteSection', 'drop', 'setDrop', 'setMorph', 'punch', 'harmony', 'setColour', 'renameSong', 'loadSong', 'init', 'sleep', 'wake', 'setPatch', 'applyPatch']) {
    const real = e[k]; if (typeof real !== 'function') continue;
    e[k] = function (...a) { say('engine', k + '(' + a.map(x => (x && typeof x === 'object' && 'sections' in x ? 'a song' : short(x))).join(', ') + ')'); return real.apply(this, a); }; }
  // the song store of the app: how many of its calls have not answered yet (calm() of app.mjs waits for them)
  const k = window.__keeper; window.__keeping = 0;
  for (const name of ['open', 'create', 'remove', 'flush', 'list']) { const real = k?.[name]; if (typeof real !== 'function') continue;
    k[name] = function (...a) { const out = real.apply(this, a); if (typeof out?.then === 'function') { window.__keeping++; const end = () => { window.__keeping--; }; out.then(end, end); } return out; }; }
  const d = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), 'bpm');
  if (d?.set) Object.defineProperty(e, 'bpm', { get() { return d.get.call(this); }, set(v) { say('engine', 'bpm = ' + v); d.set.call(this, v); }, configurable: true });
})()`;

/**
 * The app on one screen, ready, at time 1 s. low: reduced motion. stored: local storage before the start. script: more for the page.
 * The launch jam comes from the clock (src/main.tsx), and the clock stands: the same song each time.
 */
export async function open(b, url, screen, { stored, low, media, script, names = {}, hash = '', lab = false } = {}) {
  const context = await b.newContext({ ...SCREENS[screen], reducedMotion: low ? 'reduce' : 'no-preference', serviceWorkers: 'block', ...media }), page = await context.newPage();
  const cdp = await context.newCDPSession(page), at = new Map(), extra = [];
  await cdp.send('Animation.enable'); await cdp.send('Animation.setPlaybackRate', { playbackRate: 0 });
  await page.addInitScript(`window.__names = ${JSON.stringify(names)};`);
  if (stored) await page.addInitScript(`for (const [k, v] of Object.entries(${JSON.stringify(stored)})) if (localStorage.getItem(k) === null) localStorage.setItem(k, v);`);
  await page.addInitScript(STILL); if (script) await page.addInitScript(script);
  page.on('pageerror', e => extra.push(['error', e.message])); page.on('console', m => { if (m.type() === 'error') extra.push(['error', m.text()]); });
  const still = (f, ...x) => page.evaluate(([k, v]) => window.__still[k](...v), [f, x]);
  const run = ms => still('run', ms);
  const arrived = async () => { await still('frames'); await run(0); }; // the event is handled, its transitions stand at 0
  const fingers = type => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...at].map(([id, p]) => ({ x: p.x, y: p.y, id, ...app.wide && { radiusX: app.wide, radiusY: app.wide } })) }); // wide: a thumb covers that many px round its middle, and the browser may give the touch to a button beside
  // where: a selector, or [x, y]; part: the share of the width and the height
  const place = async (where, part = [0.5, 0.5]) => Array.isArray(where) ? where : page.evaluate(([s, p]) => { const el = document.querySelector(s); if (!el) throw new Error(`no ${s}`); const r = el.getBoundingClientRect(); return [r.x + r.width * p[0], r.y + r.height * p[1]]; }, [where, part]);
  // Playwright waits with the timers of the page, which stand here: wait on this side
  const until = async (test, why, arg) => { for (let i = 0; i < 400; i++) { if (await page.evaluate(test, arg)) return; await new Promise(r => setTimeout(r, 25)); } throw new Error(why); };
  const app = { page, cdp, run, still, place, until,
    // n: which finger. The first one down is the primary pointer of the browser
    down: async (where, part, n = 0) => { const [x, y] = await place(where, part); at.set(n, { x, y }); await fingers('touchStart'); await arrived(); },
    move: async (where, part, n = 0) => { const [x, y] = await place(where, part); at.set(n, { x, y }); await fingers('touchMove'); await arrived(); },
    // the browser lifts the fingers that a touchEnd names; the others stay down
    up: async (n = 0) => { const p = at.get(n); if (!p) throw new Error(`finger ${n + 1} is not down`); at.delete(n); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [{ x: p.x, y: p.y, id: n }] }); await arrived(); },
    // After a long press a phone makes no click when the finger lifts (the browser of the proof makes one, 500 ms or 5 s): the lift
    // of a hold is given to the page as a phone gives it, the pointer events and no click.
    lift: async (n = 0) => { await page.evaluate(() => { const stop = e => { e.stopImmediatePropagation(); e.preventDefault(); }; window.addEventListener('click', stop, { capture: true, once: true }); window.__noClick = stop; });
      await app.up(n); await page.evaluate(() => window.removeEventListener('click', window.__noClick, { capture: true })); },
    cancel: async () => { at.clear(); await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] }); await arrived(); },
    tap: async (where, part, n = 0) => { await app.down(where, part, n); await app.up(n); },
    key: async k => { await page.keyboard.press(k); await arrived(); },
    click: async s => { await page.evaluate(q => document.querySelector(q).click(), s); await arrived(); },
    // real milliseconds for what the browser does by itself (the audio starts, the store answers), then the frame of the app
    settle: async (ms = 60) => { await still('settle', ms); await run(0); await still('settle', 10); await arrived(); },
    // The audio of the app, started as its first tap starts it. The browser takes real time for it, and the app some timers: both get
    // what they need, and then the clock is put at 10 s, so that each run goes on from the same time.
    sound: async () => { await page.evaluate(() => { window.__ready = false; window.__groovebox.init(new URLSearchParams(location.search).get('hint') ?? 'balanced').then(() => { window.__ready = true; }, e => window.__still.say('error', String(e))); });
      for (let i = 0; i < 600 && !await page.evaluate(() => window.__ready); i++) { await still('settle', 15); await run(20); }
      if (!await page.evaluate(() => window.__ready)) throw new Error('the audio does not start');
      await still('to', 10000); await run(0); await app.settle(); await app.log(); },
    // The store of the browser answers in real time, in more than one step. calm: wait until none of its transactions is open, no call of the app's song store waits for its answer, and
    // what the page says of itself has stood still, sixteen times in a row, 25 real ms apart (the time of the page stands all the while).
    calm: async () => { let was = '', same = 0;
      for (let i = 0; i < 400 && same < 16; i++) { await still('settle', 25); await run(0); const now = JSON.stringify([await still('busy') + await page.evaluate(() => window.__keeping ?? 0), await still('state')]); same = now === was && now.startsWith('[0,') ? same + 1 : 0; was = now; }
      if (same < 16) throw new Error('the store of the browser does not come to rest');
      await arrived(); },
    listed: () => app.calm(),
    look: () => still('look'), state: () => still('state'), text: () => still('text'),
    tree: () => page.locator('body').ariaSnapshot(),
    log: async () => [...await still('log'), ...extra.splice(0)],
    // One full layout first: a letter that was drawn on the way to the state can stand on another half pixel
    picture: async () => { await page.evaluate(async () => { const e = document.documentElement; for (const z of ['1.01', '']) { e.style.zoom = z; await window.__still.frames(); } }); return page.screenshot(); },
    close: () => context.close() };
  const ready = async () => {
    await until(l => (l ? !!document.querySelector('#app > *') : !!window.__groovebox && !!document.querySelector('.shell')), 'the app does not start', lab);
    await page.evaluate(() => Promise.all([...document.fonts].map(f => f.load())));
    if (!lab) await page.evaluate(OPS); await still('frames'); await run(1000); await app.settle();
    app.loaded = await app.log();
  };
  app.reload = async () => { await page.reload({ waitUntil: 'load' }); await ready(); };
  await page.goto(url + hash, { waitUntil: 'load' });
  await ready();
  return app;
}
export async function pool(jobs, n, work) { // n at a time; the order of the results is that of the jobs
  const out = []; let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < jobs.length) { const k = i++; out[k] = await work(jobs[k]); } }));
  return out;
}
