import { setRequestLocale } from 'next-intl/server';
import { assertLocale } from '@/lib/i18n-guard';
import { Hero } from '@/components/home/hero';
import { RoomGrid } from '@/components/home/room-grid';
import { CalculatorCta } from '@/components/home/calculator-cta';
import { WhyUs } from '@/components/home/why-us';

type Props = { params: Promise<{ locale: string }> };

export default async function HomePage({ params }: Props) {
  setRequestLocale(assertLocale((await params).locale));

  return (
    <>
      <Hero />
      <RoomGrid />
      <CalculatorCta />
      <WhyUs />
    </>
  );
}
