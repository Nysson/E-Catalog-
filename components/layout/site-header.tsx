import { getTranslations } from 'next-intl/server';
import { Phone } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { mainNav } from '@/lib/routes';
import { siteConfig, telHref } from '@/lib/site-config';
import { Logo } from './logo';
import { LocaleSwitcher } from './locale-switcher';

export async function SiteHeader() {
  const [tNav, tCommon] = await Promise.all([
    getTranslations('nav'),
    getTranslations('common'),
  ]);

  const primaryPhone = siteConfig.phones[0];

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/90 backdrop-blur-md">
      <div className="container-page flex h-16 items-center gap-4">
        <Logo />

        <nav aria-label={tNav('menu')} className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {mainNav.map((item) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  className="rounded-button px-3 py-2 text-sm font-medium text-ink-muted transition-colors hover:bg-surface-alt hover:text-ink"
                >
                  {tNav(item.key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <LocaleSwitcher className="hidden sm:flex" />
          {primaryPhone ? (
            <a
              href={telHref(primaryPhone)}
              className="hidden items-center gap-2 rounded-button bg-ink px-3.5 py-2 text-sm font-semibold text-bg transition-opacity hover:opacity-90 md:inline-flex"
            >
              <Phone aria-hidden className="size-4" />
              <span>{primaryPhone}</span>
            </a>
          ) : null}
          <a
            href={primaryPhone ? telHref(primaryPhone) : siteConfig.telegram}
            aria-label={tCommon('callUs')}
            className="inline-flex size-10 items-center justify-center rounded-button border border-border text-ink transition-colors hover:bg-surface-alt md:hidden"
          >
            <Phone aria-hidden className="size-4" />
          </a>
        </div>
      </div>
    </header>
  );
}
