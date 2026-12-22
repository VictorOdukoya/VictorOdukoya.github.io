import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const output = new URL('../dist-pair-journey/', import.meta.url);
const read = path => readFileSync(new URL(path, output), 'utf8');
const urls = [...read('sitemap.xml').matchAll(/<loc>https:\/\/pairjourney\.com([^<]+)<\/loc>/g)].map(match => match[1]);
const locales = ['de','en','fr'];
const sections = ['', 'support/', 'privacy/', 'terms/', 'delete-account/', 'impressum/', 'contact/'];
assert.deepEqual(new Set(urls), new Set(locales.flatMap(lang => sections.map(section => '/' + lang + '/' + section))));
for (const route of [...urls, '/deck/']) {
  const html = read(route.slice(1) + 'index.html');
  assert.doesNotMatch(html, /https:\/\/victorodukoya\.com/, route+' must not depend on business domain');
  assert.match(html, /id="main"/, route);
  if (route !== '/deck/') {
    const [, lang, ...suffix] = route.split('/');
    assert.ok(html.includes('<html lang="'+lang+'"'), route);
    assert.ok(html.includes('href="/'+lang+'/impressum/"'), route + ' local provider link');
    for (const other of locales) {
      const target = '/'+other+'/'+suffix.join('/');
      assert.ok(html.includes('hreflang="'+other+'" href="https://pairjourney.com'+target+'"'), route+' alternate '+other);
      assert.ok(html.includes('href="'+target+'" lang="'+other+'"'), route+' switch '+other);
    }
    if (route.includes('/privacy/') || route.includes('/terms/') || route.includes('/impressum/')) {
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
const marketing = {
  de: [/30 KI-Generierungen/, /insgesamt/, /drei Tage kostenlos/, /angezeigte Jahrespreis/, /fristgerechte Kündigung/, /jährlich automatisch/, /200 KI-Generierungen/, /bezahltem Abomonat/, /30 Paaren/, /einmalig kostenlos/, /ohne Abo/],
  en: [/30 AI generations in total/, /free for three days/, /annual price shown/, /cancel in time/, /automatically each year/, /200 AI generations/, /paid subscription month/, /30 pairs/, /one free AI deck/, /without a subscription/],
  fr: [/30 générations par IA au total/, /gratuitement pendant trois jours/, /prix annuel affiché/, /résiliation dans les délais/, /automatiquement l’abonnement chaque année/, /200 générations par IA/, /mois d’abonnement payé/, /30 paires/, /une seule fois/, /sans abonnement/],
};
const deletionFacts = {
  de: [/Die Löschung ist endgültig/, /Lokale|lokale/, /nicht gekündigt/, /Apple, Google, E-Mail-Code oder Passwort/, /keine Passwörter, Anmeldecodes oder Zahlungsdaten/, /Konto behalten/],
  en: [/Deletion is permanent/, /local data|local decks/, /does not cancel/, /Apple, Google, email code or password/, /Never send passwords, sign-in codes or payment details/, /keep your account/],
  fr: [/La suppression est définitive/, /enregistrés localement/, /ne résilie pas/, /Apple, Google, code par courriel ou mot de passe/, /N’envoyez aucun mot de passe, code de connexion ni renseignement de paiement/, /conserver le compte/],
};
const guestIntro = {
  de: /kostenlos und ohne Konto mit fertigen Decks/,
  en: /Start for free with a ready-made deck[^.]+without creating an account/,
  fr: /gratuitement et sans compte avec des jeux de cartes/,
};
for (const lang of locales) {
  const game = lang === 'en' ? '/art/game.webp' : '/art/game-'+lang+'.webp';
  const home = read(lang+'/index.html');
  assert.ok(home.includes('src="'+game+'"'), lang+' gameplay screenshot');
  assert.match(home, guestIntro[lang], lang+' guest starter decks');
  for (const fact of marketing[lang]) assert.match(home, fact, lang+' exact offer disclosure '+fact);
  assert.ok(read(lang+'/impressum/index.html').includes('href="mailto:support@pairjourney.com"'));
  for (const section of ['impressum', 'privacy', 'terms']) {
    const legal = read(lang+'/'+section+'/index.html');
    assert.match(legal, /Victor Odukoya/, lang+' '+section+' identity');
    assert.doesNotMatch(legal, /Victor Junior Olufunto Agbolade Odukoya/, lang+' '+section+' short provider name');
  }
  assert.match(read(lang+'/impressum/index.html'), new RegExp('href="/'+lang+'/contact/"'));
  assert.deepEqual([...read(lang+'/impressum/index.html').matchAll(/href="tel:([^"]+)"/g)].map(match => match[1]), ['+4915204457187'], lang+' approved business phone');
  const contact = read(lang+'/contact/index.html');
  assert.match(contact, /data-contact-form/);
  assert.match(contact, /href="mailto:support@pairjourney.com"/);
  assert.match(contact, /type="submit" disabled/);
  const privacy = read(lang+'/privacy/index.html');
  assert.match(privacy, /Cloudflare Pages/, lang+' website hosting disclosure');
  assert.match(privacy, /https:\/\/www\.cloudflare\.com\/cloudflare-customer-dpa\//, lang+' transfer safeguards');
  assert.match(privacy, /id="ai-content-reports"/, lang+' report anchor');
  const deletion = read(lang+'/delete-account/index.html');
  for (const id of ['web-deletion-request', 'google-sign-in', 'email-deletion-request', 'confirm-deletion', 'delete-account']) assert.ok(deletion.includes('id="'+id+'"'), lang+' deletion '+id);
  assert.match(deletion, /mailto:support@pairjourney\.com/, lang+' deletion email fallback');
  for (const fact of deletionFacts[lang]) assert.match(deletion, fact, lang+' deletion safety '+fact);
  assert.match(deletion, /id="delete-account" disabled/, lang+' deletion needs explicit confirmation');
  if (process.env.PUBLIC_SUPABASE_URL && process.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY) assert.match(deletion, /data-enabled="true"/, lang+' online deletion configured');
  const terms = read(lang+'/terms/index.html');
  assert.match(terms, /30 (?:KI-Generierungen|AI generations|générations par IA)/, lang+' trial allowance unchanged');
  assert.match(terms, /200 (?:KI-Generierungen|AI generations|générations par IA)/, lang+' paid allowance unchanged');
}
const inviteHtml = read('deck/index.html');
const inviteHead = inviteHtml.match(/<head>([\s\S]*?)<\/head>/)[1];
assert.match(inviteHead, /property="og:title" content="Pair Journey"/);
assert.match(inviteHead, /property="og:description" content="Geteiltes Deck öffnen · Open a shared deck · Ouvrir un jeu partagé"/);
assert.match(inviteHead, /property="og:url" content="https:\/\/pairjourney\.com\/deck\/"/);
assert.match(inviteHead, /property="og:image" content="https:\/\/pairjourney\.com\/art\/deck-preview\.jpg"/);
assert.match(inviteHtml, /id="title" dir="auto">Pair Journey<\/h1>/);
assert.doesNotMatch(inviteHead, /\?[^"\s]+|#[^"\s]+/);
assert.equal(readFileSync(new URL('art/deck-preview.jpg', output)).readUInt16BE(), 0xffd8, 'preview image is a JPEG');
assert.match(read('en/index.html'), /<b lang="en">Good evening<\/b>/);
assert.doesNotMatch(read('en/index.html'), /Guten Abend/);
assert.match(read('fr/index.html'), /<b lang="fr">Bonsoir<\/b>/);
assert.ok(!read('en/terms/index.html').includes('Nutzungsbedingungen für Pair Journey'));
assert.ok(!read('en/privacy/index.html').includes('Vor dem Absenden'));
for (const lang of locales) assert.ok(read(lang+'/privacy/index.html').includes('id="data-deletion"'));
assert.ok(!readdirSync(output).includes('sample.js'));
assert.doesNotMatch(read('404.html'), /href="\/(de|en|fr)\/404\//);
assert.ok(read('deck/deck.js').includes('/functions/v1/deck-share'));
assert.match(inviteHtml, /id="install"/);
assert.equal(read('app-ads.txt'), readFileSync(new URL('../sites/pair-journey/public/app-ads.txt', import.meta.url), 'utf8'));
assert.ok(JSON.parse(read('.well-known/assetlinks.json')).length);
assert.ok(JSON.parse(read('.well-known/apple-app-site-association')).applinks.details.length);
assert.deepEqual(JSON.parse(read('_routes.json')).include, ['/api/contact', '/api/contact-config']);
assert.match(read('_worker.js'), /turnstile\/v0\/siteverify/);
console.log(urls.length + ' product pages, deck entry, internal links, fragments, app associations and ad publisher file verified.');
