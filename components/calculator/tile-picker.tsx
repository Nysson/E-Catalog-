'use client';

import { useEffect, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Loader2, Search, X } from 'lucide-react';
import { SmartImage } from '@/components/ui/smart-image';
import { withGeneratedSize } from '@/lib/images/tile-url';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { pickLocalized } from '@/lib/catalog/schema';
import { formatPrice } from '@/lib/utils/format';
import type { ProductCard } from '@/lib/catalog/queries';
import type { Locale } from '@/i18n/routing';

/**
 * Kalkulyator uchun plitka tanlash. Katalogning oʻsha API marshrutidan
 * foydalanadi — qidiruv mantigʻi bitta joyda qoladi.
 */
export function TilePicker({
  selected,
  onSelect,
}: {
  selected: ProductCard | null;
  onSelect: (product: ProductCard | null) => void;
}) {
  const locale = useLocale() as Locale;
  const t = useTranslations('calculator');
  const tCommon = useTranslations('common');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<ProductCard[]>([]);
  const [isLoading, setLoading] = useState(false);
  const [touched, setTouched] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }

    // 250 ms debounce — har bir bosishda soʻrov yubormaslik uchun.
    timer.current = setTimeout(() => {
      const controller = new AbortController();
      setLoading(true);
      setTouched(true);

      fetch(`/api/katalog?q=${encodeURIComponent(query.trim())}`, { signal: controller.signal })
        .then((response) => (response.ok ? response.json() : { items: [] }))
        .then((data: { items?: ProductCard[] }) => setResults((data.items ?? []).slice(0, 6)))
        .catch(() => setResults([]))
        .finally(() => setLoading(false));
    }, 250);

    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [query]);

  if (selected) {
    const image = selected.images[0];
    return (
      <div className="rounded-card border-border bg-surface flex items-center gap-3 border p-3">
        <div className="rounded-image bg-surface-alt relative size-16 shrink-0 overflow-hidden">
          {image ? (
            <SmartImage
              src={withGeneratedSize(image.url, 128)}
              alt=""
              aria-hidden
              fill
              sizes="64px"
              className="object-cover"
            />
          ) : null}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">
            {pickLocalized(selected.name, locale)}
          </p>
          <p className="text-ink-muted mt-0.5 text-xs">
            {selected.sku} · {selected.size.replace('x', '×')}
            {selected.price_per_sqm !== null
              ? ` · ${formatPrice(selected.price_per_sqm, locale)} ${tCommon('sum')}/${tCommon('sqm')}`
              : ` · ${tCommon('priceOnRequest')}`}
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            onSelect(null);
            setQuery('');
            setResults([]);
          }}
          aria-label={t('tileClear')}
        >
          <X aria-hidden />
        </Button>
      </div>
    );
  }

  return (
    <div>
      <div className="relative">
        <Search
          aria-hidden
          className="text-ink-muted pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
        />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t('tileSearch')}
          aria-label={t('tileSearch')}
          className="pl-9"
        />
        {isLoading ? (
          <Loader2
            aria-hidden
            className="text-ink-muted absolute top-1/2 right-3 size-4 -translate-y-1/2 animate-spin"
          />
        ) : null}
      </div>

      {results.length > 0 ? (
        <ul className="divide-border rounded-card border-border bg-surface mt-2 divide-y overflow-hidden border">
          {results.map((product) => (
            <li key={product.id}>
              <button
                type="button"
                onClick={() => {
                  onSelect(product);
                  setResults([]);
                  setQuery('');
                }}
                className="hover:bg-surface-alt flex w-full items-center gap-3 p-3 text-left transition-colors"
              >
                <div className="rounded-image bg-surface-alt relative size-12 shrink-0 overflow-hidden">
                  {product.images[0] ? (
                    <SmartImage
                      src={withGeneratedSize(product.images[0].url, 128)}
                      alt=""
                      aria-hidden
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  ) : null}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {pickLocalized(product.name, locale)}
                  </p>
                  <p className="text-ink-muted text-xs">
                    {product.sku} · {product.size.replace('x', '×')}
                  </p>
                </div>
              </button>
            </li>
          ))}
        </ul>
      ) : touched && !isLoading && query.trim().length >= 2 ? (
        <p className="text-ink-muted mt-2 text-sm">{t('tileNotFound')}</p>
      ) : null}
    </div>
  );
}
