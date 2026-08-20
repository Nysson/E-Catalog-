import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils/cn';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-button text-sm font-semibold whitespace-nowrap transition-colors outline-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-accent-strong text-white hover:bg-accent-deep',
        secondary: 'bg-ink text-bg hover:opacity-90',
        outline: 'border border-border bg-surface text-ink hover:bg-surface-alt',
        ghost: 'text-ink hover:bg-surface-alt',
        subtle: 'bg-accent-soft text-accent-deep hover:bg-accent-soft/70',
        danger: 'bg-danger text-white hover:opacity-90',
      },
      size: {
        // Tegish maydoni mobilda ≥ 44px boʻlishi uchun sm ham 40px dan past emas.
        sm: 'h-10 px-3.5',
        md: 'h-11 px-5',
        lg: 'h-12 px-6 text-base',
        icon: 'size-11',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);

type ButtonProps = React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean };

export function Button({ className, variant, size, asChild, ...props }: ButtonProps) {
  const Component = asChild ? Slot : 'button';
  return <Component className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

export { buttonVariants };
