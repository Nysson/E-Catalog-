import { requireAdmin } from '@/lib/admin/auth';
import { isSupabaseConfigured } from '@/lib/env';
import { AdminShell } from '@/components/admin/admin-shell';
import { NotConfigured } from '@/components/admin/not-configured';
import { ImageUploader } from '@/components/admin/image-uploader';
import { adminText } from '@/lib/admin/strings';

export const dynamic = 'force-dynamic';
export const metadata = { title: adminText.images.title };

export default async function AdminImagesPage() {
  const profile = await requireAdmin();

  return (
    <AdminShell profile={profile} title={adminText.images.title}>
      <p className="text-ink-muted mb-6 max-w-2xl text-sm">{adminText.images.subtitle}</p>
      {isSupabaseConfigured() ? <ImageUploader /> : <NotConfigured />}
    </AdminShell>
  );
}
