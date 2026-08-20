import type { Metadata } from 'next';
import { LoginForm } from '@/components/admin/login-form';
import { adminText } from '@/lib/admin/strings';

export const metadata: Metadata = { title: adminText.login.title };

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex items-center gap-2.5">
          <span
            aria-hidden
            className="ring-border-strong grid size-9 grid-cols-2 gap-[2px] rounded-[3px] p-[2px] ring-1"
          >
            <span className="bg-accent-strong rounded-[1px]" />
            <span className="bg-accent-strong/35 rounded-[1px]" />
            <span className="bg-accent-strong/35 rounded-[1px]" />
            <span className="bg-accent-strong rounded-[1px]" />
          </span>
          <span className="font-display text-lg font-extrabold tracking-tight">
            Stroy<span className="text-accent-deep">Dom</span>
          </span>
        </div>

        <h1 className="text-2xl font-bold">{adminText.login.title}</h1>
        <p className="text-ink-muted mt-2 text-sm">{adminText.login.subtitle}</p>

        <div className="mt-8">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
