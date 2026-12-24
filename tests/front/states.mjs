// Each tab, page, sheet and state of the app that the proof looks at: the picture, the words, the tree of names, and each computed
// style of each element. p390 is the phone, desk the wide layout (a tablet on its side, 1280 by 800).
const adv = a => a.tap('[data-appmode=advanced]'), tab = t => a => a.tap(`[data-tab=${t}]`), page = p => a => a.tap(`[data-page="${p}"]`);
const then = (...steps) => async a => { for (const s of steps) await s(a); await a.run(600); };
const hold = s => async a => { await a.down(s); await a.run(600); await a.lift(); };
// a take that the recorder would give: the same each time (a real one has the length of real time)
export const TAKE = `(() => { for (const fn of window.__groovebox.takeListeners) fn({ file: new File([new Uint8Array(40960)], 'take.mp3', { type: 'audio/mpeg' }), bytes: 40960, seconds: 12.5, sampleRate: 48000, name: 'Signature 2026-01-01 1200.mp3' }); })()`;
export const take = async a => { await a.page.evaluate(TAKE); await a.run(0); };
const play = async a => { await a.sound(); await a.tap('#play'); await a.run(2000); };

const PHONE_TABS = ['play', 'chords', 'drums', 'bass', 'synth', 'layer1', 'layer2', 'mix'], DESK_TABS = ['harmony', 'chords', 'drums', 'bass', 'synth', 'layer1', 'layer2', 'mix'];
const PAGES = { simple: { mix: ['punch', 'levels', 'space', 'audio'] },
  advanced: { chords: ['key'], drums: ['steps', 'kick', 'hats', 'kit', 'fx'], bass: ['sound', 'mod', 'fx'], synth: ['sound', 'mod', 'fx'], layer1: ['feel', 'sound', 'mod', 'fx'], layer2: ['sound', 'mod', 'fx'], mix: ['punch', 'levels', 'space', 'audio', 'drop', 'morph'] } };

const phone = {}, desk = {};
for (const t of PHONE_TABS) {
  phone[`simple ${t}`] = then(tab(t)); phone[`advanced ${t}`] = then(adv, tab(t));
  for (const p of PAGES.simple[t] ?? []) phone[`simple ${t} ${p}`] = then(tab(t), page(`${t}:${p}`));
  for (const p of PAGES.advanced[t] ?? []) phone[`advanced ${t} ${p}`] = then(adv, tab(t), page(`${t}:${p}`));
}
for (const t of DESK_TABS) { desk[`simple ${t}`] = then(tab(t)); desk[`advanced ${t}`] = then(adv, tab(t)); }
for (const p of ['space', 'audio']) desk[`simple mix ${p}`] = then(tab('mix'), page(`mix:${p}`));

// ---- the sheets ----
const SHEETS = {
  'sheet songs': then(a => a.tap('#songs-open'), a => a.listed()),
  'sheet section': then(hold('[data-strip="0"]')),
  'sheet section advanced, the playing one': then(adv, hold('[data-strip="1"]')),
  'sheet vibes': then(a => a.tap('#new-jam')),
  'sheet borrow': then(tab('chords'), a => a.tap('#chord-vibe')),
  'sheet take': then(take),
  'sheet take, no share': then(a => a.page.evaluate(() => { window.__noShare = true; }), take),
  'sheet effect': then(adv, tab('drums'), page('drums:fx'), a => a.tap('[data-fxpick="drums:0"]')),
};
Object.assign(phone, SHEETS, {
  'sheet songs, delete asked': then(a => a.tap('#songs-open'), a => a.listed(), a => a.tap('#song-delete')),
  'sheet section over a sheet of a take': then(hold('[data-strip="0"]'), take),
  'sheet borrow, a take waits under it': then(tab('chords'), a => a.tap('#chord-vibe'), take),
  // ---- states ----
  'harmony pad': then(a => a.tap('#harmony')),
  'harmony pad advanced': then(adv, a => a.tap('#harmony')),
  'plays, bar 2': then(play),
  'plays advanced, a switch waits for the bar': then(adv, tab('drums'), play, a => a.tap('[data-toggle=drums]')),
  'plays, a section waits': then(play, a => a.tap('[data-strip="2"]')),
  'plays, drop held': then(play, a => a.tap('#drop'), a => a.run(1000)),
  'record armed': then(a => a.sound(), a => a.tap('#rec')),
  'morph off': then(a => a.tap('#morph')),
  'a drums tile off': then(a => a.tap('[data-now=drums]')),
  'focus on a tab': then(a => a.key('Tab'), a => a.key('Tab')),
  'focus in the songs sheet': then(a => a.tap('#songs-open'), a => a.listed(), a => a.key('Tab')),
  'a dial turned': then(tab('drums'), async a => { await a.down('[data-dial="drums:macro:punch"]'); await a.move('[data-dial="drums:macro:punch"]', [0.5, -0.2]); await a.up(); }),
  'a pad moved': then(tab('bass'), async a => { await a.down('[data-xy=bass]', [0.8, 0.3]); await a.up(); }),
  'low motion, plays': { low: true, go: then(play) },
  'more beats, page 2': then(tab('drums'), a => a.tap('[data-more=preset]')),
  'the lab': { hash: '#lab', lab: true, go: async a => { await a.run(300); } },
});
Object.assign(desk, Object.fromEntries(Object.entries(SHEETS).filter(([k]) => !/effect/.test(k))), {
  'sheet drum sound': then(adv, tab('drums'), a => a.tap('#drums-sound')),
  'plays, bar 2': then(play),
  'focus on a rail tab': then(a => a.key('Tab'), a => a.key('Tab'), a => a.key('Tab')),
});
export const STATES = { p390: phone, desk };
// with GATE_TIER=small only these are drawn; each state is compared in its styles, boxes, words and names
export const PICTURES = ['p390 simple play', 'p390 advanced play', 'p390 advanced drums steps', 'p390 simple mix', 'p390 sheet songs', 'p390 sheet section', 'p390 sheet vibes', 'p390 sheet take', 'p390 sheet effect',
  'p390 harmony pad', 'desk simple harmony', 'desk advanced drums', 'desk advanced mix', 'desk sheet drum sound', 'desk sheet songs'];
