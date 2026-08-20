'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Search } from 'lucide-react';
import { useRouter } from '@/i18n/navigation';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { routes } from '@/lib/routes';
import { cn } from '@/lib/utils/cn';

const POPULAR_QUERIES = ['60x120', 'Carrara', 'keramogranit', 'metro', 'travertin'];

type Props = {
  /** Tugma koʻrinishi: kengaytirilgan maydon, ikonka yoki pastki panel elementi. */
  variant?: 'field' | 'icon' | 'nav';
  className?: string;
};

/**
 * Qidiruv oynasi. Hozircha soʻrovni katalogga uzatadi — natijalar
 * katalog filtrlari bilan birga koʻrsatiladi.
 */
export function SearchOverlay({ variant = 'field', className }: Props) {
  const t = useTranslations('search');
  const tCommon = useTranslations('common');
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  function submit(value: string) {
    const trimmed = value.trim();
    if (trimmed.length === 0) return;
    setOpen(false);
    router.push(`${routes.catalog}?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {variant === 'nav' ? (
          <button
            type="button"
            className={cn(
              'text-ink-muted flex min-h-[56px] w-full flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-medium transition-colors',
              className,
            )}
          >
            <Search aria-hidden className="size-5" strokeWidth={1.75} />
            <span className="truncate">{tCommon('search')}</span>
          </button>
        ) : variant === 'field' ? (
          <button
            type="button"
            className={cn(
              'rounded-button border-border bg-surface text-ink-muted hover:border-border-strong flex h-11 min-w-56 items-center gap-2.5 border px-3.5 text-left text-sm transition-colors',
              className,
            )}
          >
            <Search aria-hidden className="size-4 shrink-0" />
            <span className="truncate">{tCommon('searchPlaceholder')}</span>
          </button>
        ) : (
          <button
            type="button"
            aria-label={tCommon('search')}
            className={cn(
              'rounded-button border-border text-ink hover:bg-surface-alt inline-flex size-11 items-center justify-center border transition-colors',
              className,
            )}
          >
            <Search aria-hidden className="size-4" />
          </button>
        )}
      </DialogTrigger>

      <DialogContent
        title={t('title')}
        description={t('hint')}
        closeLabel={tCommon('close')}
        className="sm:top-24 sm:translate-y-0"
      >
        <form
          onSubmit={(event) => {
            event.preventDefault();
            submit(query);
          }}
          className="flex gap-2"
        >
          <Input
            autoFocus
            name="q"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={tCommon('searchPlaceholder')}
            aria-label={tCommon('search')}
            enterKeyHint="search"
          />
          <Button type="submit" aria-label={tCommon('search')}>
            <Search aria-hidden />
          </Button>
        </form>

        <div className="mt-6">
          <p className="text-ink-muted mb-3 text-xs font-semibold tracking-[0.12em] uppercase">
            {t('popular')}
          </p>
          <ul className="flex flex-wrap gap-2">
            {POPULAR_QUERIES.map((item) => (
              <li key={item}>
                <button
                  type="button"
                  onClick={() => submit(item)}
                  className="border-border text-ink hover:border-accent hover:text-accent inline-flex min-h-9 items-center rounded-full border px-3.5 text-sm transition-colors"
                >
                  {item}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </DialogContent>
    </Dialog>
  );
}
