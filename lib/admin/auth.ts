import 'server-only';
import { redirect } from 'next/navigation';
import { createServerSupabase } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';

export type AdminProfile = {
  id: string;
  email: string;
  fullName: string | null;
  role: 'admin' | 'manager' | 'viewer';
};

export const ADMIN_LOGIN_PATH = '/admin/kirish';

/**
 * Joriy foydalanuvchi profilini qaytaradi (sessiya boʻlmasa — null).
 * `getUser()` ishlatiladi, `getSession()` emas: birinchisi tokenni serverda
 * tekshiradi, ikkinchisi esa cookie'dagi maʼlumotga ishonadi.
 */
export async function getAdminProfile(): Promise<AdminProfile | null> {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, email, full_name, role')
    .eq('id', user.id)
    .maybeSingle();

  if (!profile) return null;

  return {
    id: profile.id,
    email: profile.email,
    fullName: profile.full_name,
    role: profile.role,
  };
}

/** Xodim (admin yoki menejer) boʻlishini talab qiladi. */
export async function requireStaff(): Promise<AdminProfile> {
  const profile = await getAdminProfile();

  if (!profile || (profile.role !== 'admin' && profile.role !== 'manager')) {
    redirect(ADMIN_LOGIN_PATH);
  }

  return profile;
}

/** Faqat admin roli uchun (narx, mahsulot, kontent oʻzgartirishlari). */
export async function requireAdmin(): Promise<AdminProfile> {
  const profile = await getAdminProfile();

  if (!profile || profile.role !== 'admin') {
    redirect(ADMIN_LOGIN_PATH);
  }

  return profile;
}
