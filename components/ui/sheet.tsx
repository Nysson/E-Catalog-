'use client';

import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

/**
 * Bottom sheet (mobil) va yon panel (desktop).
 * Katalog filtri mobilda aynan shu komponentda ochiladi.
 */
export const Sheet = DialogPrimitive.Root;
export const SheetTrigger = DialogPrimitive.Trigger;
export const SheetClose = DialogPrimitive.Close;

export function SheetContent({
  className,
  children,
  side = 'bottom',
  title,
  description,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  side?: 'bottom' | 'left' | 'right';
  title: string;
  description?: string;
}) {
  const sideClasses = {
    bottom:
      'inset-x-0 bottom-0 max-h-[88svh] rounded-t-card data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom',
    left: 'inset-y-0 left-0 h-full w-[min(22rem,88vw)] rounded-r-card',
    right: 'inset-y-0 right-0 h-full w-[min(22rem,88vw)] rounded-l-card',
  } as const;

  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[var(--overlay)] backdrop-blur-[2px]" />
      <DialogPrimitive.Content
        className={cn(
          'border-border bg-surface shadow-raised fixed z-50 flex flex-col outline-none',
          sideClasses[side],
          className,
        )}
        {...props}
      >
        <div className="border-border flex items-center justify-between gap-4 border-b px-5 py-4">
          <DialogPrimitive.Title className="font-display text-base font-bold">
            {title}
          </DialogPrimitive.Title>
          <DialogPrimitive.Close
            className="rounded-button text-ink-muted hover:bg-surface-alt hover:text-ink inline-flex size-9 items-center justify-center transition-colors"
            aria-label="×"
          >
            <X aria-hidden className="size-5" />
          </DialogPrimitive.Close>
        </div>
        {description ? (
          <DialogPrimitive.Description className="text-ink-muted px-5 pt-3 text-sm">
            {description}
          </DialogPrimitive.Description>
        ) : (
          <DialogPrimitive.Description className="sr-only">{title}</DialogPrimitive.Description>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export function SheetFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'border-border bg-surface sticky bottom-0 flex gap-3 border-t px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]',
        className,
      )}
      {...props}
    />
  );
}
