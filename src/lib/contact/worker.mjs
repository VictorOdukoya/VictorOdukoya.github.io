// Cloudflare Pages advanced-mode entry. This file is copied into each build.
const recipients = {
  'victorodukoya.com': 'support@victorodukoya.com',
  'www.victorodukoya.com': 'support@victorodukoya.com',
  'pairjourney.com': 'support@pairjourney.com',
  'www.pairjourney.com': 'support@pairjourney.com',
};
const MAX_BYTES = 16_384;
const json = (body, status = 200) => Response.json(body, { status, headers: {
  'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff',
} });
const validEmail = value => /^[^\s<>,;@]+@[^\s<>,;@]+\.[^\s<>,;@]+$/u.test(value) && value.length <= 254;
const configured = env => Boolean(env.CONTACT_TURNSTILE_SITE_KEY && env.CONTACT_TURNSTILE_SECRET && env.CONTACT_RESEND_API_KEY && env.CONTACT_FROM);

async function readJson(request) {
  const length = request.headers.get('Content-Length');
  if (length && Number(length) > MAX_BYTES) return null;
  if (!request.body) return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let bytes = 0;
  let text = '';
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_BYTES) { await reader.cancel(); return null; }
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
    const parsed = JSON.parse(text);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
  } catch { return null; }
}

/** Dependencies can be replaced in tests; no effects before validation succeeds. */
export async function handleContact(request, env, fetcher = fetch) {
  const url = new URL(request.url);
  const recipient = Object.hasOwn(recipients, url.hostname) ? recipients[url.hostname] : null;
  if (!recipient) return json({ error: 'unavailable' }, 404);
  if (url.pathname === '/api/contact-config') {
    if (request.method !== 'GET') return json({ error: 'method' }, 405);
    if (!configured(env)) return json({ error: 'unavailable' }, 503);
    return json({ sitekey: env.CONTACT_TURNSTILE_SITE_KEY });
  }
  if (request.method !== 'POST') return json({ error: 'method' }, 405);
  // Submission is JSON-only and same-origin; there is deliberately no CORS endpoint.
  if (request.headers.get('Origin') !== url.origin || request.headers.get('Sec-Fetch-Site') === 'cross-site') {
    return json({ error: 'origin' }, 403);
  }
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type') || '')) {
    return json({ error: 'invalid' }, 415);
  }
  if (!configured(env)) return json({ error: 'unavailable' }, 503);
  const body = await readJson(request);
  if (!body) return json({ error: 'invalid' }, 400);
  const { name, email, message, token, website = '' } = body;
  if (typeof name !== 'string' || name.trim().length > 120 || /[\r\n]/u.test(name) ||
      typeof email !== 'string' || !validEmail(email.trim()) || /[\r\n]/u.test(email) ||
      typeof message !== 'string' || !message.trim() || message.length > 3000 ||
      typeof token !== 'string' || !token || token.length > 2048 || website !== '') {
    return json({ error: 'invalid' }, 400);
  }
  try {
    const challenge = await fetcher('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret: env.CONTACT_TURNSTILE_SECRET, response: token }),
      signal: AbortSignal.timeout(8000),
    });
    if (!challenge.ok) return json({ error: 'unavailable' }, 503);
    const verification = await challenge.json();
    if (!verification.success || verification.hostname !== url.hostname || verification.action !== 'contact') {
      return json({ error: 'challenge' }, 403);
    }
    // Never use visitor input as a sender, destination, subject, or arbitrary header.
    const sent = await fetcher('https://api.resend.com/emails', {
      method: 'POST', headers: { Authorization: `Bearer ${env.CONTACT_RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: env.CONTACT_FROM, to: [recipient], reply_to: email.trim(),
        subject: `Website contact — ${url.hostname}`, text: `Name: ${name.trim() || '(not supplied)'}\nEmail: ${email.trim()}\n\n${message.trim()}`,
      }), signal: AbortSignal.timeout(10000),
    });
    if (!sent.ok) return json({ error: 'unavailable' }, 502);
    // Successful Resend acceptance, not proof of final mailbox delivery.
    const result = await sent.json();
    if (!result.id) return json({ error: 'unavailable' }, 502);
    return json({ ok: true });
  } catch {
    // Do not log request content, tokens, visitor details or upstream error bodies.
    return json({ error: 'unavailable' }, 503);
  }
}

export default { fetch(request, env) {
  const path = new URL(request.url).pathname;
  return path === '/api/contact' || path === '/api/contact-config'
    ? handleContact(request, env) : env.ASSETS.fetch(request);
} };
