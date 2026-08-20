import { z } from 'zod';
import { leadSourceSchema, localeSchema } from '@/lib/catalog/schema';

/**
 * Ariza formasi. Bir xil sxema mijozda (react-hook-form) va serverda
 * (server action) ishlatiladi — mijoz tomonidagi tekshiruvni chetlab oʻtish
 * hech narsa bermaydi.
 */
export const leadFormSchema = z.object({
  name: z.string().trim().min(2, 'name').max(100, 'name'),
  phone: z
    .string()
    .trim()
    .transform((value) => value.replace(/[^\d+]/g, ''))
    .refine((value) => /^\+?[0-9]{9,15}$/.test(value), 'phone'),
  message: z.string().trim().max(1000).optional(),
  productSlug: z.string().max(120).optional(),
  storeSlug: z.string().max(120).optional(),
  source: leadSourceSchema.default('web'),
  locale: localeSchema.default('uz'),
  /** Honeypot: odam bu maydonni koʻrmaydi, bot toʻldiradi. */
  website: z.string().max(0).optional(),
  /** Telegram Mini App'dan kelgan foydalanuvchi id'si. */
  telegramId: z.number().int().positive().optional(),
  utm: z.record(z.string(), z.string()).optional(),
});

export type LeadFormValues = z.input<typeof leadFormSchema>;
export type LeadPayload = z.output<typeof leadFormSchema>;

export type LeadResult =
  { ok: true; id: string } | { ok: false; reason: 'rate_limited' | 'invalid' | 'server' };
