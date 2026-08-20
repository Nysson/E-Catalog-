import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { MapPin, Navigation, Phone } from 'lucide-react';
import { assertLocale } from '@/lib/i18n-guard';
import { getStores, routeHref, todayHours, WEEK_DAYS, yandexWidgetSrc } from '@/lib/stores';
import { pickLocalized } from '@/lib/catalog/schema';
import { telHref, siteConfig } from '@/lib/site-config';
import { Button } from '@/components/ui/button';
import { locales } from '@/i18n/routing';
import { routes } from '@/lib/routes';
import { absoluteUrl, jsonLdScript } from '@/lib/seo/json-ld';

type Props = { params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const revalidate = 3600;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = assertLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: 'stores' });

  return {
    title: t('title'),
    description: t('description'),
    alternates: {
      canonical: `/${locale}${routes.stores}`,
      languages: Object.fromEntries(locales.map((item) => [item, `/${item}${routes.stores}`])),
    },
  };
}

export default async function StoresPage({ params }: Props) {
  const locale = assertLocale((await params).locale);
  setRequestLocale(locale);

  const t = await getTranslations('stores');
  const stores = await getStores();

  // Har bir filial alohida LocalBusiness sifatida belgilanadi.
  const jsonLd = stores.map((store) => ({
    '@context': 'https://schema.org',
    '@type': 'HomeGoodsStore',
    name: `${siteConfig.name} — ${pickLocalized(store.name, locale)}`,
    image: store.cover_image ? absoluteUrl(store.cover_image) : undefined,
    telephone: store.phone,
    url: absoluteUrl(`/${locale}${routes.stores}`),
    address: {
      '@type': 'PostalAddress',
      streetAddress: pickLocalized(store.address, locale),
      addressLocality: 'Toshkent',
      addressCountry: 'UZ',
    },
    geo:
      store.lat !== null && store.lng !== null
        ? { '@type': 'GeoCoordinates', latitude: store.lat, longitude: store.lng }
        : undefined,
    openingHoursSpecification: WEEK_DAYS.map((day) => {
      const hours = store.work_hours?.[day];
      if (!hours) return null;
      return {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: `https://schema.org/${DAY_SCHEMA[day]}`,
        opens: hours[0],
        closes: hours[1],
      };
    }).filter(Boolean),
  }));

  return (
    <div className="container-page py-8 lg:py-12">
      {jsonLd.length > 0 ? <script {...jsonLdScript(jsonLd)} /> : null}

      <header className="mb-8 max-w-2xl">
        <h1 className="text-3xl font-bold sm:text-4xl">{t('title')}</h1>
        <p className="text-ink-muted mt-3 text-sm leading-relaxed sm:text-base">
          {t('description')}
        </p>
      </header>

      {stores.length === 0 ? (
        <p className="rounded-card border-border text-ink-muted border border-dashed py-16 text-center text-sm">
          {t('empty')}
        </p>
      ) : (
        <ul className="space-y-10">
          {stores.map((store) => {
            const today = todayHours(store);
            const widget = yandexWidgetSrc(store);
            const route = routeHref(store);

            return (
              <li
                key={store.slug}
                className="rounded-card border-border bg-surface grid gap-6 overflow-hidden border lg:grid-cols-2"
              >
                <div className="p-6">
                  <h2 className="text-xl font-bold">{pickLocalized(store.name, locale)}</h2>

                  <p className="text-ink-muted mt-3 flex items-start gap-2 text-sm">
                    <MapPin aria-hidden className="text-accent-deep mt-0.5 size-4 shrink-0" />
                    {pickLocalized(store.address, locale)}
                  </p>

                  <p className="text-success mt-3 text-sm font-semibold">
                    {today
                      ? t('today', { open: today.open, close: today.close })
                      : t('todayClosed')}
                  </p>

                  <ul className="mt-4 space-y-1.5">
                    {store.phone.map((phone) => (
                      <li key={phone}>
                        <a
                          href={telHref(phone)}
                          className="hover:text-accent-deep inline-flex min-h-9 items-center gap-2 text-sm font-medium transition-colors"
                        >
                          <Phone aria-hidden className="text-accent-deep size-4" />
                          {phone}
                        </a>
                      </li>
                    ))}
                  </ul>

                  <details className="mt-5 text-sm">
                    <summary className="cursor-pointer font-semibold">{t('hours')}</summary>
                    <dl className="mt-3 space-y-1">
                      {WEEK_DAYS.map((day) => {
                        const hours = store.work_hours?.[day];
                        return (
                          <div key={day} className="text-ink-muted flex justify-between gap-4">
                            <dt>{t(`days.${day}`)}</dt>
                            <dd className="tabular-nums">
                              {hours ? `${hours[0]} — ${hours[1]}` : t('closed')}
                            </dd>
                          </div>
                        );
                      })}
                    </dl>
                  </details>

                  {route ? (
                    <Button asChild className="mt-6">
                      <a href={route} target="_blank" rel="noopener noreferrer">
                        <Navigation aria-hidden />
                        {t('route')}
                      </a>
                    </Button>
                  ) : null}
                </div>

                {widget ? (
                  <div className="min-h-64 lg:min-h-full">
                    <iframe
                      src={widget}
                      title={`${t('map')} — ${pickLocalized(store.name, locale)}`}
                      loading="lazy"
                      className="h-full min-h-64 w-full border-0"
                      allowFullScreen
                    />
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

const DAY_SCHEMA: Record<string, string> = {
  mon: 'Monday',
  tue: 'Tuesday',
  wed: 'Wednesday',
  thu: 'Thursday',
  fri: 'Friday',
  sat: 'Saturday',
  sun: 'Sunday',
};
