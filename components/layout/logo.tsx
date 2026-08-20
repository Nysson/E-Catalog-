import { Link } from '@/i18n/navigation';
import { routes } from '@/lib/routes';
import { siteConfig } from '@/lib/site-config';
import { cn } from '@/lib/utils/cn';

/** Logotip: plitka tarhini eslatuvchi 2×2 kvadrat + nom. */
export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href={routes.home}
      aria-label={siteConfig.name}
      className={cn('group flex items-center gap-2.5', className)}
    >
      <span
        aria-hidden
        className="ring-border-strong group-hover:ring-accent grid size-8 shrink-0 grid-cols-2 gap-[2px] rounded-[3px] p-[2px] ring-1 transition-colors"
      >
        <span className="bg-accent rounded-[1px]" />
        <span className="bg-accent/35 rounded-[1px]" />
        <span className="bg-accent/35 rounded-[1px]" />
        <span className="bg-accent rounded-[1px]" />
      </span>
      <span className="font-display text-[17px] leading-none font-extrabold tracking-tight">
        Stroy<span className="text-accent">Dom</span>
      </span>
    </Link>
  );
}
