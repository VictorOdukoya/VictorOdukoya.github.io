const content = {
  de: {
    title: 'Pair Journey – das Lernspiel mit Kartenpaaren',
    nav: 'Das Spiel',
    try: 'Proberunde',
    help: 'Hilfe',
    h1: 'Was gehört',
    h2: 'zusammen?',
    intro:
      'Eine Hauptstadt und ihr Land. Ein Wort und seine Bedeutung. Verbinde, was zusammengehört, und entdecke mit jeder Runde etwas Neues.',
    action: 'Proberunde spielen',
    platform: 'Lernspiel für iOS und Android',
    about: 'Spielmodi entdecken',
    deck: 'Geografie',
    country: 'Land',
    capital: 'Hauptstadt',
    illustration: 'Illustrierte Küste mit Basaltklippen und Bergen',
    iceland: 'Island',
    geoTitle: 'Länder & Hauptstädte',
    demoHeading: 'Deine erste Runde.',
    demoIntro: 'Wähle links einen Begriff und rechts das passende Gegenstück.',
    topic: 'Thema wählen',
    count: 'Paare gefunden',
    hit: 'Das passt!',
    miss: 'Noch kein Paar. Versuche es noch einmal.',
    done: 'Alle drei Paare gefunden!',
    reset: 'Noch einmal spielen',
    modes: 'Vier Arten zu spielen.',
    modeIntro: 'Vom ersten Kennenlernen bis zum Rennen gegen die Uhr.',
    features: [
      ['Lernen', 'Lerne die Paare in deinem eigenen Tempo kennen.'],
      ['Fokus', 'Übe gezielt die Paare, die mehr Aufmerksamkeit brauchen.'],
      ['Rennen', 'Verbinde alle Paare so schnell wie möglich.'],
      ['Tempo', 'Halte den Rhythmus und behalte deine Leben im Blick.'],
    ],
    real: 'Spielansicht auf dem aufgeklappten Duo',
    decks: 'Dein Stoff als Deck.',
    text: 'Erstelle eigene Kartenpaare oder nutze ein Thema oder ein Foto als Ausgangspunkt für ein KI-Deck. Per Link oder QR-Code können Freunde dein Deck in ihre Bibliothek übernehmen.',
    pro: 'Pair Journey Pro',
    proText:
      'Mit Pro spielst du werbefrei, sicherst deine Decks in der Cloud und erhältst bis zu 150 KI-Generierungen pro Abomonat.',
    pre: 'Die App befindet sich vor dem öffentlichen Store-Start. Die Proberunde kannst du hier schon spielen.',
    legal: 'Impressum',
    privacy: 'Datenschutz',
    terms: 'Bedingungen',
    disclosure: 'KI und Pro',
    skip: 'Zum Inhalt',
    topics: [
      ['Geografie', 'Island', 'Reykjavík', 'Japan', 'Tokio', 'Peru', 'Lima'],
      [
        'Sprachen',
        'bonjour',
        'Guten Tag',
        'merci',
        'Danke',
        'à demain',
        'Bis morgen',
      ],
      [
        'Astronomie',
        'Erde',
        'Blauer Planet',
        'Saturn',
        'Markante Ringe',
        'Sonne',
        'Stern im Zentrum',
      ],
    ],
  },
  en: {
    title: 'Pair Journey – a game of learning in pairs',
    nav: 'The game',
    try: 'Try a round',
    help: 'Help',
    h1: 'What belongs',
    h2: 'together?',
    intro:
      'A country and its capital. A word and its meaning. Match the cards and discover something new with every round.',
    action: 'Play a sample round',
    platform: 'A learning game for iOS and Android',
    about: 'Explore game modes',
    deck: 'Geography',
    country: 'Country',
    capital: 'Capital',
    illustration: 'Illustrated coastline with basalt cliffs and mountains',
    iceland: 'Iceland',
    geoTitle: 'Countries & capitals',
    demoHeading: 'Your first round.',
    demoIntro: 'Choose a term on the left, then its match on the right.',
    topic: 'Choose a topic',
    count: 'pairs found',
    hit: 'A match!',
    miss: 'Try a different match.',
    done: 'All three pairs found!',
    reset: 'Play again',
    modes: 'Four ways to play.',
    modeIntro: 'Get to know the cards or race against the clock.',
    features: [
      ['Study', 'Get to know the pairs at your own pace.'],
      ['Focus', 'Practise the pairs that need more attention.'],
      ['Race', 'Match the whole deck as quickly as you can.'],
      ['Tempo', 'Keep the rhythm and watch your remaining lives.'],
    ],
    real: 'Gameplay on an unfolded Duo',
    decks: 'Your material, your deck.',
    text: 'Build your own pairs or start an AI deck from a topic or a photo. Friends can add your deck to their library using a link or QR code.',
    pro: 'Pair Journey Pro',
    proText:
      'Play without ads, back up your decks in the cloud and get up to 150 AI generations per paid subscription month.',
    pre: 'The app is preparing for its public store launch. You can already play the sample round here.',
    legal: 'Legal notice',
    privacy: 'Privacy',
    terms: 'Terms',
    disclosure: 'AI and Pro',
    skip: 'Skip to content',
    topics: [
      ['Geography', 'Iceland', 'Reykjavík', 'Japan', 'Tokyo', 'Peru', 'Lima'],
      [
        'Languages',
        'bonjour',
        'Hello',
        'merci',
        'Thank you',
        'à demain',
        'See you tomorrow',
      ],
      [
        'Astronomy',
        'Earth',
        'Blue planet',
        'Saturn',
        'Prominent rings',
        'Sun',
        'Star at the centre',
      ],
    ],
  },
};

const company = 'https://victorodukoya.com';
const href = (lang) => (lang === 'de' ? '/' : '/en/');
const brand =
  '<span class="brand"><img src="/art/pj.webp" width="42" height="42" alt="">Pair Journey</span>';
export function home(lang) {
  const c = content[lang];
  const other = lang === 'de' ? 'en' : 'de';
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${c.title}</title><meta name="description" content="${c.intro}"><link rel="canonical" href="https://pairjourney.com${href(lang)}"><link rel="alternate" hreflang="de" href="https://pairjourney.com/"><link rel="alternate" hreflang="en" href="https://pairjourney.com/en/"><link rel="icon" href="/art/pj.webp"><link rel="stylesheet" href="/site.css"><script type="module" src="/sample.js"></script></head>
<body><a class="skip" href="#main">${c.skip}</a><header class="bar wrap"><a href="${href(lang)}" class="brand-link">${brand}</a><nav aria-label="${lang === 'de' ? 'Hauptnavigation' : 'Main navigation'}"><a href="#modi">${c.nav}</a><a href="#demo">${c.try}</a><a href="${company}/support/">${c.help}</a></nav><a class="language" href="${href(other)}" hreflang="${other}" lang="${other}" aria-label="${other === 'en' ? 'English' : 'Deutsch'}">${other.toUpperCase()} <span aria-hidden="true">↗</span></a></header>
<main id="main"><section class="hero wrap"><div class="hero-copy"><p class="platform"><i aria-hidden="true"></i>${c.platform}</p><h1>${c.h1}<br><em>${c.h2}</em></h1><p class="intro">${c.intro}</p><div class="actions"><a class="primary" href="#demo"><span class="play" aria-hidden="true"></span>${c.action}</a><a class="sub" href="#modi">${c.about} <span aria-hidden="true">↓</span></a></div></div>
<div class="artboard" role="img" aria-label="${c.deck}: ${c.iceland} – Reykjavík. ${c.illustration}."><div class="backcard"></div><div class="atlas"><div class="atlas-kicker"><span>${c.deck}</span><span aria-hidden="true">✦</span></div><img src="/art/geography.webp" width="680" height="272" alt="" fetchpriority="high"><div class="atlas-body"><small>${c.country}</small><b>${c.iceland}</b></div></div><div class="answer"><i aria-hidden="true">✓</i><div><small>${c.capital}</small><b>Reykjavík</b></div></div></div></section>
<section id="demo" class="demo-section"><div class="demo wrap"><div class="section-copy"><h2>${c.demoHeading}</h2><p>${c.demoIntro}</p><div class="topics" role="group" aria-label="${c.topic}">${c.topics.map((t, i) => `<button type="button" aria-pressed="${!i}" data-words='${JSON.stringify(t.slice(1))}'>${t[0]}</button>`).join('')}</div></div><div class="board" data-hit="${c.hit}" data-miss="${c.miss}" data-done="${c.done}"><div class="board-top"><b id="round-topic">${c.topics[0][0]}</b><span><strong id="count">0</strong>/3 ${c.count}</span></div><div class="columns"><div id="left"></div><div id="right"></div></div><div class="board-status"><div id="feedback" role="status" aria-live="polite"></div><button id="reset" type="button" hidden>${c.reset} ↻</button></div><noscript>${lang === 'de' ? 'Aktiviere JavaScript für die Proberunde.' : 'Enable JavaScript to play the sample round.'}</noscript></div></div></section>
<section id="modi" class="modes wrap"><div class="modes-text"><h2>${c.modes}</h2><p>${c.modeIntro}</p><dl>${c.features.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div><figure><img loading="lazy" width="1024" height="720" src="/art/game.webp" alt="${c.real}"><figcaption>${c.real}</figcaption></figure></section>
<section class="decks wrap"><img width="764" height="167" loading="lazy" src="/art/astronomy.webp" alt=""><div><h2>${c.decks}</h2><p>${c.text}</p><details><summary>${c.disclosure}</summary><p><strong>${c.pro}.</strong> ${c.proText}</p></details></div></section></main><footer><div class="wrap"><div>${brand}<p>${c.pre}</p></div><div class="foot-links"><a href="${company}/impressum/">${c.legal}</a><a href="${company}/privacy/pair-journey/">${c.privacy}</a><a href="${company}/terms/pair-journey/">${c.terms}</a><a href="${company}/support/">${c.help}</a></div></div></footer></body></html>`;
}
