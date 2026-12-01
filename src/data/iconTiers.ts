// The ten unlockable app icons (owner decision 2026-11-13): the main icon's character inside the ayah marker, each
// tier stranger and brighter than the last — Crystal … Pure light. Won by XP level (src/data/xp.ts) or, sooner, by
// badges and Ranks weeks (src/ui/appIcons.ts checks). They replaced Rare Sapphire / Legendary Gold / Mythic Celestial
// (2026-11-11): an old pick moves to the tier won the same way. Art: scripts/make-character-icons.py. This module is
// tiny on purpose: theme.ts (first load) reads the pick from it.
// Cute redesign phase 4 (owner go 2026-12-01): three secret icons (the Falconer for a year's streak, the Khatm for every
// page read, the hijab look free for all) picked like a tier, and eleven season icons worn only while their day or
// season lasts (src/data/seasonIcons.ts decides when): `seasonIcon` = {id, until}, after which the own pick is back.

export const ICON_TIERS = ['crystal', 'molten', 'garden', 'pearl', 'borealis', 'galaxy', 'starlight', 'prism', 'gate', 'light'] as const;
export type IconTier = (typeof ICON_TIERS)[number];

/** Old unlockable icons → the tier that is won the same way. */
const LEGACY: Record<string, IconTier> = { sapphire: 'garden', legend: 'borealis', celestial: 'prism' };

export const SECRET_ICONS = ['falconer', 'khatm', 'hijab'] as const;
export type SecretIcon = (typeof SECRET_ICONS)[number];
export const SEASON_ICONS = ['jumuah', 'ramadan', 'qadr', 'fitr', 'shawwal', 'hijjah', 'arafah', 'adha', 'newyear', 'ashura', 'white'] as const;
export type SeasonIcon = (typeof SEASON_ICONS)[number];
/** An icon one picks from the list (a tier or a secret icon). */
export type OwnIcon = IconTier | SecretIcon;
const OWN: readonly string[] = [...ICON_TIERS, ...SECRET_ICONS];

/** The icon picked from the list ('' = the theme's own). */
export function ownPick(): OwnIcon | '' {
  try {
    let v = localStorage.getItem('appIconPick') ?? '';
    if (LEGACY[v]) { v = LEGACY[v]; localStorage.setItem('appIconPick', v); }
    return OWN.includes(v) ? v as OwnIcon : '';
  } catch { return ''; }
}
/** The season icon worn now, until its day or season ends. */
export function seasonWorn(now = Date.now()): SeasonIcon | '' {
  try {
    const v = JSON.parse(localStorage.getItem('seasonIcon') ?? 'null') as { id?: string; until?: number } | null;
    return v && (SEASON_ICONS as readonly string[]).includes(v.id ?? '') && now < (v.until ?? 0) ? v.id as SeasonIcon : '';
  } catch { return ''; }
}
/** The icon worn instead of the theme's ('' = the theme's own): a season's while it lasts, else the own pick. */
export function pickedTier(): OwnIcon | SeasonIcon | '' {
  return seasonWorn() || ownPick();
}
