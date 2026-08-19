'use client';

import { createBrowserClient } from '@supabase/ssr';
import { requireSupabasePublicEnv } from '@/lib/env';
import type { Database } from './database.types';

/** Brauzer klienti — faqat anon kalit bilan, RLS himoyasi ostida. */
export function createClient() {
  const { url, anonKey } = requireSupabasePublicEnv();
  return createBrowserClient<Database>(url, anonKey);
}
