import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils/cn';

type Props = {
  title: string;
  subtitle?: string;
  action?: { href: string; label: string };
  className?: string;
};

export function SectionHeading({ title, subtitle, action, className }: Props) {
  return (
    <div className={cn('mb-8 flex flex-wrap items-end justify-between gap-4', className)}>
      <div className="max-w-2xl">
        <h2 className="text-2xl font-bold sm:text-3xl">{title}</h2>
        {subtitle ? (
          <p className="text-ink-muted mt-2 text-sm leading-relaxed sm:text-base">{subtitle}</p>
        ) : null}
      </div>
      {action ? (
        <Link
          href={action.href}
          className="text-accent-deep text-sm font-semibold underline-offset-4 hover:underline"
        >
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}
