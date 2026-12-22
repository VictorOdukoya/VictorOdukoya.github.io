let widgetPromise;
let active;

function loadTurnstile() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (widgetPromise) return widgetPromise;
  widgetPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    const failed = () => { clearTimeout(timer); script.remove(); reject(new Error('Unavailable')); };
    const timer = setTimeout(failed, 12000);
    script.onload = () => { clearTimeout(timer); if (window.turnstile) resolve(window.turnstile); else failed(); };
    script.onerror = failed;
    document.head.append(script);
  }).catch(error => { widgetPromise = undefined; throw error; });
  return widgetPromise;
}

function dispose() {
  if (!active) return;
  active.cancelled = true;
  if (active.widget !== undefined) window.turnstile?.remove(active.widget);
  active = undefined;
}

document.addEventListener('astro:before-swap', dispose);

export async function initializeContact() {
  const form = document.querySelector('[data-contact-form]');
  if (!form || active?.form === form) return;
  dispose();
  const current = { form, cancelled: false, widget: undefined };
  active = current;
  const messages = JSON.parse(form.dataset.messages);
  const button = form.querySelector('button[type="submit"]');
  const status = form.querySelector('[data-contact-status]');
  let token = '';
  let busy = false;
  let submitted = false;
  const report = key => { if (!current.cancelled) status.textContent = messages[key]; };
  const update = () => { button.disabled = !token || busy; };
  const reset = () => { token = ''; update(); if (current.widget !== undefined) window.turnstile?.reset(current.widget); };
  try {
    const config = await fetch('/api/contact-config', { headers: { Accept: 'application/json' }, cache: 'no-store', credentials: 'same-origin', signal: AbortSignal.timeout(10000) });
    if (!config.ok) throw new Error('Unavailable');
    const { sitekey } = await config.json();
    if (!sitekey) throw new Error('Unavailable');
    const turnstile = await loadTurnstile();
    if (current.cancelled || !form.isConnected) return;
    current.widget = turnstile.render(form.querySelector('[data-contact-challenge]'), {
      sitekey, action: 'contact', language: document.documentElement.lang, theme: 'auto', size: form.clientWidth < 300 ? 'compact' : 'flexible',
      callback: value => { token = value; update(); if (!busy && !submitted) report('ready'); },
      'expired-callback': () => { token = ''; update(); report('challenge'); },
      'error-callback': () => { token = ''; update(); report('error'); },
    });
    report('ready');
  } catch { report('error'); return; }
  form.addEventListener('input', () => { if (submitted && !busy) { submitted = false; report(token ? 'ready' : 'challenge'); } });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!token || busy) return;
    const fields = new FormData(form);
    const body = Object.fromEntries(['name', 'email', 'message', 'website'].map(name => [name, fields.get(name) || '']));
    body.token = token;
    busy = true;
    submitted = true;
    update();
    report('sending');
    try {
      const response = await fetch('/api/contact', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(25000) });
      const result = await response.json();
      if (current.cancelled) return;
      if (response.ok && result.ok) { form.reset(); report('success'); }
      else report(result.error === 'challenge' ? 'challenge' : result.error === 'invalid' ? 'invalid' : 'error');
    } catch { report('error'); }
    finally { busy = false; if (!current.cancelled) reset(); }
  });
}
