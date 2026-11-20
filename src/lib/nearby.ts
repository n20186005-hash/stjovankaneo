import { routing, type Locale } from '@/i18n/routing';
import catalog from '@/messages/nearby.json';

const domain = 'https://stjovankaneo.com';
export const places = catalog.places;
export const nearbyLabels = catalog.labels;
export const checkedOn = '2026-11-20';

export function nearbyPath(locale: Locale, slug?: string) {
  return `/${locale}/nearby${slug ? `/${slug}` : ''}`;
}

export function nearbyAlternates(locale: Locale, slug?: string) {
  return {
    canonical: domain + nearbyPath(locale, slug),
    languages: Object.fromEntries(
      [...routing.locales, 'x-default' as const].map((language) => [
        language, domain + nearbyPath(language === 'x-default' ? routing.defaultLocale : language, slug),
      ]),
    ),
  };
}

export function placeMap(query: string) {
  const params = new URLSearchParams({ api: '1', query });
  return `https://www.google.com/maps/search/?${params}`;
}
