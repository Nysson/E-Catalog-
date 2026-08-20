import { createStaticSupabase } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import { EMPTY_SEARCH, searchResultSchema, type SearchResult } from './types';

export { EMPTY_SEARCH, searchResultSchema };
export type { SearchResult, SearchProduct } from './types';

/** Tezkor qidiruv: mahsulot, kolleksiya va brendlar guruhlangan holda. */
export async function searchAll(query: string, limit = 6): Promise<SearchResult> {
  const trimmed = query.trim();
  if (!isSupabaseConfigured() || trimmed.length === 0) return EMPTY_SEARCH;

  const { data, error } = await createStaticSupabase().rpc('search_all', {
    p_query: trimmed,
    p_limit: limit,
  });

  if (error) return { ...EMPTY_SEARCH, query: trimmed };

  return searchResultSchema.parse(data);
}
