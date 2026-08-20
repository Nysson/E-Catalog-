import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils/cn';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap',
  {
    variants: {
      tone: {
        neutral: 'bg-surface-alt text-ink-muted',
        accent: 'bg-accent-soft text-accent-deep',
        success: 'bg-success/12 text-success-ink',
        warn: 'bg-warn/15 text-warn-ink',
        danger: 'bg-danger/12 text-danger-ink',
        ink: 'bg-ink text-bg',
      },
    },
    defaultVariants: { tone: 'neutral' },
  },
);

type BadgeProps = React.ComponentProps<'span'> & VariantProps<typeof badgeVariants>;

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}

export { badgeVariants };
