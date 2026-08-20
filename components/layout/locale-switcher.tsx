'use client';

import { useTransition } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/navigation';
import { localeShortLabels, localeLabels, locales, type Locale } from '@/i18n/routing';
import { cn } from '@/lib/utils/cn';

export function LocaleSwitcher({ className }: { className?: string }) {
  const t = useTranslations('common');
  const active = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  function switchTo(next: Locale) {
    if (next === active) return;
    startTransition(() => {
      // `usePathname` til prefiksisiz, ammo dinamik segmentlar bilan
      // toʻldirilgan manzilni qaytaradi — shuning uchun uni toʻgʻridan-toʻgʻri
      // yangi til bilan qayta yozamiz.
      router.replace(pathname, { locale: next });
    });
  }

  return (
    <div
      role="group"
      aria-label={t('languageSwitcher')}
      className={cn(
        'rounded-button border-border bg-surface flex items-center gap-0.5 border p-0.5',
        isPending && 'opacity-60',
        className,
      )}
    >
      {locales.map((locale) => (
        <button
          key={locale}
          type="button"
          lang={locale}
          onClick={() => switchTo(locale)}
          aria-current={locale === active ? 'true' : undefined}
          title={localeLabels[locale]}
          disabled={isPending}
          className={cn(
            'min-w-9 rounded-[6px] px-2 py-1 text-xs font-semibold tracking-wide transition-colors',
            locale === active
              ? 'bg-accent-soft text-accent-deep'
              : 'text-ink-muted hover:text-ink',
          )}
        >
          {localeShortLabels[locale]}
        </button>
      ))}
    </div>
  );
}
