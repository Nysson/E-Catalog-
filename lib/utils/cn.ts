import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Tailwind sinflarini birlashtiradi, konfliktli utilitalarni toʻgʻri yechadi. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
