'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';
import { SmartImage } from '@/components/ui/smart-image';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { pickLocalized } from '@/lib/catalog/schema';
import type { ProductImage } from '@/lib/catalog/product';
import type { Locale } from '@/i18n/routing';
import { cn } from '@/lib/utils/cn';

/**
 * Mahsulot galereyasi: asosiy rasm, thumbnail'lar va lupa (lightbox).
 * Klaviatura bilan ham boshqariladi — thumbnail'lar oddiy tugmalar.
 */
export function Gallery({ images, title }: { images: ProductImage[]; title: string }) {
  const locale = useLocale() as Locale;
  const t = useTranslations('productPage.gallery');
  const [index, setIndex] = useState(0);

  if (images.length === 0) {
    return <div className="rounded-card bg-surface-alt aspect-square w-full" />;
  }

  const safeIndex = Math.min(index, images.length - 1);
  const current = images[safeIndex] as ProductImage;
  const alt = pickLocalized(current.alt, locale) || title;

  const move = (delta: number) => {
    setIndex((value) => (value + delta + images.length) % images.length);
  };

  return (
    <div className="space-y-3">
      <div className="rounded-card bg-surface-alt relative aspect-square overflow-hidden">
        <SmartImage
          key={current.url}
          src={current.url}
          alt={alt}
          fill
          priority
          sizes="(min-width: 1024px) 45vw, 100vw"
          placeholder={current.blur ? 'blur' : 'empty'}
          blurDataURL={current.blur ?? undefined}
          className="object-cover"
        />

        <Dialog>
          <DialogTrigger asChild>
            <button
              type="button"
              aria-label={t('zoom')}
              className="rounded-button bg-surface/90 text-ink shadow-subtle hover:bg-surface absolute top-3 right-3 inline-flex size-11 items-center justify-center backdrop-blur transition-colors"
            >
              <ZoomIn aria-hidden className="size-5" />
            </button>
          </DialogTrigger>
          <DialogContent
            title={title}
            closeLabel={t('close')}
            className="sm:w-[min(56rem,94vw)]"
          >
            <div className="rounded-card bg-surface-alt relative aspect-square w-full overflow-hidden">
              <SmartImage
                src={current.url}
                alt={alt}
                fill
                sizes="(min-width: 640px) 56rem, 94vw"
                className="object-contain"
              />
            </div>
          </DialogContent>
        </Dialog>

        {images.length > 1 ? (
          <>
            <button
              type="button"
              aria-label={t('previous')}
              onClick={() => move(-1)}
              className="bg-surface/85 text-ink shadow-subtle hover:bg-surface absolute top-1/2 left-3 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full backdrop-blur transition-colors"
            >
              <ChevronLeft aria-hidden className="size-5" />
            </button>
            <button
              type="button"
              aria-label={t('next')}
              onClick={() => move(1)}
              className="bg-surface/85 text-ink shadow-subtle hover:bg-surface absolute top-1/2 right-3 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full backdrop-blur transition-colors"
            >
              <ChevronRight aria-hidden className="size-5" />
            </button>
          </>
        ) : null}
      </div>

      {images.length > 1 ? (
        <ul aria-label={t('thumbnails')} className="grid grid-cols-5 gap-2">
          {images.map((image, position) => (
            <li key={image.url}>
              <button
                type="button"
                onClick={() => setIndex(position)}
                aria-current={position === safeIndex ? 'true' : undefined}
                aria-label={pickLocalized(image.alt, locale) || title}
                className={cn(
                  'rounded-image relative block aspect-square w-full overflow-hidden border-2 transition-colors',
                  position === safeIndex
                    ? 'border-accent'
                    : 'hover:border-border-strong border-transparent',
                )}
              >
                <SmartImage
                  src={image.url}
                  alt=""
                  aria-hidden
                  fill
                  sizes="15vw"
                  className="object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
