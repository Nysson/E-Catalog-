import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import type { StockStatus } from '@/lib/catalog/schema';

const TONE: Record<StockStatus, 'success' | 'warn' | 'danger' | 'neutral'> = {
  bor: 'success',
  kam: 'warn',
  yoq: 'danger',
  buyurtmaga: 'neutral',
};

/**
 * Qoldiq badge'i — mijozning eng koʻp beriladigan savoliga javob.
 * Server komponentda ham ishlaydi, chunki `useTranslations` ikkala muhitda bor.
 */
export function StockBadge({ status, className }: { status: StockStatus; className?: string }) {
  const t = useTranslations('stock');

  return (
    <Badge tone={TONE[status]} className={className}>
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {t(status)}
    </Badge>
  );
}
