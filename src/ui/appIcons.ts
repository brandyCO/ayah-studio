// Unlockable app icons (owner decision 2026-11-13): ten tiers of the main icon — the character inside the ayah marker —
// from Crystal to Pure light (src/data/iconTiers.ts), each won by XP level or sooner by Diamond badges, then
// worn on the home screen instead of the theme's icon (Android: activity-aliases .IconCrystal … .IconLight, switched
// like the theme icons — AppIcons.java; web: the tab icon). They replaced Rare Sapphire / Legendary Gold / Mythic
// Celestial (an old pick moves to the tier won the same way). The choice is localStorage `appIconPick` (follows the
// account). Art: scripts/make-character-icons.py.
// Phase 4 of the cute redesign (owner go 2026-12-01): secret icons (the Falconer for a year's streak, the Khatm for
// every page read; not listed until found, then a full-screen moment) and the hijab look, free for everyone; and the
// season icons, worn only while their day or season lasts (src/data/seasonIcons.ts), offered on Me (`seasonOfferCard`).
import { badgeStates } from '../data/badges';
import { pagesEver, streak } from '../data/journey';
import { icon } from './icons';
import { ICON_TIERS, SECRET_ICONS, SEASON_ICONS, ownPick, pickedTier, seasonWorn, type IconTier, type OwnIcon, type SeasonIcon, type SecretIcon } from '../data/iconTiers';
import { levelOf, myXp } from '../data/xp';
import { bt, type BadgeKey } from '../i18n/badges';
import { h, haptic, toast } from './dom';
import { refreshAppIcon, themeIconUrl } from './theme';
import { Capacitor } from '@capacitor/core';

export const APP_ICONS = ICON_TIERS;
export type AppIconId = IconTier;
type AnyIcon = OwnIcon | SeasonIcon;

/** How each tier is won (owner decision 2026-11-16): a level, or sooner `diamonds` Diamond badges. League wins no
 *  longer unlock icons. */
interface Rule { level: number; diamonds?: number }
export const RULES: Record<IconTier, Rule> = {
  crystal: { level: 5 },
  molten: { level: 10 },
  garden: { level: 15 },
  pearl: { level: 20 },
  borealis: { level: 25, diamonds: 2 },
  galaxy: { level: 30, diamonds: 3 },
  starlight: { level: 35, diamonds: 4 },
  prism: { level: 40, diamonds: 5 },
  gate: { level: 45, diamonds: 7 },
  light: { level: 50, diamonds: 10 },
};
/** Each tier's colour, for its glow in the lists. */
export const TIER_GLOW: Record<IconTier, string> = {
  crystal: '#8fd0ff', molten: '#ff8a1a', garden: '#4fe0a0', pearl: '#7fd8f0', borealis: '#5ff5e0',
  galaxy: '#c87bff', starlight: '#9fc8ff', prism: '#ff7ad9', gate: '#9f8bff', light: '#ffd36b',
};
/** The secret and season icons' glows, from their skies. */
const GLOW: Record<SecretIcon | SeasonIcon, string> = {
  falconer: '#e0a35c', khatm: '#2fd08f', hijab: '#9f8bff',
  jumuah: '#2fd08f', ramadan: '#8f86ff', qadr: '#7d8cff', fitr: '#b9a6ff', shawwal: '#9d8bff', hijjah: '#f2b84a',
  arafah: '#ffc94d', adha: '#4ea8f5', ashura: '#ffb27a', white: '#9fb2ff',
};
const glow = (id: AnyIcon) => (id in TIER_GLOW ? TIER_GLOW[id as IconTier] : GLOW[id as SecretIcon | SeasonIcon]);
/** A secret icon's rule: found, never announced beforehand. The hijab look is everyone's. */
const SECRET_WON: Record<SecretIcon, () => boolean> = {
  falconer: () => Math.max(streak().best, streak().days) >= 365,
  khatm: () => pagesEver() >= 604,
  hijab: () => true,
};

const json = (k: string): any => { try { return JSON.parse(localStorage.getItem(k) ?? 'null'); } catch { return null; } };

/** Which tiers are won. */
export function unlockedIcons(): Set<AppIconId> {
  const diamonds = badgeStates().filter((b) => b.earned && b.def.step >= 4).length;
  const level = levelOf(myXp());
  const out = new Set<AppIconId>();
  for (const id of ICON_TIERS) {
    const r = RULES[id];
    if (level >= r.level || (r.diamonds && diamonds >= r.diamonds)) out.add(id);
  }
  return out;
}
/** Which secret icons are found (the hijab look always). */
export const foundSecrets = (): SecretIcon[] => SECRET_ICONS.filter((id) => SECRET_WON[id]());
const ownWon = (): Set<OwnIcon> => new Set<OwnIcon>([...unlockedIcons(), ...foundSecrets()]);
/** [your level, the tier's level], for a progress bar. */
export const levelNeed = (id: AppIconId): [number, number] => [Math.min(levelOf(myXp()), RULES[id].level), RULES[id].level];
/** Rarity in the shop: two rare, two epic, three legendary, three mythic. */
export const tierRarity = (id: AppIconId) => { const i = ICON_TIERS.indexOf(id); return i < 2 ? 'rare' : i < 4 ? 'epic' : i < 7 ? 'legendary' : 'mythic'; };

/** The tier worn (a season icon worn for now counts as none: the shop asks about tiers). */
export const pickedIcon = (): AppIconId | '' => { const v = ownPick(); return (ICON_TIERS as readonly string[]).includes(v) && !seasonWorn() ? v as AppIconId : ''; };
const told = () => toast(Capacitor.getPlatform() === 'ios' ? bt('ic.setIos') : Capacitor.isNativePlatform() ? bt('ic.set') : bt('ic.web'));
/** Wears an icon from the list ('' = the theme's own); a season icon worn for now is taken off. */
function wear(id: OwnIcon | '') {
  try {
    if (id) localStorage.setItem('appIconPick', id); else localStorage.removeItem('appIconPick');
    localStorage.removeItem('seasonIcon');
  } catch { /* ignore */ }
  refreshAppIcon();
  haptic();
  told();
}
/** Wears a season's icon until its day or season ends. */
async function wearSeasonIcon(id: SeasonIcon, every = false) {
  const m = await import('../data/seasonIcons');
  if (every) m.setAuto(id, true);
  if (!m.wearSeason(id)) return;
  refreshAppIcon();
  haptic();
  told();
}

const SEEN = 'appIconsSeen';
const seen = (): string[] => { const v = json(SEEN); return Array.isArray(v) ? v : []; };
/** Icons won since the user last looked at them (the hijab look is everyone's from the start). */
export const newIcons = (): OwnIcon[] => [...ownWon()].filter((id) => id !== 'hijab' && !seen().includes(id));
const markSeen = () => { try { localStorage.setItem(SEEN, JSON.stringify([...ownWon()])); } catch { /* ignore */ } };
const isSecret = (id: string): id is SecretIcon => (SECRET_ICONS as readonly string[]).includes(id);

const src = (id: AnyIcon) => `${import.meta.env.BASE_URL}icons/app-${id}.webp`;
const img = (id: AnyIcon) => h('img', { class: 'aic-img', src: src(id), alt: '', width: 72, height: 72, loading: 'lazy' });
const nameOf = (id: AnyIcon) => bt(`ic.${id}` as BadgeKey);

/** A secret icon found: its moment (the icon comes in like a Diamond badge), once. */
export async function secretMoment(id: SecretIcon, from?: Element | null) {
  try { localStorage.setItem(SEEN, JSON.stringify([...new Set([...seen(), id])])); } catch { /* ignore */ }
  const { celebrate } = await import('./celebrate');
  await celebrate({ kind: 'icon', src: src(id), step: 4, kicker: bt('ic.secretFound'), title: nameOf(id), sub: bt(`ic.${id}How` as BadgeKey) }, from);
}

/** The app icons card (Me → Stats, under the badges): the theme's icon, the hijab look, the secret icons found, the ten
 *  tiers to win and the season icons. */
export function iconCard(): HTMLElement {
  const box = h('section', { class: 'aic' });
  let next: Record<SeasonIcon, number | null> | null = null;
  let seasons: typeof import('../data/seasonIcons') | null = null;
  const paint = () => {
    const won = ownWon(), worn = pickedTier(), fresh = newIcons();
    const opt = (id: AnyIcon | '', pic: Node, name: string, sub: string, open: boolean, action?: Node) => h('div', { class: `aic-opt${open ? '' : ' locked'}${worn === id ? ' on' : ''}${id && (fresh as string[]).includes(id) ? ' fresh' : ''}${id ? ` r-tier${(ICON_TIERS as readonly string[]).includes(id) && tierRarity(id as IconTier) === 'mythic' ? ' r-myth' : ''}` : ''}`, style: id ? `--aic:${glow(id)}` : '' },
      h('span', { class: 'aic-pic' }, pic, open ? '' : h('i', { class: 'aic-lock', 'aria-hidden': 'true' }, icon('lock', 22))),
      h('span', { class: 'aic-txt' }, h('b', {}, name), h('span', { class: 'muted small' }, sub),
        id && !open && (ICON_TIERS as readonly string[]).includes(id) ? h('span', { class: 'aic-bar', 'aria-label': bt('ic.level', { n: levelNeed(id as IconTier)[0], m: levelNeed(id as IconTier)[1] }) },
          h('i', { style: `width:${Math.round((levelNeed(id as IconTier)[0] / levelNeed(id as IconTier)[1]) * 100)}%` })) : ''),
      action ?? (open ? h('button', { class: `chip${worn === id ? ' on' : ''}`, disabled: worn === id, onclick: () => { wear(id as OwnIcon | ''); paint(); } }, worn === id ? bt('ic.inUse') : bt('ic.use'))
        : h('span', { class: 'aic-state muted small' }, bt('ic.locked'))));
    const themePic = h('img', { class: 'aic-img', src: themeIconUrl(), alt: '', width: 72, height: 72 });
    // A season icon: worn while it lasts ("On now"), else when it next comes. Jumu'ah and the White Days can be worn
    // by themselves each time.
    const seasonOpt = (id: SeasonIcon) => {
      const n = next?.[id] ?? null, auto = !!seasons?.autoIds().includes(id), on = n === 0;
      const when = on ? bt('ic.onNow') : n === null ? '' : n === 1 ? bt('ic.tomorrow') : bt('ic.inDays', { n });
      const act = on && worn !== id ? h('button', { class: 'chip', onclick: () => void wearSeasonIcon(id).then(paint) }, bt('ic.use'))
        : worn === id ? h('span', { class: 'chip on' }, bt('ic.inUse')) : null;
      const every = seasons && (seasons.OFTEN as readonly string[]).includes(id)
        ? h('button', { class: `chip aic-every${auto ? ' on' : ''}`, 'aria-pressed': String(auto), onclick: () => { seasons!.setAuto(id, !auto); if (!auto && on) void wearSeasonIcon(id).then(paint); else { if (auto && worn === id) { seasons!.wearSeason(null); refreshAppIcon(); } paint(); } } },
          bt(id === 'jumuah' ? 'ic.everyFri' : 'ic.everyWhite')) : null;
      return opt(id, img(id), nameOf(id), when, true, h('span', { class: 'aic-acts' }, act ?? '', every ?? '') as Node);
    };
    // Folded until tapped (owner, 2026-11-13: eleven icons spread under the badges); opened when one was just won.
    const wasOpen = box.querySelector<HTMLDetailsElement>('details.aic-fold')?.open;
    const now = worn ? img(worn) : h('img', { class: 'aic-img', src: themeIconUrl(), alt: '', width: 72, height: 72 });
    const found = foundSecrets().filter((id) => id !== 'hijab');
    const left = SECRET_ICONS.length - 1 - found.length;
    const fold = h('details', { class: 'aic-fold', open: wasOpen ?? fresh.length > 0 },
      h('summary', {}, h('span', { class: 'aic-now' }, now),
        h('span', { class: 'aic-txt' }, h('b', { class: 'aic-title' }, bt('icons')), h('span', { class: 'muted small' }, `${won.size + 1} / ${APP_ICONS.length + SECRET_ICONS.length + 1}`)),
        h('span', { class: 'fold-chev', 'aria-hidden': 'true' }, icon('down', 18))),
      h('p', { class: 'muted small' }, bt('iconsSub')),
      opt('', themePic, bt('ic.theme'), bt('ic.themeSub'), true),
      opt('hijab', img('hijab'), nameOf('hijab'), bt('ic.hijabHow'), true),
      ...found.map((id) => opt(id, img(id), nameOf(id), bt(`ic.${id}How` as BadgeKey), true)),
      left > 0 ? h('p', { class: 'aic-secret muted small' }, icon('lock', 14), bt('ic.secretLeft', { n: left })) : '',
      ...APP_ICONS.map((id) => opt(id, img(id), nameOf(id), bt(`ic.${id}How` as BadgeKey), won.has(id))),
      h('h3', { class: 'aic-h' }, bt('ic.seasons')),
      h('p', { class: 'muted small' }, bt('ic.seasonsSub')),
      ...SEASON_ICONS.map(seasonOpt));
    box.replaceChildren(fold);
    // When the seasons come: worked out once the list is first opened (a year of Hijri days).
    const loadSeasons = () => {
      if (seasons) return;
      void import('../data/seasonIcons').then((m) => { seasons = m; next = m.nextDays(); paint(); });
    };
    if (fold.open) loadSeasons(); else fold.addEventListener('toggle', loadSeasons, { once: true });
    // A secret icon found since last time: its moment plays here once.
    const secret = fresh.find(isSecret);
    markSeen();
    if (secret) setTimeout(() => void secretMoment(secret, box.querySelector('.aic-opt.fresh')), 400);
  };
  paint();
  return box;
}

/** On Me: a card when an icon was just won (until it is looked at). */
export function newIconCard(): HTMLElement | null {
  const fresh = newIcons();
  if (!fresh.length) return null;
  const secret = fresh.find(isSecret);
  if (secret) {
    // A secret icon: a closed card ("You found a secret icon"); its moment plays when tapped, then the icons list.
    const card = h('button', { class: 'aic-new aic-secret-new r-tier', type: 'button', style: `--aic:${glow(secret)}`,
      onclick: () => void secretMoment(secret, card).then(() => { location.hash = '#/me/stats'; }) },
      h('span', { class: 'aic-mystery', 'aria-hidden': 'true' }, '?'),
      h('span', { class: 'aic-txt' }, h('b', {}, bt('ic.secretNew')), h('span', { class: 'small' }, bt('ic.secretTap'))),
      h('span', { class: 'aic-go', 'aria-hidden': 'true' }, '›'));
    return card;
  }
  const id = fresh[fresh.length - 1];
  return h('a', { class: 'aic-new r-tier', style: `--aic:${glow(id)}`, href: '#/me/stats' }, img(id),
    h('span', { class: 'aic-txt' }, h('b', {}, bt('ic.new')), h('span', { class: 'small' }, bt('ic.newSub', { name: nameOf(id) }))),
    h('span', { class: 'aic-go', 'aria-hidden': 'true' }, '›'));
}

/** On Me while a season's icon may be worn: an offer, once per season (Jumu'ah and the White Days: once, as "every
 *  Friday" / "every month"). Null when there is nothing to offer. */
/** The season icon offered now, as plain data for the phone's own card (src/native/screens/goals.ts). */
export async function seasonOfferModel() {
  const m = await import('../data/seasonIcons');
  const o = m.seasonOffer();
  if (!o) return null;
  const often = (m.OFTEN as readonly string[]).includes(o.id);
  return { id: o.id, glow: glow(o.id), src: src(o.id), title: bt('ic.offer', { name: nameOf(o.id) }),
    sub: bt(often ? (o.id === 'jumuah' ? 'ic.offerFri' : 'ic.offerWhite') : 'ic.offerSub'),
    yes: bt(often ? (o.id === 'jumuah' ? 'ic.everyFri' : 'ic.everyWhite') : 'ic.wear'), no: bt('ic.notNow'),
    wear: () => wearSeasonIcon(o.id, often), skip: () => m.skipOffer() };
}
export async function seasonOfferCard(): Promise<HTMLElement | null> {
  const m = await import('../data/seasonIcons');
  const o = m.seasonOffer();
  if (!o) return null;
  const often = (m.OFTEN as readonly string[]).includes(o.id);
  const card = h('div', { class: 'aic-new aic-season r-tier', style: `--aic:${glow(o.id)}` }, img(o.id),
    h('span', { class: 'aic-txt' }, h('b', {}, bt('ic.offer', { name: nameOf(o.id) })),
      h('span', { class: 'small' }, bt(often ? (o.id === 'jumuah' ? 'ic.offerFri' : 'ic.offerWhite') : 'ic.offerSub')),
      h('span', { class: 'aic-acts' },
        h('button', { class: 'chip on', onclick: () => void wearSeasonIcon(o.id, often).then(() => card.remove()) }, bt(often ? (o.id === 'jumuah' ? 'ic.everyFri' : 'ic.everyWhite') : 'ic.wear')),
        h('button', { class: 'chip', onclick: () => { m.skipOffer(); card.remove(); } }, bt('ic.notNow')))));
  return card;
}
