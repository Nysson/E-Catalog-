'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Menu, Phone } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { Sheet, SheetContent, SheetClose, SheetTrigger } from '@/components/ui/sheet';
import { LocaleSwitcher } from './locale-switcher';
import { mainNav } from '@/lib/routes';
import { siteConfig, telHref } from '@/lib/site-config';

/** Mobil va planshetdagi toʻliq menyu — pastki panelda sigʻmagan boʻlimlar. */
export function MobileMenu() {
  const t = useTranslations('nav');
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label={t('menu')}
          className="rounded-button border-border text-ink hover:bg-surface-alt inline-flex size-11 items-center justify-center border transition-colors lg:hidden"
        >
          <Menu aria-hidden className="size-5" />
        </button>
      </SheetTrigger>

      <SheetContent side="right" title={t('menu')}>
        <nav className="p-2">
          <ul>
            {mainNav.map((item) => (
              <li key={item.key}>
                <SheetClose asChild>
                  <Link
                    href={item.href}
                    className="rounded-button hover:bg-surface-alt flex min-h-12 items-center px-3 text-base font-medium transition-colors"
                  >
                    {t(item.key)}
                  </Link>
                </SheetClose>
              </li>
            ))}
          </ul>
        </nav>

        <div className="border-border space-y-4 border-t p-5">
          {siteConfig.phones.map((phone) => (
            <a
              key={phone}
              href={telHref(phone)}
              className="flex items-center gap-2.5 text-sm font-semibold"
            >
              <Phone aria-hidden className="text-accent-deep size-4" />
              {phone}
            </a>
          ))}
          <LocaleSwitcher className="w-fit" />
        </div>
      </SheetContent>
    </Sheet>
  );
}
