import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { routes } from '@/lib/routes';

export default async function NotFound() {
  const t = await getTranslations('errors');

  return (
    <div className="container-page flex min-h-[60svh] flex-col items-center justify-center py-20 text-center">
      <p className="font-display text-6xl font-extrabold text-accent">404</p>
      <h1 className="mt-4 text-2xl font-bold sm:text-3xl">{t('notFoundTitle')}</h1>
      <p className="mt-3 max-w-md text-sm text-ink-muted">{t('notFoundText')}</p>
      <Link
        href={routes.catalog}
        className="mt-8 inline-flex min-h-11 items-center rounded-button bg-accent px-6 text-sm font-semibold text-white transition-colors hover:bg-accent-deep"
      >
        {t('toCatalog')}
      </Link>
    </div>
  );
}
