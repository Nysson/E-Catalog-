import { SmartImage } from '@/components/ui/smart-image';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { routes } from '@/lib/routes';
import { ROOM_IMAGES, ROOM_TYPES } from '@/lib/catalog/rooms';
import { SectionHeading } from '@/components/ui/section-heading';

export async function RoomGrid() {
  const [t, tRooms] = await Promise.all([
    getTranslations('home.rooms'),
    getTranslations('rooms'),
  ]);

  return (
    <section className="container-page py-16 sm:py-20">
      <SectionHeading title={t('title')} subtitle={t('subtitle')} />

      <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {ROOM_TYPES.map((room, index) => (
          <li key={room}>
            <Link
              href={`${routes.catalog}?xona=${room}`}
              className="group rounded-card bg-surface-alt relative block aspect-4/3 overflow-hidden"
            >
              <SmartImage
                src={ROOM_IMAGES[room]}
                alt={tRooms(room)}
                fill
                sizes="(min-width: 1024px) 33vw, 50vw"
                loading={index < 2 ? 'eager' : 'lazy'}
                className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
              />
              <span
                aria-hidden
                className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent"
              />
              <span className="absolute inset-x-0 bottom-0 p-4 text-base font-semibold text-white sm:text-lg">
                {tRooms(room)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
