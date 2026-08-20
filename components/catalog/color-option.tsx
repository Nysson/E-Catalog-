'use client';

import { Check } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

type Props = {
  label: string;
  color: string;
  count: number;
  checked: boolean;
  onToggle: () => void;
};

/** Rang filtri — matn emas, vizual doira. Plitka tanlashda rang birinchi mezon. */
export function ColorOption({ label, color, count, checked, onToggle }: Props) {
  const disabled = count === 0 && !checked;

  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={disabled}
      aria-pressed={checked}
      aria-label={`${label} (${count})`}
      title={`${label} · ${count}`}
      className={cn(
        'rounded-button flex min-h-11 flex-col items-center gap-1.5 px-1 py-1 transition-opacity',
        disabled ? 'cursor-not-allowed opacity-30' : 'hover:opacity-90',
      )}
    >
      <span
        aria-hidden
        style={{ backgroundColor: color }}
        className={cn(
          'flex size-9 items-center justify-center rounded-full border transition-all',
          checked ? 'border-accent ring-accent ring-2 ring-offset-2' : 'border-border-strong',
        )}
      >
        {checked ? (
          <Check
            aria-hidden
            className={cn('size-4', isLight(color) ? 'text-ink' : 'text-white')}
            strokeWidth={3}
          />
        ) : null}
      </span>
      <span className="text-ink-muted text-[11px] leading-tight">{label}</span>
    </button>
  );
}

function isLight(hex: string): boolean {
  const value = Number.parseInt(hex.replace('#', ''), 16);
  if (!Number.isFinite(value)) return true;
  const r = (value >> 16) & 255;
  const g = (value >> 8) & 255;
  const b = value & 255;
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 > 0.6;
}
