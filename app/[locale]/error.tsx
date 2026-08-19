'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';

export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations('errors');

  useEffect(() => {
    console.error('Sahifa xatosi:', error.digest ?? error.message);
  }, [error]);

  return (
    <div className="container-page flex min-h-[60svh] flex-col items-center justify-center py-20 text-center">
      <h1 className="text-2xl font-bold sm:text-3xl">{t('genericTitle')}</h1>
      <p className="mt-3 max-w-md text-sm text-ink-muted">{t('genericText')}</p>
      <button
        type="button"
        onClick={reset}
        className="mt-8 inline-flex min-h-11 items-center rounded-button bg-accent px-6 text-sm font-semibold text-white transition-colors hover:bg-accent-deep"
      >
        {t('retry')}
      </button>
    </div>
  );
}
