'use client';

import { useLocale, useTranslations } from 'next-intl';
import { MapPin, Phone } from 'lucide-react';
import { StockBadge } from '@/components/catalog/stock-badge';
import { pickLocalized } from '@/lib/catalog/schema';
import { formatArea } from '@/lib/utils/format';
import { telHref } from '@/lib/site-config';
import type { StoreStock } from '@/lib/catalog/product';
import type { Locale } from '@/i18n/routing';

/**
 * Doʻkonlar boʻyicha qoldiq. "Qaysi filialda bormi?" — mijozning eng koʻp
 * beriladigan savoli, shuning uchun narx blokidan keyin darhol turadi.
 */
export function StockByStore({ stock }: { stock: StoreStock[] }) {
  const locale = useLocale() as Locale;
  const t = useTranslations('stock');
  const tCommon = useTranslations('common');

  if (stock.length === 0) return null;

  return (
    <section className="rounded-card border-border bg-surface border">
      <h2 className="border-border border-b px-4 py-3 text-sm font-semibold">{t('title')}</h2>
      <ul className="divide-border divide-y">
        {stock.map((row) => (
          <li
            key={row.store_slug}
            className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3"
          >
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1.5 text-sm font-semibold">
                <MapPin aria-hidden className="text-accent-deep size-4 shrink-0" />
                {pickLocalized(row.store_name, locale)}
              </p>
              <p className="text-ink-muted mt-0.5 truncate text-xs">
                {pickLocalized(row.address, locale)}
              </p>
            </div>

            <div className="flex items-center gap-3">
              {row.status === 'bor' || row.status === 'kam' ? (
                <span className="text-sm font-semibold tabular-nums">
                  {formatArea(row.qty_sqm, locale)} {tCommon('sqm')}
                </span>
              ) : null}
              <StockBadge status={row.status} />
            </div>

            {row.phone[0] ? (
              <a
                href={telHref(row.phone[0])}
                className="text-ink-muted hover:text-accent-deep inline-flex min-h-9 items-center gap-1.5 text-sm transition-colors"
              >
                <Phone aria-hidden className="size-3.5" />
                {row.phone[0]}
              </a>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
