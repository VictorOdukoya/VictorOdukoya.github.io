const languages = await fetch("./languages.json").then((r) => r.json());
const preferred = navigator.languages.map(
  (tag) => Intl.getCanonicalLocales(tag)[0],
);
const choice = new URLSearchParams(location.search).get("lang");
const lang = (["de", "en", "fr"].includes(choice) && choice) ||
  preferred
    .map((tag) => {
      if (languages[tag]) return tag;
      if (/^zh-(TW|HK|MO|Hant)/i.test(tag)) return "zh-Hant";
      if (tag.startsWith("zh")) return "zh-Hans";
      return tag.split("-")[0];
    })
    .find((tag) => languages[tag]) || "en";
const deckContent = document.getElementById("deck-content") || document.documentElement;
deckContent.lang = lang;
deckContent.dir = lang === "ar" ? "rtl" : "ltr";
const t = languages[lang];
const title = document.getElementById("title");
const meta = document.getElementById("meta");
const open = document.getElementById("open");
const install = document.getElementById("install");
const match =
  /^#([a-z0-9]+)\/([a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12})$/i.exec(
    location.hash,
  );
const projects = {
  ogomhfpivuyiugmwkmku: "https://ogomhfpivuyiugmwkmku.supabase.co",
  niykzmtfzbtsnfxjfltp: "https://niykzmtfzbtsnfxjfltp.supabase.co",
};
const local = ["localhost", "127.0.0.1"].includes(location.hostname);
if (local)
  Object.assign(projects, {
    127: "http://127.0.0.1:54321",
    localhost: "http://localhost:54321",
  });
const endpoint =
  match && Object.hasOwn(projects, match[1]) && projects[match[1]];
title.textContent = t.share;
if (!endpoint) meta.textContent = t.missing;
else {
  open.href =
    "com.victorodukoya.matchcards://deck/" + match[1] + "/" + match[2];
  open.textContent = t.openApp;
  open.hidden = false;
  if (install) {
    install.textContent = t.getApp;
    install.hidden = false;
  }
  if (/android/i.test(navigator.userAgent)) {
    if (install) install.href =
      "https://play.google.com/store/apps/details?id=com.victorodukoya.matchcards";
    open.href =
      "intent://deck/" +
      match[1] +
      "/" +
      match[2] +
      "#Intent;scheme=com.victorodukoya.matchcards;package=com.victorodukoya.matchcards;end";
  } else if (install && /iPhone|iPad|Macintosh/i.test(navigator.userAgent))
    install.href = "https://apps.apple.com/app/id6826837847";
  try {
    const response = await fetch(
      endpoint + "/functions/v1/deck-share?preview=1&id=" + match[2],
      { cache: "no-store", referrerPolicy: "no-referrer" },
    );
    if (!response.ok)
      throw new Error(response.status === 404 ? "missing" : "offline");
    const deck = await response.json();
    title.textContent = deck.title;
    let language = deck.language;
    try {
      if (language)
        language = new Intl.DisplayNames([lang], { type: "language" }).of(
          language,
        );
    } catch {
      /* Keep an unfamiliar language code readable. */
    }
    meta.textContent =
      t.pairs.replace(
        "{{count}}",
        new Intl.NumberFormat(lang).format(deck.count),
      ) + (language ? " · " + language : "");
  } catch (error) {
    const missing = error.message === "missing";
    if (missing) open.hidden = true;
    meta.textContent = missing ? t.missing : t.failed;
  }
}
