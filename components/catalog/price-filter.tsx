'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Slider } from '@/components/ui/slider';
import { formatPrice } from '@/lib/utils/format';
import type { Locale } from '@/i18n/routing';

type Props = {
  min: number;
  max: number;
  value: [number, number];
  onCommit: (value: [number, number]) => void;
};

/** Narx oraligʻi. Faqat narxi ochiq mahsulotlar boʻyicha chegaralar hisoblanadi. */
export function PriceFilter({ min, max, value, onCommit }: Props) {
  const locale = useLocale() as Locale;
  const t = useTranslations('catalog');
  const tCommon = useTranslations('common');
  const [local, setLocal] = useState<[number, number]>(value);

  useEffect(() => {
    setLocal(value);
  }, [value]);

  if (max <= min) return null;

  const step = Math.max(1000, Math.round((max - min) / 100 / 1000) * 1000);

  return (
    <div className="pt-1">
      <Slider
        min={min}
        max={max}
        step={step}
        value={local}
        minStepsBetweenThumbs={1}
        onValueChange={(next) => setLocal([next[0] ?? min, next[1] ?? max])}
        onValueCommit={(next) => onCommit([next[0] ?? min, next[1] ?? max])}
        aria-label={t('groups.price')}
      />
      <div className="text-ink-muted flex items-center justify-between text-xs">
        <span>
          {t('priceFrom')} {formatPrice(local[0], locale)} {tCommon('sum')}
        </span>
        <span>
          {t('priceTo')} {formatPrice(local[1], locale)} {tCommon('sum')}
        </span>
      </div>
    </div>
  );
}
