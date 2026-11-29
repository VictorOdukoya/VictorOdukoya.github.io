import type { APIRoute } from 'astro';
const routes = ['/', '/en/', '/support/', '/en/support/', '/delete-account/', '/en/delete-account/', '/delete-account/fr/', '/privacy/', '/privacy/fr/', '/terms/', '/terms/fr/'];
export const GET: APIRoute = ({site}) => new Response(
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
  routes.map(path => '<url><loc>' + new URL(path,site).href + '</loc></url>').join('') + '</urlset>',
  {headers:{'Content-Type':'application/xml'}},
);
