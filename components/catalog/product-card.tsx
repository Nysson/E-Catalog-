import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { SmartImage } from '@/components/ui/smart-image';
import { withGeneratedSize } from '@/lib/images/tile-url';
import { Badge } from '@/components/ui/badge';
import { StockBadge } from './stock-badge';
import { routes } from '@/lib/routes';
import { pickLocalized } from '@/lib/catalog/schema';
import { formatPrice } from '@/lib/utils/format';
import type { ProductCard as ProductCardData } from '@/lib/catalog/queries';
import type { Locale } from '@/i18n/routing';
import { cn } from '@/lib/utils/cn';

type Props = {
  product: ProductCardData;
  /** Grid zichligi — `sizes` atributini toʻgʻri hisoblash uchun. */
  columns: number;
  priority?: boolean;
};

export function ProductCardView({ product, columns, priority = false }: Props) {
  const locale = useLocale() as Locale;
  const t = useTranslations('product');
  const tCommon = useTranslations('common');
  const tSurface = useTranslations('surface');

  const name = pickLocalized(product.name, locale);
  const primary = product.images[0];
  const hover = product.images[1];
  const alt = primary ? pickLocalized(primary.alt, locale) || name : name;

  // Har bir ustun kengligi: mobilda 2 ustun, desktopda `columns` ta.
  const sizes = `(min-width: 1024px) ${Math.round(100 / columns)}vw, (min-width: 640px) 33vw, 50vw`;

  return (
    <article className="group relative">
      <Link href={routes.product(product.slug)} className="block">
        <div className="rounded-card bg-surface-alt relative aspect-square overflow-hidden">
          {primary ? (
            <SmartImage
              src={withGeneratedSize(primary.url, 640)}
              alt={alt}
              fill
              sizes={sizes}
              priority={priority}
              placeholder={primary.blur ? 'blur' : 'empty'}
              blurDataURL={primary.blur ?? undefined}
              className={cn(
                'object-cover transition-opacity duration-300 ease-out',
                hover && 'group-hover:opacity-0',
              )}
            />
          ) : null}

          {/* Ikkinchi rasm — interyerdagi koʻrinish. Plitkani aynan shu sotadi. */}
          {hover ? (
            <SmartImage
              src={withGeneratedSize(hover.url, 640)}
              alt=""
              aria-hidden
              fill
              sizes={sizes}
              loading="lazy"
              className="can-hover:block hidden scale-[1.02] object-cover opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100"
            />
          ) : null}

          <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5">
            {product.is_new ? <Badge tone="ink">{t('new')}</Badge> : null}
            {product.is_sale ? <Badge tone="danger">{t('sale')}</Badge> : null}
          </div>

          <div className="absolute right-3 bottom-3">
            <StockBadge status={product.stock_status} />
          </div>
        </div>

        <div className="mt-3 space-y-1.5">
          <h3 className="text-ink group-hover:text-accent-deep line-clamp-2 text-sm leading-snug font-semibold">
            {name}
          </h3>
          <p className="text-ink-muted text-xs">
            {product.size.replace('x', '×')} · {tSurface(product.surface as 'mat')}
            {product.brand_name ? ` · ${product.brand_name}` : ''}
          </p>

          {product.price_per_sqm !== null ? (
            <p className="flex flex-wrap items-baseline gap-x-2">
              <span className="text-ink text-base font-bold">
                {formatPrice(product.price_per_sqm, locale)}{' '}
                <span className="text-ink-muted text-xs font-medium">
                  {tCommon('sum')}/{tCommon('sqm')}
                </span>
              </span>
              {product.old_price_per_sqm !== null ? (
                <span className="text-ink-muted text-xs line-through">
                  {formatPrice(product.old_price_per_sqm, locale)}
                </span>
              ) : null}
            </p>
          ) : (
            <p className="text-accent-deep text-sm font-semibold">
              {tCommon('priceOnRequest')}
            </p>
          )}
        </div>
      </Link>
    </article>
  );
}
