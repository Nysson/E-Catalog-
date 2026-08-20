'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { CheckCircle2, Loader2, Search } from 'lucide-react';
import { SmartImage } from '@/components/ui/smart-image';
import { withGeneratedSize } from '@/lib/images/tile-url';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { StockBadge } from '@/components/catalog/stock-badge';
import { useTelegram } from './telegram-provider';
import { submitLead } from '@/app/actions/lead';
import { pickLocalized } from '@/lib/catalog/schema';
import { formatPrice } from '@/lib/utils/format';
import { routes } from '@/lib/routes';
import type { ProductCard } from '@/lib/catalog/queries';
import type { Locale } from '@/i18n/routing';
import { cn } from '@/lib/utils/cn';

/**
 * Telegram Mini App: mobil uchun soddalashtirilgan katalog.
 * Foydalanuvchi ismi Telegram'dan olinadi — u faqat telefon raqamini yozadi.
 */
export function MiniApp({ initial }: { initial: ProductCard[] }) {
  const locale = useLocale() as Locale;
  const t = useTranslations('telegram');
  const tCommon = useTranslations('common');
  const tLead = useTranslations('lead');
  const { user, isTelegram } = useTelegram();

  const [query, setQuery] = useState('');
  const [items, setItems] = useState<ProductCard[]>(initial);
  const [isSearching, setSearching] = useState(false);
  const [selected, setSelected] = useState<ProductCard | null>(null);
  const [phone, setPhone] = useState('');
  const [isSending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);

    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setItems(initial);
      return;
    }

    const controller = new AbortController();
    setSearching(true);

    timer.current = setTimeout(() => {
      fetch(`/api/katalog?q=${encodeURIComponent(trimmed)}`, { signal: controller.signal })
        .then((response) => (response.ok ? response.json() : { items: [] }))
        .then((data: { items?: ProductCard[] }) => setItems(data.items ?? []))
        .catch(() => setItems([]))
        .finally(() => setSearching(false));
    }, 250);

    return () => {
      if (timer.current) clearTimeout(timer.current);
      controller.abort();
    };
  }, [query, initial]);

  const name = useMemo(() => {
    if (!user) return '';
    return [user.firstName, user.lastName].filter(Boolean).join(' ');
  }, [user]);

  async function send() {
    if (phone.trim().length < 9) {
      setError(tLead('errors.phone'));
      return;
    }

    setError(null);
    setSending(true);

    const result = await submitLead({
      name: name || 'Telegram',
      phone,
      message: selected
        ? `${pickLocalized(selected.name, locale)} (${selected.sku})`
        : undefined,
      productSlug: selected?.slug,
      source: 'telegram',
      locale,
      telegramId: user?.id,
    });

    setSending(false);

    if (result.ok) {
      setSent(true);
      setPhone('');
    } else {
      setError(tLead(`errors.${result.reason}`));
    }
  }

  return (
    <div className="bg-bg min-h-dvh px-4 pt-4 pb-32">
      <header className="mb-4">
        <h1 className="text-xl font-bold">{t('title')}</h1>
        <p className="text-ink-muted mt-1 text-sm">
          {name ? t('greeting', { name }) : t('subtitle')}
        </p>
      </header>

      <div className="relative mb-4">
        <Search
          aria-hidden
          className="text-ink-muted pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
        />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t('search')}
          aria-label={t('search')}
          className="pl-9"
          enterKeyHint="search"
        />
        {isSearching ? (
          <Loader2
            aria-hidden
            className="text-ink-muted absolute top-1/2 right-3 size-4 -translate-y-1/2 animate-spin"
          />
        ) : null}
      </div>

      <h2 className="text-ink-muted mb-2 text-xs font-semibold tracking-[0.12em] uppercase">
        {query.trim().length >= 2 ? t('results') : t('popular')}
      </h2>

      {items.length === 0 ? (
        <p className="text-ink-muted py-10 text-center text-sm">{t('empty')}</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3">
          {items.map((product) => {
            const isSelected = selected?.id === product.id;
            return (
              <li key={product.id}>
                <button
                  type="button"
                  onClick={() => setSelected(isSelected ? null : product)}
                  aria-pressed={isSelected}
                  className={cn(
                    'rounded-card w-full overflow-hidden border text-left transition-colors',
                    isSelected ? 'border-accent' : 'border-border',
                  )}
                >
                  <div className="bg-surface-alt relative aspect-square">
                    {product.images[0] ? (
                      <SmartImage
                        src={withGeneratedSize(product.images[0].url, 480)}
                        alt=""
                        aria-hidden
                        fill
                        sizes="50vw"
                        className="object-cover"
                      />
                    ) : null}
                    <span className="absolute right-2 bottom-2">
                      <StockBadge status={product.stock_status} />
                    </span>
                  </div>

                  <div className="p-2.5">
                    <p className="line-clamp-2 text-xs font-semibold">
                      {pickLocalized(product.name, locale)}
                    </p>
                    <p className="text-ink-muted mt-1 text-[11px]">
                      {product.sku} · {product.size.replace('x', '×')}
                    </p>
                    <p className="mt-1 text-xs font-bold">
                      {product.price_per_sqm !== null
                        ? `${formatPrice(product.price_per_sqm, locale)} ${tCommon('sum')}`
                        : tCommon('priceOnRequest')}
                    </p>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <div className="border-border bg-surface fixed inset-x-0 bottom-0 border-t px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        {sent ? (
          <p className="text-success flex items-center justify-center gap-2 py-2 text-sm font-semibold">
            <CheckCircle2 aria-hidden className="size-4" />
            {t('sent')}
          </p>
        ) : (
          <>
            {selected ? (
              <p className="text-ink-muted mb-2 truncate text-xs">
                {t('selected', { name: pickLocalized(selected.name, locale) })}
              </p>
            ) : (
              <p className="text-ink-muted mb-2 text-xs">{t('phonePrompt')}</p>
            )}

            <div className="flex gap-2">
              <Input
                type="tel"
                inputMode="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder={tLead('phonePlaceholder')}
                aria-label={tLead('phone')}
              />
              <Button onClick={send} disabled={isSending}>
                {isSending ? <Loader2 aria-hidden className="animate-spin" /> : t('send')}
              </Button>
            </div>

            {error ? <p className="text-danger mt-1.5 text-xs">{error}</p> : null}

            {!isTelegram ? (
              <a
                href={`/${locale}${routes.catalog}`}
                className="text-ink-muted mt-2 block text-center text-xs underline-offset-4 hover:underline"
              >
                {t('openSite')}
              </a>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
