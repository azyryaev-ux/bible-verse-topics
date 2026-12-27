'use strict';

const { BOOKS, findBook } = require('./books');
const VERSE_COUNTS = require('./verse-counts');
const TOPICS = require('../data/topics.json');
const MEANINGS = require('../data/meanings.json');

// Matches "John 3:16", "1 Cor 13:4-7", "Ps 23", "jn3v16", "Romans 8:38-9:1", "2 Tim. 3.16".
const REF_RE = /^\s*((?:[1-3]|i{1,3}|1st|2nd|3rd|first|second|third)?\s*[a-z][a-z.\s]*?)\s*(\d+)(?:\s*(?::|\.|v|vv|\s)\s*(\d+))?(?:\s*[-–—]\s*(\d+)(?:\s*(?::|\.)\s*(\d+))?)?\s*$/i;

/**
 * Parse a Bible reference into a structured object, or return null.
 * Ranges keep both ends: { chapter, verse, endChapter, endVerse }.
 */
function parseReference(input) {
  if (typeof input !== 'string') return null;
  const m = input.trim().match(REF_RE);
  if (!m) return null;
  const book = findBook(m[1]);
  if (!book) return null;
  const chapter = Number(m[2]);
  const verse = m[3] ? Number(m[3]) : null;
  let endChapter = null;
  let endVerse = null;
  if (m[4]) {
    if (m[5]) { endChapter = Number(m[4]); endVerse = Number(m[5]); }
    else if (verse !== null) { endChapter = chapter; endVerse = Number(m[4]); }
    else { endChapter = Number(m[4]); }
  }
  // One-chapter books: "Jude 3" means verse 3.
  let ch = chapter, v = verse;
  if (book.chapters === 1 && verse === null && !m[4]) { ch = 1; v = chapter; }
  if (ch < 1 || ch > book.chapters) return null;
  if (endChapter !== null && (endChapter < ch || endChapter > book.chapters)) return null;
  if (endChapter === ch && endVerse !== null && v !== null && endVerse < v) return null;
  return {
    book: book.name,
    osisBook: book.osis,
    bookNumber: book.order,
    chapter: ch,
    verse: v,
    endChapter,
    endVerse,
  };
}

/** Format a parsed reference back to text, e.g. "1 Corinthians 13:4-7". */
function formatReference(ref, { singularPsalm = true } = {}) {
  if (!ref) return null;
  let name = ref.book;
  if (name === 'Psalms' && singularPsalm && (ref.endChapter === null || ref.endChapter === ref.chapter)) name = 'Psalm';
  let s = `${name} ${ref.chapter}`;
  if (ref.verse !== null) s += `:${ref.verse}`;
  if (ref.endChapter !== null) {
    if (ref.endChapter === ref.chapter && ref.endVerse !== null) s += `-${ref.endVerse}`;
    else s += `-${ref.endChapter}` + (ref.endVerse !== null ? `:${ref.endVerse}` : '');
  }
  return s;
}

/** Normalise any reference string, e.g. "jn 3v16" -> "John 3:16". Returns null if it can't be read. */
function normalizeReference(input) {
  return formatReference(parseReference(input));
}

/** OSIS id, e.g. "John.3.16" or "1Cor.13.4-1Cor.13.7". */
function toOsis(input) {
  const r = typeof input === 'string' ? parseReference(input) : input;
  if (!r) return null;
  const start = [r.osisBook, r.chapter, r.verse].filter((x) => x !== null).join('.');
  if (r.endChapter === null) return start;
  const end = [r.osisBook, r.endChapter, r.endVerse].filter((x) => x !== null).join('.');
  return `${start}-${end}`;
}

/**
 * True if every chapter and verse a reference names exists, e.g. "John 3:16" but not "John 3:99".
 * Takes a string or a parsed reference. Uses standard English (KJV) verse numbers.
 */
function verseExists(input) {
  const r = typeof input === 'string' ? parseReference(input) : input;
  if (!r) return false;
  const chapters = VERSE_COUNTS[r.bookNumber - 1];
  const ok = (chapter, verse) => verse === null || (verse >= 1 && verse <= chapters[chapter - 1]);
  return ok(r.chapter, r.verse) && (r.endChapter === null || ok(r.endChapter, r.endVerse));
}

const keyOf = (ref) => normalizeReference(ref);
const BY_SLUG = new Map(TOPICS.map((t) => [t.slug, t]));
const BY_REF = new Map();
for (const t of TOPICS) for (const r of t.references) {
  const k = keyOf(r);
  if (!BY_REF.has(k)) BY_REF.set(k, []);
  BY_REF.get(k).push(t.slug);
}
const MEANING_BY_REF = new Map(MEANINGS.map((m) => [keyOf(m.reference), m]));

/** All topics: [{ slug, topic, question, answer, references, url }]. */
function topics() {
  return TOPICS.map((t) => ({ ...t, references: [...t.references] }));
}

const slugify = (s) => String(s).toLowerCase().trim().replace(/^bible verses about\s+/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** One topic by slug or name ("anxiety", "Trusting God"), or null. */
function topic(nameOrSlug) {
  const t = BY_SLUG.get(slugify(nameOrSlug));
  return t ? { ...t, references: [...t.references] } : null;
}

/** Verse references for a topic, in curated order. */
function versesFor(nameOrSlug) {
  const t = BY_SLUG.get(slugify(nameOrSlug));
  return t ? [...t.references] : [];
}

/** Topic slugs that list a reference (exact match after normalising). */
function topicsFor(reference) {
  return [...(BY_REF.get(keyOf(reference)) || [])];
}

/** Short plain-English note on a verse, or null. */
function meaning(reference) {
  const m = MEANING_BY_REF.get(keyOf(reference));
  return m ? { ...m } : null;
}

module.exports = {
  parseReference,
  formatReference,
  normalizeReference,
  toOsis,
  verseExists,
  topics,
  topic,
  versesFor,
  topicsFor,
  meaning,
  books: () => BOOKS.map(([name, osis, chapters], i) => ({ name, osis, chapters, order: i + 1 })),
  SOURCE: {
    name: 'Holy Algorithm Bible Topic Index',
    url: 'https://holyalgorithm.app/data',
    doi: '10.5281/zenodo.25138091',
    license: 'CC-BY-4.0',
  },
};
