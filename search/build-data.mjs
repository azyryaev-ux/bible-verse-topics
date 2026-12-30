// Builds search/data/lexicon.json and search/data/verse-words.json from STEPBible data (CC BY 4.0, www.STEPBible.org).
// Usage: node search/build-data.mjs <download folder outside the repo>
// Files already in the folder are reused. Every file is pinned to one commit and checked against its checksum.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const BSB = require('../app/bsb.json');
const PIN = '5de0a47f35f0fc13dfe1430d104e5db8a4285f9c';
const BASE = `https://raw.githubusercontent.com/STEPBible/STEPBible-Data/${PIN}/`;
const TEXTS = 'Translators Amalgamated OT+NT/';
const ot = (part) => `${TEXTS}TAHOT ${part} - Translators Amalgamated Hebrew OT - STEPBible.org CC BY.txt`;
const nt = (part) => `${TEXTS}TAGNT ${part} - Translators Amalgamated Greek NT - STEPBible.org CC-BY.txt`;
const lex = (code, name) => `Lexicons/${code} - Translators Brief lexicon of Extended Strongs for ${name} - STEPBible.org CC BY.txt`;
const FILES = {
  'ot1.txt': [ot('Gen-Deu'), '7763ef367bb0e6e1c1a95fb9b652e1d611b2481827611433e82abbf229216d70'],
  'ot2.txt': [ot('Jos-Est'), 'b79add01a8c95673e31ec3ab8ad86183d2312cd96421ddf21f3d1f74377526a7'],
  'ot3.txt': [ot('Job-Sng'), 'e0416880bb78f46715bb17ce526b623c3051da0ef83f7bf83beaad350e6272e8'],
  'ot4.txt': [ot('Isa-Mal'), 'd5a609f5a4b9f7757a2615e55877b07f9f6931a8afccef012c0b4bf662caf540'],
  'nt1.txt': [nt('Mat-Jhn'), 'd4c0c820fdf9f2b450c9f96ce6103d6875028affd2e44094d753f1329ca1fd85'],
  'nt2.txt': [nt('Act-Rev'), '122040eeeaeba50d6abbf67b39cacaff687211bda69b080e5d53927c830d9968'],
  'lexg.txt': [lex('TBESG', 'Greek'), '734a5b64a1152f67604bf09d32f15c0ba537151961752fcf168087b41b4d93ea'],
  'lexh.txt': [lex('TBESH', 'Hebrew'), '848eef2ac16753a43694897dbb9e8f266725e7cc9da4809f367ee5b990f05dbb'],
};
// STEPBible book codes in canon order.
const CODES = ('Gen Exo Lev Num Deu Jos Jdg Rut 1Sa 2Sa 1Ki 2Ki 1Ch 2Ch Ezr Neh Est Job Psa Pro Ecc Sng Isa Jer Lam Ezk Dan Hos Jol Amo Oba Jon Mic Nam Hab Zep Hag Zec Mal '
  + 'Mat Mrk Luk Jhn Act Rom 1Co 2Co Gal Eph Php Col 1Th 2Th 1Ti 2Ti Tit Phm Heb Jas 1Pe 2Pe 1Jn 2Jn 3Jn Jud Rev').split(' ');

const dir = process.argv[2];
if (!dir) throw new Error('Give a download folder outside the repo');
fs.mkdirSync(dir, { recursive: true });
const load = async (name) => {
  const [url, sha] = FILES[name];
  const file = path.join(dir, name);
  if (!fs.existsSync(file)) {
    const res = await fetch(BASE + url.split('/').map(encodeURIComponent).join('/'));
    if (!res.ok) throw new Error(`${name}: download failed with ${res.status}`);
    fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  }
  const buf = fs.readFileSync(file);
  const got = createHash('sha256').update(buf).digest('hex');
  if (got !== sha) throw new Error(`${name}: checksum is ${got}`);
  return buf.toString('utf8').split(/\r?\n/);
};
const text = Object.fromEntries(await Promise.all(Object.keys(FILES).map(async (n) => [n, await load(n)])));

// ---- lexicon ----
const plain = (s) => s.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const clip = (s, n) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n)).replace(/[\s,;:(]+$/, '') + '…');
// The Greek file puts the h of a rough breathing after the first vowel: "uhios" for huios.
const translit = (s, greek) => { const t = s.replace(/\./g, '').trim(); return greek ? t.replace(/(^|[ ,])([aeiouēō])h/gi, '$1h$2') : t; };
// Greek only. The Hebrew file's definitions come from Online Bible and need its permission, so they are left out;
// its glosses were written by Tyndale House and are covered by CC BY 4.0.
function shortDef(raw, greek) {
  if (!greek) return '';
  // Abbott-Smith entries are mostly references; the senses are the bold phrases in Latin letters.
  const senses = [...raw.matchAll(/<b>(.*?)<\/b>/gi)].map((m) => plain(m[1]).replace(/[:;,.]+$/, '')).filter((x) => /^[a-z(][\x20-\x7e]*$/i.test(x) && x.length > 2);
  return clip([...new Set(senses)].slice(0, 6).join('; '), 180);
}
const entries = new Map();
for (const [file, greek] of [['lexg.txt', true], ['lexh.txt', false]]) {
  for (const line of text[file]) {
    const c = line.split('\t');
    const key = /^([GH]\d{4}[A-Za-z]?) ?=/.exec(c[1] || '');
    if (!key || c.length < 8) continue;
    const id = key[1].toUpperCase();
    if (!entries.has(id)) entries.set(id, [id, c[3].trim(), translit(c[4], greek), plain(c[6]), shortDef(c[7], greek)]);
  }
}

// ---- words of each verse ----
const verses = BSB.map((book) => book.map((ch) => ch.map(() => [])));
const used = new Map(); const lexicon = [];
const missing = new Map(); const unplaced = new Set();
const cleanGloss = (s) => s.replace(/<[^>]*>|\[[^\]]*\]/g, '').replace(/[.,;:!?"“”‘’()]/g, '').replace(/\s+/g, ' ').trim();
const indexOf = (id) => {
  if (used.has(id)) return used.get(id);
  const e = entries.get(id) || entries.get(id.slice(0, 5)) || entries.get(id.slice(0, 5) + 'A') || entries.get(id.slice(0, 5) + 'G');
  if (!e) { missing.set(id, (missing.get(id) || 0) + 1); return -1; }
  used.set(id, lexicon.length); lexicon.push([id, ...e.slice(1)]);
  return used.get(id);
};
const CONTENT_G = /^(N-|V-|A-|ADV|N$|A$)/; const CONTENT_H = /^[HA](N|V|A|D)/;
for (const file of ['ot1.txt', 'ot2.txt', 'ot3.txt', 'ot4.txt', 'nt1.txt', 'nt2.txt']) {
  const greek = file.startsWith('nt');
  for (const line of text[file]) {
    const m = /^([1-3A-Z][A-Za-z]{2})\.(\d+)\.(\d+)(?:\[(\d+)\.(\d+)\])?[^#\t]*#\d+=([^\t]*)\t/.exec(line);
    if (!m) continue;
    if (greek && !/[NKnk]/.test(m[6])) continue; // only in editions that neither translation follows
    const c = line.split('\t');
    // Greek refs give the KJV number in brackets when it differs. The BSB follows it except in Philippians 1:16-17.
    const own = m[1] === 'Php' && m[2] === '1' && (m[3] === '16' || m[3] === '17');
    const b = CODES.indexOf(m[1]); const ch = Number((!own && m[4]) || m[2]) - 1;
    const v = Math.max(0, Number((!own && m[5]) || m[3]) - 1); // psalm titles are verse 0 here and part of verse 1 in the BSB
    const slot = verses[b]?.[ch]?.[v];
    const words = [];
    if (greek) {
      for (const part of c[3].split(' + ')) {
        const g = /^(G\d{4}[A-Z]?)=(.*)$/.exec(part.trim());
        if (g && CONTENT_G.test(g[2])) words.push([g[1], cleanGloss(c[2])]);
      }
    } else {
      const ids = c[4].split(/[/\\]/); const gram = c[5].split('/'); const gloss = c[3].split('/');
      ids.forEach((raw, i) => {
        const h = /^\{(H\d{4}[A-Z]?)\}$/.exec(raw.trim());
        if (h && CONTENT_H.test(i === 0 ? gram[i] || '' : 'H' + (gram[i] || ''))) words.push([h[1], cleanGloss(gloss[i] || '')]);
      });
    }
    if (!slot) { if (words.length) unplaced.add(`${m[1]} ${m[2]}:${m[3]}`); continue; }
    for (const [id, g] of words) { const i = indexOf(id); if (i >= 0) slot.push(i, g); }
  }
}
const empty = [];
verses.forEach((b, bi) => b.forEach((c, ci) => c.forEach((v, vi) => { if (!v.length) empty.push(`${CODES[bi]} ${ci + 1}:${vi + 1}`); })));

fs.mkdirSync(path.join(here, 'data'), { recursive: true });
const rows = (a) => '[\n' + a.map((x) => JSON.stringify(x)).join(',\n') + '\n]\n';
const chapters = (a) => '[\n' + a.map((book) => '[\n' + book.map((c) => JSON.stringify(c)).join(',\n') + '\n]').join(',\n') + '\n]\n'; // a line per chapter, so diffs are readable
fs.writeFileSync(path.join(here, 'data/lexicon.json'), rows(lexicon));
fs.writeFileSync(path.join(here, 'data/verse-words.json'), chapters(verses));
console.log(`${lexicon.length} words; ${verses.flat(2).length - empty.length} verses with words`);
console.log(`Verses without words (${empty.length}): ${empty.join(', ') || 'none'}`);
console.log(`Verses not in the BSB numbering (${unplaced.size}): ${[...unplaced].join(', ') || 'none'}`);
console.log(`Numbers with no lexicon entry (${missing.size}): ${[...missing].slice(0, 20).map((x) => x.join(' x')).join(', ') || 'none'}`);
