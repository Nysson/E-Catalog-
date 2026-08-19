import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { mainNav } from '@/lib/routes';
import { siteConfig, telHref } from '@/lib/site-config';
import { Logo } from './logo';
import { LocaleSwitcher } from './locale-switcher';

export async function SiteFooter() {
  const [tFooter, tNav, tMeta] = await Promise.all([
    getTranslations('footer'),
    getTranslations('nav'),
    getTranslations('meta'),
  ]);

  return (
    <footer className="mt-24 border-t border-border bg-surface">
      <div className="container-page grid gap-10 py-12 md:grid-cols-3 lg:grid-cols-4">
        <div className="space-y-4 lg:col-span-2">
          <Logo />
          <p className="max-w-md text-sm leading-relaxed text-ink-muted">
            {tFooter('about')}
          </p>
          <LocaleSwitcher className="w-fit sm:hidden" />
        </div>

        <div>
          <h2 className="mb-4 text-xs font-semibold tracking-[0.12em] text-ink-muted uppercase">
            {tFooter('sections')}
          </h2>
          <ul className="space-y-2.5">
            {mainNav.map((item) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  className="text-sm text-ink transition-colors hover:text-accent"
                >
                  {tNav(item.key)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="mb-4 text-xs font-semibold tracking-[0.12em] text-ink-muted uppercase">
            {tFooter('contacts')}
          </h2>
          <ul className="space-y-2.5 text-sm">
            {siteConfig.phones.map((phone) => (
              <li key={phone}>
                <a href={telHref(phone)} className="transition-colors hover:text-accent">
                  {phone}
                </a>
              </li>
            ))}
            <li>
              <a
                href={`mailto:${siteConfig.email}`}
                className="transition-colors hover:text-accent"
              >
                {siteConfig.email}
              </a>
            </li>
            <li>
              <a
                href={siteConfig.telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-accent"
              >
                Telegram
              </a>
            </li>
            <li>
              <a
                href={siteConfig.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-accent"
              >
                Instagram
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {siteConfig.legalName}. {tFooter('rights')}
          </p>
          <p>{tMeta('tagline')}</p>
        </div>
      </div>
    </footer>
  );
}
