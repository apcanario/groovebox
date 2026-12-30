// The app with a theme of another folder (tools/build.mjs, src/look.ts): tests/theme/try says something for each slot, and each one is looked at in the browser.
//   node tests/theme/theme.mjs [--only <a part of a name>]
// Motion is on, and the time is that of the browser: a check waits for a state, and none counts milliseconds.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { browser, ROOT, serve } from '../front/app.mjs';

const box = mkdtempSync(join(tmpdir(), 'grv-theme-')), theme = join(box, 'try'), modules = join(box, 'home/node_modules');
const files = dir => readdirSync(dir, { recursive: true }).map(String).filter(f => statSync(join(dir, f)).isFile()).sort();
const sum = dir => files(dir).map(f => `${f} ${createHash('sha256').update(readFileSync(join(dir, f))).digest('hex')}`);
const sheet = dir => files(dir).filter(f => f.endsWith('.css')).map(f => readFileSync(join(dir, f), 'utf8')).join('');
const make = (app, ...more) => spawnSync(process.execPath, [join(app, 'tools/build.mjs'), ...more], { cwd: box, encoding: 'utf8', env: { ...process.env, NODE_ENV: 'production' } });
const b = await browser();
const only = process.argv[process.argv.indexOf('--only') + 1 || Infinity];
let site, n = 0, asked = 0;
const check = async (name, run) => { if (only && !name.includes(only)) return; asked++; try { await run(); n++; } catch (e) { console.log(`FAILED ${name}\n${e.stack}`); process.exitCode = 1; } };
/** The page on a screen, with a list of what went wrong in it. */
async function page(options, hash = '') {
  const context = await b.newContext({ reducedMotion: 'no-preference', ...options }), p = await context.newPage(), bad = []; p.setDefaultTimeout(15000);
  await p.addInitScript(at => { Date.now = () => at + Math.floor(performance.now() / 1e6); }, +(process.env.THEME_JAM ?? 0) * 60000 + Date.UTC(2026, 11, 30)); // the launch jam comes from the clock, and some have Morph on: the same jam in each run
 
  p.on('pageerror', e => bad.push(e.message)); p.on('console', m => m.type() === 'error' && bad.push(m.text()));
  await p.goto(site.url + hash); await p.waitForSelector('.shell');
  return { p, bad, end: async () => { assert.deepEqual(bad, []); await context.close(); } };
}
const phone = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, desk = { viewport: { width: 1440, height: 900 } };
/** Each key that shows stands inside the screen and is 48 px or more on both sides, but for what a row that scrolls has beside it. */
const keysFit = p => p.evaluate(() => [...document.querySelectorAll('.shell :is(button, a, .pill.drag, .dialline)')].filter(e => e.checkVisibility()).flatMap(e => {
  const r = e.getBoundingClientRect(), row = e.closest('.tabs, .chips.all'), out = r.top < 0 || r.bottom > innerHeight + 0.5 || (!row && (r.left < 0 || r.right > innerWidth + 0.5));
  return out || r.width < 47.5 || r.height < 47.5 ? [`${e.id || e.className || e.textContent}: ${[r.x, r.y, r.width, r.height].map(Math.round)}`] : []; }));
const seen = (p, s) => p.$$eval(s, all => all.map(e => e.textContent.trim()));

try {
  // another home takes the package, so the build runs from what `npm pack` puts in it, with the three packages the app needs and vite of that home
  cpSync(join(ROOT, 'tests/theme/try'), theme, { recursive: true }); mkdirSync(join(modules, '@breezystack'), { recursive: true });
  const [{ filename }] = JSON.parse(execFileSync('npm', ['pack', '--json', '--pack-destination', box], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }));
  execFileSync('tar', ['-xzf', join(box, filename), '-C', modules]); execFileSync('mv', [join(modules, 'package'), join(modules, 'groovebox')]);
  for (const d of ['preact', 'tone', 'vite', '@breezystack/lamejs']) symlinkSync(join(ROOT, 'node_modules', d), join(modules, d));
  const app = join(modules, 'groovebox'), out = join(box, 'out'), first = make(app, '--theme', 'try', '--out', 'out', '--name', 'groove', '--over');
  assert.equal(first.status, 0, first.stderr);
  site = await serve(out);

  await check('the package and the repo build the same', () => { const own = make(ROOT, '--theme', theme, '--out', join(box, 'own'), '--name', 'groove', '--over'); assert.equal(own.status, 0, own.stderr); assert.deepEqual(sum(join(box, 'own')), sum(out)); });
  await check('without --over the sheet of the theme stands alone', () => { const bare = make(app, '--theme', 'try', '--out', 'bare', '--name', 'groove'); assert.equal(bare.status, 0, bare.stderr); const css = sheet(join(box, 'bare')); assert.match(css, /\.dialline/); assert.doesNotMatch(css, /@layer|dm-sans/); assert.match(sheet(out), /@layer app/); });
  await check('a build that cannot be right stops', () => {
    for (const [args, why] of [[['--theme', 'try', '--out', 'x'], /--name/], [['--theme', 'home', '--out', 'x', '--name', 'a'], /has no tokens\.css/], [['--thema', 'try'], /not known/]]) { const r = make(app, ...args); assert.notEqual(r.status, 0); assert.match(r.stderr, why); }
  });
  await check('the page has the name of its home, and none of the app itself', () => { const html = readFileSync(join(out, 'index.html'), 'utf8'); assert.match(html, /<title>groove<\/title>/); assert.match(html, /viewport-fit=cover/); assert.doesNotMatch(html, /grv/); });

  await check('phone: the places, the words and the pictures', async () => {
    const { p, end } = await page(phone);
    assert.deepEqual(await p.$eval('.shell', s => [...s.children].map(c => c.dataset.slot ?? c.classList[0] ?? c.tagName)), ['hdr', 'body', 'secs', 'top', 'tabs', 'droprow', 'foot']);
    assert.deepEqual(await seen(p, '.hdr > *'), ['back', 'groove', 'new jam', 'songs', 'advanced', 'end']);
    assert.deepEqual(await seen(p, '.tabs span'), ['Play', 'Harmony', 'Chords', 'Drums', 'Bass', 'keys', 'Layer 1', 'Layer 2', 'Mix']);
    assert.deepEqual(await seen(p, '.now-tile .nm'), ['Drums', 'Bass', 'keys', 'Layer 1', 'Layer 2']); assert.match(await p.getAttribute('[data-now="synth"]', 'aria-label'), /^keys: /); assert.match(await p.getAttribute('#new-jam', 'aria-label'), /^new jam: /);
    assert.equal(await p.locator('.droprow #morph').count(), 0); assert.equal(await p.locator('.top #morph + #rec').count(), 1);
    assert.deepEqual([await p.innerText('#drop b'), await p.innerText('#rec'), await p.innerText('#bpm span')].map(w => w.toLowerCase()), ['drop', 'record', 'beats']);
    for (const [at, name] of [['#vibe-dice', 'casino'], ['#play', 'play'], ['#rec', 'record'], ['#songs-open', 'queue']]) assert.equal(await p.locator(`${at} [data-own="${name}"]`).count(), 1, name);
    assert.equal(await p.locator('#harmony').count(), 0);
    await p.tap('[data-tab="harmony"]'); await p.waitForSelector('.playtab.harmony'); assert.equal(await p.getAttribute('[data-tab="harmony"]', 'aria-current'), 'true');
    await p.tap('[data-tab="synth"]'); await p.waitForSelector('[data-simple="synth"]'); assert.equal(await p.locator('#drop').count(), 1); assert.equal(await p.locator('[data-more]').count(), 0); // no More; DROP is on each view
    const mode = p.locator('[data-appmode]'); assert.equal(await mode.count(), 1); await mode.tap(); await p.waitForSelector('[data-appmode][aria-pressed="true"]');
    const said = await p.evaluate(() => window.__theme); assert.equal(said.started, 1); assert.deepEqual(said.drawn.at(-1), { size: 'phone', view: 'synth', advanced: true, running: false });
    await end();
  });
  await check('phone: a dial is a line, for a finger and for the keys', async () => {
    const { p, end } = await page(phone); await p.tap('[data-tab="bass"]');
    const line = p.locator('.dialline').first(), range = line.locator('input[type="range"]'), at = async () => Math.round(await range.inputValue()), is = (v, by = 0) => p.waitForFunction(([w, d]) => Math.abs(document.querySelector('.dialline input').value - w) <= d, [v, by]); await line.waitFor(); assert.ok(await range.getAttribute('aria-label')); assert.ok(await p.locator('.chips.all .chip').count() > 5);
    assert.equal(await p.locator('.dial, .knob').count(), 0);
    await range.focus(); await p.keyboard.press('Home'); await is(0); await p.keyboard.press('PageUp'); await is(10, 0.01);
    const r = await line.locator('.trk').boundingBox(), y = r.y; await p.mouse.move(r.x + 20, y); await p.mouse.down(); assert.equal(await at(), 10); await p.mouse.move(r.x + 20 + r.width / 2, y, { steps: 4 }); await p.mouse.up(); await p.mouse.move(r.x, y);
    await is(60, 1);
    await end();
  });
  await check('phone: the row of views scrolls under a finger, and a tap after it counts', async () => {
    const { p, end } = await page(phone), cdp = await p.context().newCDPSession(p), r = await p.locator('.tabs').boundingBox(), y = r.y + r.height / 2;
    const touch = (type, x) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: x ? [{ x, y }] : [] });
    await touch('touchStart', 300); for (let x = 290; x > 60; x -= 10) await touch('touchMove', x); await touch('touchEnd');
    await p.waitForFunction(() => document.querySelector('.tabs').scrollLeft > 100); await p.tap('[data-tab="mix"]'); await p.waitForSelector('[data-tab="mix"][aria-current="true"]');
    await end();
  });
  await check('phone: a second tap at once does not press what came under the finger; a later one does', async () => {
    const { p, end } = await page(phone), cdp = await p.context().newCDPSession(p);
    await p.evaluate(() => { // the sheet stands over the bar here, so its tiles come under the finger
      document.head.append(Object.assign(document.createElement('style'), { textContent: '.shade { place-items: start; align-items: start; justify-content: start; } .vpick { position: fixed; inset: 0; margin: 0; max-width: none; height: 100%; }' })); window.__hits = []; for (const t of ['pointerdown', 'click']) document.addEventListener(t, e => e.target.closest('dialog') && window.__hits.push(t), true); });
    const b0 = await p.locator('#new-jam').boundingBox(), x = b0.x + b0.width / 2, y = b0.y + b0.height / 2, t0 = Date.now() / 1000;
    const tap = async at => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }], timestamp: t0 + at }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [], timestamp: t0 + at + 0.02 }); };
    await tap(0); await p.waitForSelector('dialog[open]'); await tap(0.2); await p.evaluate(() => new Promise(d => requestAnimationFrame(() => requestAnimationFrame(d))));
    assert.deepEqual(await p.evaluate(() => window.__hits), []); assert.equal(await p.locator('dialog[open]').count(), 1);
    await tap(3); await p.waitForFunction(() => window.__hits.includes('pointerdown'));
    await end();
  });
  await check('phone: a tap where a swipe began counts', async () => {
    const { p, end } = await page(phone), cdp = await p.context().newCDPSession(p), r = await p.locator('.tabs').boundingBox(), y = r.y + r.height / 2;
    const touch = (type, x) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: x ? [{ x, y }] : [] });
    await touch('touchStart', 300); for (let x = 290; x > 60; x -= 10) await touch('touchMove', x); await touch('touchEnd');
    await p.waitForFunction(() => { const t = document.querySelector('.tabs'), was = window.__at; window.__at = t.scrollLeft; return t.scrollLeft > 100 && was === t.scrollLeft; }, null, { polling: 100 });
    const view = await p.evaluate(at => document.elementFromPoint(300, at).closest('[data-tab]').dataset.tab, y); assert.notEqual(view, 'play');
    await touch('touchStart', 300); await touch('touchEnd'); await p.waitForSelector(`[data-tab="${view}"][aria-current="true"]`);
    await end();
  });
  for (const [name, o] of Object.entries({ phone, 'a low phone': { ...phone, viewport: { width: 360, height: 640 } }, dock: { ...phone, viewport: { width: 800, height: 1280 } }, desk })) await check(`${name}: each key is on the screen and large enough, on each view`, async () => {
    const { p, end } = await page(o), bad = {}; for (const view of await p.$$eval('[data-tab]', all => all.map(e => e.dataset.tab))) { await p.click(`[data-tab="${view}"]`); const l = await keysFit(p); if (l.length) bad[view] = l; }
    assert.deepEqual(bad, {});
    // what the transport says is whole, and nothing lies over it
    await p.evaluate(() => { document.querySelector('#bar').textContent = '90.4'; }); const over = await p.$$eval('#play, #bpm b, #bar, #morph b, #rec .ic, #rec > span:last-child', all => all.filter(e => { const r = e.getBoundingClientRect(), w = e.closest('.pill, button').getBoundingClientRect(); return !r.width || r.left < w.left - 0.5 || r.right > w.right + 0.5; }).map(e => e.id || e.textContent)); assert.deepEqual(over, []);
    assert.deepEqual(await p.$$eval('.hdr > .btn', all => all.filter(e => e.scrollWidth > e.clientWidth).map(e => e.textContent)), []);
    await end();
  });
  await check('dock: the places', async () => {
    const { p, end } = await page({ ...phone, viewport: { width: 800, height: 1280 } });
    assert.equal(await p.getAttribute('html', 'data-size'), 'portrait'); assert.deepEqual(await p.$eval('.pads.dock', s => [...s.children].map(c => c.classList[0])), ['body', 'secs', 'top', 'rail', 'droprow']); assert.equal(await p.locator('#drop').count(), 1); assert.equal(await p.locator('.top #morph + #rec').count(), 1); assert.equal(await p.locator('.shell > [data-slot="foot"]').count(), 1);
    await end();
  });
  await check('no word is made smaller', async () => {
    const { p, end } = await page({ ...phone, viewport: { width: 360, height: 640 } });
    await p.evaluate(() => { document.querySelector('.now-tile .nm').textContent = 'a name that no key can hold in one line'; dispatchEvent(new Event('resize')); return new Promise(d => requestAnimationFrame(() => requestAnimationFrame(d))); });
    assert.deepEqual(await p.$$eval('.shell *', all => all.filter(e => e.style.fontSize).map(e => e.className)), []); await end();
  });
  await check('On is teal, as in the app itself', async () => {
    const { p, end } = await page(desk); if (await p.getAttribute('#morph', 'aria-checked') !== 'true') await p.click('#morph'); await p.waitForSelector('#morph[aria-checked="true"]'); await p.click('[data-tab="synth"]');
    const [teal, ...on] = await p.evaluate(() => { const v = (e, k = '--c') => getComputedStyle(e).getPropertyValue(k); return [v(document.documentElement, '--teal'), v(document.querySelector('#morph')), v(document.querySelector('.inst [data-toggle]'))]; });
    assert.ok(teal); assert.deepEqual(on, [teal, teal]); await end();
  });
  await check('the way back is heard while another finger is down', async () => {
    const { p, end } = await page(phone), cdp = await p.context().newCDPSession(p); await p.evaluate(() => document.querySelector('[data-slot="bar-start"] a').addEventListener('click', e => { e.preventDefault(); window.__back = e.currentTarget.getAttribute('href'); }));
    const back = await p.locator('[data-slot="bar-start"] a').boundingBox(), one = { x: 200, y: 400, id: 1 }, two = { x: back.x + back.width / 2, y: back.y + back.height / 2, id: 2 };
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [one] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [one, two] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [two] });
    await p.waitForFunction(() => window.__back === '../home/#create'); await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
    await end();
  });
  for (const [width, height] of [[844, 390], [932, 430]]) await check(`a phone on its side, ${width} px: all of the width, in the phone's layout`, async () => {
    const { p, end } = await page({ ...phone, viewport: { width, height } });
    assert.equal(await p.getAttribute('html', 'data-size'), 'phone'); assert.equal(await p.$eval('.shell', s => s.getBoundingClientRect().width), width); assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width);
    await end();
  });
  await check('desk: the places', async () => {
    const { p, end } = await page(desk);
    assert.deepEqual(await p.$eval('.inst', s => [...s.children].map(c => c.classList[0])), ['rail', 'body', 'top', 'droprow']); assert.equal(await p.locator('.pads .deck, .pads .top').count(), 0);
    assert.deepEqual(await seen(p, '.wordmark'), ['groove']); assert.equal(await p.locator('.hdr [data-slot="bar-start"] a').count(), 1);
    const left = s => p.$eval(s, e => e.getBoundingClientRect().left); assert.ok(await left('.rowhead') < await left('.deskgrid .cell')); assert.ok(await left('.seclabel') < await left('.secs .sec'));
    const cells = await p.$$eval('.deskgrid .cell', all => all.map(c => [c.classList.contains('on'), !!c.querySelector('.padnotes'), !!c.querySelector('.ph'), 'live' in c.dataset])); assert.equal(cells.length, 20);
    for (const [on, notes, head, live] of cells) { if (on) assert.ok(notes); assert.equal(head, live && notes); } // each section that is on has its notes, and the one that is heard has the playhead
    await end();
  });
  await check('desk: the limits of the theme', async () => { const { p, end } = await page({ viewport: { width: 1000, height: 500 } }); assert.equal(await p.getAttribute('html', 'data-size'), 'landscape'); await end(); });
  await check('desk, high contrast: each place is there', async () => { const { p, end } = await page({ ...desk, forcedColors: 'active' }); for (const s of ['#play', '#rec', '#drop', '#morph', '[data-slot="bar-start"] a']) assert.ok(await p.locator(s).isVisible(), s); await p.click('[data-tab="bass"]'); const [line, ground, style] = await p.$eval('.dialline .thumb', e => [getComputedStyle(e).borderTopColor, getComputedStyle(document.body).backgroundColor, getComputedStyle(e).borderTopStyle]); assert.equal(style, 'solid'); assert.notEqual(line, ground); await end(); });

  await check('what is saved has the key of the theme and opens again; the lab and the privacy link', async () => {
    const { p, end } = await page(phone, '#lab'); // no lab: the app opens
    await p.tap('[data-appmode]'); await p.tap('[data-tab="mix"]'); await p.tap('[data-page$=":audio"]'); assert.equal(await p.getAttribute('#privacy', 'href'), '../privacy.html');
    const name = await p.evaluate(async () => { window.__groovebox.play; const e = window.__groovebox, s = e.getSong(); s.name = 'A song of the theme'; e.loadSong(s); e.bpm = 101; await window.__keeper.flush(); return e.getSong().name; });
    const kept = await p.evaluate(async () => [Object.keys(localStorage).sort(), (await indexedDB.databases()).map(d => d.name)]); assert.deepEqual(kept[1], ['try.groove']); assert.ok(kept[0].length && kept[0].every(k => k.startsWith('try.groove.')), kept[0].join());
    await p.reload(); await p.waitForSelector('[data-appmode][aria-pressed="true"]'); await p.tap('#songs-open'); await p.waitForFunction(w => document.querySelector('.songlist')?.textContent.includes(w), name);
    await end();
  });
  await check('a take has the file name of the theme', async () => {
    const { p, end } = await page(desk);
    await p.click('#rec'); await p.click('#play'); await p.waitForSelector('#play [data-own="stop"]'); // armed first: a press on Record in the 50 ms after Play waits for the next Play (item 181)
    await p.waitForFunction(() => window.__groovebox.recordInfo().bytes > 0); await p.click('#play');
    await p.waitForSelector('#take-save'); const [load] = await Promise.all([p.waitForEvent('download'), p.click('#take-save')]); assert.match(load.suggestedFilename(), /^try .+ \d{4}-\d\d-\d\d \d\d-\d\d\.mp3$/);
    await end();
  });
} finally { site?.close(); await b.close(); rmSync(box, { recursive: true, force: true }); }
if (!asked) { console.log(`no check has "${only}" in its name`); process.exitCode = 1; }
console.log(`${process.exitCode ? 'RED' : 'the app with a theme'}: ${n} checks passed`);
