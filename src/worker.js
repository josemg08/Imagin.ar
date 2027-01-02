// Routes /api/* and serves everything else from public/.
// shortcut: no per-visitor rate limit; abuse can only use up the free daily AI quota. Add one if that happens.
import { parseLead, buildEmail } from './lead.js';
import { answer } from './chat.js';

const MAX_BODY = 8000;
const json = (data, status = 200) => Response.json(data, { status, headers: { 'cache-control': 'no-store' } });

async function human(token, env, request) {
  if (!env.TURNSTILE_SECRET) return true;
  if (typeof token !== 'string' || !token) return false;
  try {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token, remoteip: request.headers.get('cf-connecting-ip') || '' })
    });
    return (await response.json()).success === true;
  } catch (error) {
    console.error('challenge not checked:', error.message); // the form then offers plain email
    return false;
  }
}

async function sendLead(body, env, request) {
  const { ok, lead } = parseLead(body);
  if (!ok) return json({ error: 'invalid' }, 400);
  if (!await human(body.token, env, request)) return json({ error: 'challenge' }, 403);
  try {
    if (!env.LEAD_TO) throw new Error('LEAD_TO is not set');
    await env.EMAIL.send(buildEmail(lead, env.LEAD_TO));
    return json({ ok: true });
  } catch (error) {
    console.error('lead not sent:', error.message);
    return json({ error: 'unsent' }, 502);
  }
}

async function chat(body, env) {
  const result = await answer(body, env);
  return result ? json(result) : json({ error: 'invalid' }, 400);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    if (url.pathname === '/api/config') return json({ turnstile: env.TURNSTILE_SITE_KEY || '' });
    const route = { '/api/chat': chat, '/api/lead': sendLead }[url.pathname];
    if (!route) return json({ error: 'not found' }, 404);
    if (request.method !== 'POST') return json({ error: 'method' }, 405);
    const origin = request.headers.get('origin');
    if (origin && origin !== url.origin) return json({ error: 'origin' }, 403);
    const raw = await request.text();
    if (raw.length > MAX_BODY) return json({ error: 'too large' }, 413);
    let body;
    try { body = JSON.parse(raw); } catch { return json({ error: 'invalid' }, 400); }
    return route(body, env, request);
  }
};
