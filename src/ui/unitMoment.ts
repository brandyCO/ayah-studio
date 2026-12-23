// A course unit done (owner 2026-12-22: "each milestone its own scene"): on the phone its own scene (the trophy and the
// unit's coins turning gold, native/moments/badgeScene.ts `unit`); on the web the reward star as before.
import { t } from '../i18n';
import { celebrate, type MomentStat } from './celebrate';

export async function unitMoment(o: { kicker: string; title: string; sub: string; stats: MomentStat[]; coins: number }): Promise<void> {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!still) {
    const { momentsNative } = await import('../native/moment');
    if (momentsNative()) {
      const { playBadgeMoment } = await import('../native/moments/badgeScene');
      const { TIERS } = await import('../data/badges');
      const played = await playBadgeMoment({
        kind: 'unit', coins: o.coins, step: 0, tier: TIERS[0], icon: 'lantern', oldTier: null, stats: o.stats,
        kicker: o.kicker, title: o.title, sub: o.sub, ok: t('cel.ok'), lightWord: t('me.light'), light: 0, combo: '', roll: false,
        from: null, cheers: true, onClose: () => {},
      });
      if (played) return;
    }
  }
  await celebrate({ kind: 'star', kicker: o.kicker, title: o.title, sub: o.sub, stats: o.stats }, null, 0);
}
