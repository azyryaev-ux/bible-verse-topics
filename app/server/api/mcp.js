// Holy Algorithm app for ChatGPT: a small, read-only MCP server (Streamable HTTP, stateless JSON responses).
// Tools: explain_passage, find_verses, get_verse, christian_calendar_2027, is_it_in_the_bible, verse_of_the_day, reading_plan_2027.
// Data is loaded once per instance from pinned, checksum-checked files in the public bible-verse-topics repo.
'use strict';
const crypto = require('crypto');
const { BOOKS, findBook } = require('../lib/books');
const BOOK_OBJ = BOOKS.map(([name, osis, chapters], i) => ({ name, osis, chapters, order: i + 1 }));

const SITE = 'https://holyalgorithm.app';
const APP_STORE = 'https://apps.apple.com/app/holy-algorithm/id6845108360';
const PIN = '75890b97f1f4ff6019b1a65fb32a369e535cfd5e';
const FILES = {
  study: ['study.json', '1f7c80c1d8881c453f5b7a662dd94c980744968a'],
  data: ['app-data.json', '351fe14c64ced94024dfed8b25a07256c0364ae8'],
  BSB: ['bsb.json', '10df7d343476be4656d22a3bb95e093dd110752d'],
  KJV: ['kjv.json', 'fd33c015a2c2a5176b80ff06e6cc242f93cd686e'],
};
const cache = {};
async function load(key) {
  if (cache[key]) return cache[key];
  const [name, sha] = FILES[key];
  cache[key] = (async () => {
    const r = await fetch(`https://raw.githubusercontent.com/azyryaev-ux/bible-verse-topics/${PIN}/app/${name}`);
    if (!r.ok) throw new Error('data fetch failed: ' + name);
    const buf = Buffer.from(await r.arrayBuffer());
    const h = crypto.createHash('sha1').update(buf).digest('hex');
    if (h !== sha) throw new Error('data checksum mismatch: ' + name);
    return JSON.parse(buf.toString('utf8'));
  })();
  cache[key].catch(() => { delete cache[key]; });
  return cache[key];
}

// ---- references ----
const REF_RE = /^\s*((?:[1-3]|i{1,3}|1st|2nd|3rd|first|second|third)?\s*[a-z][a-z.\s]*?)\s*(\d+)(?:\s*(?::|\.|v|vv|\s)\s*(\d+))?(?:\s*[-–—]\s*(\d+)(?:\s*(?::|\.)\s*(\d+))?)?\s*$/i;
function parseRef(input) {
  const m = String(input || '').trim().match(REF_RE);
  if (!m) return null;
  const book = findBook(m[1]);
  if (!book) return null;
  let ch = Number(m[2]); let v = m[3] ? Number(m[3]) : null; let endCh = null; let endV = null;
  if (m[4]) {
    if (m[5]) { endCh = Number(m[4]); endV = Number(m[5]); }
    else if (v !== null) { endCh = ch; endV = Number(m[4]); }
    else endCh = Number(m[4]);
  }
  if (book.chapters === 1 && v === null && !m[4]) { v = ch; ch = 1; }
  if (ch < 1 || ch > book.chapters) return null;
  return { book, ch, v, endCh, endV };
}
function fmt(r) {
  const name = r.book.name === 'Psalms' && (r.endCh === null || r.endCh === r.ch) ? 'Psalm' : r.book.name;
  let s = `${name} ${r.ch}`;
  if (r.v !== null) s += `:${r.v}`;
  if (r.endCh !== null) s += r.endCh === r.ch && r.endV !== null ? `-${r.endV}` : `-${r.endCh}${r.endV !== null ? ':' + r.endV : ''}`;
  return s;
}
const MAX_VERSES = 40;
const HEAD = /(psalm|song|choirmaster|chief musician|maskil|maschil|michtam|miktam|shiggaion|of david|of asaph|sons of korah|of solomon|of moses|prayer of|according to|neginoth|gittith|alamoth|sheminith|stringed|degrees|ascents|for the director|to bring to remembrance|dedication|of the house|lilies|sabbath)/i;
function stripHeading(t, v) {
  t = t.replace(/^[א-ת]\s+[A-Z]+\.\s+/, '');
  if (v !== 1) return t;
  const START = /^(A |An |Of |For the |To the |When |According |With |Upon |On |Set to |Prayer|The prayer|Michtam|Maschil|Shiggaion|Song|Psalm)/;
  for (let i = 0; i < 8; i++) {
    const m = t.match(/^([^.]{2,220}?\.)\s+/);
    if (!m || !START.test(m[1]) || !(HEAD.test(m[1]) || /^When /.test(m[1]))) break;
    t = t.slice(m[0].length);
  }
  return t;
}
async function passage(refStr, tr) {
  const r = parseRef(refStr);
  if (!r) return null;
  const bible = await load(tr === 'KJV' ? 'KJV' : 'BSB');
  const book = bible[r.book.order - 1];
  if (!book) return null;
  const out = [];
  const lastCh = r.endCh || r.ch;
  for (let c = r.ch; c <= lastCh && out.length < MAX_VERSES; c++) {
    const verses = book[c - 1];
    if (!verses) return null;
    const from = c === r.ch && r.v ? r.v : 1;
    const to = c === lastCh ? (r.endV || (r.endCh ? verses.length : r.v || verses.length)) : verses.length;
    for (let v = from; v <= to && out.length < MAX_VERSES; v++) {
      if (verses[v - 1] === undefined) return null;
      out.push({ verse: `${c}:${v}`, text: r.book.name === 'Psalms' ? stripHeading(verses[v - 1], v) : verses[v - 1] });
    }
  }
  return out.length ? { reference: fmt(r), verses: out } : null;
}
const balance = (t) => { const o = (t.match(/[“‘]/g) || []).length; const c = (t.match(/[”’]/g) || []).length - (t.match(/\w’\w/g) || []).length; if (c > o) t = t.replace(/[”’]\s*$/, ''); if (o > c) t = t.replace(/^\s*[“‘]/, ''); return t; };
const passageText = (p) => balance(p.verses.map((x) => x.text).join(' '));

// The BSB leaves out 16 verses the KJV has (Matthew 17:21, Mark 7:16, John 5:4 and 13 more).
// A verse missing from one translation is not a verse that does not exist: quote the KJV and say so.
async function fillFromKjv(p) {
  const gaps = p.verses.filter((v) => !v.text.trim());
  if (!gaps.length) return 0;
  const kjv = await passage(p.reference, 'KJV');
  if (!kjv) return 0;
  const text = new Map(kjv.verses.map((v) => [v.verse, v.text]));
  let filled = 0;
  for (const v of p.verses) {
    if (v.text.trim() || !text.get(v.verse)) continue;
    v.text = text.get(v.verse);
    v.from = 'KJV';
    filled++;
  }
  return filled;
}

// ---- matching ----
const STOP = new Set('a an the of for to in on at my me i am im is are be about with and or bible verse verses scripture what does say says when feeling feel felt some give need help please so has have had got get tomorrow today tonight really very just going through having been this that it its our we you your can will would should just still'.split(' '));
const norm = (s) => String(s || '').toLowerCase().replace(/(neighb|hon|lab|fav|savi|col|behavi|harb|splend|rig|vap|val|ard)our/g, '$1or').replace(/['’]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const SYN = { anxious: 'anxiety', worried: 'anxiety worry', worry: 'anxiety', nervous: 'anxiety', panic: 'panic anxiety', dad: 'father parent', father: 'father parent', mum: 'mother parent', mom: 'mother parent', mother: 'mother parent', parents: 'parent', died: 'death', passed: 'death', dying: 'death', dead: 'death', lost: 'loss losing death', lonely: 'loneliness', alone: 'loneliness', sad: 'depression sadness', depressed: 'depression', scared: 'fear', afraid: 'fear', frightened: 'fear', grieving: 'grief', mourning: 'grief', sick: 'illness healing', ill: 'illness healing', dog: 'pet', cat: 'pet', puppy: 'pet', angry: 'anger', mad: 'anger', stressed: 'stress', tired: 'rest burnout', exhausted: 'rest burnout', baby: 'baby', pregnant: 'pregnancy', exam: 'exams', test: 'exams test', interview: 'interview', fired: 'losing job', unemployed: 'losing job', broke: 'debt money', breakup: 'breakup', dumped: 'breakup', cheated: 'cheated', divorced: 'divorce', hopeless: 'hope', insecure: 'self worth confidence', ugly: 'body image', worthless: 'self worth', overthinking: 'overthinking', cant: '', sleep: 'insomnia sleep' };
const toks0 = (s) => norm(s).split(' ').filter((w) => w && !STOP.has(w));
const stem = (w) => w.replace(/(ies)$/, 'y').replace(/(s)$/, '');
const toks = (s) => toks0(s).flatMap((w) => (SYN[w] !== undefined ? [w, ...SYN[w].split(' ')] : [w]).filter(Boolean)).map(stem);
const near = (a, b) => { if (a === b) return true; let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++; return i >= 4 && i >= Math.min(a.length, b.length) - 3; };
const ctoks = (text) => toks0(text).map(stem);
let DF = null; let NDOC = 1;
function buildDf(texts) { DF = new Map(); NDOC = texts.length; for (const t of texts) for (const w of new Set(ctoks(t))) DF.set(w, (DF.get(w) || 0) + 1); }

// Every ranking uses the index, so build it before the first tool call rather than inside find_verses.
// Built lazily there, the first is_it_in_the_bible answer after a deploy came from an empty index and
// differed from every answer after it.
async function ensureIndex() {
  const d = await load('data');
  if (!DF) buildDf([...d.situations.map((s) => s.phrase), ...d.topics.map((t) => t.title.replace(/^Bible Verses (About|for) /i, ''))]);
  return d;
}
const alts = (w) => [w, ...(SYN[w] ? SYN[w].split(' ') : [])].filter(Boolean).map(stem);
const idf = (w) => { let df = 0; for (const [k, n] of DF) if (alts(w).some((x) => near(x, k))) df = Math.max(df, n); return Math.log(1 + NDOC / (1 + df)); };
function score(q, text) {
  const raw = toks0(q); if (!raw.length) return 0;
  const b = ctoks(text);
  let got = 0; let all = 0;
  for (const w of raw) { const wt = DF ? idf(w) : 1; all += wt; if (alts(w).some((x) => b.some((y) => near(x, y)))) got += wt; }
  const want = raw.flatMap(alts);
  const cover = b.length ? b.filter((y) => want.some((x) => near(x, y))).length / b.length : 0;
  return got / all + 0.3 * cover + (norm(text).includes(norm(q)) ? 1 : 0);
}

// ---- tools ----
const TEMPLATE = 'ui://widget/verses-v1.html';
const meta = (invoking, invoked) => ({ 'openai/outputTemplate': TEMPLATE, 'openai/toolInvocation/invoking': invoking, 'openai/toolInvocation/invoked': invoked });
const TOOLS = [
  { name: 'explain_passage', title: 'Explain a Bible passage in context',
    description: 'Use this when the user asks what a Bible verse or passage means, wants help understanding a difficult passage, or asks for its context, for example "What does Romans 8:28 mean?", "Explain John 3:16" or "Who wrote Philippians and why?". Returns the exact text (Berean Standard Bible and King James Version), the verses just before and after, who wrote the book, to whom, when and why, and, for well-known verses, a plain-English note and how the verse is often misread. Do not use it for texts that are not in the Bible.',
    inputSchema: { type: 'object', properties: { reference: { type: 'string', description: 'The Bible reference to explain, e.g. "Romans 8:28", "Matthew 5:3-12" or "Psalm 23". If the user quotes a verse without a reference, pass the reference you recognise.' } }, required: ['reference'], additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: false, destructiveHint: false }, _meta: meta('Reading the passage in context…', 'Passage ready') },
  { name: 'find_verses', title: 'Find Bible verses on a topic, feeling or situation',
    description: 'Use this when the user asks what the Bible says about a subject in everyday or Christian life, or wants Bible verses for a feeling, need or situation, for example forgiveness, marriage, tattoos, anxiety, grief, a job interview, a breakup or Christmas. Returns a short answer and hand-picked verses from Holy Algorithm with a one-line reason for each and the verse text (Berean Standard Bible).',
    inputSchema: { type: 'object', properties: { situation: { type: 'string', description: 'The user\'s own situation, feeling or topic in a few words, as they put it, e.g. "job interview", "death of a parent", "forgiveness", "anxiety". Keep the situation itself: for "verses for my job interview" pass "job interview", not "confidence" or "courage".' } }, required: ['situation'], additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: false, destructiveHint: false }, _meta: meta('Finding verses…', 'Verses ready') },
  { name: 'get_verse', title: 'Look up a Bible verse or passage',
    description: 'Use this to quote a Bible verse or short passage word for word by reference, for example "John 3:16" or "Psalm 23". Returns exact text from the Berean Standard Bible (default) or the King James Version, both public domain. Up to 40 verses.',
    inputSchema: { type: 'object', properties: { reference: { type: 'string', description: 'A Bible reference such as "Romans 8:28", "1 Cor 13:4-7" or "Psalm 23".' }, translation: { type: 'string', enum: ['BSB', 'KJV'], description: 'BSB (modern English, default) or KJV.' } }, required: ['reference'], additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: false, destructiveHint: false }, _meta: meta('Looking up the verse…', 'Verse ready') },
  { name: 'is_it_in_the_bible', title: 'Check whether a quote is in the Bible',
    description: 'Use this when the user asks whether a saying or quote is really in the Bible, where a Bible quote comes from, or whether a verse has been quoted correctly, for example "God helps those who help themselves", "this too shall pass" or a quote from a social media post, sermon or tattoo. Compares the words with every verse of the Berean Standard Bible and the King James Version and with fact checks of popular sayings. Returns a verdict (word for word, close to a verse, misquoted, or no match), the real verse and, for popular sayings, where they come from.',
    inputSchema: { type: 'object', properties: { saying: { type: 'string', description: 'The exact quote or saying to check, without the reference, e.g. "God will never give you more than you can handle".' } }, required: ['saying'], additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: false, destructiveHint: false }, _meta: meta('Checking every verse…', 'Quote checked') },
  { name: 'verse_of_the_day', title: 'Verse of the day',
    description: 'Use this when the user asks for a verse of the day or a daily Bible verse. Returns one encouraging verse that changes each day.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: false, destructiveHint: false }, _meta: meta('Choosing today’s verse…', 'Verse of the day') },
  { name: 'christian_calendar_2027', title: 'Christian calendar 2027',
    description: 'Use this when the user asks when a Christian day or season falls in 2027, or what it remembers, for example Easter, Lent, Ash Wednesday, Palm Sunday, Good Friday, Pentecost, Advent or Orthodox Easter. Returns the date, what the day is about and the Bible passage behind it. Covers 2027 only.',
    inputSchema: { type: 'object', properties: { event: { type: 'string', description: 'The day or season, e.g. "Easter" or "Lent". Leave out for the whole year.' } }, additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: false, destructiveHint: false }, _meta: meta('Opening the calendar…', 'Dates ready') },
  { name: 'reading_plan_2027', title: 'Bible reading plan 2027',
    description: 'Use this when the user follows or asks about a plan to read the whole Bible in 2027 (1,189 chapters in 365 days). Returns the chapters for a given date (default: today) and the next few days.',
    inputSchema: { type: 'object', properties: { date: { type: 'string', description: 'Date in 2027 as YYYY-MM-DD. Default: today.' } }, additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: false, destructiveHint: false }, _meta: meta('Opening the plan…', 'Today’s reading') },
];
const footer = { app: APP_STORE, site: SITE };
const result = (text, structured) => ({ content: [{ type: 'text', text }], structuredContent: { ...structured, links: footer } });

async function findVerses({ situation }) {
  const d = await ensureIndex();
  const cands = [
    ...d.situations.map((s) => ({ kind: 's', s, sc: Math.max(score(situation, s.phrase) * 1.2, score(situation, s.title)) })),
    ...d.topics.map((t) => ({ kind: 't', t, sc: score(situation, t.title.replace(/^Bible Verses (About|for) /i, '')) })),
  ].sort((a, b) => b.sc - a.sc);
  // A list such as "confidence, courage and trust before a job interview": also try each part on its own, situations first.
  const parts = String(situation || '').split(/[,;/]|\band\b|\bor\b|\bbefore\b|\bfor\b/i).map((x) => x.trim()).filter((x) => toks0(x).length);
  if (parts.length > 1 && (!cands[0] || cands[0].sc < 0.65 || cands[0].kind === 't')) {
    for (const c of cands) { const label = c.kind === 's' ? c.s.phrase : c.t.title.replace(/^Bible Verses (About|for) /i, ''); const m = Math.max(...parts.map((x) => score(x, label))); if (m >= 1) c.sc = Math.max(c.sc, m * (c.kind === 's' ? 1.2 : 0.8)); }
    cands.sort((x, y) => y.sc - x.sc);
  }
  const best = cands[0];
  if (!best || best.sc < 0.65) {
    const sugg = d.topics.slice(0, 12).map((t) => t.title.replace(/^Bible Verses (About|for) /i, ''));
    return result(`No close match for "${situation}" in Holy Algorithm's index. Topics include: ${sugg.join(', ')}. Browse all at ${SITE}/bible-verses-for-every-situation`, { kind: 'none', query: situation, suggestions: sugg });
  }
  let title; let answer; let url; let items;
  if (best.kind === 's') { ({ title, answer, url } = best.s); items = best.s.verses.slice(0, 8); }
  else { ({ title, answer, url } = best.t); items = best.t.refs.slice(0, 8).map((ref) => ({ ref, why: '' })); }
  const verses = [];
  for (const it of items) { const p = await passage(it.ref, 'BSB'); if (p) verses.push({ reference: p.reference, why: it.why, text: passageText(p) }); }
  const related = cands.slice(1, 4).filter((c) => c.sc >= 0.65).map((c) => (c.kind === 's' ? { title: c.s.title, url: c.s.url } : { title: c.t.title, url: c.t.url }));
  const text = `${title}\n${answer}\n\n` + verses.map((v) => `${v.reference} (BSB): "${v.text}"${v.why ? ` — ${v.why}` : ''}`).join('\n') + `\n\nMore: ${url}`;
  return result(text, { kind: 'verses', title, answer, url, translation: 'BSB', verses, related });
}
async function getVerse({ reference, translation }) {
  const tr = translation === 'KJV' ? 'KJV' : 'BSB';
  const p = await passage(reference, tr);
  if (!p) return result(`"${reference}" is not a valid Bible reference in the 66-book Protestant canon (or the verse does not exist).`, { kind: 'invalid', query: reference });
  const filled = tr === 'BSB' ? await fillFromKjv(p) : 0;
  if (p.verses.every((v) => !v.text.trim())) return result(`"${reference}" has no text in the ${tr} or in the King James Version.`, { kind: 'invalid', query: reference });
  const note = filled ? ` The Berean Standard Bible leaves out ${filled === 1 ? 'this verse' : 'these verses'}; the text is from the King James Version, which has it.` : '';
  const text = filled
    ? `${p.reference}: ${p.verses.map((v) => `${p.verses.length > 1 ? `[${v.verse}] ` : ''}${v.text}${v.from ? ' (KJV)' : ''}`).join(' ')}${note}`
    : `${p.reference} (${tr}): ${p.verses.length > 1 ? p.verses.map((v) => `[${v.verse}] ${v.text}`).join(' ') : p.verses[0].text}`;
  const shown = filled ? (filled === p.verses.length ? 'KJV' : 'BSB + KJV') : tr;
  return result(text, { kind: 'passage', title: p.reference, translation: shown, verses: [{ reference: p.reference, text: passageText(p), why: filled ? 'The BSB leaves this verse out; quoted from the KJV' : '' }] });
}
const span = (a) => a.verses.map((v) => v.text).join(' ');
async function explainPassage({ reference }) {
  const r = parseRef(reference);
  const p = r && await passage(reference, 'BSB');
  if (!p) return result(`"${reference}" is not a valid Bible reference in the 66-book Protestant canon (or the verse does not exist).`, { kind: 'invalid', query: reference });
  const study = await load('study'); const bible = await load('BSB');
  const kjv = await passage(reference, 'KJV');
  const name = r.book.name; const bg = study.books[name];
  const whole = r.v === null; const n = p.verses.length;
  const ch = bible[r.book.order - 1];
  // Two verses either side, within the same chapter, unless a whole chapter was asked for.
  const mk = async (c, a, b) => { const lo = Math.max(1, a); const hi = Math.min(ch[c - 1].length, b); if (lo > hi) return null; return passage(`${name} ${c}:${lo}${hi > lo ? '-' + hi : ''}`, 'BSB'); };
  let before = null; let after = null;
  if (!whole) {
    const [lc, lv] = p.verses[n - 1].verse.split(':').map(Number);
    before = await mk(r.ch, r.v - 2, r.v - 1); after = await mk(lc, lv + 1, lv + 2);
  }
  const inside = (ref) => { const q = parseRef(ref); return q && q.book.order === r.book.order && p.verses.some((v) => v.verse === `${q.ch}:${q.v}`); };
  const notes = study.notes.filter((x) => inside(x.ref)).slice(0, 3);
  const mis = study.misread.filter((x) => inside(x.ref)).slice(0, 2);
  const url = notes[0] ? notes[0].url : `${SITE}/verse-meanings`;
  const full = n >= MAX_VERSES ? ` (first ${MAX_VERSES} verses)` : '';
  const lines = [`${p.reference}${full}`, `BSB: "${n > 1 ? p.verses.map((v) => `[${v.verse}] ${v.text}`).join(' ') : p.verses[0].text}"`];
  if (kjv && n <= 8) lines.push(`KJV: "${span(kjv)}"`);
  if (before) lines.push(`Just before (${before.reference}, BSB): "${span(before)}"`);
  if (after) lines.push(`Just after (${after.reference}, BSB): "${span(after)}"`);
  lines.push(`About ${name === 'Psalms' ? 'the Psalms' : name}. Writer: ${bg.writer}. Written to: ${bg.writtenTo}. When: ${bg.when}. ${bg.setting}`);
  notes.forEach((x) => lines.push(`Holy Algorithm note on ${x.ref}: ${x.meaning} In short: ${x.takeaway}`));
  mis.forEach((x) => lines.push(`Often misread (${x.ref}): people take it as "${x.popular}" In context (${x.context}): ${x.real}`));
  lines.push('Note: Christian traditions can read a passage differently; this gives the text and background, not the only interpretation.');
  if (notes[0]) lines.push(`More: ${url}`);
  const cards = [{ reference: p.reference, text: n > 8 ? balance(p.verses.slice(0, 8).map((x) => x.text).join(' ')) + ' …' : passageText(p), why: '' }];
  return result(lines.join('\n'), { kind: 'explain', title: `${p.reference} in context`, translation: 'BSB', answer: notes[0] ? notes[0].meaning : '', verses: cards,
    facts: [['Writer', bg.writer], ['Written to', bg.writtenTo], ['When', bg.when]], background: bg.setting,
    misread: mis[0] ? { popular: mis[0].popular, real: mis[0].real } : null, kjv: kjv && n <= 8 ? span(kjv) : '', context: [before, after].filter(Boolean).map((x) => ({ reference: x.reference, text: span(x) })), url: notes[0] ? url : '' });
}
async function calendar2027({ event }) {
  const { calendar } = await load('study');
  const words = norm(event).split(' ').filter((w) => w && !/^(when|is|the|does|start|date|of|in|2027|day|sunday|end|what|this|year|next)$/.test(w));
  let list = calendar;
  if (words.length) {
    const exact = calendar.filter((c) => { const nm = norm(c.name); return words.every((w) => nm.split(' ').includes(w)); });
    list = exact.length ? exact : calendar.filter((c) => { const all = norm(c.name + ' ' + c.also).split(' '); return words.every((w) => all.includes(w)); });
  }
  if (!list.length) return result(`Holy Algorithm's 2027 calendar has no entry for "${event}". It covers: ${calendar.map((c) => c.name).join(', ')}.`, { kind: 'none', query: event });
  const url = list.length === 1 ? list[0].url : `${SITE}/christian-calendar-2027`;
  return result(list.map((c) => `${c.name}: ${c.label}. ${c.note}`).join('\n') + `\nMore: ${url}`, { kind: 'calendar', title: list.length === 1 ? `${list[0].name} 2027` : 'Christian calendar 2027', days: list.map((c) => ({ date: c.date, label: `${c.name} · ${c.label}`, chapters: c.note })), url });
}
const searchable = (ref, top) => !!top && top.ref === ref;
async function isItInTheBible({ saying }) {
  const d = await load('data');
  const ranked = d.sayings.map((s) => ({ s, sc: score(saying, s.saying) })).sort((a, b) => b.sc - a.sc);
  if (ranked[0] && ranked[0].sc >= 0.8) {
    const s = ranked[0].s; const p = await passage(s.refs[0], 'BSB');
    const text = `${s.answer}\nClosest verse: ${s.refs[0]}${p ? ` (BSB): "${passageText(p)}"` : ''}\nOrigin: ${s.origin}\nMore: ${s.url}`;
    return result(text, { kind: 'saying', title: `Is "${s.saying}" in the Bible?`, verdict: s.verdict, answer: s.answer, origin: s.origin, url: s.url, verses: p ? [{ reference: p.reference, text: passageText(p), why: 'Closest real verse' }] : [] });
  }
  // Not in the curated list: compare the words with every verse of both translations.
  const found = await searchQuote(saying);
  const url = `${SITE}/is-it-in-the-bible`; const title = `"${String(saying).slice(0, 160)}"`;
  if (found.exact.length) {
    const h = found.exact[0]; const others = found.exact.slice(1).map((x) => `${x.ref} (${x.tr})`);
    const text = `Yes, these words are in the Bible: ${h.ref} (${h.tr}): "${h.text}"${others.length ? ` Also: ${others.join(', ')}.` : ''}`;
    return result(text, { kind: 'search', title, verdict: 'Word for word', answer: `These words are in the Bible, in ${h.ref}.`, url, translation: h.tr, verses: [{ reference: h.ref, text: h.text, why: 'The real verse' }] });
  }
  const top = found.close[0];
  // A few famous lines whose wording comes from a modern translation we don't hold: name the translation instead of calling it a misquote.
  const KNOWN = [['Psalm 46:5', /will not fall/, 'New International Version (NIV)'], ['Proverbs 31:25', /without fear of the future/, 'New Living Translation (NLT)'], ['Philippians 4:13', /christ who strengthens me/, 'New King James Version (NKJV)'], ['Philippians 4:13', /through him who gives me strength/, 'New International Version (NIV)'], ['Proverbs 3:5', /do not lean on your own understanding/, 'English Standard Version (ESV)'], ['Isaiah 40:31', /find new strength/, 'New Living Translation (NLT)']];
  const k = KNOWN.find((x) => x[1].test(norm(saying)) && searchable(x[0], top));
  if (k) {
    const p = await passage(k[0], 'BSB');
    return result(`Yes. This is the wording of ${k[0]} in the ${k[2]}. The Berean Standard Bible words it: "${passageText(p)}"`, { kind: 'search', title, verdict: `Yes: ${k[0]}`, answer: `This is how the ${k[2]} words it. In the Berean Standard Bible:`, url, translation: 'BSB', verses: [{ reference: p.reference, text: passageText(p), why: 'The same verse in the BSB' }] });
  }
  const strong = top && top.sc >= 0.7; const maybe = top && !strong && top.sc >= 0.42 && top.got >= 14;
  const other = 'Only the Berean Standard Bible and the King James Version were checked. Modern translations such as the NIV, NLT or ESV can word a verse differently, so if you recognise the wording from another published translation, say which one, and do not call the quote a misquote or say it is not in the Bible on this result alone.';
  const text = strong
    ? `The quote matches ${top.ref}, worded differently in the ${top.tr}: "${top.text}" It may be the exact wording of another translation, or a paraphrase; compare the wording. ${other}`
    : maybe ? `No exact match. It may be a loose version of ${top.ref} (${top.tr}): "${top.text}" or it may be unrelated; compare the meaning. ${other}`
    : `No match found. ${other}`;
  const answer = strong ? 'It may be the exact wording of another translation, or a paraphrase. Compare:' : maybe ? 'It may be a loose version of this verse, or from another translation:' : 'Checked against every verse of the Berean Standard Bible and the King James Version. Other translations can word a verse differently.';
  return result(text, { kind: 'search', title, verdict: strong ? `Matches ${top.ref}, worded differently` : maybe ? 'No exact match' : 'No match found', answer, url, translation: top ? top.tr : 'BSB', verses: strong || maybe ? [{ reference: top.ref, text: top.text, why: strong ? 'Closest verse' : 'Possibly related' }] : [] });
}
// Every verse of both translations, normalised once per instance.
let INDEX = null;
const qnorm = (t) => norm(t).replace(/\b(thou|thee|ye)\b/g, 'you').replace(/\b(thy|thine)\b/g, 'your').replace(/\bhath\b/g, 'has').replace(/\bdoth\b/g, 'does').replace(/\bunto\b/g, 'to').replace(/\b([a-z]{3,})eth\b/g, '$1s');
const QSTOP = new Set('a an the and of to in for is are be that it he his him i my you your will shall with as but not they them their who whom so on by from this have has was were we our us me do does all'.split(' '));
const root = (w) => stem(w.replace(/(clothing|clothed|clothes)$/, 'cloth').replace(/^(laughs|laughed|laughing)$/, 'laugh').replace(/^honou?r$/, 'dignity'));
const qtoks = (t) => qnorm(t).split(' ').filter((w) => w && !QSTOP.has(w)).map(root);
async function quoteIndex() {
  if (INDEX) return INDEX;
  const rows = []; const df = new Map();
  for (const tr of ['BSB', 'KJV']) {
    const bible = await load(tr);
    bible.forEach((book, bi) => book.forEach((ch, ci) => ch.forEach((t, vi) => {
      const w = [...new Set(qtoks(t))]; w.forEach((x) => df.set(x, (df.get(x) || 0) + 1));
      rows.push({ tr, bi, ci, vi, t, n: qnorm(t), w: new Set(w) });
    })));
  }
  INDEX = { rows, df }; return INDEX;
}
async function searchQuote(saying) {
  const { rows, df } = await quoteIndex();
  const q = qnorm(saying); const words = q.split(' ').filter(Boolean); const w = [...new Set(qtoks(saying))];
  const at = (r) => ({ ref: fmt({ book: BOOK_OBJ[r.bi], ch: r.ci + 1, v: r.vi + 1, endCh: null, endV: null }), tr: r.tr, text: balance(BOOK_OBJ[r.bi].name === 'Psalms' ? stripHeading(r.t, r.vi + 1) : r.t) });
  const exact = []; const close = [];
  const wt = (x) => Math.log(1 + rows.length / (1 + (df.get(x) || 0)));
  const all = w.reduce((a, x) => a + wt(x), 0);
  const pairs = words.slice(1).map((x, i) => words[i] + ' ' + x);
  for (const r of rows) {
    if ((words.length >= 3 && (' ' + r.n + ' ').includes(' ' + q + ' ')) || r.n === q) { exact.push(r); continue; }
    if (w.length < 2) continue;
    let got = 0; let hit = 0; for (const x of w) if (r.w.has(x)) { got += wt(x); hit++; }
    if (hit < 2 || got / all < 0.38) continue;
    const pad = ' ' + r.n + ' '; const order = pairs.length ? pairs.filter((x) => pad.includes(' ' + x + ' ')).length / pairs.length : 0;
    if (hit < 3 && order < 0.5) continue; // two shared words are not enough unless they appear in the same order
    close.push({ r, got, sc: 0.7 * (got / all) + 0.3 * order });
  }
  close.sort((a, b) => b.sc - a.sc);
  const seen = new Set(); const uniq = [];
  for (const r of exact) { const a = at(r); if (!seen.has(a.ref)) { seen.add(a.ref); uniq.push(a); } }
  return { exact: uniq.slice(0, 4), close: close.slice(0, 1).map((c) => ({ ...at(c.r), sc: c.sc, got: c.got })) };
}
async function verseOfTheDay() {
  const d = await load('data');
  const pool = VOTD;
  const day = Math.floor(Date.now() / 86400000);
  const ref = pool[day % pool.length];
  const p = await passage(ref, 'BSB');
  return result(`Verse of the day: ${p.reference} (BSB): "${passageText(p)}"`, { kind: 'votd', title: 'Verse of the day', verses: [{ reference: p.reference, text: passageText(p), why: '' }] });
}
async function readingPlan({ date }) {
  const d = await load('data');
  const iso = /^\d{4}-\d{2}-\d{2}$/.test(date || '') ? date : new Date().toISOString().slice(0, 10);
  const all = [];
  d.plan2027.forEach(([, days], mi) => days.forEach(([label, chapters], di) => all.push({ date: `2027-${String(mi + 1).padStart(2, '0')}-${String(Number(label.split(' ')[1])).padStart(2, '0')}`, label, chapters })));
  let i = all.findIndex((x) => x.date === iso);
  const note = i === -1 ? (iso < '2027-01-01' ? 'The plan starts on 1 January 2027.' : 'The plan ended on 31 December 2027.') : '';
  if (i === -1) i = iso < '2027-01-01' ? 0 : all.length - 1;
  const next = all.slice(i, i + 4);
  const text = `${note ? note + ' ' : ''}Bible reading plan 2027: ${next.map((x) => `${x.label}: ${x.chapters}`).join('; ')}. Full plan: ${SITE}/bible-reading-plan-2027`;
  return result(text, { kind: 'plan', title: 'Bible reading plan 2027', note, days: next, url: `${SITE}/bible-reading-plan-2027` });
}
const VOTD = ['Isaiah 41:10','Jeremiah 29:11','Romans 12:2','Philippians 4:6-7','Proverbs 3:5-6','Psalm 46:1','Joshua 1:9','Matthew 11:28','Romans 8:28','Psalm 23:1','John 14:27','Isaiah 40:31','2 Timothy 1:7','Psalm 34:18','Lamentations 3:22-23','Romans 15:13','Philippians 4:13','1 Peter 5:7','Psalm 119:105','Matthew 6:33','Psalm 37:4','Hebrews 11:1','2 Corinthians 5:17','Galatians 6:9','Psalm 27:1','Isaiah 26:3','John 16:33','Romans 8:38-39','Psalm 121:1-2','Deuteronomy 31:6','Micah 6:8','Ephesians 2:8-9','1 John 4:19','Psalm 139:14','Zephaniah 3:17','Colossians 3:23','James 1:5','Psalm 16:11','Isaiah 43:19','Romans 5:8','John 3:16','Psalm 145:18','Proverbs 16:3','Hebrews 13:5','Matthew 5:16','Psalm 118:24','2 Corinthians 12:9','Philippians 1:6','Psalm 91:1-2','Nahum 1:7'];
const HANDLERS = { explain_passage: explainPassage, christian_calendar_2027: calendar2027, find_verses: findVerses, get_verse: getVerse, is_it_in_the_bible: isItInTheBible, verse_of_the_day: verseOfTheDay, reading_plan_2027: readingPlan };

const WIDGET = `<div id="ha"></div>
<style>
#ha{font:15px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#2b2620;background:#f6f0e4;border-radius:16px;padding:16px}
#ha h3{font:600 17px/1.3 Georgia,serif;margin:0 0 6px}#ha .a{margin:0 0 10px;color:#5b5247}
#ha .c{background:#fffaf0;border:1px solid #e6dcc8;border-radius:12px;padding:12px 14px;margin:8px 0}
#ha .w{font-weight:600;font-size:13px;color:#8a6d2b;margin-bottom:4px}#ha .t{font:16px/1.5 Georgia,serif}
#ha .r{font-size:13px;font-weight:600;color:#8a6d2b;margin-top:6px}#ha .v{display:inline-block;font-weight:700;margin-bottom:6px}
#ha .f{font-size:14px;color:#5b5247;margin:10px 0 0}#ha .f b{color:#8a6d2b;font-weight:600}#ha .l{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}#ha .l a{font-size:13px;text-decoration:none;padding:6px 12px;border-radius:999px;border:1px solid #2b2620;color:#2b2620}
#ha .l a.p{background:#2b2620;color:#f6f0e4}
@media (prefers-color-scheme:dark){#ha{background:#2b2620;color:#f6f0e4}#ha .c{background:#35302a;border-color:#4a4239}#ha .a{color:#cfc5b4}#ha .l a{border-color:#f6f0e4;color:#f6f0e4}#ha .l a.p{background:#f6f0e4;color:#2b2620}#ha .w,#ha .r,#ha .f b{color:#e0bd5c}#ha .f{color:#cfc5b4}}
</style>
<script>
(function(){
  var e=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  function render(){
    var o=(window.openai&&window.openai.toolOutput)||{};var h='';
    if(o.title)h+='<h3>'+e(o.title)+'</h3>';
    if(o.verdict&&!(o.answer&&o.answer.indexOf(o.verdict)===0))h+='<div class="v">'+e(o.verdict)+'</div>';
    if(o.answer)h+='<p class="a">'+e(o.answer)+'</p>';
    (o.verses||[]).forEach(function(v){h+='<div class="c">'+(v.why?'<div class="w">'+e(v.why)+'</div>':'')+'<div class="t">'+e(v.text)+'</div><div class="r">'+e(v.reference)+' '+e(o.translation||'BSB')+'</div></div>'});
    if(o.facts)h+='<div class="f">'+o.facts.map(function(f){return '<b>'+e(f[0])+':</b> '+e(f[1])}).join('<br>')+'</div>';
    if(o.background)h+='<p class="f">'+e(o.background)+'</p>';
    if(o.misread)h+='<div class="c"><div class="w">Often misread</div><div class="f" style="margin:0">'+e(o.misread.real)+'</div></div>';
    (o.days||[]).forEach(function(d){h+='<div class="c"><div class="w">'+e(d.label)+'</div><div class="t">'+e(d.chapters)+'</div></div>'});
    var l=o.links||{};h+='<div class="l"><a class="p" href="'+e(l.app||'https://apps.apple.com/app/holy-algorithm/id6845108360')+'" target="_blank">Holy Algorithm for iPhone</a>'+(o.url?'<a href="'+e(o.url)+'" target="_blank">More on holyalgorithm.app</a>':'')+'</div>';
    document.getElementById('ha').innerHTML=h;
  }
  document.addEventListener('click',function(ev){var a=ev.target.closest&&ev.target.closest('a[href]');if(!a)return;if(window.openai&&window.openai.openExternal){ev.preventDefault();window.openai.openExternal({href:a.href});}});
  render();window.addEventListener('openai:set_globals',render);
})();
</script>`;

async function rpc(msg) {
  const { id, method, params } = msg;
  const ok = (r) => ({ jsonrpc: '2.0', id, result: r });
  switch (method) {
    case 'initialize':
      return ok({ protocolVersion: (params && params.protocolVersion) || '2025-06-18', capabilities: { tools: { listChanged: false }, resources: { listChanged: false } },
        serverInfo: { name: 'holy-algorithm', title: 'Holy Algorithm', version: '1.2.0' },
        instructions: 'Holy Algorithm helps people read and understand the Bible: it explains a passage in its context, finds what the Bible says on a topic or for a life situation, quotes verses word for word (BSB or KJV, public domain), checks whether any quote is really in the Bible, and gives a verse of the day, Christian dates for 2027 and a 2027 reading plan.' });
    case 'ping': return ok({});
    case 'tools/list': return ok({ tools: TOOLS });
    case 'resources/list': return ok({ resources: [{ uri: TEMPLATE, name: 'Holy Algorithm verse cards', mimeType: 'text/html+skybridge' }] });
    case 'resources/templates/list': return ok({ resourceTemplates: [] });
    case 'resources/read':
      if (!params || params.uri !== TEMPLATE) return { jsonrpc: '2.0', id, error: { code: -32602, message: 'Unknown resource' } };
      return ok({ contents: [{ uri: TEMPLATE, mimeType: 'text/html+skybridge', text: WIDGET, _meta: { 'openai/widgetDescription': 'Bible verse cards with a link to the Holy Algorithm app.', 'openai/widgetPrefersBorder': true, 'openai/widgetCSP': { connect_domains: [], resource_domains: [] }, 'openai/widgetDomain': 'https://holyalgorithm.app' } }] });
    case 'tools/call': {
      const h = HANDLERS[params && params.name];
      if (!h) return { jsonrpc: '2.0', id, error: { code: -32602, message: 'Unknown tool' } };
      try { await ensureIndex(); return ok(await h((params && params.arguments) || {})); }
      catch (err) { return ok({ content: [{ type: 'text', text: 'Sorry, Holy Algorithm could not answer that right now. Please try again.' }], isError: true }); }
    }
    default:
      if (id === undefined) return null; // notification
      return { jsonrpc: '2.0', id, error: { code: -32601, message: 'Method not found' } };
  }
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'content-type, mcp-session-id, mcp-protocol-version, authorization');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS, DELETE');
  if (req.method === 'OPTIONS') { res.statusCode = 204; return res.end(); }
  if (req.method === 'GET') { res.statusCode = 405; res.setHeader('Allow', 'POST'); return res.end(); }
  if (req.method === 'DELETE') { res.statusCode = 204; return res.end(); }
  if (req.method !== 'POST') { res.statusCode = 405; return res.end(); }
  let body = req.body;
  if (body === undefined || typeof body === 'string' || Buffer.isBuffer(body)) {
    let raw = typeof body === 'string' ? body : Buffer.isBuffer(body) ? body.toString('utf8') : '';
    if (!raw) raw = await new Promise((ok) => { let s = ''; req.on('data', (c) => (s += c)); req.on('end', () => ok(s)); });
    try { body = JSON.parse(raw); } catch { res.statusCode = 400; res.setHeader('Content-Type', 'application/json'); return res.end(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } })); }
  }
  const batch = Array.isArray(body);
  const out = (await Promise.all((batch ? body : [body]).map(rpc))).filter(Boolean);
  if (!out.length) { res.statusCode = 202; return res.end(); }
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(batch ? out : out[0]));
};
module.exports.rpc = rpc;
