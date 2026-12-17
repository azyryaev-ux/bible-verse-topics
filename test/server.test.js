'use strict';
// Runs the ChatGPT app's tools against the files in app/, without the network.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

global.fetch = async (url) => ({
  ok: true,
  arrayBuffer: async () => fs.readFileSync(path.join(__dirname, '../app', path.posix.basename(new URL(url).pathname))),
});
const { rpc } = require('../app/server/api/mcp');
const SAYINGS = require('../app/app-data.json').sayings;

const call = async (name, args) => {
  const r = await rpc({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } });
  assert.ok(!r.result.isError, JSON.stringify(args));
  return r.result.structuredContent;
};
const check = (saying) => call('is_it_in_the_bible', { saying });

test('a real verse is not answered with the fact check of another saying', async () => {
  const cases = {
    'For God so loved the world': 'John 3:16', 'I am the way': 'John 14:6', 'God is love': '1 John 4:8',
    'your God will be my God': 'Ruth 1:16', 'The love of money is the root of all evil': '1 Timothy 6:10',
  };
  // find_verses sets word weights that the matching also uses, so check before and after it has run.
  for (const warm of [false, true]) {
    if (warm) await call('find_verses', { situation: 'anxiety' });
    for (const [saying, ref] of Object.entries(cases)) {
      const r = await check(saying);
      assert.equal(r.verdict, 'Found word for word', saying);
      assert.ok(r.answer.includes(ref), `${saying}: ${r.answer}`);
    }
  }
});
test('short quotes are searched too', async () => {
  assert.ok((await check('Jesus wept')).answer.includes('John 11:35'));
  assert.ok((await check('Fear not')).answer.includes('Genesis 15:1'));
});
test('only whole words count as a match', async () => {
  for (const s of ['Jesus wep', 'karma', '']) assert.equal((await check(s)).verdict, 'Not found word for word', s);
});
test('every curated saying still gets its own fact check', async () => {
  for (const s of SAYINGS) {
    const r = await check(s.saying);
    assert.equal(r.kind, 'saying', s.saying);
    assert.equal(r.url, s.url, s.saying);
  }
  // Part of a curated saying keeps the fact check too, because the answer covers it.
  assert.ok((await check('Judge not')).title.includes('Judge not, that ye be not judged'));
  assert.ok((await check('An eye for an eye')).answer.includes('Exodus 21:24'));
});
