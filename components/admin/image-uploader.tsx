'use client';

import { useRef, useState, useTransition } from 'react';
import { CheckCircle2, ImageUp, Loader2, XCircle } from 'lucide-react';
import { uploadImagesAction, type UploadOutcome } from '@/app/admin/actions/images';
import { Button } from '@/components/ui/button';
import { adminText } from '@/lib/admin/strings';
import { imageTypeSchema, type ImageType } from '@/lib/catalog/schema';
import { cn } from '@/lib/utils/cn';

const TYPES = imageTypeSchema.options.filter((type) => type !== 'video') as Exclude<
  ImageType,
  'video'
>[];

const REASONS: Record<string, string> = {
  tooLarge: adminText.images.tooLarge,
  wrongType: adminText.images.wrongType,
  unmatched: adminText.images.unmatched,
  failed: adminText.common.error,
};

/** Drag&drop rasm yuklash: SKU boʻyicha avtomatik biriktirish bilan. */
export function ImageUploader() {
  const [type, setType] = useState<Exclude<ImageType, 'video'>>('studiya');
  const [results, setResults] = useState<UploadOutcome[]>([]);
  const [isDragging, setDragging] = useState(false);
  const [isPending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  function upload(files: FileList | File[]) {
    const list = Array.from(files);
    if (list.length === 0) return;

    const formData = new FormData();
    formData.set('type', type);
    for (const file of list) formData.append('files', file);

    startTransition(async () => {
      const outcome = await uploadImagesAction(formData);
      setResults(outcome);
    });
  }

  const matched = results.filter((result) => result.ok).length;

  return (
    <div className="space-y-6">
      <div
        role="group"
        aria-label={adminText.images.type}
        className="rounded-button border-border bg-surface flex items-center gap-0.5 border p-0.5"
      >
        {TYPES.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setType(option)}
            aria-pressed={type === option}
            className={cn(
              'min-h-9 rounded-[6px] px-3.5 text-sm font-medium transition-colors',
              type === option
                ? 'bg-accent-soft text-accent-deep'
                : 'text-ink-muted hover:text-ink',
            )}
          >
            {adminText.images.types[option]}
          </button>
        ))}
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
          upload(event.dataTransfer.files);
        }}
        className={cn(
          'rounded-card flex flex-col items-center justify-center border-2 border-dashed px-6 py-12 text-center transition-colors',
          isDragging ? 'border-accent bg-accent-soft' : 'border-border bg-surface',
        )}
      >
        <ImageUp aria-hidden className="text-ink-muted size-10" strokeWidth={1.5} />
        <p className="text-ink-muted mt-4 max-w-sm text-sm">{adminText.images.dropzone}</p>

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple
          className="sr-only"
          onChange={(event) => {
            if (event.target.files) upload(event.target.files);
            event.target.value = '';
          }}
        />

        <Button className="mt-5" onClick={() => inputRef.current?.click()} disabled={isPending}>
          {isPending ? (
            <>
              <Loader2 aria-hidden className="animate-spin" />
              {adminText.images.uploading}
            </>
          ) : (
            adminText.images.upload
          )}
        </Button>
      </div>

      {results.length > 0 ? (
        <section className="rounded-card border-border bg-surface border">
          <header className="border-border border-b px-5 py-3">
            <h2 className="text-sm font-semibold">
              {adminText.images.done} · {adminText.images.matched}: {matched} / {results.length}
            </h2>
          </header>
          <ul className="divide-border divide-y">
            {results.map((result) => (
              <li key={result.fileName} className="flex items-center gap-3 px-5 py-2.5 text-sm">
                {result.ok ? (
                  <CheckCircle2 aria-hidden className="text-success size-4 shrink-0" />
                ) : (
                  <XCircle aria-hidden className="text-danger size-4 shrink-0" />
                )}
                <span className="min-w-0 flex-1 truncate">{result.fileName}</span>
                <span className="text-ink-muted text-xs">
                  {result.ok ? result.sku : REASONS[result.reason ?? 'failed']}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
