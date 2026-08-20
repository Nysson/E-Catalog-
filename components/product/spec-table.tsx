'use client';

import { useLocale, useTranslations } from 'next-intl';
import { InfoTooltip } from '@/components/ui/tooltip';
import { pickLocalized } from '@/lib/catalog/schema';
import { formatArea, formatNumber } from '@/lib/utils/format';
import type { ProductDetail } from '@/lib/catalog/product';
import type { Locale } from '@/i18n/routing';

type Row = {
  label: string;
  value: string;
  hint?: string;
};

/** Texnik xarakteristikalar jadvali. Murakkab atamalar yonida "?" izohi bor. */
export function SpecTable({ detail }: { detail: ProductDetail }) {
  const locale = useLocale() as Locale;
  const t = useTranslations('productPage.specs');
  const tCategory = useTranslations('category');
  const tSurface = useTranslations('surface');
  const tPattern = useTranslations('pattern');
  const tColor = useTranslations('color');
  const tRooms = useTranslations('rooms');
  const tCommon = useTranslations('common');

  const { product, brand, collection } = detail;
  const rows: Row[] = [];

  rows.push({ label: t('sku'), value: product.sku });
  rows.push({ label: t('size'), value: `${product.size.replace('x', '×')} ${t('cm')}` });
  rows.push({ label: t('category'), value: tCategory(product.category as 'pol') });
  rows.push({ label: t('surface'), value: tSurface(product.surface as 'mat') });

  if (product.thickness_mm) {
    rows.push({
      label: t('thickness'),
      value: `${formatArea(product.thickness_mm, locale, 1)} ${t('mm')}`,
    });
  }
  if (product.pattern) {
    rows.push({ label: t('pattern'), value: tPattern(product.pattern as 'marmar') });
  }
  if (product.color_group.length > 0) {
    rows.push({
      label: t('color'),
      value: product.color_group.map((color) => tColor(color as 'oq')).join(', '),
    });
  }
  if (product.pei_class) {
    rows.push({ label: t('pei'), value: `PEI ${product.pei_class}`, hint: t('peiHint') });
  }

  rows.push({
    label: t('frost'),
    value: product.frost_resistant ? t('yes') : t('no'),
    hint: t('frostHint'),
  });
  rows.push({
    label: t('rectified'),
    value: product.rectified ? t('yes') : t('no'),
    hint: t('rectifiedHint'),
  });

  if (product.antislip_class) {
    rows.push({ label: t('antislip'), value: product.antislip_class, hint: t('antislipHint') });
  }
  if (product.pcs_per_box) {
    rows.push({
      label: t('pcsPerBox'),
      value: `${formatNumber(product.pcs_per_box, locale)} ${t('pcs')}`,
    });
  }
  if (product.sqm_per_box) {
    rows.push({
      label: t('sqmPerBox'),
      value: `${formatArea(product.sqm_per_box, locale)} ${tCommon('sqm')}`,
    });
  }
  if (product.weight_per_box_kg) {
    rows.push({
      label: t('weight'),
      value: `${formatArea(product.weight_per_box_kg, locale, 1)} ${t('kg')}`,
    });
  }
  if (brand) {
    rows.push({ label: t('brand'), value: brand.name });
    rows.push({ label: t('country'), value: brand.country });
  }
  if (collection) {
    rows.push({ label: t('collection'), value: pickLocalized(collection.name, locale) });
  }
  if (product.room_types.length > 0) {
    rows.push({
      label: t('rooms'),
      value: product.room_types.map((room) => tRooms(room as 'hammom')).join(', '),
    });
  }

  return (
    <section>
      <h2 className="mb-4 text-xl font-bold">{t('title')}</h2>
      <dl className="divide-border rounded-card border-border bg-surface divide-y border">
        {rows.map((row) => (
          <div key={row.label} className="flex items-start gap-4 px-4 py-3 text-sm">
            <dt className="text-ink-muted flex w-1/2 shrink-0 items-center gap-1">
              {row.label}
              {row.hint ? <InfoTooltip content={row.hint} label={row.label} /> : null}
            </dt>
            <dd className="text-ink w-1/2 font-medium">{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
