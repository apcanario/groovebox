// Runs in the page before the app. It holds time and chance still, and writes down what the app does with the phone.
// The app is not changed: what it calls (clock, timers, frames, vibration, storage, wake lock, the audio clock) is replaced under it.
// Time moves only in __still.run(ms): Date, performance.now, timers, animation frames, the audio clock, and each CSS transition
// and animation. The browser's own animation clock is stopped by app.mjs (playback rate 0). From test/front/still.js of
// apcanario/esc, with one large difference: the audio here is the real one of the browser (Tone needs it), and only its clock
// is ours. So the sound that the page makes is not the sound of the app; the notes are proved in tests/front/run.test.ts.
(() => {
  const frame = window.requestAnimationFrame.bind(window); // the real one: an input arrives with a frame
  const realTimeout = window.setTimeout.bind(window);
  let t = 0, ids = 0, seed = 1;
  const epoch = Date.UTC(2026, 0, 1, 12), queue = new Map(), log = [], Real = Date;
  let lost = 0, held = null; // the audio clock: how long it stood in all, and since when it stands now (a phone call)
  const say = (kind, what) => log.push([kind, what, t]);
  const add = (fn, at, every, args) => { queue.set(++ids, { fn, at, every, args }); return ids; };
  const wait = ms => Math.max(1, Number(ms) || 0);
  window.setTimeout = (fn, ms, ...args) => add(fn, t + wait(ms), 0, args);
  window.setInterval = (fn, ms, ...args) => add(fn, t + wait(ms), wait(ms), args);
  window.requestAnimationFrame = fn => add(fn, (Math.floor(t / 16) + 1) * 16, 0);
  window.clearTimeout = window.clearInterval = window.cancelAnimationFrame = id => { queue.delete(id); };
  window.Date = class extends Real { constructor(...a) { super(...(a.length ? a : [epoch + t])); } static now() { return epoch + t; } };
  performance.now = () => t;
  Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647; // the app may not call it; Tone does, for ids

  // ---- the phone: vibration, storage, wake lock, share, a saved file ----
  Object.defineProperty(Navigator.prototype, 'vibrate', { value: p => { say('buzz', JSON.stringify(p)); return true; } });
  const locks = new Set(); // dark(): the browser takes each lock away when the page is hidden
  Object.defineProperty(Navigator.prototype, 'wakeLock', { value: { request: async () => { say('wake', 'on'); const l = new EventTarget(); l.released = false; locks.add(l);
    l.release = async (why = 'off') => { if (!l.released) { l.released = true; locks.delete(l); say('wake', why); l.dispatchEvent(new Event('release')); } }; return l; } }, configurable: true });
  const dark = () => { for (const l of [...locks]) l.release('taken away'); };
  const put = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) { say('stored', `${k} ${String(v).length > 80 ? `${String(v).length} characters` : v}`); return put.call(this, k, v); };
  // the store of the browser (IndexedDB) answers in real time: how many of its transactions are open now
  let open = 0;
  if (window.IDBDatabase) { const real = IDBDatabase.prototype.transaction; IDBDatabase.prototype.transaction = function (...a) { const tx = real.apply(this, a); open++; let done = false; const end = () => { if (!done) { done = true; open--; } };
    for (const k of ['complete', 'abort', 'error']) tx.addEventListener(k, end); return tx; }; }
  const file = f => `${f.name} ${f.type}`;
  Object.defineProperty(Navigator.prototype, 'canShare', { value: d => { const ok = !window.__noShare && !!d?.files?.length; return ok; }, configurable: true });
  Object.defineProperty(Navigator.prototype, 'share', { value: async d => { say('share', `${(d.files ?? []).map(file).join()} title ${d.title}`); if (window.__shareRefused) throw new DOMException('no', 'AbortError'); }, configurable: true });
  const click = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () { if (this.download) return say('download', `${this.download} ${this.href.startsWith('blob:') ? 'a blob' : this.href}`); return click.call(this); };

  // ---- the audio: the real context, with our clock. Tone's ticker runs in a worker on real time: with no worker it takes a timer, which is ours ----
  const RealWorker = window.Worker;
  window.Worker = function (url, ...a) { if (String(url).startsWith('blob:')) throw new Error('no worker for a blob in the proof'); return new RealWorker(url, ...a); };
  window.Worker.prototype = RealWorker.prototype;
  const clock = () => ((held ?? t) - lost) / 1000 + 0.2; // a context is never at 0 when the first note is asked for
  if (window.BaseAudioContext) {
    Object.defineProperty(BaseAudioContext.prototype, 'currentTime', { get: clock, configurable: true });
    // what a meter reads is the real sound, which has the real clock: silence here
    for (const m of ['getFloatTimeDomainData', 'getByteTimeDomainData']) AnalyserNode.prototype[m] = function (a) { a.fill(m[3] === 'F' ? 0 : 128); };
    for (const m of ['getFloatFrequencyData', 'getByteFrequencyData']) AnalyserNode.prototype[m] = function (a) { a.fill(m[3] === 'F' ? -Infinity : 0); };
    const value = Object.getOwnPropertyDescriptor(AudioParam.prototype, 'value');
    const wrote = new WeakMap(); // a parameter read back gives what was written last, not where the real ramp is now
    Object.defineProperty(AudioParam.prototype, 'value', { get() { return wrote.has(this) ? wrote.get(this) : value.get.call(this); }, set(v) { wrote.set(this, v); value.set.call(this, v); }, configurable: true });
    for (const m of ['resume', 'suspend']) { const real = AudioContext.prototype[m]; AudioContext.prototype[m] = function () { say('audio', m); return real.call(this); }; }
  }

  // ---- names: the id, or the place under the nearest id. A part that moves gets its old name in known.json ----
  const over = window.__names ?? {}, by = new Map(), taken = new Set();
  function bind() { by.clear(); taken.clear(); for (const [old, now] of Object.entries(over)) { const el = now && document.querySelector(now); if (el) by.set(el, old); if (el || !now) taken.add(old); } } // a selector that finds nothing in this state moves nothing here
  const KEYS = ['data-tab', 'data-toggle', 'data-dial', 'data-send', 'data-fader', 'data-xy', 'data-strip', 'data-appmode', 'data-page', 'data-punch', 'data-fxeffect', 'data-song', 'data-vibe', 'data-step', 'data-pad', 'data-lane', 'data-more'];
  function name(el) {
    if (by.has(el)) return by.get(el);
    if (el === document.documentElement || el === document.body) return el.localName;
    const own = el.id ? '#' + el.id : el.parentElement ? `${name(el.parentElement)}/${[...el.parentElement.children].indexOf(el)}` : el.localName;
    return taken.has(own) ? `new ${own}` : own; // the old name went to another element
  }
  // for a person who reads a line of behaviour: the id, or the data- name of the control
  function short(el) {
    if (!el || el === document.body) return 'nothing';
    if (el.matches('[data-part=dial] input')) el = el.closest('[data-part=dial]'); // the range of a dial, a fader or the tempo is that control
    if (el.id) return '#' + el.id;
    for (const k of KEYS) if (el.hasAttribute(k)) return `[${k}=${el.getAttribute(k)}]`;
    return `${el.localName}${el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : ''}`;
  }

  // ---- motion: each transition and animation stands at the time that run() gives it ----
  const seen = new Map();
  const words = a => { const e = a.effect, x = e.getTiming(), where = short(e.target) + (e.pseudoElement ?? '');
    const what = a.transitionProperty ?? a.animationName ?? 'script';
    return `${where} ${what} ${x.duration}ms${x.delay ? ` after ${x.delay}ms` : ''} ${x.easing}`; };
  function adopt() { for (const a of document.getAnimations()) if (!seen.has(a)) { a.pause(); a.currentTime = 0; seen.set(a, 0); if (window.__motion) say('motion', words(a)); } }
  function move(ms) { for (const [a, at] of [...seen]) { const end = a.effect ? a.effect.getComputedTiming().endTime : 0;
    if (a.playState === 'idle' || a.playState === 'finished') seen.delete(a);
    else if (end === Infinity) { seen.set(a, at + ms); a.currentTime = at + ms; }
    else if (at + ms >= end) { seen.delete(a); a.finish(); } else { seen.set(a, at + ms); a.currentTime = at + ms; } } }
  const turn = async () => { for (let i = 0; i < 12; i++) await null; };
  async function timers(ms) {
    const end = t + ms;
    for (;;) { let id, next;
      for (const [k, v] of queue) if (v.at <= end && (!next || v.at < next.at)) { id = k; next = v; }
      if (!next) break;
      t = Math.max(t, next.at); if (next.every) next.at += next.every; else queue.delete(id);
      try { next.fn(...(next.args ?? [t])); } catch (e) { say('error', String(e?.message ?? e)); }
      await turn(); }
    t = end;
  }
  async function run(ms) { // in small steps, so that an effect that begins on the way has its right age; a long wait in large ones
    await turn(); adopt();
    for (let left = ms; left > 0;) { const step = Math.min(left, ms > 5000 ? 250 : 20); await timers(step); move(step); await turn(); adopt(); left -= step; }
  }
  // what the browser does on its own time (a promise of the audio, the store, a worker): real milliseconds, while our time stands
  const settle = (ms = 30) => new Promise(done => realTimeout(done, ms));

  // ---- what a page looks like: every computed value of every element, its box, its words ----
  const PSEUDO = ['::before', '::after', '::backdrop', '::marker'];
  let list; // a custom property shows in what it makes; the others are written in other words by another version of Chromium, and the app sets none
  const SKIP = /^(--.*|frame-sizing|margin-trim|position-visibility|text-decoration-inset|background-blend-mode)$/;
  function look() { // a style is a list of numbers in `values`; equal styles are one row of `styles`
    const values = new Map(), styles = new Map(), at = (map, v) => { if (!map.has(v)) map.set(v, map.size); return map.get(v); };
    const all = s => at(styles, list.map(p => at(values, s.getPropertyValue(p).replace(/^none(, none)+$/, 'none'))).join());
    bind(); list ??= [...getComputedStyle(document.body)].filter(p => !SKIP.test(p)).sort();
    const out = {};
    for (const el of [document.documentElement, document.body, ...document.body.querySelectorAll('*:not(script)')]) {
      const s = getComputedStyle(el), r = el.getBoundingClientRect(), key = name(el);
      out[key] = { tag: el.localName, style: all(s), box: [r.x, r.y, r.width, r.height, el.scrollTop, el.scrollHeight].map(v => +v.toFixed(3)).join(' '),
        text: [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.data.trim()).join('|') };
      for (const p of PSEUDO) {
        if (p === '::backdrop' && !el.matches(':modal, :popover-open')) continue;
        if (p === '::marker' && s.display !== 'list-item') continue;
        const q = getComputedStyle(el, p); if (/before|after/.test(p) && q.content === 'none') continue;
        out[key + p] = { tag: p, style: all(q), box: '', text: q.content };
      }
    }
    const head = [`title ${document.title}`, `lang ${document.documentElement.lang}`, ...[...document.querySelectorAll('meta[name=theme-color], meta[name=viewport]')].map(m => `${m.name} ${m.content}`)].join(' | ');
    return { list, values: [...values.keys()], styles: [...styles.keys()], out, head };
  }
  // the words that a person can read now, top to bottom
  const text = () => document.body.innerText.split('\n').map(l => l.trim()).filter(Boolean).join(' | ');

  // ---- what the app is in, in the words of a person. Read from the look or from ARIA, so it says the same after a change of parts ----
  const shown = el => !!el && el.checkVisibility({ visibilityProperty: true });
  const q = s => [...document.querySelectorAll(s)].filter(shown);
  function state() {
    const $ = s => document.querySelector(s), a = document.activeElement, b = document.body, out = {};
    const shell = $('.shell');
    out.screen = shell ? shell.className.replace(/^shell ?/, '') || 'phone' : 'none';
    out.tab = q('[data-tab].on').map(e => e.dataset.tab).join('+') || '-';
    out.mode = q('[data-appmode][aria-checked=true]').map(e => e.dataset.appmode).join() || '-';
    out.play = $('#play') ? `${$('#play').getAttribute('aria-label')}${$('#play').disabled ? ' (off)' : ''}` : '-';
    out.bar = $('#bar')?.textContent ?? '-'; out.bpm = $('#bpm b')?.textContent ?? '-';
    out.beat = $('#beats')?.getAttribute('aria-label') ?? '-';
    out.rec = $('#rec') ? `${$('#rec').getAttribute('aria-label')} pressed ${$('#rec').getAttribute('aria-pressed')}` : '-';
    out.strip = q('[data-strip]').map(e => `${e.querySelector('b').textContent}:${e.querySelector('span').textContent}${['playing', 'edit', 'pending'].filter(c => e.classList.contains(c)).map(c => ' ' + c).join('')}`).join(' ');
    out.switches = q('[role=switch]').map(e => `${short(e)} ${e.getAttribute('aria-checked')}${e.classList.contains('pending') ? ' waits' : ''} "${e.textContent.trim()}"`).join(' | ') || '-';
    out.chosen = q('.chip.on, .seg .on, .btn.on').map(e => e.textContent.trim()).join(' | ') || '-';
    out.pages = q('[data-page].on').map(e => e.dataset.page).join() || '-';
    out.dials = q('[role=slider], [data-part=dial] input').map(e => `${e.getAttribute('aria-label')}=${e.getAttribute('aria-valuetext') ?? e.getAttribute('aria-valuenow') ?? e.value ?? null}`).join(' | ') || '-';
    out.xy = q('[data-xy]').map(e => `${e.dataset.xy}=${e.dataset.value}`).join(' | ') || '-';
    const sheets = q('.sheet'); out.sheet = sheets.map(e => (e.querySelector('h2')?.textContent ?? e.getAttribute('aria-label') ?? '?').trim()).join(' > ') || 'none';
    const pickers = q('.vibes'); if (pickers.length) out.picker = pickers.map(e => e.closest('[role=dialog]')?.getAttribute('aria-label')).join(); // named only while it is open
    out.notes = q('.sheet .note, .err').map(e => e.textContent.trim()).join(' | ') || '-';
    out.off = q('.sheet button:disabled').map(short).join() || '-';
    const dial = a?.closest('[data-part=dial]'); // there the ring is round the control, not round its range
    out.focus = a && a !== b ? `${short(a)}${(dial ? dial.hasAttribute('data-focus') : a.matches(':focus-visible')) ? ' (ring)' : ''}` : 'nothing';
    out.behind = sheets.length && a && a !== b && !sheets.at(-1).contains(a) && !a.contains(sheets.at(-1)) ? 'the focus is behind the open sheet' : 'no';
    out.modal = String(document.querySelectorAll('dialog:modal').length);
    out.told = sheets.map(e => { const d = e.closest('[role=dialog], dialog') ?? e; return `${d.getAttribute('role') ?? d.localName}${d.getAttribute('aria-modal') ? ' modal' : ''} named "${(d.getAttribute('aria-labelledby') ?? '').split(/\s+/).map(i => document.getElementById(i)?.textContent.trim()).filter(Boolean).join(' ') || d.getAttribute('aria-label') || ''}"`; }).join(' > ') || '-';
    out.held = q('.held, .down, [data-held], .punch.on, [data-down]').map(short).join() || '-';
    out.theme = $('meta[name=theme-color]').content;
    return out;
  }
  // late: the timers of a tab in the background stand, the sound goes on. call: the phone rings, the audio clock stands and the timers go on.
  const late = ms => { t += ms; }, to = ms => { if (t > ms) throw new Error(`the time is ${t} ms already, after ${ms}`); t = ms; }, call = on => { if (on) held = t; else if (held !== null) { lost += t - held; held = null; } };
  window.__still = { late, to, call, dark, busy: () => open, say, settle, skip: SKIP.source, frames: () => new Promise(done => frame(() => frame(done))), run, look, state, text, name: el => (bind(), name(el)), short, log: () => log.splice(0), now: () => t };
  addEventListener('error', e => say('error', e.message)); addEventListener('unhandledrejection', e => say('error', String(e.reason?.message ?? e.reason)));
})();
