import { describe, expect, it, vi } from 'vitest';
import { handleContact } from '../src/lib/contact/worker.mjs';

const env = { CONTACT_FROM: 'website@test.invalid', CONTACT_RESEND_API_KEY: 'test-secret', CONTACT_TURNSTILE_SITE_KEY: 'public-key', CONTACT_TURNSTILE_SECRET: 'test-widget-secret' };
const values = { name: 'Taylor', email: 'visitor@example.net', message: 'A question about the app.', token: 'token', website: '' };
const request = (data = values, origin = 'https://pairjourney.com', headers = {}) => new Request(`${origin}/api/contact`, {
  method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(data),
});
const mockFetch = (hostname = 'pairjourney.com', challenge = {}, mail = { id: 'delivery-id' }) => vi.fn()
  .mockResolvedValueOnce(Response.json({ success: true, hostname, action: 'contact', ...challenge }))
  .mockResolvedValueOnce(Response.json(mail));

describe('website contact API', () => {
  it('only exposes the public sitekey', async () => {
    const response = await handleContact(new Request('https://victorodukoya.com/api/contact-config'), env);
    expect(await response.json()).toEqual({ sitekey: 'public-key' });
    expect(response.headers.get('Cache-Control')).toBe('no-store');
  });
  it('fails closed until both providers are configured', async () => {
    const fetcher = vi.fn();
    expect((await handleContact(request(), {}, fetcher)).status).toBe(503);
    expect((await handleContact(new Request('https://pairjourney.com/api/contact-config'), {})).status).toBe(503);
    expect(fetcher).not.toHaveBeenCalled();
  });
  it('rejects unknown hosts, cross-origin submissions, and non-JSON content', async () => {
    const fetcher = vi.fn();
    expect((await handleContact(request(values, 'https://attacker.invalid'), env, fetcher)).status).toBe(404);
    expect((await handleContact(request(values, 'https://pairjourney.com', { Origin: 'https://evil.invalid' }), env, fetcher)).status).toBe(403);
    expect((await handleContact(request(values, 'https://pairjourney.com', { 'Content-Type': 'text/plain' }), env, fetcher)).status).toBe(415);
    expect(fetcher).not.toHaveBeenCalled();
  });
  it('rejects missing data, spam trap, overlong body and newline email injection', async () => {
    const fetcher = vi.fn();
    for (const data of [{ ...values, message: '' }, { ...values, website: 'bot' }, { ...values, email: 'visitor@example.net\r\nBcc: spam@example.net' }, { ...values, message: 'x'.repeat(20_000) }]) {
      expect((await handleContact(request(data), env, fetcher)).status).toBe(400);
    }
    expect(fetcher).not.toHaveBeenCalled();
  });
  it('rejects malformed, stream-oversized, and wrong-method requests before provider calls', async () => {
    const fetcher = vi.fn();
    const headers = { Origin: 'https://pairjourney.com', 'Content-Type': 'application/json' };
    const nonJson = new Request('https://pairjourney.com/api/contact', { method: 'POST', headers, body: '{invalid' });
    expect((await handleContact(nonJson, env, fetcher)).status).toBe(400);
    const encoded = new TextEncoder().encode('x'.repeat(20000));
    const stream = new ReadableStream({ start(controller) { controller.enqueue(encoded); controller.close(); } });
    const overlarge = new Request('https://pairjourney.com/api/contact', { method: 'POST', headers, body: stream, duplex: 'half' });
    expect((await handleContact(overlarge, env, fetcher)).status).toBe(400);
    expect((await handleContact(new Request('https://pairjourney.com/api/contact'), env, fetcher)).status).toBe(405);
    expect(fetcher).not.toHaveBeenCalled();
  });
  it.each([{ success: false }, { hostname: 'another.invalid' }, { action: 'another-action' }])('never sends email for invalid challenge %o', async challenge => {
    const fetcher = mockFetch('pairjourney.com', challenge);
    expect((await handleContact(request(), env, fetcher)).status).toBe(403);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it.each(['pairjourney.com', 'victorodukoya.com'])('routes %s to fixed recipient and reports accepted', async hostname => {
    const fetcher = mockFetch(hostname);
    const result = await handleContact(request({ ...values, to: 'attacker@example.net', from: 'attacker@example.net' }, `https://${hostname}`), env, fetcher);
    expect(await result.json()).toEqual({ ok: true });
    const [url, options] = fetcher.mock.calls[1];
    expect(url).toBe('https://api.resend.com/emails');
    expect(JSON.parse(options.body)).toEqual({ from: env.CONTACT_FROM, to: [`support@${hostname}`], reply_to: values.email, subject: `Website contact — ${hostname}`, text: `Name: Taylor\nEmail: visitor@example.net\n\n${values.message}` });
  });
  it('does not claim success if Resend fails or accepts no id', async () => {
    const fetcher = mockFetch('pairjourney.com', {}, {});
    const response = await handleContact(request(), env, fetcher);
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: 'unavailable' });
  });
});
