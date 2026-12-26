'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const b = require('../src');

const cases = {
  'John 3:16': 'John 3:16', 'jn 3v16': 'John 3:16', 'Jn3:16': 'John 3:16', 'john 3 16': 'John 3:16',
  '1 Cor 13:4-7': '1 Corinthians 13:4-7', 'I Corinthians 13:4': '1 Corinthians 13:4', '1st Cor. 13': '1 Corinthians 13',
  'First John 4:8': '1 John 4:8', 'Ps 23': 'Psalm 23', 'Psalms 23:1': 'Psalm 23:1', 'psa 119.105': 'Psalm 119:105',
  'Rom 8:38-9:1': 'Romans 8:38-9:1', 'Jude 3': 'Jude 1:3', 'Phil 4:13': 'Philippians 4:13', 'Php 4:6-7': 'Philippians 4:6-7',
  'Song of Songs 2:4': 'Song of Solomon 2:4', 'Rev 21:4': 'Revelation 21:4', '2 Tim. 3.16': '2 Timothy 3:16',
  'Matt 6:14–15': 'Matthew 6:14-15', 'Gen 1-3': 'Genesis 1-3', 'III John 2': '3 John 1:2',
  'Jude 24-25': 'Jude 1:24-25', 'Philemon 4-7': 'Philemon 1:4-7', '3 John 2-4': '3 John 1:2-4',
};
test('normalizeReference', () => {
  for (const [i, o] of Object.entries(cases)) assert.equal(b.normalizeReference(i), o, i);
});
test('rejects bad input', () => {
  for (const s of ['Hezekiah 3:16', 'John 22:1', 'John 3:16-10', '', 'hello', 'Jude 2:1', 'Jude 25-24', null]) assert.equal(b.parseReference(s), null, String(s));
});
test('osis', () => {
  assert.equal(b.toOsis('1 Cor 13:4-7'), '1Cor.13.4-1Cor.13.7');
  assert.equal(b.toOsis('Ps 23'), 'Ps.23');
});
test('topics', () => {
  assert.equal(b.topics().length, 29);
  assert.equal(b.versesFor('forgiveness')[0], 'Ephesians 4:32');
  assert.ok(b.versesFor('Trusting God').length > 0);
  assert.ok(b.topicsFor('eph 4:32').includes('forgiveness'));
  assert.equal(b.topic('nope'), null);
  assert.ok(b.meaning('jn 3:16').takeaway.length > 0);
  const total = b.topics().reduce((n, t) => n + t.references.length, 0);
  assert.equal(total, 510);
  for (const t of b.topics()) for (const r of t.references) assert.ok(b.parseReference(r), r);
  assert.equal(b.books().length, 66);
});
test('get_verse reads a verse range in a one-chapter book', async () => {
  const { rpc } = require('../app/server/api/mcp');
  const { readFileSync } = require('node:fs');
  const originalFetch = global.fetch;
  global.fetch = async () => ({ ok: true, arrayBuffer: async () => readFileSync(require.resolve('../app/bsb.json')) });
  try {
    const params = { name: 'get_verse', arguments: { reference: 'Jude 24-25' } };
    const { result } = await rpc({ jsonrpc: '2.0', id: 1, method: 'tools/call', params });
    assert.equal(result.structuredContent.kind, 'passage');
    assert.equal(result.structuredContent.title, 'Jude 1:24-25');
    assert.match(result.content[0].text, /\[1:24\].*\[1:25\]/);
  } finally {
    global.fetch = originalFetch;
  }
});
