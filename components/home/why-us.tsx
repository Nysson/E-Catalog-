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
            className="rounded-card border-border bg-surface shadow-subtle border p-6"
          >
            <Icon aria-hidden className="text-accent-deep size-6" strokeWidth={1.75} />
            <h3 className="mt-4 text-base font-semibold">{t(`${key}.title`)}</h3>
            <p className="text-ink-muted mt-2 text-sm leading-relaxed">{t(`${key}.text`)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
