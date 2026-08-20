import { tileImageUrl } from '@/lib/images/tile-url';
import type { TilePattern } from '@/lib/images/tile-svg';

/** Xona turlari — katalog filtri va bosh sahifadagi kirish nuqtalari uchun yagona manba. */
export const ROOM_TYPES = ['hammom', 'oshxona', 'zal', 'yotoqxona', 'tashqi', 'fasad'] as const;

export type RoomType = (typeof ROOM_TYPES)[number];

export function isRoomType(value: string): value is RoomType {
  return (ROOM_TYPES as readonly string[]).includes(value);
}

/**
 * Har bir xona uchun oʻsha xonada koʻp ishlatiladigan material.
 * Rasmlar `/api/tile-image` orqali generatsiya qilinadi — tashqi xostga
 * bogʻliqlik yoʻq (DECISIONS.md, 12-band).
 */
const ROOM_LOOK: Record<RoomType, { pattern: TilePattern; color: string; accent: string }> = {
  hammom: { pattern: 'marmar', color: '#F2F0EC', accent: '#A9AEB6' },
  oshxona: { pattern: 'gisht', color: '#F7F6F3', accent: '#C7C2B8' },
  zal: { pattern: 'yogoch', color: '#B98D5E', accent: '#7A5836' },
  yotoqxona: { pattern: 'tosh', color: '#E3D6C2', accent: '#B79B74' },
  tashqi: { pattern: 'beton', color: '#C9C7C3', accent: '#8E8C88' },
  fasad: { pattern: 'bir_rangli', color: '#B8763E', accent: '#8A5528' },
};

export const ROOM_IMAGES: Record<RoomType, string> = Object.fromEntries(
  ROOM_TYPES.map((room) => {
    const look = ROOM_LOOK[room];
    return [
      room,
      tileImageUrl({
        ...look,
        variant: 'interyer',
        seed: `room-${room}`,
        width: 1200,
        height: 900,
        ratio: 1.2,
      }),
    ];
  }),
) as Record<RoomType, string>;

/** Bosh sahifadagi hero foni. */
export const HERO_IMAGE = tileImageUrl({
  pattern: 'marmar',
  color: '#E9E5DE',
  accent: '#9B9187',
  variant: 'interyer',
  seed: 'hero-showroom',
  width: 2000,
  height: 1200,
  ratio: 1.6,
});
