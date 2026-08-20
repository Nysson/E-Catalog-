import { Skeleton } from '@/components/ui/skeleton';

/** Katalog yuklanish holati — spinner emas, kontent shakli. */
export function CatalogSkeleton({ columns = 3 }: { columns?: number }) {
  const columnClass =
    columns === 2
      ? 'grid-cols-2'
      : columns === 4
        ? 'grid-cols-2 md:grid-cols-3 xl:grid-cols-4'
        : 'grid-cols-2 md:grid-cols-3';

  return (
    <div className={`grid gap-x-4 gap-y-8 ${columnClass}`}>
      {Array.from({ length: 12 }).map((_, index) => (
        <div key={index}>
          <Skeleton className="rounded-card aspect-square" />
          <Skeleton className="mt-3 h-4 w-4/5" />
          <Skeleton className="mt-2 h-3 w-3/5" />
          <Skeleton className="mt-2 h-4 w-2/5" />
        </div>
      ))}
    </div>
  );
}
