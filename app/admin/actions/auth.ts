'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { createServerSupabase } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import { ADMIN_LOGIN_PATH } from '@/lib/admin/auth';

const credentialsSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(6).max(200),
});

export type LoginState = { error: string | null };

/** Email va parol bilan kirish. Rolni sahifalarning oʻzi tekshiradi. */
export async function loginAction(
  _previous: LoginState,
  formData: FormData,
): Promise<LoginState> {
  if (!isSupabaseConfigured()) {
    return { error: 'notConfigured' };
  }

  const parsed = credentialsSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });

  if (!parsed.success) {
    return { error: 'invalid' };
  }

  const supabase = await createServerSupabase();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error || !data.user) {
    return { error: 'invalid' };
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', data.user.id)
    .maybeSingle();

  if (!profile || (profile.role !== 'admin' && profile.role !== 'manager')) {
    await supabase.auth.signOut();
    return { error: 'noAccess' };
  }

  redirect('/admin');
}

export async function logoutAction(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabase();
    await supabase.auth.signOut();
  }

  redirect(ADMIN_LOGIN_PATH);
}
