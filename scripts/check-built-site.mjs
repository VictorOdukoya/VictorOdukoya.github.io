import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve('dist');
const routes = ['index.html', 'apps/index.html', 'apps/pair-journey/index.html', 'contact/index.html', 'privacy/index.html', 'terms/index.html', 'impressum/index.html'];
for (const route of routes) {
  const html = readFileSync(resolve(root, route), 'utf8');
  const phoneLinks = [...html.matchAll(/href="tel:([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(phoneLinks, route === 'impressum/index.html' ? ['+4915204457187'] : [], `${route}: only the approved business telephone may appear in the legal notice`);
  assert.doesNotMatch(html, /github\.com\/victorOduk(?:["/?#]|$)/i, `${route}: outdated GitHub profile link`);
  assert.match(html, /href="https:\/\/github\.com\/VictorOdukoya"/, `${route}: correct GitHub profile missing`);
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
assert.doesNotMatch(readFileSync(resolve(root, 'sitemap.xml'), 'utf8'), /delete-account/);
assert.ok(!existsSync(resolve(root, 'delete-account/index.html')), 'Corporate site must not host app account deletion');
assert.ok(!existsSync(resolve(root, 'apps/pair-journey/deck/index.html')), 'Corporate site must not host deck sharing');
assert.ok(!existsSync(resolve(root, 'app-ads.txt')), 'App ad publisher file belongs to product site');
assert(statSync(resolve(root, 'robots.txt')).isFile());
assert.doesNotMatch(readFileSync(resolve(root, 'apps/index.html'), 'utf8'), /Coming Soon|Web Prototype/, 'App list contains a placeholder');
assert.match(readFileSync(resolve(root, '404.html'), 'utf8'), /name="robots" content="noindex"/, 'Missing a non-indexable 404 page');
const product = readFileSync(resolve(root, 'apps/pair-journey/index.html'), 'utf8');
assert.match(product, /href="https:\/\/pairjourney\.com\/en\/"/);
assert.match(product, /href="https:\/\/pairjourney\.com\/en\/support\/"/);
assert.doesNotMatch(product, /pair-journey\.pages\.dev/);
assert.doesNotMatch(readFileSync(resolve(root, 'terms/index.html'), 'utf8'), /launch review item|draft terms/i);
const redirects = readFileSync(resolve(root, '_redirects'), 'utf8');
assert.doesNotMatch(redirects, /pair-journey|delete-account/, 'No legacy app redirects on corporate site');
assert.match(redirects, /^\/support \/contact\/ 301$/m, 'Legacy support link must lead to contact');
assert.match(redirects, /^\/support\/ \/contact\/ 301$/m, 'Legacy support link with trailing slash must lead to contact');
assert.ok(!existsSync(resolve(root, 'support/index.html')), 'Corporate site must have only one contact destination');
assert.match(readFileSync(resolve(root, 'impressum/index.html'), 'utf8'), /href="\/contact\/"/);
const contact = readFileSync(resolve(root, 'contact/index.html'), 'utf8');
assert.match(contact, /data-contact-form/);
assert.match(contact, /href="https:\/\/pairjourney\.com\/en\/support\/"/, 'Product support link missing');
assert.doesNotMatch(contact, /delete-account/, 'Product deletion belongs to the product site');
assert.match(contact, /href="mailto:support@victorodukoya.com"/);
assert.match(contact, /type="submit" disabled/);
assert.deepEqual(JSON.parse(readFileSync(resolve(root, '_routes.json'), 'utf8')).include, ['/api/contact', '/api/contact-config']);
assert.match(readFileSync(resolve(root, '_worker.js'), 'utf8'), /turnstile\/v0\/siteverify/);
console.log(`${routes.length} core pages: metadata, internal links/assets, contacts, redirects, sitemap and self-hosted fonts checked.`);
