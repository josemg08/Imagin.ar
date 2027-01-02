import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.js';

const post = (path, body, headers = {}) => new Request('https://imagin.ar' + path, { method: 'POST', body: JSON.stringify(body), headers });
const lead = { name: 'Ana', contact: 'ana@example.com', message: 'Cargar pedidos a mano', lang: 'es' };
const env = (sent = []) => ({ LEAD_TO: 'owner@example.com', EMAIL: { send: async m => sent.push(m) }, ASSETS: { fetch: async () => new Response('asset') } });

test('sends the lead to the secret address', async () => {
  const sent = [];
  const r = await worker.fetch(post('/api/lead', lead), env(sent));
  assert.equal(r.status, 200);
  assert.equal(sent[0].to, 'owner@example.com');
});
test('never reports success when the email fails', async () => {
  const r = await worker.fetch(post('/api/lead', lead), { ...env(), EMAIL: { send: async () => { throw new Error('no'); } } });
  assert.equal(r.status, 502);
});
test('never reports success when the address is not configured', async () => {
  const r = await worker.fetch(post('/api/lead', lead), { ...env(), LEAD_TO: undefined });
  assert.equal(r.status, 502);
});
test('refuses other origins, big bodies and bad JSON', async () => {
  assert.equal((await worker.fetch(post('/api/lead', lead, { origin: 'https://evil.example' }), env())).status, 403);
  assert.equal((await worker.fetch(post('/api/lead', { ...lead, message: 'x'.repeat(20000) }), env())).status, 413);
  assert.equal((await worker.fetch(new Request('https://imagin.ar/api/lead', { method: 'POST', body: '{' }), env())).status, 400);
});
test('requires a Turnstile token once a secret is set', async () => {
  const r = await worker.fetch(post('/api/lead', lead), { ...env(), TURNSTILE_SECRET: 's' });
  assert.equal(r.status, 403);
});
test('refuses the lead when Turnstile cannot be reached', async () => {
  const real = globalThis.fetch;
  globalThis.fetch = async () => { throw new Error('down'); };
  try {
    const r = await worker.fetch(post('/api/lead', { ...lead, token: 't' }), { ...env(), TURNSTILE_SECRET: 's' });
    assert.equal(r.status, 403);
  } finally { globalThis.fetch = real; }
});
test('everything else is a static asset', async () => {
  assert.equal(await (await worker.fetch(new Request('https://imagin.ar/'), env())).text(), 'asset');
});
