import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import type { Metadata } from 'next';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

const DOMAIN = 'https://stjovankaneo.com';
const HERO_IMAGE = `${DOMAIN}/gallery/Church%20of%20Saint%20Jovan%20the%20Theologian%20at%20Kaneo_20.jpg`;
const MAPS_SHARE_URL = 'https://maps.app.goo.gl/HgjyeMiaoUm4q8S6A';
const GOVT_TOURISM_URL = 'https://www.macedonia-timeless.com/';
const LATITUDE = 41.1110753;
const LONGITUDE = 20.7887506;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const messages = (await import(`@/messages/${locale}.json`)).default;

  const mkUrl = `${DOMAIN}/mk`;
  const zhUrl = `${DOMAIN}/zh`;
  const enUrl = `${DOMAIN}/en`;
  const selfUrl = locale === 'zh' ? zhUrl : locale === 'en' ? enUrl : mkUrl;

  const siteName = locale === 'mk'
    ? 'Св. Јован Канео'
    : locale === 'zh'
      ? '圣约翰卡内奥教堂'
      : 'St. John at Kaneo';
  const ogLocale = locale === 'mk' ? 'mk_MK' : locale === 'zh' ? 'zh_CN' : 'en_US';

  return {
    metadataBase: new URL(DOMAIN),
    title: messages.meta.title,
    description: messages.meta.description,
    alternates: {
      canonical: selfUrl,
      languages: {
        'mk': mkUrl,
        'zh': zhUrl,
        'en': enUrl,
        'x-default': mkUrl,
      },
    },
    openGraph: {
      title: messages.meta.ogTitle || messages.meta.title,
      description: messages.meta.ogDescription || messages.meta.description,
      url: selfUrl,
      siteName,
      locale: ogLocale,
      type: 'website',
      images: [
        {
          url: HERO_IMAGE,
          width: 1200,
          height: 630,
          alt: locale === 'mk'
            ? 'Свети Јован Канео - иконично обележје на Охридското Езеро, Северна Македонија'
            : locale === 'zh'
              ? '圣约翰卡内奥教堂 - 北马其顿奥赫里德湖畔地标'
              : 'Church of St. John at Kaneo - Iconic Landmark on Lake Ohrid, North Macedonia',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: messages.meta.title,
      description: messages.meta.description,
      images: [HERO_IMAGE],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as any)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();

  const fullNameMk = 'Црква Свети Јован Богослов во Канео';
  const fullNameEn = 'Church of Saint John the Theologian at Kaneo';
  const shortNameEn = 'St. John at Kaneo';
  const shortNameMk = 'Св. Јован Канео';
  const fullNameZh = '圣约翰神学家教堂（卡内奥）';
  const shortNameZh = '圣约翰卡内奥教堂';
  const fullName = locale === 'mk' ? fullNameMk : locale === 'zh' ? fullNameZh : fullNameEn;
  const shortName = locale === 'mk' ? shortNameMk : locale === 'zh' ? shortNameZh : shortNameEn;
  const cityMk = 'Охрид';
  const cityEn = 'Ohrid';
  const cityZh = '奥赫里德';
  const city = locale === 'mk' ? cityMk : locale === 'zh' ? cityZh : cityEn;
  const countryMk = 'Северна Македонија';
  const countryEn = 'North Macedonia';
  const countryZh = '北马其顿';
  const country = locale === 'mk' ? countryMk : locale === 'zh' ? countryZh : countryEn;

  const touristAttractionLd = {
    '@context': 'https://schema.org',
    '@type': 'TouristAttraction',
    '@id': `${DOMAIN}/#attraction`,
    name: fullName,
    alternateName: [
      shortName,
      `${city} ${fullName}`,
      'Црква Свети Јован Богослов',
      'Црква „Св. Јован Канео“',
    ],
    description: locale === 'mk'
      ? `Сеопфатен водич за посета на ${fullName} (${shortName}) во ${city}, ${country}. Карта, работно време, билети, блиски знаменитости и совети за патување.`
      : locale === 'zh'
        ? `北马其顿${city}${fullName}（${shortName}）完整游览指南：位置地图、开放时间、门票、周边景点与旅行提示。`
        : `Comprehensive visitor guide to ${fullName} (${shortName}) in ${city}, ${countryEn}. Location map, opening hours, tickets, nearby landmarks and travel tips.`,
    url: DOMAIN,
    image: [HERO_IMAGE],
    isAccessibleForFree: true,
    telephone: '+38946230455',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Kocho Racin',
      addressLocality: cityEn,
      postalCode: '6000',
      addressCountry: 'MK',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: LATITUDE,
      longitude: LONGITUDE,
    },
    hasMap: MAPS_SHARE_URL,
    sameAs: [MAPS_SHARE_URL, GOVT_TOURISM_URL],
  };

  return (
    <html lang={locale === 'mk' ? 'mk' : locale === 'zh' ? 'zh-CN' : 'en'} suppressHydrationWarning>
      <head>
        <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXX" crossOrigin="anonymous" />
        <meta name="google-adsense-account" content="ca-pub-XXXXXXXXXX" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(touristAttractionLd) }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = localStorage.getItem('theme');
                  if (theme === 'dark') {
                    document.documentElement.setAttribute('data-theme', 'dark');
                  }
                } catch(e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-screen">
        <NextIntlClientProvider messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
