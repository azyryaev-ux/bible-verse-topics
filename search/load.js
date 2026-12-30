'use strict';
// Loads the search with the data in this repo. For Node; the page loads the same files itself.
const bible = require('../src');
const { createSearch } = require('./engine');

const parseReference = (s) => bible.parseReference(s);
parseReference.books = bible.books();

function curatedSituations(app) {
  const own = new Set(bible.topics().map((t) => t.topic.toLowerCase()));
  const more = app.topics.map((t) => ({ kind: 'theme', phrase: t.title.replace(/^Bible Verses (About|for) /i, ''), answer: t.answer, refs: t.refs }))
    .filter((t) => !own.has(t.phrase.toLowerCase()));
  return [...more, ...app.situations.map((s) => ({ phrase: s.phrase, answer: s.answer, refs: s.verses.map((v) => v.ref) }))];
}

function load({ strongs = true, curated = true } = {}) {
  return createSearch({
    bsb: require('../app/bsb.json'), kjv: require('../app/kjv.json'),
    lexicon: strongs ? require('./data/lexicon.json') : null, verseWords: strongs ? require('./data/verse-words.json') : null,
    topics: curated ? bible.topics() : [], situations: curated ? curatedSituations(require('../app/app-data.json')) : [],
    synonyms: require('./synonyms.json'), parseReference,
  });
}
module.exports = { load, parseReference, curatedSituations };
