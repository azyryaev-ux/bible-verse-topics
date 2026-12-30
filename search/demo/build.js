'use strict';
// Builds the demo page: node search/demo/build.js <output folder>
const fs = require('node:fs');
const path = require('node:path');
const { curatedSituations } = require('../load');
const root = path.join(__dirname, '../..');
const out = process.argv[2];
if (!out) throw new Error('Give an output folder');
fs.mkdirSync(out, { recursive: true });
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const topics = JSON.stringify(require('../../data/topics.json').map(({ slug, topic, question, answer, references }) => ({ slug, topic, question, answer, references })));
// Checks verse numbers; the library may not have it yet.
const verses = fs.existsSync(path.join(root, 'src/verses.js')) ? read('src/verses.js') : '';
const fill = (s, parts) => Object.entries(parts).reduce((t, [k, v]) => { if (!t.includes(k)) throw new Error('No place for ' + k); return t.replace(k, () => v); }, s);

fs.writeFileSync(path.join(out, 'index.html'), fill(read('search/demo/page.html'), { '/*TOPICS*/': topics.replace(/</g, '\\u003c'), '/*BOOKS*/': read('src/books.js'), '/*VERSES*/': verses, '/*INDEX*/': read('src/index.js') }));
const wrap = (id, src) => `load('${id}', (module, require) => {\n${src}\n});\n`;
fs.writeFileSync(path.join(out, 'search-worker.js'), `(() => {\nconst modules = { '../data/topics.json': ${topics}, '../data/meanings.json': [] };\n`
  + 'const load = (id, fn) => { const module = { exports: {} }; fn(module, (p) => modules[p]); modules[id] = module.exports; };\n'
  + wrap('./books', read('src/books.js')) + wrap('./verses', verses) + wrap('./index', read('src/index.js')) + wrap('./care', read('search/care.js')) + wrap('./engine', read('search/engine.js'))
  + `const SITUATIONS = ${JSON.stringify(curatedSituations(require('../../app/app-data.json')))};\nconst SYNONYMS = ${read('search/synonyms.json')};\n` + read('search/demo/worker.js') + '})();\n');
for (const f of ['app/bsb.json', 'app/kjv.json', 'search/data/lexicon.json', 'search/data/verse-words.json']) fs.copyFileSync(path.join(root, f), path.join(out, path.basename(f)));
console.log(`Built ${out}`);
