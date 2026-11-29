import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const output = new URL('../dist-pair-journey/', import.meta.url);
const read = path => readFileSync(new URL(path, output), 'utf8');
const urls = [...read('sitemap.xml').matchAll(/<loc>https:\/\/pairjourney\.com([^<]+)<\/loc>/g)].map(match => match[1]);
const locales = ['de','en','fr'];
const sections = ['', 'support/', 'privacy/', 'terms/', 'delete-account/'];
assert.deepEqual(new Set(urls), new Set(locales.flatMap(lang => sections.map(section => '/' + lang + '/' + section))));
for (const route of [...urls, '/deck/']) {
  const html = read(route.slice(1) + 'index.html');
  assert.match(html, /id="main"/, route);
  if (route !== '/deck/') {
    const [, lang, ...suffix] = route.split('/');
    assert.ok(html.includes('<html lang="'+lang+'"'), route);
    for (const other of locales) {
      const target = '/'+other+'/'+suffix.join('/');
      assert.ok(html.includes('hreflang="'+other+'" href="https://pairjourney.com'+target+'"'), route+' alternate '+other);
      assert.ok(html.includes('href="'+target+'" lang="'+other+'"'), route+' switch '+other);
    }
    if (route.includes('/privacy/') || route.includes('/terms/')) {
      const article = html.match(/<article[^>]*>([\s\S]*?)<\/article>/)[1];
      for (const other of locales.filter(other => other !== lang)) assert.ok(!article.includes('lang="'+other+'"'), route);
      assert.doesNotMatch(article, /<nav\b/, route);
    }
  }
  for (const [, reference] of html.matchAll(/(?:src|href)="(\/[^"]*)"/g)) {
    const destination = new URL(reference, 'https://pairjourney.com');
    const asset = new URL('.' + destination.pathname, output);
    assert.ok(existsSync(asset), route + ' → ' + reference);
    if (destination.hash && statSync(asset).isDirectory()) {
      const target = read(join(destination.pathname.slice(1), 'index.html'));
      assert.ok(target.includes('id="' + destination.hash.slice(1) + '"'), route + ' → ' + reference);
    }
  }
}
for (const lang of locales) {
  const game = lang === 'en' ? '/art/game.webp' : '/art/game-'+lang+'.webp';
  assert.ok(read(lang+'/index.html').includes('src="'+game+'"'), lang+' gameplay screenshot');
}
assert.match(read('en/index.html'), /<b lang="en">Good evening<\/b>/);
assert.doesNotMatch(read('en/index.html'), /Guten Abend/);
assert.match(read('fr/index.html'), /<b lang="fr">Bonsoir<\/b>/);
assert.ok(!read('en/terms/index.html').includes('Nutzungsbedingungen für Pair Journey'));
assert.ok(!read('en/privacy/index.html').includes('Vor dem Absenden'));
for (const lang of locales) assert.ok(read(lang+'/privacy/index.html').includes('id="data-deletion"'));
assert.ok(!readdirSync(output).includes('sample.js'));
assert.equal(read('app-ads.txt'), readFileSync(new URL('../public/app-ads.txt', import.meta.url), 'utf8'));
assert.ok(JSON.parse(read('.well-known/assetlinks.json')).length);
assert.ok(JSON.parse(read('.well-known/apple-app-site-association')).applinks.details.length);
console.log(urls.length + ' product pages, deck entry, internal links, fragments, app associations and ad publisher file verified.');
