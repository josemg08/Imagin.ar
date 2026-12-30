import test from 'node:test';
import assert from 'node:assert/strict';
import { parseLead, buildEmail } from '../src/lead.js';

const good = { name: 'Ana', contact: 'ana@example.com', message: 'Cargar pedidos a mano', lang: 'es' };

test('accepts a complete request', () => assert.equal(parseLead(good).ok, true));
test('accepts a phone number as contact', () => assert.equal(parseLead({ ...good, contact: '+595 981 123456' }).ok, true));
test('rejects missing or unusable contact', () => {
  for (const contact of ['', 'hola', '12']) assert.equal(parseLead({ ...good, contact }).ok, false, contact);
});
test('rejects a filled honeypot', () => assert.equal(parseLead({ ...good, website: 'spam' }).ok, false));
test('rejects non-strings and nulls', () => {
  for (const body of [null, 'x', { ...good, name: 5 }]) assert.equal(parseLead(body).ok, false);
});
test('newlines cannot reach the subject', () => {
  const { lead } = parseLead({ ...good, name: 'Ana\r\nBcc: x@y.z' });
  assert.doesNotMatch(buildEmail(lead, 'to@example.com').subject, /[\r\n]/);
});
test('reply-to is set only for an email contact', () => {
  assert.equal(buildEmail(parseLead(good).lead, 't@e.com').replyTo, 'ana@example.com');
  assert.equal(buildEmail(parseLead({ ...good, contact: '0981123456' }).lead, 't@e.com').replyTo, undefined);
});
