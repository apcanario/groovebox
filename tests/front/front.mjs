// The proof that a change of the front end changes nothing that a person sees or feels. The way of work is that of apcanario/esc
// (test/front/); what is of this app: it is built first, and its notes are proved in tests/front/run.test.ts (vitest, in `npm run check`).
//   node tests/front/front.mjs [--dist dist]     the check: looks and behaviour against the record. --dist: a build that is there already
//   node tests/front/front.mjs plant             planted faults: each one must be found
//   node tests/front/front.mjs twice             two runs of the same app: 0 differences
//   node tests/front/front.mjs write <commit>    make the record again, from a commit of main (never to make a red check green)
//   --only a,b  states or cases whose name begins with a or b    --screens p390,desk    --shots <dir>  keep every picture; those of the record in <dir>/record
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { join } from 'node:path';
import { gunzipSync, gzipSync, inflateSync } from 'node:zlib';
import { browser, build, HERE, open, pool, ROOT, serve } from './app.mjs';
import { PICTURES, STATES } from './states.mjs';
import { behaviour } from './cases.mjs';
import { PLANTS } from './plants.mjs';

const args = process.argv.slice(2), opt = k => { const i = args.indexOf(k); return i < 0 ? undefined : args.splice(i, 2)[1]; };
const only = opt('--only')?.split(','), screens = opt('--screens')?.split(','), shots = opt('--shots'), dist = opt('--dist'), half = opt('--half'), [command = 'check', from] = args;
const LOOKS = join(HERE, 'record/looks.json.gz'), WORDS = join(HERE, 'record/behaviour.txt'), WORKERS = Math.max(2, availableParallelism());
const known = JSON.parse(readFileSync(join(HERE, 'known.json'), 'utf8')); // cases: [{ name, why }], the cases whose block is meant to be another one than that of the record's commit; { names: { old: selector }, looks: [{ states, where, what, why }] }, each a whole regular expression
// a rule with `only` (a regular expression) lets a text differ only inside what it matches: the rest must be equal
const RULES = known.looks.map(r => { const { only, ...rest } = r; if (Object.keys(rest).sort().join() !== 'states,what,where,why' || Object.values(r).some(v => typeof v !== 'string' || !v)) throw new Error(`known.json: a rule needs states, where, what and why: ${JSON.stringify(r)}`);
  const [s, w, x] = [r.states, r.where, r.what].map(v => new RegExp(`^(?:${v})$`)), cut = only && new RegExp(only, 'g'); return (id, k, p, a, b) => s.test(id) && w.test(k) && x.test(p) && (!cut || a === undefined || String(a).replace(cut, '') === String(b).replace(cut, '')); });
const NEAR = 2; // of 255: other rounding when a layer is put together in another order. Nobody sees it
const sha = b => createHash('sha256').update(b).digest('hex').slice(0, 16), wanted = n => !only || only.some(o => n.startsWith(o));
// The pixels of a PNG of the browser (8 bits, RGB or RGBA), without the alpha: the same picture can come as the one or the other.
function pixels(png) {
  const w = png.readUInt32BE(16), h = png.readUInt32BE(20), n = png[25] === 6 ? 4 : 3, row = w * n, parts = [], out = Buffer.alloc(w * h * 3);
  for (let i = 8; i < png.length; i += 12 + png.readUInt32BE(i)) if (png.toString('latin1', i + 4, i + 8) === 'IDAT') parts.push(png.subarray(i + 8, i + 8 + png.readUInt32BE(i)));
  const raw = inflateSync(Buffer.concat(parts)); let up = Buffer.alloc(row);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (row + 1)], line = raw.subarray(y * (row + 1) + 1, (y + 1) * (row + 1));
    for (let x = 0; x < row; x++) { const a = x < n ? 0 : line[x - n], b = up[x], c = x < n ? 0 : up[x - n], p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
      line[x] += f === 1 ? a : f === 2 ? b : f === 3 ? (a + b) >> 1 : f === 4 ? (pa <= pb && pa <= pc ? a : pb <= pc ? b : c) : 0; }
    for (let x = 0, o = y * w * 3; x < row; x += n) { out[o++] = line[x]; out[o++] = line[x + 1]; out[o++] = line[x + 2]; }
    up = line;
  }
  return out;
}
const JOBS = Object.entries(STATES).flatMap(([screen, states]) => Object.entries(states).map(([name, s]) => ({ screen, name, id: `${screen} ${name}`, ...(typeof s === 'function' ? { go: s } : s) })));

/** One state of the app: { looks: { place: { tag, box, text, style: { property: value } } }, picture } */
async function shoot(b, url, job, small = false, dir = shots, was = null) {
  const a = await open(b, url, job.screen, { ...job, names: known.names });
  try {
    await job.go(a); await a.run(0);
    const bad = [...a.loaded, ...await a.log()].filter(l => l[0] === 'error'); if (bad.length) throw new Error(`${job.id}: ${bad.map(l => l[1])}`);
    const { list, values, styles, out, head } = await a.look(), rows = styles.map(s => Object.fromEntries(s.split(',').map((v, i) => [list[i], values[v]])));
    for (const o of Object.values(out)) o.style = rows[o.style];
    out.html.text = head;
    // what a person reads, and what a screen reader is told: two places of their own
    out['(words)'] = { tag: 'words', box: '', text: await a.text(), style: {} }; out['(names)'] = { tag: 'names', box: '', text: await a.tree(), style: {} };
    if (small && !PICTURES.includes(job.id)) return { looks: out };
    const png = await a.picture(); // time stands, so nothing moves in it
    if (dir) { mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, `${job.id.replace(/[^\w.-]+/g, '-')}.png`), png); }
    const px = pixels(png), picture = sha(px);
    return { looks: out, picture, ...was && was[job.id]?.picture !== picture && { px } }; // the pixels stay for a picture that is not the one of the record
  } catch (e) { throw new Error(`${job.id}: ${e.message.split('\n')[0]}`); } finally { await a.close(); }
}
async function looks(url, jobs, b, small, dir, was) { const got = await pool(jobs, WORKERS, j => shoot(b, url, j, small, dir, was)); return Object.fromEntries(jobs.map((j, i) => [j.id, got[i]])); }

// ---- the record: values, properties and styles are numbered one time; the same style in 300 states is one row ----
function pack(all, chromium, app) {
  const values = new Map(), styles = new Map(), props = new Map(), at = (m, v) => { if (!m.has(v)) m.set(v, m.size); return m.get(v); }, states = {};
  for (const [id, { looks: l, picture }] of Object.entries(all)) states[id] = { picture, l: Object.entries(l).map(([k, o]) => [at(values, k), at(values, o.tag), at(values, o.box), at(values, o.text),
    at(styles, JSON.stringify([at(props, Object.keys(o.style).join()), ...Object.values(o.style).map(v => at(values, v))]))]) };
  return gzipSync(JSON.stringify({ chromium, app, props: [...props.keys()], values: [...values.keys()], styles: [...styles.keys()].map(s => JSON.parse(s)), states }), { level: 9 });
}
function unpack(gz) {
  const { app, chromium, props, values, styles, states } = JSON.parse(gunzipSync(gz)), names = props.map(p => p.split(','));
  const rows = styles.map(([p, ...v]) => Object.fromEntries(v.map((x, i) => [names[p][i], values[x]])));
  return { app, chromium, was: Object.fromEntries(Object.entries(states).map(([id, { picture, l }]) => [id, { picture, looks: Object.fromEntries(l.map(([k, t, b, x, s]) => [values[k], { tag: values[t], box: values[b], text: values[x], style: rows[s] }])) }])) };
}

// ---- the comparison: [state, place, what, was, now] ----
function differ(was, now) {
  const out = [];
  for (const id of Object.keys(now)) {
    if (!was[id]) { out.push([id, '-', 'state', 'not in the record', '']); continue; }
    const a = was[id].looks, b = now[id].looks;
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      if (!a[k] || !b[k]) { out.push([id, k, 'place', a[k] ? 'there' : 'none', b[k] ? 'there' : 'none']); continue; }
      for (const f of ['tag', 'box', 'text']) if (a[k][f] !== b[k][f]) out.push([id, k, f, a[k][f], b[k][f]]);
      if (a[k].style !== b[k].style) for (const p of new Set([...Object.keys(a[k].style), ...Object.keys(b[k].style)])) if (a[k].style[p] !== b[k].style[p]) out.push([id, k, p, a[k].style[p] ?? 'none', b[k].style[p] ?? 'none']);
    }
  }
  return out.filter(([id, k, p, a, b]) => !RULES.some(r => r(id, k, p, a, b)));
}
// the first place where two long texts part
const part = (a, b) => { a = String(a); b = String(b); if (a.length < 70 && b.length < 70) return [a, b]; let i = 0; while (i < a.length && a[i] === b[i]) i++; const from = Math.max(0, i - 20); return [`…${a.slice(from, i + 40)}`, `…${b.slice(from, i + 40)}`]; };
const tell = (d, n = process.env.FRONT_ALL ? 9999 : 25) => { const by = new Map(); for (const [id, k, w, a, b] of d) { const [x, y] = part(a, b), key = `${k} ${w}: ${x} -> ${y}`.replace(/\n/g, '⏎'); by.set(key, [...(by.get(key) ?? []), id]); }
  return [...by].slice(0, n).map(([k, ids]) => `  ${k}   (${ids.length} states: ${ids.slice(0, 3).join(', ')}${ids.length > 3 ? ', ...' : ''})`).join('\n') + (by.size > n ? `\n  and ${by.size - n} more` : ''); };
const blocks = t => Object.fromEntries(t.split(/\n(?=## )/).map(c => [c.split('\n')[0], c.trimEnd()]));
/** The cases that differ, by name; then their lines, was and now, as far as they fit. */
function lines(was, now, room = 80) {
  const p = blocks(was), q = blocks(now), names = [...new Set([...Object.keys(p), ...Object.keys(q)])].filter(k => p[k] !== q[k]), out = [];
  for (const k of names) { const m = (p[k] ?? '').split('\n'), n = (q[k] ?? '').split('\n'), gone = m.filter(l => !n.includes(l)), come = n.filter(l => !m.includes(l));
    out.push(`  ${k}`, ...(gone.length + come.length ? [...gone.map(l => `  was ${l}`), ...come.map(l => `  now ${l}`)] : ['  the same lines in another order'])); }
  return out.length > room ? [`  ${names.length} cases: ${names.map(k => k.slice(3)).join(' | ')}`, ...out.slice(0, room), `  and ${out.length - room} lines more`] : out;
}
// known.json, cases: { name, why } is a whole block that is meant to be another one than on the record's commit; with `lines`
// (a regular expression) only the lines that it matches may differ, and the rest of the block is compared. The first rule that fits a case counts.
const MEANT = (known.cases ?? []).map(c => { if (!c.name || !c.why) throw new Error('known.json: a case needs name and why'); return { name: new RegExp(`^(?:${c.name})$`), lines: c.lines && new RegExp(c.lines, 'gm') }; });
const rule = block => MEANT.find(r => r.name.test(block.split('\n')[0].slice(3))), meant = block => !!rule(block);
// for a comparison with the app of the record's commit: what is meant to differ is taken out of both
const unmeant = text => text.split(/\n(?=## )/).map(c => { const r = rule(c); return !r ? c : r.lines ? c.replace(r.lines, '').replace(/\n+/g, '\n') : ''; }).filter(Boolean).join('\n');
const pick = (text, names) => (names ? text.split(/\n(?=## )/).filter(c => names.some(n => c.startsWith(`## ${n}`))).join('\n') : text);

// ---- the commands ----
if (half && (command !== 'check' || !['looks', 'hands'].includes(half))) throw new Error('--half looks or --half hands, of the check'); const jobs = JOBS.filter(j => half !== 'hands' && wanted(j.name) && (!screens || screens.includes(j.screen))), t0 = Date.now(), secs = () => Math.round((Date.now() - t0) / 1000);
const cases = text => text.split(/^## /m).length - 1, said = async (url, skip) => half === 'looks' ? '' : behaviour(b, url, WORKERS, known.names, only, skip);
const site = async (what, plant) => serve(dist && !plant && what === undefined ? dist : await build(what, plant));
const b = await browser();
let bad = 0;
const fail = text => { bad++; console.log(`DIFFERENT ${text}`); };
try {
  if (command === 'write') {
    if (!from || only || screens) throw new Error('write <commit>: the whole record, from a commit of main');
    const app = execFileSync('git', ['rev-parse', `${from}^{commit}`], { cwd: ROOT }).toString().trim(), s = await site(`git:${app}`); mkdirSync(join(HERE, 'record'), { recursive: true });
    const got = await looks(s.url, jobs, b), t = secs(); writeFileSync(LOOKS, pack(got, b.version(), app)); writeFileSync(WORDS, await said(s.url)); s.close();
    console.log(`the record: ${jobs.length} states in ${t} s, the behaviour in ${secs() - t} s, from ${app}`);
  } else if (command === 'twice') {
    const s = await site(from), one = await looks(s.url, jobs, b), two = await looks(s.url, jobs, b), x = await said(s.url), y = await said(s.url); s.close();
    const d = differ(one, two), p = jobs.filter(j => one[j.id].picture !== two[j.id].picture); console.log(`${jobs.length} states and ${cases(x)} cases twice: ${d.length} differences of style, ${p.length} pictures; behaviour ${x === y ? 'equal' : 'DIFFERENT'}; ${secs()} s`);
    if (d.length) console.log(tell(d)); if (p.length) console.log(p.map(j => j.id).join(', ')); if (x !== y) console.log(lines(x, y).join('\n')); bad = d.length + p.length + (x === y ? 0 : 1);
  } else if (command === 'plant') {
    const { was } = unpack(readFileSync(LOOKS)), words = readFileSync(WORDS, 'utf8'); let n = 0;
    const one = async ({ name, files, see, feel, hear, breaks }) => {
      let found;
      if (hear) { // the notes: the same plant, in the unit test of the runs
        const got = spawnSync('npx', ['vitest', 'run', 'tests/front/run.test.ts', '--config', 'tests/front/plant.config.ts'], { cwd: ROOT, env: { ...process.env, FRONT_PLANT: name }, encoding: 'utf8' });
        const out = `${got.stdout}${got.stderr}`; if (/the plant .* changes nothing|No test files|no plant/.test(out)) throw new Error(`${name}: ${out.split('\n').find(l => /plant|No test/.test(l))}`);
        const lines = out.split('\n'), at = lines.findIndex(l => /DIFFERENT the runs/.test(l));
        found = got.status ? (at < 0 ? lines.find(l => /Error/.test(l)) ?? 'the run test fails' : lines.slice(at, at + 3).map(l => l.trim()).join('\n  ')) : '';
        return { name, found: found && `  ${found}` };
      }
      const s = await site(ROOT, files).catch(e => { if (!breaks) throw e; return null; });
      if (!s) return { name, found: '  it does not build' };
      if (see) { const js = JOBS.filter(j => see.includes(j.id)); if (js.length !== see.length) throw new Error(`${name}: no such state`); const got = await looks(s.url, js, b); found = tell(differ(was, got), 1) || (js.some(j => was[j.id].picture !== got[j.id].picture) ? '  only the picture' : ''); }
      else { const got = await behaviour(b, s.url, WORKERS, known.names, feel).catch(e => { if (!breaks) throw e; return `## it does not start\n${e.message.split('\n')[0]}`; }); if (!cases(got)) throw new Error(`${name}: no such case`); found = lines(pick(words, feel), got).slice(1, 3).join('\n'); }
      s.close(); return { name, found };
    };
    for (const { name, found } of await pool(PLANTS.filter(p => wanted(p.name)), 3, one)) { if (found) { n++; console.log(`found: ${name}\n${found.replace(/^(.{200}).*$/gm, '$1...')}`); } else fail(`NOT FOUND: ${name}`); }
    console.log(`${n} found, ${bad} not found; ${secs()} s`);
  } else if (command === 'accept') {
    // The blocks of the cases that known.json names as meant are written new, from the app as it is here. No other block is touched.
    if (only || screens) throw new Error('accept: all cases, or the blocks of the others would go');
    const s = await site(from), first = await said(s.url), again = await said(s.url), now = blocks(first), was = blocks(readFileSync(WORDS, 'utf8')), done = []; s.close();
    if (first !== again) throw new Error(`two runs differ, nothing is written\n${lines(first, again).join('\n')}`);
    for (const [head, block] of Object.entries(now)) if (meant(block) && was[head] !== block) { was[head] = block; done.push(head.slice(3)); }
    for (const head of Object.keys(was)) if (!now[head] && meant(was[head])) { delete was[head]; done.push(`gone: ${head.slice(3)}`); }
    writeFileSync(WORDS, Object.keys(now).filter(h => was[h]).map(h => was[h]).join('\n\n') + '\n'); console.log(`${done.length} blocks written new:\n  ${done.join('\n  ')}`);
  } else if (command === 'check') {
    const s = await site(from), rec = unpack(readFileSync(LOOKS)), { app } = rec, small = process.env.GATE_TIER === 'small';
    // Another version of Chromium says a style in other words and draws other edge pixels. Then the record is no measure: the app of
    // the record, from its commit, is built here and looked at with this browser, and that is compared.
    const same = rec.chromium === b.version() && !process.env.FRONT_OTHER, // FRONT_OTHER=1: take the way of another Chromium, to try it
       o = same ? null : await site(`git:${app}`), was = same ? rec.was : await looks(o.url, jobs, b, small);
    if (!same) console.log(`the record is of Chromium ${rec.chromium}, this is ${b.version()}: the app of ${app.slice(0, 7)} is built and looked at here, ${secs()} s`);
    const got = await looks(s.url, jobs, b, small, shots, was), d = differ(was, got), t = secs();
    if (d.length) fail(`${new Set(d.map(x => x[0])).size} of ${jobs.length} states, ${d.length} values\n${tell(d)}`);
    const lost = Object.keys(rec.was).filter(id => !JOBS.some(j => j.id === id)); if (lost.length) fail(`${lost.length} states of the record are not in states.mjs: ${lost.join(', ')}`);
    // The same browser on another machine can draw other edge pixels too. Then the app of the record is drawn here, and the two are compared.
    const drawn = jobs.filter(j => got[j.id].picture), p = drawn.filter(j => was[j.id]?.picture !== got[j.id].picture);
    if (p.length) { const o2 = o ?? await site(`git:${app}`), old = await looks(o2.url, p, b, false, shots && join(shots, 'record'), {}); if (!o) o2.close();
      const far = j => old[j.id].px.reduce((m, v, i) => Math.max(m, Math.abs(v - got[j.id].px[i])), 0), q = p.filter(j => old[j.id].picture !== got[j.id].picture && (old[j.id].px.length !== got[j.id].px.length || far(j) > NEAR) && !RULES.some(r => r(j.id, '-', 'picture'))); if (q.length) fail(`${q.length} pictures: ${q.slice(0, 12).map(j => j.id).join(', ')}`); }
    // On another Chromium the measure is the app of the record's commit, which does not have the changes that are meant (known.json, cases): those blocks are left out there, and not played on it: a new case can stop on the old app
    const w = same ? (half === 'looks' ? '' : pick(readFileSync(WORDS, 'utf8'), only)) : unmeant(await said(o.url, name => { const r = rule(`## ${name}`); return !!r && !r.lines; })), now0 = await said(s.url), now = same ? now0 : unmeant(now0); s.close(); o?.close();
    if (w.trim() !== now.trim()) fail(`behaviour\n${lines(w, now).join('\n')}`);
    if (!jobs.length && !cases(now)) fail('nothing was compared: no state and no case has this name');
    console.log(`${bad ? 'DIFFERENT' : 'EQUAL'}: ${jobs.length} states (${t} s), ${drawn.length} pictures${p.length ? `, ${p.length} of them drawn again from ${app.slice(0, 7)}` : same ? ' as in the record' : ''}, ${cases(now)} cases of behaviour; ${secs()} s; Chromium ${b.version()}`);
  } else throw new Error(`no command ${command}`);
} finally { await b.close(); }
process.exitCode = bad ? 1 : 0;
