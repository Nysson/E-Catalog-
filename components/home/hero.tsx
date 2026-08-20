import { SmartImage } from '@/components/ui/smart-image';
import { getTranslations } from 'next-intl/server';
import { ArrowRight, Calculator } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { routes } from '@/lib/routes';
import { HERO_IMAGE, ROOM_TYPES } from '@/lib/catalog/rooms';

export async function Hero() {
  const [t, tRooms, tCalc] = await Promise.all([
    getTranslations('home.hero'),
    getTranslations('rooms'),
    getTranslations('home.calculator'),
  ]);

  return (
    <section className="relative isolate overflow-hidden">
      <SmartImage
        src={HERO_IMAGE}
        alt=""
        aria-hidden
        fill
        priority
        sizes="100vw"
        className="-z-10 object-cover"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/45 to-black/15"
      />

      <div className="container-page flex min-h-[78svh] flex-col justify-end py-16 text-white sm:min-h-[82svh] sm:py-24">
        <p className="mb-4 text-xs font-semibold tracking-[0.16em] text-white/75 uppercase">
          {t('eyebrow')}
        </p>
        <h1 className="max-w-3xl text-4xl leading-[1.05] font-extrabold sm:text-6xl">
          {t('title')}
        </h1>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
          {t('subtitle')}
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            href={routes.catalog}
            className="rounded-button bg-accent-strong hover:bg-accent-deep inline-flex min-h-11 items-center gap-2 px-5 text-sm font-semibold text-white transition-colors"
          >
            {t('searchCta')}
            <ArrowRight aria-hidden className="size-4" />
          </Link>
          <Link
            href={routes.calculator}
            className="rounded-button inline-flex min-h-11 items-center gap-2 border border-white/35 bg-white/10 px-5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
          >
            <Calculator aria-hidden className="size-4" />
            {tCalc('cta')}
          </Link>
        </div>

        <nav aria-label={t('quickLinks')} className="mt-10">
          <ul className="flex flex-wrap gap-2">
            {ROOM_TYPES.slice(0, 4).map((room) => (
              <li key={room}>
                <Link
                  href={`${routes.catalog}?xona=${room}`}
                  className="hover:text-ink inline-flex min-h-10 items-center rounded-full border border-white/30 px-4 text-sm text-white/90 transition-colors hover:border-white hover:bg-white"
                >
                  {tRooms(room)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
