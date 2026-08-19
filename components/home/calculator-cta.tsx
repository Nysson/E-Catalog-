import { getTranslations } from 'next-intl/server';
import { ArrowRight, Ruler } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { routes } from '@/lib/routes';

export async function CalculatorCta() {
  const t = await getTranslations('home.calculator');

  return (
    <section className="container-page py-8">
      <div className="flex flex-col gap-6 rounded-card border border-border bg-accent-soft px-6 py-10 sm:px-10 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl">
          <span className="mb-4 inline-flex size-11 items-center justify-center rounded-button bg-accent text-white">
            <Ruler aria-hidden className="size-5" />
          </span>
          <h2 className="text-2xl font-bold text-accent-deep sm:text-3xl">{t('title')}</h2>
          <p className="mt-3 text-sm leading-relaxed text-ink sm:text-base">{t('subtitle')}</p>
        </div>
        <Link
          href={routes.calculator}
          className="inline-flex min-h-12 shrink-0 items-center gap-2 self-start rounded-button bg-accent px-6 text-sm font-semibold text-white transition-colors hover:bg-accent-deep lg:self-auto"
        >
          {t('cta')}
          <ArrowRight aria-hidden className="size-4" />
        </Link>
      </div>
    </section>
  );
}
