'use client';

import { useRef, useState, useTransition } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Loader2,
  Plus,
  Upload,
} from 'lucide-react';
import {
  analyzeImportAction,
  commitImportAction,
  type ImportPreview,
} from '@/app/admin/actions/import';
import { Button } from '@/components/ui/button';
import { adminText } from '@/lib/admin/strings';
import type { ImportKind } from '@/lib/import/columns';
import { cn } from '@/lib/utils/cn';

/**
 * Excel import: fayl → tekshiruv → oldindan koʻrish → tasdiqlash.
 * Bazaga faqat admin tasdiqlagandan keyin yoziladi.
 */
export function ImportPanel() {
  const [kind, setKind] = useState<ImportKind>('products');
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ created: number; updated: number } | null>(null);
  const [isDragging, setDragging] = useState(false);
  const [isAnalyzing, startAnalyze] = useTransition();
  const [isCommitting, startCommit] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  function analyze(file: File) {
    setError(null);
    setDone(null);
    setPreview(null);

    const formData = new FormData();
    formData.set('file', file);
    formData.set('kind', kind);

    startAnalyze(async () => {
      const result = await analyzeImportAction(formData);
      if (result.ok) setPreview(result);
      else setError(result.reason);
    });
  }

  function commit() {
    if (!preview) return;

    startCommit(async () => {
      const result = await commitImportAction({
        kind: preview.kind,
        fileName: preview.fileName,
        rows: preview.rows,
        errors: preview.errors,
      });

      if (result.ok) {
        setDone({ created: result.created, updated: result.updated });
        setPreview(null);
      } else {
        setError(result.reason);
      }
    });
  }

  async function downloadErrors() {
    if (!preview || preview.errors.length === 0) return;

    const response = await fetch('/admin/import/xatolar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ errors: preview.errors }),
    });

    if (!response.ok) return;

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'import-xatolari.xlsx';
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <div
          role="group"
          className="rounded-button border-border bg-surface flex items-center gap-0.5 border p-0.5"
        >
          {(['products', 'stock'] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => {
                setKind(option);
                setPreview(null);
                setDone(null);
                setError(null);
              }}
              aria-pressed={kind === option}
              className={cn(
                'min-h-9 rounded-[6px] px-3.5 text-sm font-medium transition-colors',
                kind === option
                  ? 'bg-accent-soft text-accent-deep'
                  : 'text-ink-muted hover:text-ink',
              )}
            >
              {option === 'products'
                ? adminText.imports.kindProducts
                : adminText.imports.kindStock}
            </button>
          ))}
        </div>

        <Button variant="outline" size="sm" asChild>
          <a href={`/admin/import/namuna?kind=${kind}`} download>
            <Download aria-hidden />
            {kind === 'products' ? adminText.imports.template : adminText.imports.templateStock}
          </a>
        </Button>
      </div>

      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          const file = event.dataTransfer.files[0];
          if (file) analyze(file);
        }}
        className={cn(
          'rounded-card flex flex-col items-center justify-center border-2 border-dashed px-6 py-12 text-center transition-colors',
          isDragging ? 'border-accent bg-accent-soft' : 'border-border bg-surface',
        )}
      >
        <FileSpreadsheet aria-hidden className="text-ink-muted size-10" strokeWidth={1.5} />
        <p className="text-ink-muted mt-4 max-w-sm text-sm">{adminText.imports.dropzone}</p>

        <input
          ref={inputRef}
          type="file"
          accept=".xlsx"
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) analyze(file);
            event.target.value = '';
          }}
        />

        <Button
          className="mt-5"
          onClick={() => inputRef.current?.click()}
          disabled={isAnalyzing}
        >
          {isAnalyzing ? (
            <>
              <Loader2 aria-hidden className="animate-spin" />
              {adminText.imports.analyzing}
            </>
          ) : (
            <>
              <Upload aria-hidden />
              {adminText.imports.analyze}
            </>
          )}
        </Button>
      </div>

      {error ? (
        <p role="alert" className="rounded-card bg-danger/10 text-danger px-4 py-3 text-sm">
          {error}
        </p>
      ) : null}

      {done ? (
        <div className="rounded-card border-success/30 bg-success/10 flex items-center gap-3 border px-4 py-3">
          <CheckCircle2 aria-hidden className="text-success size-5 shrink-0" />
          <p className="text-sm">
            <strong>{adminText.imports.success}.</strong> {adminText.imports.willCreate}:{' '}
            {done.created} · {adminText.imports.willUpdate}: {done.updated}
          </p>
        </div>
      ) : null}

      {preview ? (
        <section className="rounded-card border-border bg-surface border">
          <header className="border-border border-b px-5 py-3">
            <h2 className="text-sm font-semibold">{adminText.imports.preview}</h2>
            <p className="text-ink-muted mt-0.5 text-xs">{preview.fileName}</p>
          </header>

          <div className="bg-border grid gap-px sm:grid-cols-4">
            <Stat label={adminText.imports.rowsTotal} value={preview.rowsTotal} />
            <Stat
              label={adminText.imports.willCreate}
              value={preview.willCreate}
              tone="success"
            />
            <Stat
              label={adminText.imports.willUpdate}
              value={preview.willUpdate}
              tone="accent"
            />
            <Stat
              label={adminText.imports.failed}
              value={preview.errors.length}
              tone={preview.errors.length > 0 ? 'danger' : 'neutral'}
            />
          </div>

          {preview.unknownHeaders.length > 0 ? (
            <p className="border-border text-warn flex items-start gap-2 border-t px-5 py-3 text-xs">
              <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0" />
              Notanish ustunlar (eʼtiborsiz qoldiriladi): {preview.unknownHeaders.join(', ')}
            </p>
          ) : null}

          {preview.errors.length > 0 ? (
            <div className="border-border border-t">
              <div className="flex items-center justify-between gap-4 px-5 py-3">
                <h3 className="text-danger text-sm font-semibold">
                  {adminText.imports.errorsTitle}
                </h3>
                <Button variant="ghost" size="sm" onClick={downloadErrors}>
                  <Download aria-hidden />
                  {adminText.imports.downloadErrors}
                </Button>
              </div>

              <ul className="border-border max-h-64 overflow-y-auto border-t">
                {preview.errors.slice(0, 100).map((rowError, index) => (
                  <li
                    key={`${rowError.row}-${rowError.column}-${index}`}
                    className="border-border flex flex-wrap items-baseline gap-x-3 border-b px-5 py-2 text-xs last:border-b-0"
                  >
                    <span className="font-semibold tabular-nums">
                      {rowError.row}-{adminText.imports.row}
                    </span>
                    <span className="text-ink-muted">{rowError.column}</span>
                    <span className="text-danger">{rowError.message}</span>
                    {rowError.value ? (
                      <span className="text-ink-muted">«{rowError.value}»</span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <footer className="border-border flex flex-wrap gap-3 border-t px-5 py-4">
            <Button onClick={commit} disabled={isCommitting || preview.rows.length === 0}>
              {isCommitting ? (
                <>
                  <Loader2 aria-hidden className="animate-spin" />
                  {adminText.imports.confirming}
                </>
              ) : (
                <>
                  <Plus aria-hidden />
                  {adminText.imports.confirm} · {preview.rows.length}
                </>
              )}
            </Button>
            <Button variant="ghost" onClick={() => setPreview(null)}>
              {adminText.imports.cancel}
            </Button>
          </footer>
        </section>
      ) : null}
    </div>
  );
}

function Stat({
  label,
  value,
  tone = 'neutral',
}: {
  label: string;
  value: number;
  tone?: 'neutral' | 'success' | 'accent' | 'danger';
}) {
  const toneClass =
    tone === 'success'
      ? 'text-success'
      : tone === 'accent'
        ? 'text-accent-deep'
        : tone === 'danger'
          ? 'text-danger'
          : '';

  return (
    <div className="bg-surface px-5 py-4">
      <p className="text-ink-muted text-xs">{label}</p>
      <p className={cn('mt-1 text-2xl font-bold tabular-nums', toneClass)}>{value}</p>
    </div>
  );
}
