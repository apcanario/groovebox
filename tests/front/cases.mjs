// What each control does today: a tap by any finger, two and five fingers, a hold, a drag on dial, fader, send, pad and lane,
// "next bar", the keys, each sheet; what the engine is asked, what is stored, what the phone is asked.
// record/behaviour.txt is the answer of the app, one block for each case: after each step, the calls and the words that changed.
// A case with `fault` shows a fault of today. A later session that repairs it changes the block and takes the word away.
import { open, pool } from './app.mjs';
import { TAKE } from './states.mjs';

const adv = r => r.tap('[data-appmode=advanced]'), tab = t => r => r.tap(`[data-tab=${t}]`), page = p => r => r.tap(`[data-page="${p}"]`);
const go = (...steps) => async r => { for (const s of steps) await s(r); };
const play = go(r => r.sound(), r => r.tap('#play'));
const dial = n => `[data-dial="${n}"]`, strip = n => `[data-strip="${n}"]`;
// store(): the next step waits until the store of the browser has answered, and only then says what changed
const songs = go(r => r.store(), r => r.tap('#songs-open'));
const keys = (...k) => async r => { for (const x of k) await r.key(x, 0); };
const hidden = on => `(() => { Object.defineProperty(document, 'visibilityState', { get: () => '${on ? 'hidden' : 'visible'}', configurable: true }); Object.defineProperty(document, 'hidden', { get: () => ${on}, configurable: true }); ${on ? 'window.__still.dark(); ' : ''}document.dispatchEvent(new Event('visibilitychange')); })()`;

export const CASES = [
  // ---- the transport ----
  { name: 'play: the first tap starts the audio and plays', go: async r => { await r.start('#play'); } },
  { name: 'play: on, two bars, off, on', go: go(play, r => r.wait(4000), r => r.tap('#play'), r => r.wait(1000), r => r.tap('#play'), r => r.wait(1000)) },
  { name: 'play: two taps in 0.1 s', go: go(r => r.sound(), r => r.tap('#play', undefined, 100), r => r.tap('#play'), r => r.wait(1000)) },
  { name: 'tempo: a drag up, a drag down, past the end', go: async r => { await r.drag('#bpm', [[0.5, 0.5], [0.5, -0.5], [0.5, -2]]); await r.up(); await r.drag('#bpm', [[0.5, 0.5], [0.5, 3], [0.5, 30]]); await r.up(); await r.tap('#bpm'); } },
  { name: 'wake lock: play takes it, stop gives it back', go: go(play, r => r.wait(500), r => r.tap('#play'), r => r.wait(500)) },
  // ---- next bar ----
  { name: 'next bar: a switch waits for the bar, then turns', go: go(adv, tab('drums'), play, r => r.wait(700), r => r.tap('[data-toggle=drums]'), r => r.wait(700), r => r.wait(1500), r => r.tap('[data-toggle=drums]'), r => r.tap('[data-toggle=drums]'), r => r.wait(2000)) },
  { name: 'next bar: a section tile waits, then plays', go: go(play, r => r.wait(700), r => r.tap(strip(2)), r => r.wait(700), r => r.wait(1500), r => r.tap(strip(0)), r => r.tap(strip(3)), r => r.wait(2000)) },
  { name: 'next bar: with no sound a switch and a section turn at once', go: go(tab('drums'), r => r.tap('[data-toggle=drums]'), r => r.tap(strip(2)), r => r.tap('[data-toggle=drums]')) },
  { name: 'next bar: a tile of Play', go: go(play, r => r.wait(700), r => r.tap('[data-now=bass]'), r => r.wait(2000)) },
  { name: 'next bar: a cell of the grid', go: go(adv, play, r => r.wait(700), r => r.tap('[data-cell="1:synth"]'), r => r.tap('[data-cell="2:drums"]'), r => r.wait(2000)) },
  { name: 'next bar: the next vibe', go: go(play, r => r.wait(700), r => r.tap('#vibe-next'), r => r.wait(2500)) },
  // ---- hold ----
  { name: 'hold: a section tile opens its sheet after 0.5 s; a short tap and a hold that moves do not', go: async r => { await r.hold(strip(0), 450); await r.hold(strip(0), 550); await r.tap('#section-close'); await r.down(strip(2)); await r.move(strip(2), [0.5, 1.4]); await r.wait(600); await r.up(); } },
  { name: 'hold: a tile of Play opens its tab', go: async r => { await r.hold('[data-now=synth]', 600); } },
  { name: 'hold: a row head of the grid', go: go(adv, r => r.hold('[data-row=bass]', 600)) },
  // ---- more than one finger ----
  { name: 'any finger: DROP, a section and a tile of Play by the second finger', go: go(play, r => r.down('[data-lane=drums]'), r => r.tap('[data-now=bass]', undefined, 300, 1), r => r.tap(strip(2), undefined, 300, 1), r => r.tap('#drop', undefined, 300, 1), r => r.up(), r => r.wait(1500)) },
  { name: 'any finger: a tab, a chip, a switch and Play by the second finger', go: go(r => r.sound(), tab('drums'), r => r.down('[data-xy=kick]', [0.2, 0.2]), r => r.tap('[data-preset=thump]', undefined, 300, 1), r => r.tap('[data-toggle=drums]', undefined, 300, 1), r => r.tap('#play', undefined, 300, 1), r => r.tap('[data-tab=bass]', undefined, 300, 1), r => r.up()) },
  { name: 'any finger: a step, a page, the mode, a sheet and its shade by the second finger', go: go(adv, tab('drums'), page('drums:steps'), r => r.down('#bpm'), r => r.tap('[data-step="kick:1"]', undefined, 300, 1), r => r.tap('[data-page="drums:kick"]', undefined, 300, 1), r => r.tap('[data-appmode=simple]', undefined, 300, 1), r => r.store(), r => r.tap('#songs-open', undefined, 300, 1), r => r.tap('#songs-close', undefined, 300, 1), r => r.tap('#vibe-open, #new-jam', undefined, 300, 1), r => r.tap('.shade', [0.5, 0.01], 300, 1), r => r.up()) },
  { name: 'any finger: two thumbs that overlap, each tap counts one time', go: go(tab('drums'), r => r.down('[data-preset=thump]'), r => r.down('[data-toggle=drums]', undefined, 1), r => r.up(), r => r.up(1), r => r.down('#morph, [data-tab=mix]'), r => r.down('[data-tab=mix]', undefined, 1), r => r.up(1), r => r.up(), r => r.down('[data-tab=play]'), r => r.down('[data-tab=bass]', undefined, 1), r => r.move('[data-tab=play]', [0.5, -1]), r => r.up(), r => r.up(1)) },
  { name: 'any finger: a tap with a second finger, then at once a tap alone on the same key', go: go(r => r.sound(), tab('drums'), r => r.down('#bpm'), r => r.tap('[data-toggle=drums]', undefined, 50, 1), r => r.up(0, 100), r => r.tap('[data-toggle=drums]', undefined, 100), r => r.tap('[data-toggle=drums]', undefined, 100)) },
  { name: 'two fingers: two dials at the same time', go: go(tab('bass'), r => r.down(dial('bass:macro:bright'), undefined, 0), r => r.down(dial('bass:macro:weight'), undefined, 1), r => r.move(dial('bass:macro:bright'), [0.5, -0.3], 0), r => r.move(dial('bass:macro:weight'), [0.5, 1.2], 1), r => r.up(0), r => r.move(dial('bass:macro:weight'), [0.5, 1.6], 1), r => r.up(1)) },
  { name: 'two fingers: a pad and a dial', go: go(tab('bass'), r => r.down('[data-xy=bass]', [0.5, 0.5], 0), r => r.down(dial('bass:macro:level'), undefined, 1), r => r.move('[data-xy=bass]', [0.7, 0.2], 0), r => r.move(dial('bass:macro:level'), [0.5, 1.5], 1), r => r.up(1), r => r.move('[data-xy=bass]', [0.1, 0.9], 0), r => r.up(0)) },
  { name: 'two fingers: the second one on a pad that is held', go: go(tab('bass'), r => r.down('[data-xy=bass]', [0.5, 0.5], 0), r => r.down('[data-xy=bass]', [0.9, 0.1], 1), r => r.move('[data-xy=bass]', [0.2, 0.2], 0), r => r.up(0), r => r.move('[data-xy=bass]', [0.8, 0.8], 1), r => r.up(1)) },
  { name: 'two fingers: the second one on a dial and on a fader that is held', screen: 'desk', go: async r => { await go(adv, tab('mix'))(r); for (const d of ['[data-dial=sweep]', '[data-fader="level:bass"]']) { await r.down(d, [0.4, 0.5], 0); await r.move(d, [0.4, 0.3], 0); await r.down(d, [0.6, 0.5], 1); await r.move(d, [0.4, 0.1], 0); await r.move(d, [0.6, 0.8], 1); await r.up(0); await r.move(d, [0.6, 0.6], 1); await r.up(1); } } },
  { name: 'five fingers: five punch pads down, then up one by one', go: async r => { await go(tab('mix'), page('mix:punch'), play)(r); const pads = await r.all('[data-punch]'); for (let i = 0; i < 5; i++) await r.down(`[data-punch=${pads[i]}]`, undefined, i, 60); await r.wait(600); for (let i = 0; i < 5; i++) await r.up(i, 60); await r.wait(600); } },
  { name: 'five fingers: a punch pad, a dial, DROP, a section and the tempo', screen: 'desk', go: async r => { await go(tab('mix'), play)(r); const pads = await r.all('[data-punch]'); await r.down(`[data-punch=${pads[0]}]`, undefined, 0); await r.down('[data-dial]', undefined, 1); await r.move('[data-dial]', [0.5, -0.5], 1); await r.tap('#drop', undefined, 200, 2); await r.tap(strip(0), undefined, 200, 3); await r.down('#bpm', undefined, 4); await r.move('#bpm', [0.5, -1], 4); for (const n of [4, 1, 0]) await r.up(n); await r.wait(2000); } },
  // ---- a drag ----
  { name: 'dial: a drag up, down, past both ends; a tap alone changes nothing', go: async r => { await tab('drums')(r); const d = dial('drums:macro:punch'); await r.tap(d); await r.drag(d, [[0.5, 0.5], [0.5, 0.3], [0.5, -0.4], [0.5, -4]]); await r.up(); await r.drag(d, [[0.5, 0.5], [0.5, 1.1], [0.5, 9]]); await r.up(); await r.drag(d, [[0.5, 0.5], [3, 0.5]]); await r.up(); } },
  { name: 'dial: a drag that ends outside the dial, and one that the phone takes away', go: async r => { await tab('drums')(r); const d = dial('drums:macro:hats'); await r.drag(d, [[0.5, 0.5], [0.5, 2.5], [-1, 3]]); await r.up(); await r.drag(d, [[0.5, 0.5], [0.5, 0.2]]); await r.cancel(); await r.drag(d, [[0.5, 0.5], [0.5, 0.3]]); await r.up(); } },
  { name: 'dial: each dial of Advanced bass, one step up', go: async r => { await go(adv, tab('bass'))(r); for (const d of await r.all('[data-dial]', 'dial')) { await r.drag(dial(d), [[0.5, 0.5], [0.5, 0.2]], 0, 0); await r.up(0, 0); } await r.wait(100); } },
  { name: 'dial: a finger at the very edge of the tempo, of a dial and of a pad stays on it, and the button beside it hears nothing', go: async r => { await r.drag('#bpm', [[0.012, 0.5], [0.012, -0.3]]); await r.up(); await tab('drums')(r); const d = dial('drums:macro:punch'); await r.drag(d, [[0.5, 0.985], [0.5, 0.7]]); await r.up(); await r.tap('[data-xy=kick]', [0.5, 0.995]); await r.tap('[data-xy=kick]', [0.004, 0.5]); r.wide(12); await tab('bass')(r); for (const y of [0.008, 0.992]) await r.tap('[data-xy=bass]', [0.5, y]); } },
  { name: 'dial: another finger changes the value of a dial that is held; a move to the side leaves it, a move up goes on from the finger', go: async r => { await tab('drums')(r); const d = dial('drums:macro:punch'); await r.drag(d, [[0.4, 0.5], [0.4, 0.3]]); await r.tap('[data-xy=kick]', [0.5, 0.5], 300, 1); await r.move(d, [0.45, 0.3]); await r.move(d, [0.45, 0.2]); await r.up(); } },
  { name: 'keys: Shift, Ctrl and Alt with a dial, a fader and the tempo', screen: 'desk', go: async r => { await go(adv, tab('mix'))(r); for (const s of [dial('sweep'), '[data-fader="level:drums"]', '#bpm']) { await r.focus(s); for (const k of ['Shift+ArrowUp', 'Control+ArrowUp', 'Alt+ArrowUp', 'Control+Home', 'Alt+End', 'ArrowUp']) await r.key(k, 0); } } },
  { name: 'dial: no ring after a finger, also when the focus comes back', go: async r => { await tab('drums')(r); const d = dial('drums:macro:punch'); await r.tap(d); await r.eval("(() => { const e = document.activeElement; e.blur(); e.focus(); })()"); await r.key('ArrowUp'); await r.tap(d); await r.eval("document.activeElement.blur()"); await r.tap(d); } },
  { name: 'dial: the dials in the rows of the drum grid on the desk turn no step', screen: 'desk', go: async r => { await go(adv, tab('drums'))(r); for (const d of (await r.all('[data-el=row] [data-dial], .drow [data-dial]', 'dial')).slice(0, 3)) { await r.drag(dial(d), [[0.5, 0.5], [0.5, 0.2]]); await r.up(); } } },
  { name: 'fader: a touch alone changes nothing, a drag moves it from where it was', screen: 'desk', go: async r => { await go(adv, tab('mix'))(r); const f = '[data-fader="level:drums"]'; await r.tap(f, [0.5, 0.1]); await r.drag(f, [[0.5, 0.5], [0.5, 0.3], [0.5, -1]]); await r.up(); await r.drag(f, [[0.5, 0.2], [0.5, 0.7], [0.5, 4]]); await r.up(); } },
  { name: 'fader: two faders with two fingers', screen: 'desk', go: go(adv, tab('mix'), r => r.down('[data-fader="level:bass"]', [0.5, 0.5], 0), r => r.down('[data-fader="level:synth"]', [0.5, 0.5], 1), r => r.move('[data-fader="level:bass"]', [0.5, 0.2], 0), r => r.move('[data-fader="level:synth"]', [0.5, 0.8], 1), r => r.up(0), r => r.up(1)) },
  { name: 'send: a tap sets it, a drag follows, the ends hold', go: async r => { await go(adv, tab('drums'))(r); const s = '[data-send=delay]'; await r.tap(s, [0.5, 0.5]); await r.drag(s, [[0.3, 0.5], [0.6, 0.5], [2, 0.5]]); await r.up(); await r.drag(s, [[0.5, 0.5], [-1, 0.5]]); await r.up(); } },
  { name: 'pad: a tap sets both values, a drag follows, out of the box holds the edge', go: async r => { await tab('synth')(r); const p = '[data-xy=synth]'; await r.tap(p, [0.25, 0.75]); await r.drag(p, [[0.5, 0.5], [0.6, 0.4], [1.5, -0.5]]); await r.up(); await r.drag(p, [[0.1, 0.9], [-1, 2]]); await r.up(); } },
  { name: 'pad: the kick pad of Drums', go: go(tab('drums'), r => r.tap('[data-xy=kick]', [0.8, 0.2]), r => r.drag('[data-xy=kick]', [[0.5, 0.5], [0.1, 0.9]]), r => r.up()) },
  { name: 'lane: a tap and a drag on a lane of Play', go: go(r => r.tap('[data-lane=drums]'), r => r.drag('[data-lane=bass]', [[0.2, 0.5], [0.8, 0.5]]), r => r.up()) },
  { name: 'harmony pad: a finger down, over the lanes, up; then two fingers', go: async r => { await go(r => r.tap('#harmony'), play)(r); const p = '.hlanes'; await r.drag(p, [[0.5, 0.8], [0.5, 0.5], [0.5, 0.2], [0.9, 0.2]]); await r.up(); await r.wait(1000); await r.down(p, [0.3, 0.6], 0); await r.down(p, [0.7, 0.3], 1); await r.move(p, [0.3, 0.2], 0); await r.up(0); await r.up(1); await r.wait(1000); } },
  { name: 'harmony pad: colour stops, follow and latch', screen: 'desk', go: async r => { await play(r); for (const s of ['[data-colour="-1"]', '[data-colour="1"]', '[data-follow=lead]', '[data-latch]']) await r.tap(s); await r.drag('.hlanes', [[0.5, 0.5], [0.5, 0.3]]); await r.up(); await r.wait(2500); } },
  // ---- a quick stroke, then a tap (GRV-3): the browser takes a stroke that ends while it moves for a throw, and the next tap then gives no click ----
  ...[['a dial', 'p390', '.dial', tab('drums')], ['a send', 'p390', '.send', adv, tab('drums')], ['a fader', 'desk', '.ftrack', adv, tab('mix')], ['the tempo', 'p390', '#bpm'], ['an XY pad', 'p390', '.xy', tab('bass')], ['a drum step', 'p390', '[data-el=step]', adv, tab('drums'), page('drums:steps')],
    ['a drum step of the desk', 'desk', '[data-el=step]', adv, tab('drums')], ['the harmony pad', 'p390', '.hlanes', r => r.tap('#harmony')], ['a punch pad', 'p390', '.punchpad', tab('mix'), page('mix:punch')],
    // item 157: where nothing is drawn, a slide is a stroke for the browser too
    ['a tab', 'p390', '[data-tab=mix]'], ['a section tile', 'p390', strip(1)], ['a lane of Play', 'p390', '[data-lane=drums]'], ['the ground', 'p390', '.wordmark'], ['a tab of the desk', 'desk', '[data-tab=mix]']]
    .map(([what, screen, where, ...there]) => ({ name: `throw: a tap after a quick stroke on ${what}`, screen, go: go(...there, r => r.throws(where, 1), r => r.throws(where, 2), r => r.throws(where, 5), r => r.throws(where, 1, { back: true }), r => r.throws(where, 2, { back: true }), r => r.throws(where, 1, { beside: true })) })),
  { name: 'throw: a tap after a stroke on a dial that went away under the finger', go: go(tab('drums'), async r => { for (const [from, to] of [['drums', 'play'], ['drums', 'mix']]) { await r.tap(`[data-tab=${from}]`); await r.throws('.dial', 1, { times: 1, rest: a => a.click(`[data-tab=${to}]`) }); } }) },
  { name: 'throw: a tap after a stroke on the harmony pad from a lane that the next chord took away', go: go(r => r.tap('#harmony'), play, r => r.throws('.hlanes', 1, { rest: async a => { for (let i = 0; i < 200 && await a.page.evaluate(() => window.__under.isConnected); i++) await a.run(100); if (await a.page.evaluate(() => window.__under.isConnected)) throw new Error('the lane stays'); } })) },
  // ---- taps ----
  { name: 'tabs: a tap on each, and on the chosen one', go: async r => { for (const t of ['chords', 'drums', 'bass', 'synth', 'layer1', 'layer2', 'mix', 'mix', 'play']) await r.tap(`[data-tab=${t}]`); } },
  { name: 'rail: a tap on each tab of the desk', screen: 'desk', go: async r => { for (const t of ['chords', 'drums', 'bass', 'synth', 'layer1', 'layer2', 'mix', 'harmony']) await r.tap(`[data-tab=${t}]`); } },
  { name: 'mode: Advanced and Simple, stored, there after a new start', go: go(adv, r => r.tap('[data-appmode=simple]'), adv, r => r.reload()) },
  { name: 'steps: a tap turns a step, a second tap turns it back', go: go(adv, tab('drums'), page('drums:steps'), r => r.tap('[data-step="kick:1"]'), r => r.tap('[data-step="kick:1"]'), r => r.tap('[data-voice=clap]'), r => r.tap('[data-step="clap:3"]'), r => r.tap('[data-seqview="16a"]'), r => r.tap('#drums-revert')) },
  { name: 'steps: a finger that slides over the steps', go: go(adv, tab('drums'), page('drums:steps'), r => r.drag('[data-step="kick:1"]', [[0.5, 0.5], [1.5, 0.5], [2.5, 0.5]]), r => r.up()) },
  { name: 'steps: a slide from a step that is on takes steps away, goes back, leaves the grid over other keys, and presses none of them', go: go(adv, tab('drums'), page('drums:steps'), r => r.drag('[data-step="kick:0"]', [[0.5, 0.5], [2.5, 0.5], [0.5, 0.5], [0.5, -1.5], [2.5, -1.5]]), r => r.up(), r => r.drag('[data-voice=clap]', [[0.5, 0.5], [0.5, 3]]), r => r.up()) },
  { name: 'steps: the phone takes the touch away, and what the finger wrote goes with it', go: go(adv, tab('drums'), page('drums:steps'), r => r.drag('[data-step="kick:1"]', [[0.5, 0.5], [2.5, 0.5]]), r => r.cancel(), r => r.tap('[data-step="kick:1"]'), r => r.down('[data-step="kick:3"]'), r => r.cancel()) },
  { name: 'steps: the phone takes two fingers away, then one of two after the other has lifted', go: go(adv, tab('drums'), page('drums:steps'), r => r.drag('[data-step="kick:1"]', [[0.5, 0.5], [1.5, 0.5]]), r => r.down('[data-step="kick:5"]', undefined, 1), r => r.cancel(), r => r.down('[data-step="kick:1"]'), r => r.down('[data-step="kick:5"]', undefined, 1), r => r.up(0), r => r.cancel()) },
  { name: 'steps: the voice changes under a finger that slides', go: go(adv, tab('drums'), page('drums:steps'), r => r.drag('[data-step="kick:1"]', [[0.5, 0.5], [1.5, 0.5]]), r => r.tap('[data-voice=hat]', undefined, 300, 1), r => r.move('[data-step="hat:4"]', [0.5, 0.5]), r => r.up(), r => r.tap('[data-step="hat:4"]')) },
  { name: 'steps: two fingers paint two rows, one on and one off, while it plays', screen: 'desk', go: go(adv, tab('drums'), play, r => r.down('[data-step16="clap:1"]', undefined, 0), r => r.down('[data-step16="kick:0"]', undefined, 1), r => r.move('[data-step16="clap:3"]', [0.5, 0.5], 0), r => r.move('[data-step16="kick:4"]', [0.5, 0.5], 1), r => r.up(0), r => r.move('[data-step16="kick:7"]', [0.5, 0.5], 1), r => r.up(1), r => r.wait(700)) },
  { name: 'keys: the drum steps', screen: 'desk', go: go(adv, tab('drums'), r => r.focus('[data-step16="kick:0"]'), r => r.key('ArrowRight'), r => r.key('Space'), r => r.key('Enter'), r => r.key('Space'), r => r.key('Shift+ArrowRight'), r => r.key('ArrowDown'), r => r.key('ArrowDown'), r => r.key('End'), r => r.key('Tab')) },
  { name: 'steps: the grid of the desk', screen: 'desk', go: go(adv, tab('drums'), r => r.tap('[data-step16="kick:1"]'), r => r.tap('[data-step16="hat:2"]'), r => r.tap('[data-step16="kick:1"]')) },
  { name: 'chips: a beat, More, a beat of page 2', go: go(tab('drums'), r => r.tap('[data-preset=thump]'), r => r.tap('[data-more=preset]'), r => r.first('[data-preset]'), r => r.tap('[data-fx="drums:0"]'), r => r.tap('[data-fx="drums:0"]')) },
  { name: 'chords: a feel, a card, the key up and down', go: go(tab('chords'), r => r.tap('[data-feel=warm]'), r => r.first('[data-prog]:not(.playing)'), r => r.tap('[data-transpose="1"]'), r => r.tap('[data-transpose="-1"]'), r => r.tap('#chord-more')) },
  { name: 'chords: Advanced, a degree, a step, the key', go: go(adv, tab('chords'), r => r.tap('[data-seq="1"]'), r => r.tap('[data-degree="3"]'), r => r.tap('#chord-right'), r => r.tap('#chord-length'), page('chords:key'), r => r.tap('[data-mood=major]'), r => r.tap('[data-key=C]')) },
  { name: 'layer: a mode, a style, a new idea and back', go: go(tab('layer1'), r => r.tap('[data-mode="layer1:arp"]'), r => r.tap('[data-mode="layer1:generative"]'), r => r.tap('[data-leadstyle=phrase]'), r => r.tap('[data-seed=layer1]'), r => r.tap('[data-back=layer1]')) },
  { name: 'vibes: the dice, next and previous, with no sound', go: go(r => r.store(), r => r.tap('#vibe-dice'), r => r.store(), r => r.tap('#vibe-next'), r => r.store(), r => r.tap('#vibe-prev')) },
  { name: 'drop: a tap while it plays, four bars, a second tap', go: go(play, r => r.wait(700), r => r.tap('#drop'), r => r.wait(8000), r => r.tap('#drop'), r => r.wait(3000)) },
  { name: 'morph: off, on, with no sound', go: go(r => r.tap('#morph'), r => r.tap('#morph')) },
  { name: 'mix: the pages of Advanced, the drop and morph switches, the audio and motion choices', go: go(adv, tab('mix'), page('mix:drop'), r => r.tap('[data-dropbuild="2"]'), r => r.tap('[data-dropcliff=gap]'), page('mix:morph'), r => r.tap('[data-morphthing=sections]'), page('mix:audio'), r => r.tap('[data-motion=off]'), r => r.tap('[data-hint=interactive]'), page('mix:space'), r => r.tap('#lofi')) },
  { name: 'record: armed and put away, with no sound playing', go: go(r => r.sound(), r => r.tap('#rec'), r => r.tap('#rec')) },
  { name: 'click: with no finger and no key, as a screen reader does it', go: async r => { for (const s of ['[data-tab=drums]', '[data-toggle=drums]', '[data-preset=thump]', '[data-appmode=advanced]', '[data-page="drums:steps"]', '[data-step="kick:2"]']) await r.click(s); r.store(); await r.click('#songs-open'); for (const s of ['#songs-close', strip(2), '[data-tab=play]', '#drop', '#morph', '#harmony', '#play']) await r.click(s); } },
  // ---- the keys ----
  { name: 'keys: Tab over the header, Enter and Space press', screen: 'desk', go: go(keys('Tab', 'Tab'), r => r.store(), r => r.key('Enter'), r => r.key('Escape'), keys('Tab', 'Tab', 'Tab'), r => r.key('Space')) },
  { name: 'keys: the arrows in the Simple and Advanced switch', screen: 'desk', go: go(r => r.focus('[data-appmode=simple]'), r => r.key('ArrowRight'), r => r.key('ArrowLeft'), r => r.key('Tab'), r => r.key('Shift+Tab')) },
  { name: 'keys: the arrows in the modes of a layer and in the colours', screen: 'desk', go: go(r => r.sound(), r => r.tap('#new-jam'), r => r.store(), r => r.tap('.vpick [data-vibe=trance]'), r => r.wait(1000), tab('layer1'), r => r.focus('[data-mode].on'), r => r.key('ArrowRight'), r => r.key('ArrowUp'), r => r.key('ArrowLeft'), tab('harmony'), r => r.focus('[data-colour="0"]'), r => r.key('ArrowUp'), r => r.tap('[data-colour="0"]'), r => r.key('ArrowDown'), r => r.wait(2500)) },
  { name: 'keys: a dial, a fader, a send, a pad and the tempo', screen: 'desk', go: async r => { await go(adv, tab('mix'))(r); for (const s of ['[data-dial]', '[data-fader]', '#bpm']) { await r.focus(s); for (const k of ['ArrowUp', 'ArrowUp', 'ArrowDown', 'PageUp', 'End', 'ArrowUp', 'Home', 'ArrowLeft']) await r.key(k, 50); } await r.names('[role=slider]', 4); await tab('bass')(r); await r.focus('[data-send=delay]'); await r.key('ArrowRight'); await r.key('PageDown'); await r.names('[data-xy=bass], [data-xy=bass] input', 3); await r.focus('[data-xy=bass] [data-el=x]'); for (const k of ['ArrowRight', 'ArrowUp', 'PageUp', 'Home', 'ArrowDown']) await r.key(k, 50); } },
  { name: 'keys: an arrow while a finger is on the pad', go: go(tab('bass'), r => r.focus('[data-xy=bass] [data-el=x]'), r => r.down('[data-xy=bass]', [0.5, 0.5]), r => r.key('ArrowRight'), r => r.move('[data-xy=bass]', [0.6, 0.5]), r => r.key('ArrowRight'), r => r.up(), r => r.key('ArrowRight')) },
  { name: 'keys: Delete on a dial and on the tempo does nothing', go: go(tab('drums'), r => r.focus(dial('drums:macro:punch')), r => r.key('Delete'), r => r.key('Backspace'), r => r.focus('#bpm'), r => r.key('Delete'), r => r.key('ArrowUp')) },
  { name: 'keys: a dial that rounds what it is given', screen: 'desk', go: async r => { await go(adv, tab('mix'))(r); for (const d of ['morphSpeed', 'dropWidth', 'reverbDecay']) if ((await r.all(dial(d), 'dial')).length) { await r.focus(dial(d)); for (const k of ['ArrowDown', 'ArrowDown', 'ArrowDown']) await r.key(k, 50); } await tab('layer1')(r); for (const d of (await r.all('[data-dial^="layer1:"]', 'dial')).slice(-3)) { await r.focus(dial(d)); await r.key('ArrowDown'); await r.key('ArrowUp'); await r.key('ArrowUp'); } } },
  { name: 'keys: Space on a section tile, and the keys that do what a hold does', screen: 'desk', go: go(r => r.focus(strip(2)), r => r.key('Space'), r => r.key('Enter'), r => r.key('ContextMenu'), r => r.key('Escape'), r => r.key('Shift+Enter'), r => r.key('Escape'), r => r.key('Shift+F10')) },
  // ---- the sheets ----
  { name: 'sheet: Songs opens, Close closes, the shade closes', go: go(songs, r => r.tap('#songs-close'), songs, r => r.at([195, 40]), songs, r => r.drag('.sheet h2', [[0.5, 0.5], [0.5, -6]]), r => r.up()) },
  { name: 'sheet: Escape', screen: 'desk', go: go(songs, r => r.key('Escape'), r => r.key('Escape'), r => r.hold(strip(0), 600), r => r.take(), r => r.key('Escape'), r => r.key('Escape'), r => r.key('Escape')) },
  { name: 'sheet: where the focus is when it opens, and after it closes', screen: 'desk', go: go(r => r.focus('#songs-open'), r => r.store(), r => r.key('Enter'), r => r.names('[role=dialog], dialog', 2), r => r.key('Tab'), r => r.focus('#songs-close'), r => r.key('Enter')) },
  { name: 'sheet: Tab from the last control, Shift+Tab from the first', screen: 'desk', go: go(songs, r => r.focus('#songs-close'), keys('Tab', 'Tab'), r => r.focus('#song-name'), keys('Shift+Tab', 'Shift+Tab'), r => r.key('Escape')) },
  { name: 'sheet: a key behind the open sheet', screen: 'desk', go: go(songs, r => r.focus('[data-appmode=advanced]'), r => r.key('Enter'), r => r.focus('#play'), r => r.key('Enter')) },
  { name: 'sheet: each of the five, opened and closed by its own button', go: go(songs, r => r.tap('#songs-close'), r => r.hold(strip(0), 600), r => r.tap('#section-close'), r => r.take(), r => r.tap('#take-close'), adv, tab('drums'), page('drums:fx'), r => r.tap('[data-fxpick="drums:0"]'), r => r.first('[data-fxeffect]:not(.on)'), r => r.tap('[data-fxslot="drums:1"]'), r => r.tap('[data-fxpick="drums:1"]'), r => r.at([195, 40])) },
  { name: 'sheet: the drum sound of the desk', screen: 'desk', go: go(adv, tab('drums'), r => r.tap('#drums-sound'), r => r.first('.sheet [data-patch]:not(.on)'), r => r.tap('#sound-close'), r => r.tap('#drums-sound'), r => r.at([640, 20])) },
  { name: 'sheet: the filter pad of the drums, in the drum sound sheet of the desk', screen: 'desk', go: go(adv, tab('drums'), r => r.tap('#drums-sound'), r => r.tap('.sheet [data-xy=drums]', [0.25, 0.75]), r => r.drag('.sheet [data-xy=drums]', [[0.5, 0.5], [0.8, 0.2]]), r => r.up(), r => r.tap('#sound-close'), r => r.drag('[data-xy=kick]', [[0.3, 0.7], [0.7, 0.3]]), r => r.up()) },
  { name: 'sheet: Songs, a new name, a new song, the first one again, delete asked two times', go: go(songs, r => r.type('#song-name', 'Night bus'), r => r.store(), r => r.tap('#song-rename'), songs, r => r.store(), r => r.tap('#song-new'), songs, r => r.store(), r => r.first('[data-song]:not(.on)'), songs, r => r.store(), r => r.tap('#song-delete'), r => r.store(), r => r.tap('#song-delete')) },
  { name: 'sheet: Songs while it plays', go: go(play, songs, r => r.store(), r => r.tap('#song-new'), r => r.store(), r => r.tap('#songs-close')) },
  { name: 'sheet: a section, a new name, copy, add, delete, edit without playing', go: go(adv, r => r.hold(strip(0), 600), r => r.type('#section-name', 'Lift'), r => r.tap('#section-rename'), r => r.hold(strip(0), 600), r => r.tap('#section-delete'), r => r.hold(strip(0), 600), r => r.tap('#section-copy'), r => r.hold(strip(2), 600), r => r.tap('#section-add'), r => r.hold(strip(0), 600), r => r.tap('#section-edit'), r => r.hold(strip(0), 600), r => r.tap('#section-edit')) },
  { name: 'sheet: the vibes, a vibe, Surprise me, the shade', go: go(r => r.sound(), r => r.tap('#new-jam'), r => r.store(), r => r.first('.vpick [data-vibe]:not(.on)'), r => r.tap('#vibe-open'), r => r.store(), r => r.tap('#vibe-surprise'), r => r.tap('#vibe-open'), r => r.at([195, 20])) },
  { name: 'sheet: a take ends while the borrow picker is open', go: go(tab('chords'), r => r.tap('#chord-vibe'), r => r.take(), r => r.key('Escape'), r => r.key('Escape')) },
  { name: 'sheet: a take waits under the borrow picker while a vibe is picked, then it is saved', go: go(tab('chords'), r => r.tap('#chord-vibe'), r => r.take(), r => r.tap('[data-borrow=ambient]'), r => r.tap('#take-save'), r => r.tap('#take-close')) },
  { name: 'sheet: a take ends while the vibe picker is open', go: go(r => r.tap('#new-jam'), r => r.take(), r => r.tap('#take-close'), r => r.key('Escape')) },
  { name: 'sheet: a take ends while a finger is on DROP; the lift does not close it, a tap on the shade does', go: go(r => r.down('#drop', undefined, 0, 60), r => r.take(), r => r.up(), r => r.at([195, 40])) },
  { name: 'sheet: the vibe picker with the keys', screen: 'desk', go: go(r => r.focus('#new-jam'), r => r.key('Enter'), r => r.names('[role=dialog]', 2), keys('Tab', 'Shift+Tab', 'Shift+Tab'), r => r.focus('#play'), r => r.key('Escape')) },
  { name: 'sheet: the borrow picker with the keys, its own button, and a tap beside it', screen: 'desk', go: go(tab('chords'), r => r.focus('#chord-vibe'), r => r.key('Enter'), r => r.names('[role=dialog]', 2), keys('Tab', 'Shift+Tab', 'Shift+Tab'), r => r.key('Escape'), r => r.tap('#chord-vibe'), r => r.tap('#borrow-own'), r => r.tap('#chord-vibe'), r => r.at([100, 400])) },
  // ---- file out ----
  { name: 'take: Save MP3, Share, Close', go: go(r => r.take(), r => r.tap('#take-save'), r => r.store(), r => r.tap('#take-share'), r => r.tap('#take-close'), r => r.wait(61000)) },
  { name: 'take: a phone that cannot share, and a share that the person leaves', go: go(r => r.eval('window.__shareRefused = true'), r => r.take(), r => r.store(), r => r.tap('#take-share'), r => r.tap('#take-close'), r => r.eval('window.__noShare = true'), r => r.take(), r => r.tap('#take-share'), r => r.tap('#take-save')) },
  { name: 'take: saved while the music plays', go: go(play, r => r.wait(700), r => r.take(), r => r.tap('#take-save'), r => r.wait(1500), r => r.tap('#take-close'), r => r.wait(500)) },
  // ---- the phone ----
  { name: 'phone: the page is hidden and comes back while it plays', go: go(play, r => r.wait(700), r => r.eval(hidden(true)), r => r.wait(1000), r => r.eval(hidden(false)), r => r.wait(1000)) },
  { name: 'phone: a tab in the background, five seconds with no timer', go: go(play, r => r.wait(700), r => r.late(5000), r => r.wait(2000)) },
  { name: 'phone: a call, the audio clock stands for five seconds', go: go(play, r => r.wait(700), r => r.call(true), r => r.wait(5000), r => r.tap('[data-tab=drums]'), r => r.call(false), r => r.wait(2000)) },
  { name: 'phone: it turns on its side and back', go: go(r => r.turn(844, 390), tab('drums'), r => r.turn(390, 844)) },
  { name: 'phone: a tablet upright', go: go(r => r.turn(820, 1180), tab('bass'), r => r.turn(1180, 820)) },
  { name: 'phone: a new start keeps the song', go: go(tab('drums'), r => r.tap('[data-preset=thump]'), r => r.store(), r => r.wait(3000), r => r.reload(), tab('drums')) },
];

const LISTS = ['switches', 'dials', 'chosen', 'xy', 'notes'];
async function one(b, url, names, { name, go, fault, screen = 'p390', ...how }) {
  const a = await open(b, url, screen, { ...how, names }), out = [`## ${name}`, ...(fault ? [`fault of today: ${fault}`] : [])];
  let was = await a.state();
  out.push(...a.loaded.filter(l => l[0] === 'error').map(l => `    error at the start: ${l[1]}`));
  const at = ms => (ms / 1000).toFixed(3), still = a.still;
  let calm = false;
  const after = async (text, ms, { times: timed = true } = {}) => {
    let times = timed;
    if (ms) await a.run(ms);
    // A step that waits for the store. The app asks the store in an effect, which comes with a frame: so the time of the step goes
    // on first, then the wait. The store answers in real time, so the lines of this step have no time.
    if (calm) { calm = false; times = false; await a.calm(); }
    out.push(`- ${text}`);
    for (const [kind, what, t] of await a.log()) out.push(times ? `    ${at(t)} ${kind} ${what}` : `    ${kind} ${what}`);
    const now = await a.state();
    for (const [k, v] of Object.entries(now)) if (v !== was[k]) {
      if (LISTS.includes(k) && v !== '-' && was[k] && was[k] !== '-') { const old = was[k].split(' | '), come = v.split(' | ').filter(x => !old.includes(x)), gone = old.filter(x => !v.split(' | ').includes(x)).length; out.push(`    ${k}: ${come.join(' | ') || '(none new)'}${gone !== come.length ? ` (${gone} gone)` : ''}`); }
      else out.push(`    ${k}: ${v}`);
    }
    for (const k of Object.keys(was)) if (!(k in now)) out.push(`    ${k}: -`);
    for (const k of Object.keys(was)) if (!(k in now)) out.push(`    ${k}: -`);
    was = now;
  };
  const r = {
    tap: async (s, part, ms = 400, n = 0) => { await a.tap(s, part, n); await after(`tap ${s}${part ? ` at ${part}` : ''}${n ? ` with finger ${n + 1}` : ''}`, ms); },
    at: async (xy, ms = 400) => { await a.tap(xy); await after(`tap at ${xy}`, ms); },
    down: async (s, part, n = 0, ms = 0) => { await a.down(s, part, n); await after(`finger ${n + 1} down on ${s}${part ? ` at ${part}` : ''}`, ms); },
    move: async (s, part, n = 0, ms = 0) => { await a.move(s, part, n); await after(`finger ${n + 1} to ${s} at ${part}`, ms); },
    up: async (n = 0, ms = 300) => { await a.up(n); await after(`finger ${n + 1} up`, ms); },
    cancel: async () => { await a.cancel(); await after('the phone takes the touch away', 100); },
    drag: async (s, points, n = 0, ms = 0) => { await a.down(s, points[0], n); await after(`finger ${n + 1} down on ${s} at ${points[0]}`, ms); for (const p of points.slice(1)) { await a.move(s, p, n); await after(`to ${p}`, ms); } },
    // n fingers stroke from the middle of `where` and leave the glass while they move; a tenth of a second later a tap on the tab that is chosen, which does nothing but click. Three times, or
    // until a tap is lost. The browser throws in real time, so the clock of the page has no part in it, and each event says its own time: a stroke has the speed of a real one, 3 px in a
    // millisecond, also on a slow machine. rest: what happens while the fingers still rest. back: the stroke goes out and comes back to where it began.
    // beside: a second finger taps next to the finger that rests, before that one strokes. The first px of a stroke are few: with two fingers down the browser tells the page of each px
    throws: async (where, n, { rest, back, beside, times = 3 } = {}) => {
      const [x, y] = await a.place(where), { width, height } = a.page.viewportSize(), clicks = () => a.page.evaluate(() => window.__clicks);
      const send = (type, points, timestamp) => a.cdp.send('Input.dispatchTouchEvent', { type, timestamp, touchPoints: points.map(([x, y], id) => ({ x, y, id })) });
      const way = back ? [[0, 0], [0, -2], [0, -40], [0, -20], [0, -4], [0, 3]] : [0, 1, 4, 9, 20, 40, 70, 110].map(k => [k / 2, -k]);
      const at = k => Array.from({ length: n }, (_, i) => [Math.min(width - 2, x + way[k][0] + (n > 1 ? 14 * (i % 3 - 1) : 0)), Math.max(2, y + way[k][1] + (i > 2 ? 12 : 0))]);
      await a.page.evaluate(() => { if (window.__clicks !== undefined) return; window.__clicks = 0; window.addEventListener('click', e => { if (e.isTrusted) window.__clicks++; }, true); window.addEventListener('touchstart', e => { window.__under = e.target; }, { capture: true, passive: true }); });
      let got = 0, lost = false;
      while (got < times && !lost) {
                await send('touchStart', at(0), Date.now() / 1000); if (rest) { await a.run(0); await rest(a); }
        if (beside) { const [p] = at(0), q = [p[0] + 14, p[1]]; await send('touchStart', [p, q], Date.now() / 1000); await a.cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', timestamp: Date.now() / 1000, touchPoints: [{ x: q[0], y: q[1], id: 1 }] }); }
        const tab = await a.place('[data-tab].on'), was = await clicks(), t = Date.now() / 1000; for (let k = 1; k < way.length; k++) await send('touchMove', at(k), t + k * 0.008);
        await send('touchEnd', [], t + way.length * 0.008); await send('touchStart', [tab], t + 0.15); await send('touchEnd', [], t + 0.2);
        for (let k = 0; k < 80 && await clicks() === was; k++) await new Promise(r => setTimeout(r, 25));
        if (await clicks() === was) lost = true; else got++;
        await new Promise(r => setTimeout(r, Math.max(0, t * 1000 + 250 - Date.now())));
      }
      await a.run(300); out.push(`- quick strokes ${back ? 'out and back ' : ''}on ${where} with ${n} finger${n > 1 ? 's' : ''}${beside ? ' that rested while another one tapped beside it' : ''}, a tap after each: ${lost ? `tap ${got + 1} gives no click` : `${got} of ${times} give a click`}`, ...(await a.log()).filter(l => l[0] === 'error').map(l => `    error ${l[1]}`)); was = await a.state();
    },
    hold: async (s, ms) => { await a.down(s); await after(`finger down on ${s}`, 0); await after(`held ${ms} ms`, ms); await (ms >= 500 ? a.lift() : a.up()); await after('finger up', 300); },
    key: async (k, ms = 300) => { await a.key(k); await after(`key ${k}`, ms); },
    click: async s => { await a.click(s); await after(`click ${s}`, 300); },
    focus: async s => { await a.page.evaluate(q => { const el = document.querySelector(q); (el.matches('[data-part=dial]') ? el.querySelector('input') : el).focus(); }, s); await after(`focus ${s}`, 0); },
    type: async (s, text) => { await a.page.evaluate(([q, v]) => { const i = document.querySelector(q); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); }, [s, text]); await after(`write "${text}" in ${s}`, 0); },
    first: async s => { const got = await a.page.evaluate(q => { const el = [...document.querySelectorAll(q)].find(e => e.checkVisibility()); if (!el) throw new Error(`no ${q}`); el.dataset.frontFirst = ''; return window.__still.short(el); }, s); await a.tap('[data-front-first]'); await a.page.evaluate(() => document.querySelector('[data-front-first]')?.removeAttribute('data-front-first')); await after(`tap the first ${s}: ${got}`, 400); },
    all: (s, key = s.replace(/^.*\[data-([a-z0-9]+).*$/, '$1')) => a.page.evaluate(([q, k]) => [...document.querySelectorAll(q)].filter(e => e.checkVisibility()).map(e => e.dataset[k]), [s, key]),
    names: async (s, n) => { const got = await a.page.evaluate(([q, m]) => [...document.querySelectorAll(q.replace('[role=slider]', '[role=slider], [data-part=dial]'))].filter(e => e.checkVisibility()).slice(0, m).map(e => [e, e.matches('[data-part=dial]') && e.querySelector('input')]).map(([e, range]) => (range ? `${window.__still.short(e)}: role slider, name "${range.getAttribute('aria-label') ?? ''}", tabindex ${range.tabIndex}, focus ${range.tabIndex >= 0 ? 'yes' : 'no'}` : `${window.__still.short(e)}: role ${e.getAttribute('role') ?? e.localName}, name "${e.getAttribute('aria-label') ?? ''}", tabindex ${e.getAttribute('tabindex') ?? 'none'}, focus ${e.tabIndex >= 0 ? 'yes' : 'no'}`)), [s, n]); out.push(`- told of ${s}`, ...got.map(l => `    ${l}`)); },
    wait: ms => after(`wait ${ms / 1000} s`, ms),
    wide: px => { a.wide = px; },
    store: () => { calm = true; },
    sound: async () => { await a.sound(); out.push('- the audio is started; the time is 10 s'); was = await a.state(); },
    // the first tap of a person: the audio starts in real time, so the lines have no time
    start: async s => { await a.tap(s); for (let i = 0; i < 600 && !await a.page.evaluate(() => window.__groovebox.ready && !document.querySelector('#play').disabled); i++) { await still('settle', 15); await a.run(20); }
      out.push(`- tap ${s}, and the audio starts`, ...(await a.log()).filter(l => /^(init|play|wake)\(/.test(l[1]) || l[0] === 'wake' || l[0] === 'error').map(l => `    ${l[0]} ${l[1]}`), `    play: ${(await a.state()).play}`); was = await a.state(); },
    take: async () => { await a.page.evaluate(TAKE); await after('a take is ready', 300); },
    eval: async code => { await a.page.evaluate(code); await after(code.length > 60 ? 'the page is told' : code, 100); },
    late: async ms => { await still('late', ms); await after(`${ms / 1000} s with no timer`, 0); },
    call: async on => { await still('call', on); await after(on ? 'the audio clock stands' : 'the audio clock goes on', 0); },
    turn: async (width, height) => { await a.page.setViewportSize({ width, height }); await still('frames'); await after(`the screen is ${width} x ${height}`, 400); },
    reload: async () => { await a.reload(); was = {}; await after('the page starts again', 0, { times: false }); },
  };
  try { await go(r).catch(e => { if (process.env.FRONT_DEBUG) console.log(out.join('\n')); throw e; }); const bad = (await a.log()).filter(l => l[0] === 'error'); if (bad.length) out.push(...bad.map(l => `    error ${l[1]}`)); return out.join('\n'); }
  catch (e) { throw new Error(`case "${name}": ${e.message.split('\n')[0]}`); } finally { await a.close(); }
}
// skip: a case that is not played, by its name
export async function behaviour(b, url, workers, names, only, skip = () => false) {
  const dup = CASES.map(c => c.name).filter((n, i, l) => l.indexOf(n) !== i); if (dup.length) throw new Error(`two cases have one name: ${dup}`);
  return (await pool(CASES.filter(c => !skip(c.name) && (!only || only.some(n => c.name.startsWith(n)))), workers, c => one(b, url, names, c))).join('\n\n') + '\n';
}
