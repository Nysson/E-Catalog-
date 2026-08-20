import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Camera, Mail, MapPin, Phone, Send } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { assertLocale } from '@/lib/i18n-guard';
import { getStores, todayHours } from '@/lib/stores';
import { pickLocalized } from '@/lib/catalog/schema';
import { siteConfig, telHref } from '@/lib/site-config';
import { LeadDialog } from '@/components/product/lead-dialog';
import { Button } from '@/components/ui/button';
import { locales } from '@/i18n/routing';
import { routes } from '@/lib/routes';
import { jsonLdScript, organizationJsonLd } from '@/lib/seo/json-ld';

type Props = { params: Promise<{ locale: string }> };

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const revalidate = 3600;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = assertLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: 'contacts' });

  return {
    title: t('title'),
    description: t('description'),
    alternates: {
      canonical: `/${locale}${routes.contacts}`,
      languages: Object.fromEntries(
        locales.map((item) => [item, `/${item}${routes.contacts}`]),
      ),
    },
  };
}

export default async function ContactsPage({ params }: Props) {
  const locale = assertLocale((await params).locale);
  setRequestLocale(locale);

  const [t, tStores] = await Promise.all([
    getTranslations('contacts'),
    getTranslations('stores'),
  ]);
  const stores = await getStores();

  return (
    <div className="container-page py-8 lg:py-12">
      <script {...jsonLdScript(organizationJsonLd())} />

      <header className="mb-10 max-w-2xl">
        <h1 className="text-3xl font-bold sm:text-4xl">{t('title')}</h1>
        <p className="text-ink-muted mt-3 text-sm leading-relaxed sm:text-base">
          {t('description')}
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[1fr_20rem] lg:items-start">
        <div className="space-y-8">
          <section className="rounded-card border-border bg-surface border p-6">
            <h2 className="text-ink-muted text-sm font-semibold tracking-[0.12em] uppercase">
              {t('phones')}
            </h2>
            <ul className="mt-4 space-y-2">
              {siteConfig.phones.map((phone) => (
                <li key={phone}>
                  <a
                    href={telHref(phone)}
                    className="hover:text-accent-deep inline-flex min-h-11 items-center gap-2.5 text-lg font-semibold transition-colors"
                  >
                    <Phone aria-hidden className="text-accent-deep size-4" />
                    {phone}
                  </a>
                </li>
              ))}
            </ul>

            <h2 className="text-ink-muted mt-8 text-sm font-semibold tracking-[0.12em] uppercase">
              {t('email')}
            </h2>
            <a
              href={`mailto:${siteConfig.email}`}
              className="hover:text-accent-deep mt-3 inline-flex min-h-11 items-center gap-2.5 text-base font-medium transition-colors"
            >
              <Mail aria-hidden className="text-accent-deep size-4" />
              {siteConfig.email}
            </a>

            <h2 className="text-ink-muted mt-8 text-sm font-semibold tracking-[0.12em] uppercase">
              {t('social')}
            </h2>
            <div className="mt-3 flex flex-wrap gap-3">
              <Button variant="outline" asChild>
                <a href={siteConfig.telegram} target="_blank" rel="noopener noreferrer">
                  <Send aria-hidden />
                  Telegram
                </a>
              </Button>
              <Button variant="outline" asChild>
                <a href={siteConfig.instagram} target="_blank" rel="noopener noreferrer">
                  <Camera aria-hidden />
                  Instagram
                </a>
              </Button>
            </div>
          </section>

          {stores.length > 0 ? (
            <section>
              <h2 className="mb-4 text-xl font-bold">{tStores('title')}</h2>
              <ul className="grid gap-4 sm:grid-cols-2">
                {stores.map((store) => {
                  const today = todayHours(store);
                  return (
                    <li
                      key={store.slug}
                      className="rounded-card border-border bg-surface border p-5"
                    >
                      <h3 className="font-semibold">{pickLocalized(store.name, locale)}</h3>
                      <p className="text-ink-muted mt-2 flex items-start gap-2 text-sm">
                        <MapPin
                          aria-hidden
                          className="text-accent-deep mt-0.5 size-4 shrink-0"
                        />
                        {pickLocalized(store.address, locale)}
                      </p>
                      <p className="text-success mt-2 text-sm">
                        {today
                          ? tStores('today', { open: today.open, close: today.close })
                          : tStores('todayClosed')}
                      </p>
                      {store.phone[0] ? (
                        <a
                          href={telHref(store.phone[0])}
                          className="hover:text-accent-deep mt-3 inline-flex min-h-9 items-center gap-2 text-sm font-medium transition-colors"
                        >
                          <Phone aria-hidden className="text-accent-deep size-3.5" />
                          {store.phone[0]}
                        </a>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
              <Button variant="ghost" asChild className="mt-4">
                <Link href={routes.stores}>{t('allStores')}</Link>
              </Button>
            </section>
          ) : null}

          <section className="rounded-card border-border bg-surface border p-6">
            <h2 className="text-ink-muted text-sm font-semibold tracking-[0.12em] uppercase">
              {t('requisites')}
            </h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-ink-muted">{t('company')}</dt>
                <dd className="font-medium">{siteConfig.legalName}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-ink-muted">{t('email')}</dt>
                <dd className="font-medium">{siteConfig.email}</dd>
              </div>
            </dl>
          </section>
        </div>

        <aside className="rounded-card border-border bg-accent-soft border p-6 lg:sticky lg:top-24">
          <h2 className="text-accent-deep text-lg font-bold">{t('writeUs')}</h2>
          <p className="text-ink mt-2 text-sm">{t('description')}</p>
          <div className="mt-5">
            <LeadDialog
              trigger={
                <Button size="lg" className="w-full">
                  <Send aria-hidden />
                  {t('writeUs')}
                </Button>
              }
            />
          </div>
        </aside>
      </div>
    </div>
  );
}
