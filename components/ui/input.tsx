import { cn } from '@/lib/utils/cn';

export function Input({ className, type = 'text', ...props }: React.ComponentProps<'input'>) {
  return (
    <input
      type={type}
      className={cn(
        'rounded-button border-border bg-surface text-ink h-11 w-full border px-3.5 text-sm transition-colors',
        'placeholder:text-ink-muted focus:border-accent focus:outline-none',
        'disabled:cursor-not-allowed disabled:opacity-60',
        className,
      )}
      {...props}
    />
  );
}

export function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      className={cn(
        'rounded-button border-border bg-surface text-ink min-h-24 w-full border px-3.5 py-2.5 text-sm transition-colors',
        'placeholder:text-ink-muted focus:border-accent focus:outline-none',
        className,
      )}
      {...props}
    />
  );
}
