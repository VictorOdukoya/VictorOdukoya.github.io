(() => {
  const root = document.documentElement;
  const key = 'pj-appearance';
  let stored = 'auto';
  try { stored = localStorage.getItem(key) || 'auto'; } catch { /* Storage is optional. */ }
  function apply(value) {
    root.dataset.theme = ['light', 'dark'].includes(value) ? value : 'auto';
  }
  apply(stored);
  document.addEventListener('DOMContentLoaded', () => {
    const control = document.getElementById('theme-choice');
    if (!control) return;
    const sync = () => {
      control.value = root.dataset.theme;
      const icon = control.parentElement.querySelector('.icon');
      const name = { light: 'sunny-outline', dark: 'moon-outline', auto: 'contrast-outline' }[root.dataset.theme];
      if (icon) icon.style.setProperty('--icon', "url('/icons/" + name + ".svg')");
    };
    sync();
    control.addEventListener('change', () => {
      apply(control.value);
      sync();
      try { localStorage.setItem(key, root.dataset.theme); } catch { /* Keep this page's selection. */ }
    });
    window.addEventListener('storage', (event) => {
      if (event.key === key || event.key === null) {
        apply(event.newValue);
        sync();
      }
    });
  });
})();
