// Runs the verse search. build.js puts the library and engine above this, as `modules`.
function startVerseSearch(post) {
  const { createSearch } = modules['./engine'];
  const bible = modules['./index'];
  const parseReference = (s) => bible.parseReference(s); parseReference.books = bible.books();
  const get = async (f) => { const r = await fetch(f); if (!r.ok) throw new Error(`${f}: ${r.status}`); return r.json(); };
  let search = null;
  (async () => {
    // Read the Strong's files alongside the text, but show English results as soon as the text is ready.
    const extra = Promise.all([get('lexicon.json'), get('verse-words.json')]).catch(() => null);
    let base;
    try { const [bsb, kjv] = await Promise.all([get('bsb.json'), get('kjv.json')]); base = { bsb, kjv, topics: bible.topics(), situations: SITUATIONS, synonyms: SYNONYMS, parseReference }; search = createSearch(base); } catch (e) { post({ type: 'failed' }); return; }
    post({ type: 'ready', strongs: 'loading' });
    const e = await extra;
    let strongs = false;
    try { if (e) { search = createSearch({ ...base, lexicon: e[0], verseWords: e[1] }); strongs = true; } } catch (err) { console.error(err); }
    post({ type: 'ready', strongs });
  })();
  return (m) => {
    let result = null;
    try { result = m.type === 'search' ? search.search(m.text, m) : m.type === 'words' ? search.originalWords(m.verse) : search.versesWith(m.key, m); } catch (e) { console.error(e); }
    post({ id: m.id, result }); // null tells the page that this request failed
  };
}
self.startVerseSearch = startVerseSearch;
if (typeof document === 'undefined') { const handle = startVerseSearch((m) => self.postMessage(m)); self.onmessage = (e) => handle(e.data); }
