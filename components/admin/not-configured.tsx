import { AlertTriangle } from 'lucide-react';
import { adminText } from '@/lib/admin/strings';

/** Supabase ulanmaganda koʻrsatiladigan tushunarli holat. */
export function NotConfigured() {
  return (
    <div className="rounded-card border-border flex flex-col items-center justify-center border border-dashed py-16 text-center">
      <AlertTriangle aria-hidden className="text-warn size-10" strokeWidth={1.5} />
      <h2 className="mt-4 text-lg font-semibold">{adminText.common.notConfigured}</h2>
      <p className="text-ink-muted mt-2 max-w-sm text-sm">
        {adminText.common.notConfiguredHint}
      </p>
    </div>
  );
}
