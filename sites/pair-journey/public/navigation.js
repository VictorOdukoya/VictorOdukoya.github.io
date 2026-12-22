(() => {
  const root = document.documentElement;
  const entry = document.body.dataset.entry;
  if (entry === 'invite' || entry === 'missing') {
    const supported = ['de', 'en', 'fr'];
    const requested = entry === 'invite' ? new URLSearchParams(location.search).get('lang') : location.pathname.split('/')[1];
    const preferred = navigator.languages[0]?.split('-')[0];
    const lang = [requested, preferred, 'en'].find(value => supported.includes(value));
    for (const part of ['top', 'bottom']) {
      const template = document.getElementById(part + '-' + lang);
      if (template) document.getElementById(part + '-nav').replaceChildren(template.content.cloneNode(true));
    }
    root.lang = lang;
    if (entry === 'missing') {
      const heading = document.querySelector('h1');
      heading.textContent = heading.dataset[lang];
      document.title = heading.textContent + ' · Pair Journey';
      document.querySelector('.reading .button').href = '/' + lang + '/';
    }
  }
  const menu = document.querySelector('.languages');
  const refreshLinks = () => {
    for (const link of menu.querySelectorAll('[data-language]')) {
      const url = new URL(link.href);
      url.hash = entry === 'invite' || ['#modi', '#decks', '#data-deletion', '#ai-content-reports', '#web-deletion-request', '#email-deletion-request', '#deletion-details'].includes(location.hash) ? location.hash : '';
      link.href = url.href;
    }
  };
  menu.addEventListener('focusout', event => {
    if (event.relatedTarget && !menu.contains(event.relatedTarget)) menu.open = false;
  });
  refreshLinks();
  window.addEventListener('hashchange', refreshLinks);
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) menu.open = false;
  });
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
  if (entry === 'invite') document.querySelector('.skip').addEventListener('click', event => {
    event.preventDefault();
    document.getElementById('main').focus();
  });
})();
