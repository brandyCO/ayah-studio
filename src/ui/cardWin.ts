// The win moment of each hadith card a passed unit review gives (data/hadithCards.ts earnCards), one after another:
// on the phone its own scene (native/moments/cardScene.ts); elsewhere nothing plays and the album shows the cards as new.
// Made ready ahead: the first card while the Boss's own moment plays (once that moment's pictures are drawn, so it is
// never slowed), each next card while the one before plays.
import { hadithUnit, type Unit } from '../data/courses';
import { CARD_COURSE, TOTAL, cardStates, keyLine, numbersOf } from '../data/hadithCards';
import { ct } from '../i18n/course';
import { lang } from '../i18n';
import { cardSceneParts } from './hadithCardArt';
import { cardAction } from './hadithAlbum';
import type { CardPrep, CardWin } from '../native/moments/cardScene';

const TIER = ['c.tier0', 'c.tier1', 'c.tier2'] as const;

/** The card moments of a passed Boss, started now (call it before the Boss's own moment); the function plays them. */
export function prepCardWins(u: Unit, units: Unit[], won: number[]): () => Promise<void> {
  const route = location.hash;
  const all = (async () => {
    if (!won.length) return null;
    const [{ momentsNative, momentsPlaying, pictures }, scene] = await Promise.all([import('../native/moment'), import('../native/moments/cardScene')]);
    if (!momentsNative()) return null;
    const cards = await cardsOf(u, units, won);
    // the Boss's own moment first: wait until it plays (its pictures are all asked by then), then until they are drawn
    await new Promise<void>((r) => {
      if (momentsPlaying()) { r(); return; }
      const f = () => { window.removeEventListener('kit-moment', f); clearTimeout(t); r(); };
      const t = setTimeout(f, 1500);
      window.addEventListener('kit-moment', f);
    });
    return { cards, pictures, prep: scene.prepCardWin };
  })().catch(() => null);
  const first = all.then((a) => (a ? a.prep(a.cards[0], a.pictures()) : null));
  return async () => {
    const a = await all;
    if (!a) return;
    let next: Promise<CardPrep | null> = first;
    for (let j = 0; j < a.cards.length; j++) {
      const p = await next;
      if (!p || location.hash !== route) { p?.drop(); return; } // left the screen: the rest wait in the album as new
      const playing = p.go();
      next = j + 1 < a.cards.length ? a.prep(a.cards[j + 1], a.pictures()) : Promise.resolve(null);
      if (!(await playing)) { void next.then((n) => n?.drop()); return; }
    }
  };
}

/** Each won card's moment, in turn: the album rows round its slot show the cards won before it. */
async function cardsOf(u: Unit, units: Unit[], won: number[]): Promise<CardWin[]> {
  const states = cardStates(units);
  const own = await hadithUnit(CARD_COURSE, u).catch(() => null);
  const titles = new Map<number, string>();
  own?.forEach((h, i) => titles.set((u.p ?? 0) + i, h.ti));
  const last = Math.ceil(TOTAL / 3) - 1;
  const rowsOf = (no: number) => {
    // the row before its slot, its own, the row after (two at either end), 3 a row
    const row = Math.floor((no - 1) / 3), r0 = Math.max(0, Math.min(row - 1, last - 2)), r1 = Math.min(last, r0 + 2);
    return states.filter((s) => s.no > r0 * 3 && s.no <= (r1 + 1) * 3);
  };
  // titles of the won neighbours without a scene of their own (from their units, kept on the phone)
  const need = units.filter((x) => x.id !== u.id && won.some((no) => rowsOf(no).some((s) => s.earned && s.u === x.id)));
  await Promise.all(need.map(async (x) => (await hadithUnit(CARD_COURSE, x).catch(() => null))?.forEach((h, i) => titles.set((x.p ?? 0) + i, h.ti))));
  const faceOf = (n: number, tier: number) => ({
    tier, title: cardAction(n, titles.get(n) ?? ct('c.cardHadith', { n })), left: ct('c.cardOf', { n, of: TOTAL }), right: ct(TIER[tier] ?? TIER[0]),
  });
  const earned = states.filter((s) => s.earned).length;
  return won.map((no, j) => {
    const later = new Set(won.slice(j + 1)), near = rowsOf(no);
    const slots = near.map((s) => {
      const p = cardSceneParts(s.no);
      return { no: s.no, face: s.earned && s.no !== no && !later.has(s.no) ? faceOf(s.no, s.tier) : null, scene: p.bg + (p.fig ?? '') };
    });
    const have = earned - won.length + j;
    const i = numbersOf(u).indexOf(no), hd = i >= 0 ? own?.[i] : undefined;
    return {
      no,
      face: faceOf(no, 0),
      scene: cardSceneParts(no),
      slots,
      at: near.findIndex((s) => s.no === no),
      key: hd ? keyLine(no, hd, lang()) : null,
      source: hd ? `${hd.s} · ${hd.g ?? ct('c.cardSahih')}` : '',
      words: {
        kicker: `${ct('c.cardNew')} · ${ct('c.cards')}`, flip: ct('c.cardFlip'), place: ct('c.cardPlace'),
        before: ct('c.cardsOf', { n: have, of: TOTAL }), after: ct('c.cardsOf', { n: have + 1, of: TOTAL }),
      },
    };
  });
}
