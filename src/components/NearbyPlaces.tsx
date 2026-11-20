import { Link, type Locale } from '@/i18n/routing';
import { nearbyLabels, places } from '@/lib/nearby';

export default function NearbyPlaces({ locale, compact = false }: { locale: Locale; compact?: boolean }) {
  const copy = nearbyLabels[locale];
  const Heading = compact ? 'h2' : 'h1';
  const CategoryHeading = compact ? 'h3' : 'h2';

  return (
    <section className="mx-auto max-w-5xl px-6 py-12" aria-labelledby="nearby-heading">
      <Heading id="nearby-heading" className="mb-4 text-3xl font-bold">{copy.title}</Heading>
      <p className="mb-6">{copy.intro}</p>
      {compact && <Link href="/nearby" className="underline">{copy.all}</Link>}
      {Object.entries(copy.categories).map(([category, label]) => {
        const group = places.filter((place) => place.category === category);
        if (!group.length) return null;
        return (
          <section key={category} className="mt-8">
            <CategoryHeading className="mb-3 text-xl font-semibold">{label}</CategoryHeading>
            <ul className="grid gap-4 sm:grid-cols-2">
              {(compact ? group.slice(0, 2) : group).map((place) => (
                <li key={place.slug} className="rounded-xl border p-4" style={{ borderColor: 'var(--border-color)' }}>
                  <Link href={{ pathname: '/nearby/[slug]', params: { slug: place.slug } }} className="font-semibold underline">
                    {place.copy[locale].title}
                  </Link>
                  <p className="mt-2">{place.copy[locale].intro}</p>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </section>
  );
}
