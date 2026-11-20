import { notFound } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { nearbyAlternates, nearbyLabels } from '@/lib/nearby';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import NearbyPlaces from '@/components/NearbyPlaces';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  return {
    title: nearbyLabels[locale].title,
    description: nearbyLabels[locale].intro,
    alternates: nearbyAlternates(locale),
    robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
  };
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return <><Header solid /><main className="pt-16"><NearbyPlaces locale={locale} /></main><Footer /></>;
}
