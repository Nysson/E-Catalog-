import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { routes } from '@/lib/routes';
import { buildCatalogQuery, type CatalogParams } from '@/lib/catalog/filters';
import { cn } from '@/lib/utils/cn';

/**
 * Raqamli sahifalash. "Yana yuklash" tugmasidan farqli oʻlaroq, bu havolalar
 * serverda render qilinadi — qidiruv tizimlari barcha sahifalarni koʻra oladi.
 */
export async function Pagination({
  params,
  page,
  pages,
}: {
  params: CatalogParams;
  page: number;
  pages: number;
}) {
  const t = await getTranslations('catalog');
  if (pages <= 1) return null;

  const href = (target: number) =>
    `${routes.catalog}${buildCatalogQuery({ ...params, sahifa: target })}`;

  const numbers = pageNumbers(page, pages);

  return (
    <nav aria-label={t('page')} className="mt-12 flex items-center justify-center gap-1.5">
      {page > 1 ? (
        <Link
          href={href(page - 1)}
          rel="prev"
          aria-label={t('prev')}
          className="rounded-button border-border hover:bg-surface-alt inline-flex size-10 items-center justify-center border transition-colors"
        >
          <ChevronLeft aria-hidden className="size-4" />
        </Link>
      ) : null}

      {numbers.map((number, index) =>
        number === null ? (
          <span key={`gap-${index}`} aria-hidden className="text-ink-muted px-1">
            …
          </span>
        ) : (
          <Link
            key={number}
            href={href(number)}
            aria-current={number === page ? 'page' : undefined}
            className={cn(
              'rounded-button inline-flex size-10 items-center justify-center border text-sm font-semibold transition-colors',
              number === page
                ? 'border-accent bg-accent-strong text-white'
                : 'border-border hover:bg-surface-alt',
            )}
          >
            {number}
          </Link>
        ),
      )}

      {page < pages ? (
        <Link
          href={href(page + 1)}
          rel="next"
          aria-label={t('next')}
          className="rounded-button border-border hover:bg-surface-alt inline-flex size-10 items-center justify-center border transition-colors"
        >
          <ChevronRight aria-hidden className="size-4" />
        </Link>
      ) : null}
    </nav>
  );
}

/** 1 … 4 5 6 … 12 koʻrinishidagi sahifa raqamlari. */
function pageNumbers(page: number, pages: number): Array<number | null> {
  const result: Array<number | null> = [];
  const push = (value: number | null) => result.push(value);

  for (let index = 1; index <= pages; index += 1) {
    const near = Math.abs(index - page) <= 1;
    const edge = index === 1 || index === pages;

    if (near || edge) {
      push(index);
    } else if (result[result.length - 1] !== null) {
      push(null);
    }
  }

  return result;
}
