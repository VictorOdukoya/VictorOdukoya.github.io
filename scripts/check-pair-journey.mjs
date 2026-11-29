import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const output = new URL('../dist-pair-journey/', import.meta.url);
const read = path => readFileSync(new URL(path, output), 'utf8');
const urls = [...read('sitemap.xml').matchAll(/<loc>https:\/\/pairjourney\.com([^<]+)<\/loc>/g)].map(match => match[1]);
assert.ok(urls.includes('/privacy/fr/') && urls.includes('/en/delete-account/'));
for (const route of [...urls, '/deck/']) {
  const html = read(route.slice(1) + 'index.html');
  assert.match(html, /id="main"/, route);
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
assert.match(read('delete-account/fr/index.html'), /<a href="\/en\/delete-account\/" lang="en">English<\/a>/);
assert.ok(!readdirSync(output).includes('sample.js'));
assert.equal(read('app-ads.txt'), readFileSync(new URL('../public/app-ads.txt', import.meta.url), 'utf8'));
assert.ok(JSON.parse(read('.well-known/assetlinks.json')).length);
assert.ok(JSON.parse(read('.well-known/apple-app-site-association')).applinks.details.length);
console.log(urls.length + ' product pages, deck entry, internal links, fragments, app associations and ad publisher file verified.');
