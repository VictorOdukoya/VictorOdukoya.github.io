import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve('dist');
const routes = ['index.html', 'apps/index.html', 'apps/pair-journey/index.html', 'support/index.html', 'delete-account/index.html', 'privacy/index.html', 'terms/index.html', 'impressum/index.html'];
for (const route of routes) {
  const html = readFileSync(resolve(root, route), 'utf8');
  assert.doesNotMatch(html, /href="tel:|Telefon:/, `${route}: phone contact must not be published`);
  assert.match(html, /rel="canonical" href="https:\/\/victorodukoya\.com\//, `${route}: production canonical missing`);
  assert.doesNotMatch(html, /victorodukoya\.(dev|de)\b|fonts\.googleapis\.com|ec\.europa\.eu\/consumers\/odr|\[Your address|\[Straße/, `${route}: outdated public content`);
  for (const [, href] of html.matchAll(/(?:href|src)="(\/[^"?#]*)(?:[?#][^"]*)?"/g)) {
    if (href.startsWith('//')) continue;
    const target = resolve(root, `.${decodeURI(href)}`);
    assert(existsSync(target) || existsSync(resolve(target, 'index.html')), `${route}: missing local asset/page ${href}`);
  }
}
const cssFiles = readdirSync(resolve(root, 'assets')).filter(name => name.endsWith('.css'));
assert(cssFiles.some(name => readFileSync(resolve(root, 'assets', name), 'utf8').includes('@font-face')), 'Self-hosted fonts missing');
assert(readFileSync(resolve(root, 'sitemap.xml'), 'utf8').includes('https://victorodukoya.com/delete-account'));
assert(statSync(resolve(root, 'robots.txt')).isFile());
assert.doesNotMatch(readFileSync(resolve(root, 'apps/index.html'), 'utf8'), /Coming Soon|Web Prototype/, 'App list contains a placeholder');
assert.match(readFileSync(resolve(root, '404.html'), 'utf8'), /name="robots" content="noindex"/, 'Missing a non-indexable 404 page');
const product = readFileSync(resolve(root, 'apps/pair-journey/index.html'), 'utf8');
assert.match(product, /href="https:\/\/pairjourney\.com\/en\/"/);
assert.match(product, /href="https:\/\/pairjourney\.com\/en\/support\/"/);
assert.doesNotMatch(product, /pair-journey\.pages\.dev/);
assert.doesNotMatch(readFileSync(resolve(root, 'terms/index.html'), 'utf8'), /launch review item|draft terms/i);
const redirects = readFileSync(resolve(root, '_redirects'), 'utf8');
assert.match(redirects, /\/privacy\/pair-journey\/ https:\/\/pairjourney\.com\/en\/privacy\/ 301/);
assert.match(redirects, /\/terms\/pair-journey\/ https:\/\/pairjourney\.com\/en\/terms\/ 301/);
console.log(`${routes.length} core pages: metadata, internal links/assets, contacts, redirects, sitemap and self-hosted fonts checked.`);
