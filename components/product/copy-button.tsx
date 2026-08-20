'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Check, Copy } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

/**
 * Nusxalash tugmasi. Artikulni sotuvchiga aytish yoki hisobni Telegram'ga
 * tashlash — ikkalasi ham shu tugmadan oʻtadi.
 */
export function CopyButton({
  value,
  label,
  className,
  children,
}: {
  value: string;
  label?: string;
  className?: string;
  children?: React.ReactNode;
}) {
  const t = useTranslations('common');
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Clipboard API mavjud emas (eski brauzer yoki HTTP) — zaxira usul.
      const area = document.createElement('textarea');
      area.value = value;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
    }

    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={label ?? t('copy')}
      className={cn(
        'rounded-button text-ink-muted hover:bg-surface-alt hover:text-ink inline-flex min-h-9 items-center gap-1.5 px-2 text-sm transition-colors',
        className,
      )}
    >
      {children}
      {copied ? (
        <Check aria-hidden className="text-success size-4" />
      ) : (
        <Copy aria-hidden className="size-4" />
      )}
      <span className="sr-only">{copied ? t('copied') : t('copy')}</span>
    </button>
  );
}
