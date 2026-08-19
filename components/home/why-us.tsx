import { getTranslations } from 'next-intl/server';
import { Layers, ShieldCheck, Truck, Users } from 'lucide-react';
import { SectionHeading } from '@/components/ui/section-heading';

const items = [
  { key: 'assortment', Icon: Layers },
  { key: 'experience', Icon: Users },
  { key: 'warranty', Icon: ShieldCheck },
  { key: 'delivery', Icon: Truck },
] as const;

export async function WhyUs() {
  const t = await getTranslations('home.why');

  return (
    <section className="container-page py-16 sm:py-20">
      <SectionHeading title={t('title')} />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(({ key, Icon }) => (
          <li
            key={key}
            className="rounded-card border border-border bg-surface p-6 shadow-subtle"
          >
            <Icon aria-hidden className="size-6 text-accent" strokeWidth={1.75} />
            <h3 className="mt-4 text-base font-semibold">{t(`${key}.title`)}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">{t(`${key}.text`)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
