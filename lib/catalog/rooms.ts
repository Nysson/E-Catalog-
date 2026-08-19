/** Xona turlari — katalog filtri va bosh sahifadagi kirish nuqtalari uchun yagona manba. */
export const ROOM_TYPES = [
  'hammom',
  'oshxona',
  'zal',
  'yotoqxona',
  'tashqi',
  'fasad',
] as const;

export type RoomType = (typeof ROOM_TYPES)[number];

export function isRoomType(value: string): value is RoomType {
  return (ROOM_TYPES as readonly string[]).includes(value);
}

/** Bosh sahifadagi xona kartochkalari uchun rasmlar (Unsplash, interyer suratlari). */
export const ROOM_IMAGES: Record<RoomType, string> = {
  hammom:
    'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&w=1200&q=70',
  oshxona:
    'https://images.unsplash.com/photo-1556909212-d5b604d0c90d?auto=format&fit=crop&w=1200&q=70',
  zal: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=70',
  yotoqxona:
    'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1200&q=70',
  tashqi:
    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=70',
  fasad:
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=70',
};
