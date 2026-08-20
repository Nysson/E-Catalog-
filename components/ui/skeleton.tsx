import { cn } from '@/lib/utils/cn';

/** Yuklanish holati — spinner emas, kontent shakliga mos skeleton. */
export function Skeleton({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      aria-hidden
      className={cn('rounded-image bg-surface-alt animate-pulse', className)}
      {...props}
    />
  );
}
