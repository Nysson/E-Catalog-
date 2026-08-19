/** Kompaniya haqidagi statik ma'lumot (matn emas — kontakt ma'lumotlari). */
export const siteConfig = {
  name: 'Stroy Dom',
  domain: 'stroydom.uz',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://stroydom.uz',
  foundedYear: 2011,
  phones: ['+998 71 200-70-70', '+998 90 123-45-67'],
  email: 'info@stroydom.uz',
  telegram: 'https://t.me/stroydom_uz',
  telegramBot: 'https://t.me/stroydom_bot',
  instagram: 'https://instagram.com/stroydom.uz',
  legalName: 'Stroy Dom MChJ',
} as const;

export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`;
}
