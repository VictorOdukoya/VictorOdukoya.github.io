export const locales = ['de', 'en', 'fr'] as const;
export type Locale = typeof locales[number];
export const sections = ['home', 'support', 'delete-account', 'privacy', 'terms', 'impressum', 'contact'] as const;
export type Section = typeof sections[number];
export const names = { de: 'Deutsch', en: 'English', fr: 'Français' };
export function page(lang: Locale, section: Section = 'home') {
  return '/' + lang + '/' + (section === 'home' ? '' : section + '/');
}
