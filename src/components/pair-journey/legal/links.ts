import { page, type Locale, type Section } from '../../../../sites/pair-journey/src/data/routes';

export function documentPath(section: Exclude<Section,'home'>, lang: Locale, product: boolean) {
  return (product ? '' : 'https://pairjourney.com') + page(lang,section);
}
