/**
 * Ichki marshrutlar bitta joyda. Yoʻl nomlari barcha tillarda bir xil
 * (oʻzbekcha), til faqat prefiks bilan ajraladi: /ru/katalog, /en/katalog.
 */
export const routes = {
  home: '/',
  catalog: '/katalog',
  product: (slug: string) => `/mahsulot/${slug}`,
  collection: (slug: string) => `/kolleksiya/${slug}`,
  collections: '/kolleksiyalar',
  brand: (slug: string) => `/brend/${slug}`,
  brands: '/brendlar',
  calculator: '/kalkulyator',
  stores: '/dokonlar',
  contacts: '/aloqa',
  search: '/qidiruv',
  telegramApp: '/tg',
} as const;

export type NavKey =
  'catalog' | 'collections' | 'brands' | 'calculator' | 'stores' | 'contacts';

export const mainNav: ReadonlyArray<{ key: NavKey; href: string }> = [
  { key: 'catalog', href: routes.catalog },
  { key: 'collections', href: routes.collections },
  { key: 'brands', href: routes.brands },
  { key: 'calculator', href: routes.calculator },
  { key: 'stores', href: routes.stores },
  { key: 'contacts', href: routes.contacts },
];
