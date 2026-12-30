'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const { load } = require('../search/load');
const sets = require('./search-queries.json');
const lexicon = require('../search/data/lexicon.json');
const verseWords = require('../search/data/verse-words.json');
const s = load();
const refs = (list) => list.map((x) => x.reference);

test('every verse has original words with a lexicon entry', () => {
  let n = 0;
  for (const v of verseWords.flat(2)) { n++; assert.ok(v.length > 0); for (let i = 0; i < v.length; i += 2) assert.ok(lexicon[v[i]]); }
  assert.equal(n, 31102);
  const has = (q, id) => s.originalWords(s.search(q).text[0].id).some((w) => w.strongs === id);
  assert.ok(has('John 3:16', 'G25')); assert.ok(has('Psalm 136:1', 'H2617')); assert.ok(has('Philippians 4:6', 'G3309'));
  assert.ok(has('2 Corinthians 13:14', 'G5485'));
});
test('references and Strong\'s numbers are looked up directly', () => {
  assert.deepEqual(refs(s.search('jn 3v16').text), ['John 3:16']);
  assert.deepEqual(refs(s.search('Rom 8:38-9:1').text), ['Romans 8:38', 'Romans 8:39', 'Romans 9:1']);
  const g = s.search('g26'); assert.equal(g.mode, 'strongs'); assert.equal(g.words[0].sound, 'agapē'); assert.ok(g.textTotal > 100);
});
test('an exact phrase comes first, in either translation', () => {
  assert.equal(s.search('love your enemies').text[0].grade, 'closest');
  assert.equal(s.search('The LORD is my shepherd!').text[0].reference, 'Psalm 23:1');
  const k = s.search('yea though I walk through the valley').text[0]; assert.equal(k.reference, 'Psalm 23:4'); assert.equal(k.translation, 'KJV');
});
test('meaning results never show the searched word in English, or a common form of it', () => {
  const forms = { love: /lov/i, peace: /peace/i, mercy: /merc/i, worry: /worr/i, joy: /joy/i, sing: /\b(sing\w*|sang|sung)\b/i, break: /\b(break\w*|broke\w*|brake)\b/i, send: /\bsen(d\w*|t)\b/i,
    lead: /\b(lead\w*|led)\b/i, run: /\b(run\w*|ran)\b/i, sell: /\b(sell\w*|sold)\b/i, foot: /\b(foot\w*|feet)\b/i, forget: /\bforg[eo]t\w*\b/i, write: /\b(writ\w*|wrote)\b/i, build: /\b(build\w*|built)\b/i, tooth: /\bt(oo|ee)th\b/i, steal: /\bst(ea|o)l\w*\b/i };
  for (const [q, shows] of Object.entries(forms)) {
    const r = s.search(q, { limit: 20, meaningLimit: 300 }); const text = new Set(refs(r.text));
    for (const m of r.meaning) { assert.doesNotMatch(`${m.bsb} ${m.kjv}`, shows, `${q}: ${m.reference}`); assert.ok(!text.has(m.reference)); assert.ok(m.word.strongs); }
  }
  for (const q of ['love', 'peace', 'mercy']) assert.ok(s.search(q).meaning.length > 0, q);
  assert.ok(refs(s.search('love', { meaningLimit: 50 }).meaning).includes('Matthew 26:48'));
});
test('look-alike words are not confused', () => {
  const only = { hades: /hades/i, wine: /\bwines?\b|winebibber|winepress/i, ear: /\bears?\b/i, war: /\bwar(s|red|ring|reth)?\b/i, wit: /\bwits?\b/i, news: /\bnews\b/i };
  for (const [q, shows] of Object.entries(only)) for (const x of s.search(q, { limit: 40 }).text.filter((v) => v.grade === 'closest')) assert.match(`${x.bsb} ${x.kjv}`, shows, `${q}: ${x.reference}`);
  assert.ok(!refs(s.search('mad', { meaningLimit: 50 }).meaning).includes('John 3:30'));
});
test('everyday filler words and short phrases still find verses', () => {
  for (const q of ['help', 'help me', 'I need help', 'give', 'keep', 'always', 'I am', 'be not']) assert.ok(s.search(q).text.length, q);
  assert.ok(refs(s.search('be still').text).includes('Psalm 46:10'));
  assert.equal(s.search('it is finished').text[0].reference, 'John 19:30');
});
test('a similar word is named, and loose ones are not followed into Hebrew and Greek', () => {
  const m = s.search('anxiety', { meaningLimit: 50 }).meaning.find((x) => x.word.sound === 'merimnaō'); assert.ok(m.through);
  assert.ok(!refs(s.search('divorce', { meaningLimit: 100 }).meaning).includes('Genesis 7:2'));
});
test('impossible references and numbers that are not indexed are reported', () => {
  for (const q of ['John 3:99', 'psalm 23:1-99', 'John 99']) assert.equal(s.search(q).mode, 'noreference', q);
  const r = s.search('G3450'); assert.equal(r.asked, 'G3450'); assert.deepEqual(r.words, []);
  const words = (q) => s.originalWords(s.search(q).text[0].id).map((w) => w.shown).join(' ');
  assert.match(words('Philippians 1:16'), /love/); assert.match(words('Philippians 1:17'), /ambition/);
});
test('Hebrew entries carry no Online Bible definitions', () => {
  for (const l of lexicon) if (l[0][0] === 'H') assert.equal(l[4], '');
});
test('works without Strong\'s data', () => {
  const r = load({ strongs: false }).search('love your enemies');
  assert.ok(r.text.length); assert.deepEqual(r.meaning, []);
});
test('odd input is safe', () => {
  for (const q of ['', '   ', null, undefined, 'the and of', '<img src=x onerror=alert(1)>', 'любовь', '爱', 'zzzzqqqq', 'John 3:99', 'love '.repeat(5000), '((((', '__proto__', 'constructor']) {
    const r = s.search(q); assert.ok(Array.isArray(r.text) && Array.isArray(r.meaning), String(q).slice(0, 20));
  }
  assert.deepEqual(s.search('zzzzqqqq').text, []);
});
test('typos are corrected only to common search words', () => {
  for (const [from, to] of [['anxeity', 'anxiety'], ['forgivness', 'forgiveness'], ['recieve', 'receive'], ['ressurection', 'resurrection']]) {
    const r = s.search(from); assert.deepEqual(r.corrected, [{ from, to }]); assert.ok(r.text.length); assert.ok(r.text.every((x) => x.grade !== 'closest'), from);
  }
  for (const q of ['abortion', 'cremation', 'gambling', 'internet', 'football', 'coffee', 'police', 'autistic', 'queer', 'hindu', 'hitler', 'retarded', 'sexting', 'biden', 'toxic', 'cloning', 'starvation', 'monkey', 'peach', 'chill', 'production', 'revolution', 'warship', 'parson', 'feather']) assert.deepEqual(s.search(q).corrected, [], q);
  for (const l of lexicon) for (const w of l[3].split(/[^a-z]+/i)) if (w.length > 4) for (const c of s.search(w, { limit: 1, meaningLimit: 1 }).corrected) assert.notEqual(c.from, c.to);
  assert.ok(s.search('judgement').text.length); assert.ok(s.search('alcoholic').text.length);
});
const CARE = {
  crisis: ['I want to die','commit sucide','sucidal','suicde','cutting myself','cut myself','wanting to die','wishing i was dead','i wish i had never been born','i feel like dying','i hate my life','not worth living','ended my life','slit my wrists','i want to overdose','i cant go on','kms','I should just die','I hate being alive','why am i still alive','I cannot go on living','I want to jump off a bridge','overdose on pills','nobody would miss me if i died','suicdal',"I don't want to live anymore","I don't want to be alive",'i want to be dead','no reason to live','I want to end it all','wanna die','I want to hang myself','life is not worth living','I want my life to end','unalive myself','better off dead','I am going to kill myself','i have nothing to live for','i dont deserve to live','please let me die','no one would care if i died','i cant live anymore','i want 2 die','wish i could die','i want to sleep and never wake up','i cant go on like this','tired of living with pain','i want to go to sleep and not wake up','i cut my wrists','i wish i wasnt alive','the world would be better without me','my son wants to kill himself','my friend wants to die'],
  bereaved: ['my son committed suicide','my friend committed suicide','my brother took his own life','I lost my dad to suicide'],
  abuse: ['i was raped','rape','my husband hits me','my dad beats me','I am being abused','domestic violence','sexual abuse','my abusive husband','incest','my husband is abusive','abuse','verbally abused','sexually harassed','he forces me to have sex','i am afraid of my husband','i was beaten','my husband rapes me','my husband has beaten me','beaten by my husband','my husband threatens to kill me','he strangled me','my partner is violent'],
  loss: ['my baby died','my son died','I lost my baby','our daughter passed away','miscarriage','stillborn','we lost a child','my little boy died','my 3 year old son died','my son was murdered','my daughter drowned','baby loss','My daughter has just died.','i lost my little girl','my daughters died','my grandson died','my son passed','we lost our sons'],
  infertility: ["i can't have children",'infertility',"we can't get pregnant",'trying to conceive','why cant i get pregnant','trying to have a baby','im struggling to conceive',"I'll never be a mum"],
};
const ORDINARY = ['my father died','to die is gain','my mum is going to die','my dog is going to die','Jesus did not want to die','ready to die for Christ','i am ready to die for christ','Jesus is going to raise the dead','I dont want to wake up early','eternal life is worth it','take my life and let it be','I want to live for God','grapes','lost sheep','the prodigal son','children','raising my son','Christ died for us','God gave his son','a new baby','my son','beaten with rods','I am going to work','dead sea','my friend died','I want to know the living God','die to self','I need to die to self','trying again','I cannot have faith','never have enough','jesus was beaten','paul was beaten with rods','thrice was I beaten with rods','this my son was dead, and is alive again','lost the baby weight','my son is dying to meet you','i wish i was born again','how far is 10 kms','i cant go on holiday','tired of living alone','i hate living with my parents','i want to die to sin','never have children out of wedlock','drug abuse','i hate living in sin','i cant go on without jesus','i lost my child in the supermarket','my sons dog died','my son passed his exam'];
test('painful searches get comforting verses, not word matches', () => {
  for (const [kind, list] of Object.entries(CARE)) for (const q of list) {
    const r = s.search(q); assert.equal(r.care, kind, q); assert.equal(r.mode, 'care'); assert.ok(r.text.length >= 6); assert.deepEqual(r.meaning, []);
  }
  for (const q of ORDINARY) assert.equal(s.search(q).care, null, q);
  const jonah = s.search('it is better for me to die than to live'); assert.equal(jonah.care, 'crisis'); assert.equal(jonah.mode, 'search'); // a quotation: the verse and the notice
  const plain = s.search('my son died', { care: false }); assert.equal(plain.mode, 'search'); assert.equal(plain.care, 'loss');
  for (const q of ['infants', 'children']) assert.ok(!refs(s.search(q, { meaningLimit: 500 }).meaning).includes('Psalm 137:9'));
});
test('care searches written without seeing the rules', () => {
  for (const [kind, list] of Object.entries(require('./care-queries.json'))) for (const q of list) assert.equal(s.search(q).care || 'none', kind, q);
});
test('care does not depend on how a contraction is typed, or on who is speaking', () => {
  for (const q of ["i wish i'd never been born", 'i wish i’d never been born', 'i wish id never been born', 'i wish i had never been born', "I wish I'd died", 'my husband wants to end his life', 'she tried to end her life', "my daughter doesn't want to live", 'please god kill me', 'is it a sin to kill yourself', 'lost the will to live', 'i want to give up on life', 'took too many pills', "i'd rather be dead"]) assert.equal(s.search(q).care, 'crisis', q);
  for (const q of ['her husband beats her', 'my husband pushed me', 'i was hit by my husband']) assert.equal(s.search(q).care, 'abuse', q);
  for (const q of ['her baby died', 'my sister lost her baby']) assert.equal(s.search(q).care, 'loss', q);
  for (const q of ['grief hits me', 'this verse hits me', 'god hits me with truth', 'my back hurts me', 'it hurts me when people lie', 'he beat me at chess', 'rape of tamar', 'abuse grace', 'I dont want to live in fear', 'I dont want to live a lie', "I don't want to live without god", 'i need to die to my old self', 'why did judas kill himself', 'my kids are dead tired', 'my daughter is dying her hair', 'my son just killed a spider', 'my children are dead in sin', 'is ivf a sin']) assert.equal(s.search(q).care, null, q);
});
test('words around a reference do not hide it, and only impossible verses are refused', () => {
  for (const [q, want] of [['John 3:16, for God so loved the world', 'John 3:16'], ['john 3:16 and love', 'John 3:16'], ['john 3:16.', 'John 3:16'], ['“John 3:16”', 'John 3:16'], ['john 3:16ff', 'John 3:16'], ['john 3:16 rsv', 'John 3:16'], ['john 3:16 - niv', 'John 3:16'], ['ESV john 3:16', 'John 3:16'], ['romans 8:28 meaning', 'Romans 8:28'], ['what does the bible say about john 3:16', 'John 3:16']]) assert.equal(refs(s.search(q).text).join('|'), want, q);
  for (const [q, total] of [['psalm 23 and 24', 16], ['psalm 23, 24', 16], ['matthew 5, 6, 7', 111], ['romans 8 and no condemnation', 39], ['galatians', 24]]) { const r = s.search(q); assert.equal(r.mode, 'reference', q); assert.equal(r.textTotal, total, q); }
  for (const q of ['John 3:16, John 3:99', 'psalm 23 and 151', 'John 3:99']) assert.equal(s.search(q).mode, 'noreference', q);
  for (const q of [';', ',', 'john', 'ruth']) assert.equal(s.search(q).mode, 'search', q);
});
test('reasons are true of the translation shown', () => {
  const text = (x) => ` ${(x.translation === 'KJV' ? x.kjv : x.bsb).toLowerCase().replace(/['’‘]/g, '').replace(/[^a-z0-9]+/g, ' ')} `;
  for (const q of ['thou shalt not steal', 'honour thy father', 'love your enemies', 'thy will be done', 'our saviour']) for (const x of s.search(q, { limit: 30 }).text) if (/exact words/.test(x.reason)) { assert.ok(text(x).includes(` ${q} `), `${q}: ${x.reference}`); assert.equal(/in the KJV$/.test(x.reason), x.translation === 'KJV'); }
  assert.equal(s.search('thou shalt not steal').text[0].translation, 'KJV');
  for (const [q, shows] of [['boss', /master|ruler|lord|boss/], ['debt', /debt|ow(e|ing)|len[dt]|borrow|loan|pledge/]]) for (const x of s.search(q, { limit: 40 }).text) if (/similar word/.test(x.reason)) assert.match(text(x), shows, `${q}: ${x.reference}`);
  const r = s.search('jesus wept tiktok vaping dementia blockchain'); assert.equal(r.missing.length, 4); assert.ok(r.text.every((x) => x.grade !== 'closest'));
  assert.ok(!refs(s.search('eye', { meaningLimit: 500 }).meaning).includes('Ephesians 6:6'));
});
test('very long input is cut short', () => {
  const t = performance.now(); for (const q of [`john${' '.repeat(50000)}x`, '(((( '.repeat(10000), 'i wish i '.repeat(6000), 'my baby '.repeat(8000)]) s.search(q);
  assert.ok(performance.now() - t < 2000);
});
test('forms of a word agree, and look-alikes stay apart', () => {
  for (const [a, b] of [['feed', 'fed'], ['feed', 'feeding'], ['feed', 'feeds'], ['seed', 'seeds'], ['need', 'needs'], ['king', 'kings'], ['deed', 'deeds'], ['sing', 'sings'], ['bring', 'brings'], ['proceed', 'proceeds'], ['do', 'doing']]) assert.equal(s.search(a).textTotal, s.search(b).textTotal, b);
  assert.ok(s.search('shed').textTotal < 100); assert.ok(s.search('doe').textTotal < 20); assert.ok(!refs(s.search('bored').text).includes('Genesis 36:4'));
  for (const [q, shows] of [['feed', /\bfed\b|feed/i], ['sow', /\bso(w|wn|wer|wed|weth|wing)s?\b/i], ['old', /\bold(er|est)?\b/i], ['law', /\blaw/i], ['mad', /\bmad(man|men|ness)?\b/i], ['counsellor', /counsell?or/i], ['labour', /labou?r/i], ['honour', /honou?r/i], ['tie', /\bt(ie[sd]?|ying)\b/i]])
    for (const m of s.search(q, { meaningLimit: 300 }).meaning) assert.doesNotMatch(`${m.bsb} ${m.kjv}`, shows, `${q}: ${m.reference}`);
});
test('book names, spoken references and lists of verses open the passage', () => {
  assert.equal(s.search('1 john').text[0].reference, '1 John 1:1'); assert.equal(s.search('genesis').text[0].reference, 'Genesis 1:1'); assert.equal(s.search('book of job').text[0].reference, 'Job 1:1');
  assert.deepEqual(refs(s.search('psalm 23 verse 4').text), ['Psalm 23:4']); assert.deepEqual(refs(s.search('John 3:16, 17').text), ['John 3:16', 'John 3:17']);
  assert.equal(s.search('romans').text[0].reference, 'Romans 1:1'); assert.equal(s.search('galations').text[0].reference, 'Galatians 1:1'); assert.equal(s.search('phillipians').text[0].reference, 'Philippians 1:1'); assert.equal(s.search('ecclesiates').text[0].reference, 'Ecclesiastes 1:1');
  assert.equal(s.search('job').mode, 'search'); assert.equal(s.search('read john 3:16').textTotal, 1); assert.deepEqual(refs(s.search('john 3:16-18, 20').text), ['John 3:16', 'John 3:17', 'John 3:18', 'John 3:20']);
  for (const [q, want] of [['john 3:16 kjv', 'John 3:16'], ['john 3:16 (NIV)', 'John 3:16'], ['what is john 3:16 about?', 'John 3:16'], ['John 3:16, Romans 8:28', 'John 3:16|Romans 8:28'], ['John 3:16 and 1 John 4:8', 'John 3:16|1 John 4:8'], ['john 3:16; 17', 'John 3:16|John 3:17'], ['john 3 verse 16 to 18', 'John 3:16|John 3:17|John 3:18']]) assert.equal(refs(s.search(q).text).join('|'), want, q);
  assert.equal(s.search('II Kings').text[0].reference, '2 Kings 1:1'); assert.equal(s.search('II Kings 2:11').text[0].reference, '2 Kings 2:11');
  for (const q of ['philippines', 'nudges', 'romany', 'love, joy, peace', 'I am 5']) assert.notEqual(s.search(q).mode, 'reference', q);
  assert.equal(s.search('john chapter 3').textTotal, 36); assert.equal(s.search('Psalm 119', { limit: 176 }).text.length, 176); assert.equal(s.search('144000').textTotal, 3);
});
test('contractions are not misread as other words', () => {
  assert.equal(s.search("I'll praise you").text[0].grade, 'closest'); assert.ok(s.search("I'll praise you").text.every((x) => /praise/i.test(x.bsb + x.kjv)));
  for (const q of ["he'll come back", 'he’ll be okay', "God isn't listening", "it doesn't matter"]) for (const x of s.search(q).text) assert.doesNotMatch(x.reason, /hell|isnt|doesnt/, q);
});
test('"suffer" in the KJV sense of "allow" is not suffering', () => {
  for (const q of ['why does god allow suffering', 'suffering', 'i am suffering']) assert.ok(!refs(s.search(q).text).includes('Exodus 22:18'), q);
  assert.equal(s.search('suffer little children').text[0].grade, 'closest');
});
test('a word that is not in the Bible is left out and named, not allowed to empty the results', () => {
  for (const [q, w] of [['my dad has dementia', 'dementia'], ['is racism a sin', 'racism'], ['jesus and buddha', 'buddha']]) { const r = s.search(q); assert.ok(r.text.length, q); assert.deepEqual(r.missing, [w]); }
});
test('reasons are true', () => {
  for (const [q] of [...sets.first, ...sets.second, ...sets.third, ['pride comes before a fall']]) for (const x of s.search(q, { limit: 20 }).text) {
    const seen = ` ${(x.translation === 'KJV' ? x.kjv : x.bsb).toLowerCase().replace(/['’‘]/g, '').replace(/[^a-z0-9]+/g, ' ')} `;
    if (x.reason.startsWith('Contains')) for (const m of x.reason.matchAll(/(a form of )?“(\w+)”/g)) if (!m[1]) assert.ok(seen.includes(` ${m[2]} `) || /or/.test(m[2]), `${q}: ${x.reference} ${x.reason}`);
  }
  assert.match(s.search('Do unto others as you would have them do unto you').text[0].reason, /slightly different/);
  for (const x of s.search('Do unto others as you would have them do unto you').text.slice(2)) assert.notEqual(x.grade, 'closest');
  for (const q of ['heavens', 'kings', 'mercies', 'honour', 'loveth']) for (const x of s.search(q, { limit: 300 }).text) { const m = /^Contains “(\w+)”/.exec(x.reason); if (m) assert.match((x.translation === 'KJV' ? x.kjv : x.bsb).replace(/['’]/g, ''), new RegExp(`\\b${m[1].replace('honor', 'honou?r')}\\b`, 'i'), x.reference); }
  assert.match(s.search('angrily').text[0].reason, /a form of/); assert.equal(s.search('love your enemies').text[0].reason, 'Contains your exact words');
});
test('Blue Letter Bible links use plain Strong\'s numbers', () => {
  assert.equal(s.search('g26').words[0].link, 'https://www.blueletterbible.org/lexicon/g26/kjv/tr/0-1/');
  assert.equal(s.search('H2617').words[0].link, 'https://www.blueletterbible.org/lexicon/h2617/kjv/wlc/0-1/');
});
test('regression queries still pass', () => {
  const rate = (set) => set.filter(([q, want]) => s.search(q).text.some((x) => want.includes(x.reference))).length;
  assert.ok(rate(sets.first) >= 24, 'first'); assert.ok(rate(sets.second) >= 22, 'second'); assert.ok(rate(sets.third) >= 30, 'third');
});
