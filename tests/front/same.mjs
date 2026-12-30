// The app of another commit and the app as it is here, side by side, on the screens that the record of front.mjs does not have; then a song that the old one saved, opened by the new one.
//   node tests/front/same.mjs <commit>
import { execFileSync } from 'node:child_process';
import { browser, build, open, pool, ROOT, SCREENS, serve } from './app.mjs';

if (!process.argv[2]) throw new Error('same.mjs <commit>: the app to compare with');
const touch = (width, height) => ({ viewport: { width, height }, isMobile: true, hasTouch: true }), mouse = (width, height) => ({ viewport: { width, height } });
const MORE = { p360: touch(360, 640), side: touch(844, 390), side9: touch(932, 430), dock: touch(800, 1280), wide: mouse(1440, 900), low: mouse(1000, 560) };
Object.assign(SCREENS, MORE);
const sha = execFileSync('git', ['rev-parse', `${process.argv[2]}^{commit}`], { cwd: ROOT, encoding: 'utf8' }).trim();
const old = await serve(await build(`git:${sha}`)), now = await serve(await build()), b = await browser();
let n = 0, bad = 0;
try {
  await pool(Object.keys(MORE).flatMap(s => ['simple', 'advanced'].map(mode => [s, mode])), 4, async ([screen, mode]) => {
    const both = [await open(b, old.url, screen, { stored: { 'groovebox.mode': mode } }), await open(b, now.url, screen, { stored: { 'groovebox.mode': mode } })];
    for (const view of ['', ...await both[0].page.$$eval('[data-tab]', all => all.map(e => e.dataset.tab))]) {
      const [was, is] = await Promise.all(both.map(async a => { if (view) await a.click(`[data-tab="${view}"]`); return [(await a.picture()).toString('base64'), await a.text(), await a.tree()].join('|'); }));
      n++; if (was !== is) { bad++; console.log(`DIFFERENT ${screen} ${mode} ${view || 'start'}`); }
    }
    for (const a of both) await a.close();
  });
  // the same address and the same browser: only the files of the app are other ones after the reload
  const context = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await context.newPage(), ready = () => p.waitForFunction(() => window.__keeper && document.querySelector('.shell'));
  await p.goto(old.url); await ready(); await p.click('[data-appmode="advanced"]');
  const saved = await p.evaluate(async () => { const e = window.__groovebox, s = e.getSong(); s.name = 'Saved before'; e.loadSong(s); e.bpm = 97; await window.__keeper.flush(); return { id: window.__keeper.id, doc: JSON.stringify(e.getDocument()) }; });
  await context.route('**/groovebox/**', async r => { const to = new URL(r.request().url()); to.port = new URL(now.url).port; await r.fulfill({ response: await context.request.get(to.href) }); });
  await p.reload(); await ready(); await p.waitForSelector('[data-appmode="advanced"][aria-checked="true"]');
  const opened = await p.evaluate(async id => { await window.__keeper.open(id); return JSON.stringify(window.__groovebox.getDocument()); }, saved.id);
  if (opened !== saved.doc) { bad++; console.log(`DIFFERENT the saved song\n  was ${saved.doc.slice(0, 200)}\n  now ${opened.slice(0, 200)}`); }
} finally { await b.close(); old.close(); now.close(); }
console.log(`${bad ? 'DIFFERENT' : 'EQUAL'}: ${n} pictures with their words and names, and a song saved by ${sha.slice(0, 7)}; ${bad} differ`);
process.exitCode = bad ? 1 : 0;
