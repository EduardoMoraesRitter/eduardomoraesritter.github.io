import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../public/gemini-cx-demo/history.js', import.meta.url), 'utf8');
const sandbox = vm.createContext({});
vm.runInContext(source, sandbox);
const { create } = sandbox.GecxHistory;

function memory(limit = Infinity) {
  const data = new Map();
  return {
    getItem: k => data.get(k) ?? null,
    setItem: (k, v) => { if (v.length > limit) throw new Error('QuotaExceededError'); data.set(k, v); },
    removeItem: k => data.delete(k),
  };
}
function clock() { let time = 1000; return { now: () => time, pass: ms => { time += ms; } }; }
const texts = session => Array.from(session.messages, m => m.role + ':' + m.text);

test('a conversa continua lá depois de recarregar a página', () => {
  const storage = memory();
  const first = create(storage);
  first.add('user', 'Olá', 'chat'); first.add('agent', 'Olá, Service Desk', 'chat');
  const [session] = create(storage).list();
  assert.deepEqual(texts(session), ['user:Olá', 'agent:Olá, Service Desk']);
});

test('begin separa as sessões e a mais nova vem primeiro', () => {
  const c = clock(), h = create(memory(), c);
  h.add('user', 'um', 'chat'); h.begin(); c.pass(10); h.add('user', 'dois', 'voice');
  assert.deepEqual(Array.from(h.list(), s => s.messages[0].text), ['dois', 'um']);
});

test('chat repetido não é juntado', () => {
  const h = create(memory());
  h.add('user', 'sim', 'chat'); h.add('user', 'sim', 'chat');
  assert.equal(h.list()[0].messages.length, 2);
});

test('voz: versões da mesma fala viram uma só, falas diferentes não', () => {
  const c = clock(), h = create(memory(), c);
  h.add('user', 'quero', 'voice'); c.pass(300); h.add('user', 'quero ver os tickets', 'voice');
  h.add('agent', 'Muito', 'voice'); h.add('agent', 'Muito bem.', 'voice');
  c.pass(100); h.add('user', 'Quero ver os tickets.', 'voice');
  c.pass(5000); h.add('user', 'dez mil e um', 'voice');
  c.pass(5000); h.add('user', 'Ana', 'voice');
  assert.deepEqual(texts(h.list()[0]), ['user:Quero ver os tickets.', 'agent:Muito bem.', 'user:dez mil e um', 'user:Ana']);
});

test('guarda no máximo 20 conversas', () => {
  const c = clock(), h = create(memory(), c);
  for (let i = 0; i < 25; i++) { h.begin(); c.pass(1); h.add('user', 'c' + i, 'chat'); }
  assert.equal(h.list().length, 20); assert.equal(h.list()[0].messages[0].text, 'c24');
});

test('sem espaço, descarta a conversa mais antiga', () => {
  const c = clock(), h = create(memory(400), c);
  for (let i = 0; i < 10; i++) { h.begin(); c.pass(1); h.add('user', 'conversa ' + i, 'chat'); }
  assert.ok(h.list().length > 0 && h.list().length < 10);
  assert.equal(h.list()[0].messages[0].text, 'conversa 9');
});

test('duas abas não apagam a conversa uma da outra', () => {
  const storage = memory(), a = create(storage), b = create(storage);
  a.add('user', 'aba A', 'chat'); b.add('user', 'aba B', 'chat'); a.add('agent', 'resposta', 'chat');
  assert.equal(a.list().length, 2);
});

test('apagar limpa tudo; armazenamento bloqueado ou estragado não quebra', () => {
  const storage = memory(), h = create(storage);
  h.add('user', 'x', 'chat'); h.clear(); assert.equal(h.list().length, 0);
  storage.setItem('gecx-history-v1', '{estragado'); assert.equal(h.list().length, 0);
  const blocked = create(null); blocked.add('user', 'x', 'chat');
  assert.equal(blocked.available, false); assert.equal(blocked.list().length, 0);
});

test('currentId aponta a conversa em andamento', () => {
  const h = create(memory());
  assert.equal(h.currentId, null);
  h.add('user', 'x', 'chat'); assert.equal(h.currentId, h.list()[0].id);
  h.begin(); assert.equal(h.currentId, null);
});

test('messages traz a conversa atual, mesmo sem armazenamento', () => {
  for (const storage of [memory(), null]) {
    const h = create(storage);
    assert.equal(h.messages.length, 0);
    h.add('user', 'quero ver', 'voice'); h.add('user', 'quero ver os tickets', 'voice'); h.add('agent', 'Qual é o seu número?', 'voice');
    assert.deepEqual(texts(h), ['user:quero ver os tickets', 'agent:Qual é o seu número?']);
    h.begin(); assert.equal(h.messages.length, 0);
  }
});
