'use client';

import { useTranslations } from 'next-intl';
import { Calculator, LayoutGrid, MapPin, MessageCircle } from 'lucide-react';
import { Link, usePathname } from '@/i18n/navigation';
import { SearchOverlay } from '@/components/search/search-overlay';
import { routes } from '@/lib/routes';
import { cn } from '@/lib/utils/cn';

const items = [
  { key: 'catalog', href: routes.catalog, Icon: LayoutGrid },
  { key: 'calculator', href: routes.calculator, Icon: Calculator },
  { key: 'stores', href: routes.stores, Icon: MapPin },
  { key: 'contacts', href: routes.contacts, Icon: MessageCircle },
] as const;

/** Mobil pastki navigatsiya — tegish maydoni ≥ 44px. */
export function MobileNav() {
  const t = useTranslations('nav');
  const pathname = usePathname();

  return (
    <nav
      aria-label={t('menu')}
      className="border-border bg-surface/95 fixed inset-x-0 bottom-0 z-40 border-t pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
    >
      <ul className="grid grid-cols-5">
        <li>
          <SearchOverlay variant="nav" />
        </li>
        {items.map(({ key, href, Icon }) => {
          const isActive = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={key}>
              <Link
                href={href}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-medium transition-colors',
                  isActive ? 'text-accent-deep' : 'text-ink-muted',
                )}
              >
                <Icon aria-hidden className="size-5" strokeWidth={1.75} />
                <span className="truncate">{t(key)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
