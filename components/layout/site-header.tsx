import { getTranslations } from 'next-intl/server';
import { Phone } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { mainNav } from '@/lib/routes';
import { siteConfig, telHref } from '@/lib/site-config';
import { SearchOverlay } from '@/components/search/search-overlay';
import { Logo } from './logo';
import { LocaleSwitcher } from './locale-switcher';
import { MobileMenu } from './mobile-menu';

export async function SiteHeader() {
  const [tNav, tCommon] = await Promise.all([
    getTranslations('nav'),
    getTranslations('common'),
  ]);

  const primaryPhone = siteConfig.phones[0];

  return (
    <header className="border-border bg-bg/90 sticky top-0 z-40 border-b backdrop-blur-md">
      <div className="container-page flex h-16 items-center gap-4">
        <Logo />

        <nav aria-label={tNav('menu')} className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {mainNav.map((item) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  className="rounded-button text-ink-muted hover:bg-surface-alt hover:text-ink px-3 py-2 text-sm font-medium transition-colors"
                >
                  {tNav(item.key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <SearchOverlay className="hidden xl:flex" />
          <SearchOverlay variant="icon" className="hidden lg:inline-flex xl:hidden" />
          <LocaleSwitcher className="hidden sm:flex" />
          {primaryPhone ? (
            <a
              href={telHref(primaryPhone)}
              className="rounded-button bg-ink text-bg hidden items-center gap-2 px-3.5 py-2 text-sm font-semibold transition-opacity hover:opacity-90 md:inline-flex"
            >
              <Phone aria-hidden className="size-4" />
              <span>{primaryPhone}</span>
            </a>
          ) : null}
          <a
            href={primaryPhone ? telHref(primaryPhone) : siteConfig.telegram}
            aria-label={tCommon('callUs')}
            className="rounded-button border-border text-ink hover:bg-surface-alt inline-flex size-11 items-center justify-center border transition-colors md:hidden"
          >
            <Phone aria-hidden className="size-4" />
          </a>
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
