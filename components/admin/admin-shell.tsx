import Link from 'next/link';
import {
  ClipboardList,
  FileSpreadsheet,
  ImageIcon,
  LayoutDashboard,
  LogOut,
  Package,
  Store,
  ExternalLink,
} from 'lucide-react';
import { logoutAction } from '@/app/admin/actions/auth';
import { adminText } from '@/lib/admin/strings';
import type { AdminProfile } from '@/lib/admin/auth';

const NAV = [
  { href: '/admin', label: adminText.nav.dashboard, Icon: LayoutDashboard },
  { href: '/admin/mahsulotlar', label: adminText.nav.products, Icon: Package },
  { href: '/admin/qoldiq', label: adminText.nav.stock, Icon: Store },
  { href: '/admin/import', label: adminText.nav.imports, Icon: FileSpreadsheet },
  { href: '/admin/rasmlar', label: adminText.nav.images, Icon: ImageIcon },
  { href: '/admin/arizalar', label: adminText.nav.leads, Icon: ClipboardList },
] as const;

/** Admin panel karkasi: yon menyu va foydalanuvchi bloki. */
export function AdminShell({
  profile,
  title,
  actions,
  children,
}: {
  profile: AdminProfile;
  title: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <aside className="border-border bg-surface border-b lg:w-60 lg:shrink-0 lg:border-r lg:border-b-0">
        <div className="flex items-center gap-2.5 px-5 py-4">
          <span
            aria-hidden
            className="ring-border-strong grid size-7 grid-cols-2 gap-[2px] rounded-[3px] p-[2px] ring-1"
          >
            <span className="bg-accent-strong rounded-[1px]" />
            <span className="bg-accent-strong/35 rounded-[1px]" />
            <span className="bg-accent-strong/35 rounded-[1px]" />
            <span className="bg-accent-strong rounded-[1px]" />
          </span>
          <span className="font-display text-sm font-extrabold">Stroy Dom</span>
        </div>

        <nav className="px-2 pb-3">
          <ul className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
            {NAV.map(({ href, label, Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="rounded-button text-ink-muted hover:bg-surface-alt hover:text-ink flex min-h-11 items-center gap-2.5 px-3 text-sm font-medium whitespace-nowrap transition-colors"
                >
                  <Icon aria-hidden className="size-4 shrink-0" />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="border-border hidden border-t px-5 py-4 lg:block">
          <p className="truncate text-sm font-medium">{profile.fullName ?? profile.email}</p>
          <p className="text-ink-muted mt-0.5 text-xs">{profile.role}</p>

          <Link
            href="/uz"
            className="text-ink-muted hover:text-accent-deep mt-4 inline-flex items-center gap-1.5 text-xs transition-colors"
          >
            <ExternalLink aria-hidden className="size-3.5" />
            {adminText.nav.site}
          </Link>

          <form action={logoutAction} className="mt-3">
            <button
              type="submit"
              className="text-ink-muted hover:text-danger inline-flex items-center gap-1.5 text-xs transition-colors"
            >
              <LogOut aria-hidden className="size-3.5" />
              {adminText.nav.logout}
            </button>
          </form>
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-4 py-6 lg:px-8 lg:py-8">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-bold">{title}</h1>
          {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
        </header>
        {children}
      </main>
    </div>
  );
}
