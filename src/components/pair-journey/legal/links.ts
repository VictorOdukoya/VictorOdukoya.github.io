import { page, type Locale, type Section } from '../../../../sites/pair-journey/src/data/routes';

export function documentPath(section: Exclude<Section,'home'>, lang: Locale, product: boolean) {
  if (product) return page(lang,section);
  if (section === 'support') return '/support/';
  if (section === 'delete-account') return lang === 'fr' ? '/delete-account/fr/' : '/delete-account/';
  return '/' + section + '/pair-journey/' + (lang === 'en' ? '' : lang + '/');
}
