// The test theme says something for each slot of src/look.ts, so tests/theme/theme.mjs sees each one.
const said = globalThis.__theme = { started: 0, drawn: [] };
export default {
  key: 'try.groove',
  slots: { 'bar-start': '<a href="../home/#create" aria-label="Back">back</a>', 'bar-end': '<span id="end">end</span>', foot: '<span id="last">last</span>' },
  words: { DROP: 'Drop', Advanced: 'advanced', Record: 'record', Synth: 'keys', 'New jam': 'new jam', Songs: 'songs', Morph: 'morph', Sections: 'parts', bpm: 'beats', bar: 'bars' },
  icon: name => ['casino', 'play', 'stop', 'record', 'queue'].includes(name) ? `<svg viewBox="0 0 24 24" data-own="${name}"><path d="M4 4h16v16H4z"/></svg>` : null,
  file: name => `try ${name}`,
  links: { privacy: '../privacy.html' },
  lab: false,
  wordmark: 'all', mode: 'one', drop: 'foot', morph: 'transport', harmony: 'views', heads: 'start', transport: 'side', clips: 'all', dials: 'line', chips: 0,
  scrolls: '.tabs', guard: true, fit: false,
  size: (w, h) => w >= 900 && h >= 481 ? 'landscape' : null,
  start() { said.started++; },
  drawn(shown) { said.drawn.push(shown); },
};
