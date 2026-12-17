import { notFound } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { Link, routing } from '@/i18n/routing';
import { checkedOn, nearbyAlternates, nearbyLabels, placeMap, places } from '@/lib/nearby';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

type Route = { locale: string; slug: string };
type Props = { params: Promise<Route> };

// Resolve the catalog at request time on Workers. getPlace rejects unknown slugs.
export const dynamic = 'force-dynamic';

function getPlace({ locale, slug }: Route) {
  if (!hasLocale(routing.locales, locale)) notFound();
  const place = places.find((entry) => entry.slug === slug);
  if (!place) notFound();
  return { locale, place, copy: place.copy[locale], labels: nearbyLabels[locale] };
}

export async function generateMetadata({ params }: Props) {
  const { locale, place, copy } = getPlace(await params);
  return {
    title: copy.title,
    description: copy.intro,
    alternates: nearbyAlternates(locale, place.slug),
    robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
    openGraph: { title: copy.title, description: copy.intro, images: [] },
    twitter: { card: 'summary' as const, title: copy.title, description: copy.intro, images: [] },
  };
}

export default async function Page({ params }: Props) {
  const { locale, place, copy, labels } = getPlace(await params);
  setRequestLocale(locale);
  const faq = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: copy.faq.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };
  const group = places.filter((entry) => entry.category === place.category);
  const current = group.indexOf(place);
  const related = [...group.slice(current + 1), ...group.slice(0, current)].slice(0, 3);
  const sections = [
    [labels.history, copy.history], [labels.details, copy.details],
    [labels.visit, copy.visit], [labels.photo, copy.photo],
  ];

  return (
    <>
      <Header solid />
      <main className="mx-auto max-w-3xl space-y-10 px-6 pb-12 pt-24">
        <header className="space-y-4">
          <Link href="/nearby" className="underline">{labels.all}</Link>
          <h1 className="text-4xl font-bold">{copy.title}</h1>
          <p className="text-lg">{copy.intro}</p>
          <a href={placeMap(place.map)} className="underline">{labels.map}</a>
        </header>
        <section className="rounded-xl border p-5" style={{ borderColor: 'var(--border-color)' }}>
          <h2 className="mb-2 text-xl font-semibold">{labels.manager}</h2>
          <p>{copy.manager}</p>
          <p className="mt-3"><a href={place.authorityUrl} className="underline">{place.authorityName}</a></p>
          <p className="mt-2"><a href={place.source} className="underline">{place.publisher}</a></p>
          <p className="mt-2 text-sm">{labels.checked} <time dateTime={checkedOn}>{checkedOn}</time></p>
        </section>
        {place.photos.length === 0 && (
          <div className="grid aspect-video place-items-center rounded-xl border p-6 text-center text-sm" style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}>
            <p>{labels.photoPlaceholder}</p>
          </div>
        )}
        {place.photos.map((photo) => (
          <figure key={photo.source}>
            <img src={photo.url} alt={photo.caption[locale]} width={500} height={'height' in photo ? Math.round(500 * photo.height / photo.width) : 750} loading="lazy" className="h-auto max-w-full rounded-xl" />
            <figcaption className="mt-2 text-sm">
              {photo.caption[locale]} ·{' '}
              <a className="underline" href={photo.source} title={'title' in photo ? photo.title : undefined}>
                {photo.author}
              </a>
              {'authorSite' in photo && <>, <a className="underline" href={photo.authorSite}>delso.photo</a></>}
              {'title' in photo && !photo.license.endsWith('4.0') && <> · <cite>{photo.title}</cite></>}
              {' · '}
              <a className="underline" href={photo.licenseUrl}>{photo.license}</a>
            </figcaption>
          </figure>
        ))}
        {sections.map(([heading, body]) => (
          <section key={heading}>
            <h2 className="mb-2 text-2xl font-semibold">{heading}</h2>
            <p>{body}</p>
            {heading === labels.details && <p className="mt-3">{copy.insight}</p>}
          </section>
        ))}
        <section>
          <h2 className="mb-3 text-2xl font-semibold">{labels.faq}</h2>
          <dl className="space-y-4">
            {copy.faq.map(({ q, a }) => (
              <div key={q}>
                <dt className="font-semibold">{q}</dt>
                <dd className="mt-1">{a}</dd>
              </div>
            ))}
          </dl>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faq).replace(/</g, '\\u003c') }} />
        </section>
        <nav aria-label={labels.related}>
          <h2 className="mb-3 text-2xl font-semibold">{labels.related}</h2>
          <ul className="space-y-2">
            <li><Link href="/" className="underline">{labels.kaneo}</Link></li>
            <li><Link href="/nearby" className="underline">{labels.all}</Link></li>
            {related.map((entry) => (
              <li key={entry.slug}>
                <Link href={{ pathname: '/nearby/[slug]', params: { slug: entry.slug } }} className="underline">
                  {entry.copy[locale].title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </main>
      <Footer />
    </>
  );
}
