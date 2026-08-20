'use client';

import { useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { ArrowRight, Ruler } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { InfoTooltip } from '@/components/ui/tooltip';
import { CopyButton } from './copy-button';
import { routes } from '@/lib/routes';
import {
  DEFAULT_WASTE,
  WASTE_OPTIONS,
  calculateTiles,
  rectangleArea,
  type WastePercent,
} from '@/lib/calc/tile-calculator';
import { formatArea, formatPrice } from '@/lib/utils/format';
import type { Locale } from '@/i18n/routing';
import { cn } from '@/lib/utils/cn';

type Props = {
  sqmPerBox: number | null;
  pricePerSqm: number | null;
  pricePerBox: number | null;
  weightPerBoxKg: number | null;
  productName: string;
  sku: string;
};

/**
 * Mahsulot sahifasidagi ichki kalkulyator. Hisob mantiqi
 * `lib/calc/tile-calculator.ts` da — bu yerda faqat UI.
 */
export function ProductCalculator({
  sqmPerBox,
  pricePerSqm,
  pricePerBox,
  weightPerBoxKg,
  productName,
  sku,
}: Props) {
  const locale = useLocale() as Locale;
  const t = useTranslations('productPage.calculator');
  const tCommon = useTranslations('common');
  const [length, setLength] = useState('4');
  const [width, setWidth] = useState('3');
  const [waste, setWaste] = useState<WastePercent>(DEFAULT_WASTE);

  const result = useMemo(() => {
    const area = rectangleArea(
      Number(length.replace(',', '.')),
      Number(width.replace(',', '.')),
    );
    return calculateTiles({
      areaSqm: area,
      sqmPerBox,
      wastePercent: waste,
      pricePerSqm,
      pricePerBox,
      weightPerBoxKg,
    });
  }, [length, width, waste, sqmPerBox, pricePerSqm, pricePerBox, weightPerBoxKg]);

  const summary = [
    `${productName} (${sku})`,
    `${t('area')}: ${formatArea(result.areaSqm, locale)} ${tCommon('sqm')}`,
    `${t('needed')} (+${waste}%): ${formatArea(result.areaWithWaste, locale)} ${tCommon('sqm')}`,
    result.boxes > 0 ? `${t('boxes')}: ${result.boxes}` : '',
    result.totalWeightKg
      ? `${t('weight')}: ${formatArea(result.totalWeightKg, locale, 1)} kg`
      : '',
    result.totalPrice
      ? `${t('total')}: ${formatPrice(result.totalPrice, locale)} ${tCommon('sum')}`
      : '',
  ]
    .filter(Boolean)
    .join('\n');

  return (
    <section className="rounded-card border-border bg-accent-soft/60 border p-5">
      <div className="mb-4 flex items-start gap-3">
        <span
          aria-hidden
          className="rounded-button bg-accent-strong mt-0.5 inline-flex size-9 shrink-0 items-center justify-center text-white"
        >
          <Ruler className="size-4" />
        </span>
        <div>
          <h2 className="text-accent-deep text-base font-bold">{t('title')}</h2>
          <p className="text-ink-muted mt-1 text-sm">{t('hint')}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="calc-length">{t('length')}</Label>
          <Input
            id="calc-length"
            className="bg-surface mt-1.5"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.1"
            value={length}
            onChange={(event) => setLength(event.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="calc-width">{t('width')}</Label>
          <Input
            id="calc-width"
            className="bg-surface mt-1.5"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.1"
            value={width}
            onChange={(event) => setWidth(event.target.value)}
          />
        </div>
      </div>

      <fieldset className="mt-4">
        <legend className="mb-2 flex items-center gap-1 text-sm font-medium">
          {t('waste')}
          <InfoTooltip content={t('wasteHint')} label={t('waste')} />
        </legend>
        <div className="flex gap-2">
          {WASTE_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setWaste(option)}
              aria-pressed={waste === option}
              className={cn(
                'rounded-button min-h-10 flex-1 border text-sm font-semibold transition-colors',
                waste === option
                  ? 'border-accent bg-accent-strong text-white'
                  : 'border-border bg-surface text-ink hover:border-border-strong',
              )}
            >
              {option}%
            </button>
          ))}
        </div>
      </fieldset>

      <dl className="border-border mt-5 space-y-2 border-t pt-4 text-sm">
        <Row
          label={t('area')}
          value={`${formatArea(result.areaSqm, locale)} ${tCommon('sqm')}`}
        />
        <Row
          label={`${t('needed')} (+${waste}%)`}
          value={`${formatArea(result.areaWithWaste, locale)} ${tCommon('sqm')}`}
        />
        {result.boxes > 0 ? (
          <>
            <Row label={t('boxes')} value={String(result.boxes)} strong />
            <Row
              label={t('leftover')}
              value={`${formatArea(result.leftoverSqm, locale)} ${tCommon('sqm')}`}
            />
          </>
        ) : null}
        {result.totalWeightKg ? (
          <Row
            label={t('weight')}
            value={`${formatArea(result.totalWeightKg, locale, 1)} kg`}
          />
        ) : null}
        {result.totalPrice ? (
          <Row
            label={t('total')}
            value={`${formatPrice(result.totalPrice, locale)} ${tCommon('sum')}`}
            strong
          />
        ) : null}
      </dl>

      {result.boxes === 0 ? (
        <p className="text-ink-muted mt-3 text-xs">{t('noBoxData')}</p>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <CopyButton value={summary} label={t('copy')} className="bg-surface">
          <span>{t('copy')}</span>
        </CopyButton>
        <Link
          href={`${routes.calculator}?pol=${result.areaSqm}&zaxira=${waste}`}
          className="text-accent-deep inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline"
        >
          {t('fullCalculator')}
          <ArrowRight aria-hidden className="size-3.5" />
        </Link>
      </div>
    </section>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-ink-muted">{label}</dt>
      <dd
        className={cn('tabular-nums', strong ? 'text-ink text-base font-bold' : 'font-medium')}
      >
        {value}
      </dd>
    </div>
  );
}
