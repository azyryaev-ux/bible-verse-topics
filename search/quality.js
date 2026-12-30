'use strict';
// Scores the search on a set of queries: node search/quality.js [first|second|path to a JSON file of [query, [refs]]].
const { load } = require('./load');
const sets = require('../test/search-queries.json');
const which = process.argv[2] || 'first';
const set = sets[which] || JSON.parse(require('node:fs').readFileSync(which, 'utf8'));
for (const [label, opts] of [['without curated lists', { curated: false }], ['full', {}]]) {
  const s = load(opts); let ok = 0; const times = [];
  for (const [q, want] of set) {
    const t = performance.now(); const r = s.search(q); times.push(performance.now() - t);
    const pass = r.text.some((x) => want.includes(x.reference)); ok += pass;
    if (label === 'full' && !pass) console.log(`MISS ${q} -> ${r.text.slice(0, 6).map((x) => x.reference).join('; ')}`);
  }
  times.sort((a, b) => a - b);
  console.log(`${which}, ${label}: ${ok}/${set.length} in top 10; median ${times[times.length >> 1].toFixed(0)} ms, slowest ${times.at(-1).toFixed(0)} ms`);
}
