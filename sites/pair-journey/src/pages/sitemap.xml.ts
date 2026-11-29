import type { APIRoute } from 'astro';
import { locales, sections, page } from '../data/routes';
export const GET: APIRoute = ({site}) => new Response(
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
  locales.flatMap(l=>sections.map(s=>'<url><loc>'+new URL(page(l,s),site).href+'</loc></url>')).join('') + '</urlset>',
  { headers: { 'Content-Type':'application/xml' } },
);
