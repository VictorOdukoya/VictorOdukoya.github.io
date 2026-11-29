export default {
  async fetch(request, env) {
    const headers = {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'Retry-After': '86400',
      'X-Robots-Tag': 'noindex, nofollow',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'",
    };
    if (request.method === 'HEAD') return new Response(null, { status: 503, headers });
    const url = new URL('/', request.url);
    const page = await env.ASSETS.fetch(new Request(url));
    return new Response(page.ok ? page.body : 'Wartungsarbeiten · Maintenance', { status: 503, headers });
  },
};
