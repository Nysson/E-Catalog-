'use client';

import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils/cn';

type Props = {
  id: string;
  label: string;
  count: number;
  checked: boolean;
  onToggle: () => void;
};

/**
 * Filtr varianti: nomi, yonida nechta mahsulot borligi.
 * Natija 0 boʻladigan variant oʻchirilgan holatda qoladi — mijoz "boʻsh"
 * kombinatsiyaga bosib, natijasiz sahifaga tushmasligi uchun.
 */
export function FilterOption({ id, label, count, checked, onToggle }: Props) {
  const disabled = count === 0 && !checked;

  return (
    <label
      htmlFor={id}
      className={cn(
        'rounded-button flex min-h-11 cursor-pointer items-center gap-3 px-1 transition-colors',
        disabled ? 'cursor-not-allowed opacity-40' : 'hover:bg-surface-alt',
      )}
    >
      <Checkbox
        id={id}
        checked={checked}
        disabled={disabled}
        onCheckedChange={onToggle}
        aria-label={`${label} (${count})`}
      />
      <span className="text-ink flex-1 text-sm">{label}</span>
      <span className="text-ink-muted text-xs tabular-nums">{count}</span>
    </label>
  );
}
