'use client';

import { useState, useTransition } from 'react';
import { Loader2, RotateCcw } from 'lucide-react';
import { rollbackImportAction } from '@/app/admin/actions/import';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { adminText } from '@/lib/admin/strings';
import { formatDateTime } from '@/lib/utils/format';

export type ImportLogRow = {
  id: string;
  file_name: string;
  kind: string;
  rows_total: number;
  rows_ok: number;
  rows_failed: number;
  rolled_back: boolean;
  created_at: string;
};

/** Import tarixi va bitta bosishda qaytarish. */
export function ImportHistory({ logs }: { logs: ImportLogRow[] }) {
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  function rollback(id: string) {
    setPendingId(id);
    setMessage(null);

    startTransition(async () => {
      const result = await rollbackImportAction(id);
      setMessage(
        result.ok ? adminText.imports.rollbackDone : (result.reason ?? adminText.common.error),
      );
      setPendingId(null);
    });
  }

  if (logs.length === 0) {
    return (
      <p className="rounded-card border-border text-ink-muted border border-dashed py-10 text-center text-sm">
        {adminText.imports.noHistory}
      </p>
    );
  }

  return (
    <div className="rounded-card border-border bg-surface overflow-hidden border">
      {message ? (
        <p className="border-border bg-surface-alt border-b px-5 py-2 text-sm">{message}</p>
      ) : null}

      <ul className="divide-border divide-y">
        {logs.map((log) => (
          <li key={log.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{log.file_name}</p>
              <p className="text-ink-muted text-xs">
                {formatDateTime(log.created_at, 'uz')} ·{' '}
                {log.kind === 'products'
                  ? adminText.imports.kindProducts
                  : adminText.imports.kindStock}
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <Badge tone="success">{log.rows_ok}</Badge>
              {log.rows_failed > 0 ? <Badge tone="danger">{log.rows_failed}</Badge> : null}
            </div>

            {log.rolled_back ? (
              <Badge tone="neutral">{adminText.imports.rolledBack}</Badge>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => rollback(log.id)}
                disabled={isPending && pendingId === log.id}
              >
                {isPending && pendingId === log.id ? (
                  <Loader2 aria-hidden className="animate-spin" />
                ) : (
                  <RotateCcw aria-hidden />
                )}
                {adminText.imports.rollback}
              </Button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
