// Photos behind the hadith card (owner request 2026-11-30): calm nature and masjid scenes from Pexels, no people,
// 1080 × 1350 WebP in public/hadith-bg/ (CREDITS.md), chosen by the prayer whose time it is.
import type { Prayer } from './duas';

export const HADITH_PHOTOS: Record<Prayer, string[]> = {
  fajr: ['14024555', '15740865', '18552412', '733170', '6877843', '35483575', '9744681'],
  dhuhr: ['10880743', '4345473', '4571252', '8333086', '9340047', '417074', '2100387'],
  asr: ['31473901', '16744874', '30710177', '7611347', '2449510', '31716802'],
  maghrib: ['5668108', '8531910', '32265509', '28600482'],
  isha: ['13651742', '12249381', '14404263', '1542493', '18569424', '25953503', '2605867', '27774108'],
};

/** The photo for hadith `id` now: one of the current prayer's, the same for this hadith all through that prayer. */
export async function hadithPhoto(id: number): Promise<string> {
  const { prayerNow } = await import('./duas');
  const list = HADITH_PHOTOS[await prayerNow()];
  return `./hadith-bg/${list[Math.abs(id) % list.length]}.webp`;
}
