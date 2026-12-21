import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {pairPacket, readPair, pairLink, pairFromLink} from '../public/farol4/pairing.mjs';
import {packetsFrom} from '../public/farol4/scan-decode.mjs';

const require = createRequire(import.meta.url);
const qrcode = require('../public/farol4/vendor/qrcode.js');
const p = {url: 'https://abcdefghijklmnopqrst.supabase.co', code: 'a'.repeat(64), file: 'b'.repeat(64) + ':880'};
const base = 'https://eduardomoraesritter.github.io/farol4/';

test('the pairing link opens the site and carries the same pairing data', () => {
  const link = pairLink(base, p);
  assert.ok(link.startsWith(base + '#p='));
  assert.match(link.slice(base.length), /^#p=[A-Za-z0-9_-]+$/, 'only URL-safe characters after the #');
  assert.deepEqual(readPair(pairFromLink(link)), p);
});

test('the pairing link also works from a local test address and with index.html', () => {
  for (const b of ['http://localhost:4322/farol4/', 'https://example.org/farol4/index.html'])
    assert.deepEqual(readPair(pairFromLink(pairLink(b, p))), p);
});

test('links without valid pairing data are refused', () => {
  assert.equal(pairFromLink(base), null);
  assert.equal(pairFromLink(base + '#p='), null);
  assert.equal(pairFromLink(base + '#p=not-valid-data-at-all-1234567890'), null);
  assert.equal(pairFromLink(pairLink(base, {...p, code: '1234'})), null);
  assert.equal(pairFromLink(pairLink(base, {...p, url: 'https://untrusted.example'})), null);
  assert.equal(pairFromLink('javascript:alert(1)#p=' + 'A'.repeat(40)), null);
  assert.equal(pairFromLink(pairPacket(p)), null, 'the old text format is not a link');
  assert.equal(pairFromLink(null), null);
});

test('the scanner turns a pairing link into a pairing packet and keeps the old format', () => {
  const out = packetsFrom([{text: pairLink(base, p)}, {text: pairPacket(p)}, {text: 'https://example.org/'}]);
  assert.equal(out.length, 2);
  for (const o of out) assert.deepEqual(readPair(o.data), p);
});

test('the QR with the link stays small', () => {
  const modules = (s) => { const q = qrcode(0, 'M'); q.addData(s); q.make(); return q.getModuleCount(); };
  assert.ok(modules(pairLink(base, p)) <= modules(pairPacket(p)) + 8, 'at most 2 QR versions larger');
});

test('the pairing link accepts the 1156-byte blocks of correction L', () => {
  const l = {...p, file: 'b'.repeat(64) + ':1156'};
  assert.deepEqual(readPair(pairFromLink(pairLink(base, l))), l);
  assert.equal(readPair(pairFromLink(pairLink(base, {...p, file: 'b'.repeat(64) + ':1157'}))), null);
});
