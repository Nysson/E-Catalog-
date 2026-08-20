'use client';

import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import { HelpCircle } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

export const TooltipProvider = TooltipPrimitive.Provider;

/**
 * Texnik atamalar yonidagi "?" tugmasi (masalan PEI klass nima ekani).
 * Klaviatura va sensorli ekranda ham ochiladi.
 */
export function InfoTooltip({
  content,
  label,
  className,
}: {
  content: string;
  label: string;
  className?: string;
}) {
  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger asChild>
        <button
          type="button"
          aria-label={label}
          className={cn(
            'text-ink-muted hover:text-accent-deep inline-flex size-5 items-center justify-center rounded-full transition-colors',
            className,
          )}
        >
          <HelpCircle aria-hidden className="size-4" />
        </button>
      </TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content
          side="top"
          sideOffset={6}
          collisionPadding={12}
          className="rounded-button bg-ink text-bg shadow-raised z-50 max-w-64 px-3 py-2 text-xs leading-relaxed"
        >
          {content}
          <TooltipPrimitive.Arrow className="fill-[var(--ink)]" />
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}
