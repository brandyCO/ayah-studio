// Friend challenge cards on the phone's kit, as the web's `.cl-card` (ui/challenges.ts `card` / `teamCard`, challenges.css):
// an answer to give, a wait, the race (two violet bars), a team quest (one teal bar) and the chest. Shared by Goals →
// Challenges and Ranks → Friends. Built from the challenge rows the app already has, never from the web page.
import { colN, row, type N } from '../nativeUi';
import { alpha, avDrawn, avImg, chip, drawn, iconArt, img, mix, tx, type Look, type Taps } from './base';
import { cssBox, cssText } from '../tokens';
import { cancelChallenge, answerChallenge, claimChallenge, sendAgain, type Challenge, type Row } from '../../together/ranks';
import { haptic, toast } from '../../ui/dom';
import '../../ui/challenges.css';

const V = '#ff6c5ce7', V2 = '#ffa29bfe', TEAL = '#ff12a594', TEAL2 = '#ff6fd3c4';
const num = (n: number) => n.toLocaleString();
const myFig = () => { try { return localStorage.getItem('rankFigure') || null; } catch { return null; } };

/** A player's disc (avatar or character in its frame), or mine. */
export async function discK(r: Partial<Row> | null, size: number, mine = false): Promise<string> {
  const { avatar } = await import('../../ui/rankAvatars');
  if (mine) { const f = myFig(); return avDrawn(`cl:me:${f ?? ''}:${size}`, () => avatar(0, 0, size, 0, f), size); }
  const hide = !!r?.private;
  const fig = hide ? '' : r?.figure ?? '';
  return avDrawn(`rav:${hide ? 'x' : `${r?.avatar ?? 0}:${r?.frame ?? 0}:${fig}`}:${r?.tier ?? 0}:${size}`,
    () => avatar(hide ? null : r?.avatar ?? 0, r?.tier ?? 0, size, r?.frame ?? 0, fig || null), size);
}

/** The brand button (`.primary.brand-btn`), its picture before the words when given. */
export function brandBtn(L: Look, label: string, tap: string, pre: N | null = null): N {
  const b = cssBox('button:primary brand-btn'), tt = cssText('button:primary brand-btn');
  return row({ p: [10, 16, 10, 16], r: 99, gap: 8, al: 'c', jc: 'c', fit: true, tap, label, ...b, bg: b.bg ?? L.accent },
    pre, tx(label, tt.z ?? 15, tt.c ?? '#ffffffff', { wt: Math.max(tt.wt ?? 800, 800), f: tt.f }));
}

/** One challenge as its card; null for a link nobody took yet (it stays on Ranks). */
export async function challengeCard(tp: Taps, L: Look, x: Challenge, redo: () => void): Promise<N | null> {
  const [{ clt: c }, m] = await Promise.all([import('../../i18n/challenges'), import('../../ui/challenges')]);
  type CK = Parameters<typeof c>[0];
  const k = m.kindOf(x);
  const who = x.friend?.private ? '…' : x.friend?.name ?? '…';
  const team = !!x.goal && !x.incoming && !x.asked && !x.waiting;
  const icK = await iconArt(m.ICON[k], 20, team ? '#ff0d8a7b' : L.text);
  const ic = team ? colN({ w: 30, h: 30, r: 15, al: 'c', jc: 'c', bg: mix(TEAL, L.card, 0.18) }, img(icK, 20)) : img(icK, 20);
  const head = row({ gap: 8, al: 'c' }, ic,
    tx(team ? `${c('tq.title')} · ${c(`cl.k.${k}` as CK)}` : c(`cl.k.${k}` as CK), 16, L.text, { wt: 900, grow: 1, ln: 1 }),
    tx(x.over ? c('cl.over') : x.start ? c('cl.day', { d: x.day ?? 1 }) : '', 13, L.muted, { wt: 600 }));
  const base = (inc = false): Partial<N> => ({ k: `ch:${x.id}`, gap: 8, p: [12, 12, 12, 12], r: 16, bg: mix(V, L.card, inc ? 0.16 : 0.08),
    ...(inc ? { bd: [2, mix(V, L.card, 0.45)] as [number, string] } : {}) });
  if (x.incoming && x.expired) return null; // unanswered for 3 days: over for the friend
  if (x.incoming) {
    const act = (yes: boolean) => tp.on(() => { haptic(10); void answerChallenge(x.id, yes).catch((e) => toast((e as Error).message)).then(redo); });
    return colN(base(true), head,
      row({ gap: 10, al: 'c' }, avImg(await discK(x.friend, 40), 40),
        colN({ grow: 1, gap: 2 }, tx(c(x.goal ? 'tq.incoming' : 'cl.incoming', { name: who }), 15, L.text, { wt: 800 }),
          tx(x.goal ? c('tq.goal', { n: num(x.goal), u: m.unit(k) }) : c(`cl.d.${k}` as CK), 13, L.muted, { wt: 500 }))),
      row({ gap: 8, al: 'c' }, brandBtn(L, c('cl.yes'), act(true)), chip(L, c('cl.no'), act(false))));
  }
  if (x.waiting) return null;
  // Unanswered for 3 days (the server ended it): a gentle note, and the same challenge again in one tap.
  if (x.asked && x.expired) return colN(base(), head,
    row({ gap: 10, al: 'c' }, avImg(await discK(x.friend, 40), 40), tx(c('cl.noAnswer', { name: who }), 14, L.text, { wt: 500, grow: 1 })),
    row({ gap: 8, al: 'c', wrap: true },
      brandBtn(L, c('cl.again'), tp.on(() => {
        haptic(10);
        void sendAgain(x).then(() => toast(c('cl.sent', { name: who })), (e) => toast((e as Error).message)).then(redo);
      })),
      chip(L, c('cl.no'), tp.on(() => void cancelChallenge(x.id).catch((e) => toast((e as Error).message)).then(redo)))));
  if (x.asked) return colN(base(), head,
    row({ gap: 10, al: 'c' }, avImg(await discK(x.friend, 40), 40), tx(c('cl.asked', { name: who }), 14, L.text, { wt: 500, grow: 1 })),
    row({}, chip(L, c('cl.takeBack'), tp.on(() => void cancelChallenge(x.id).catch((e) => toast((e as Error).message)).then(redo)))));
  const me = x.me ?? 0, th = x.them ?? 0;
  const claimBtn = async (light: number) => {
    const { chest, chestTier } = await import('../../ui/chest');
    const ck = await drawn(`chest:${chestTier(light)}:ready:${light}:30`, () => chest(light, 'ready', ''), 30, 30);
    return row({}, brandBtn(L, c('cl.open'), tp.on(() => {
      haptic(10);
      void m.openChest(team ? c('tq.title') : c(`cl.k.${k}` as CK), () => claimChallenge(x), who, document.createElement('div'), x.goal ?? 0).then(redo);
    }), img(ck, 30)));
  };
  if (team) {
    const goal = x.goal ?? 1, sum = me + th, reached = sum >= goal;
    const line = reached ? c('tq.reached') : x.over ? c('tq.short', { n: num(sum), goal: num(goal) }) : c('tq.left', { n: num(goal - sum), u: m.unit(k) });
    const face = async (mine: boolean, label: string) => row({ gap: 6, al: 'c', fit: true }, avImg(await discK(x.friend, 26, mine), 26), tx(label, 14, L.text, { wt: 700 }));
    return colN(base(), head,
      row({ h: 16, r: 8, bg: alpha(L.text, 0.1), clip: true, al: 's', ...(reached ? { bd: [2, '#ffffd166'] as [number, string] } : {}) },
        me > 0 ? colN({ h: 16, bg: TEAL, pw: Math.min(1, me / goal) }) : null,
        th > 0 ? colN({ h: 16, bg: TEAL2, pw: Math.min(1, Math.min(th, Math.max(0, goal - me)) / goal) }) : null),
      row({ gap: 14, wrap: true, al: 'c' }, await face(true, c('tq.you', { n: num(me) })), await face(false, c('tq.them', { name: who, n: num(th) })),
        tx(`${num(sum)} / ${num(goal)} ${m.unit(k)}`, 14, L.text, { wt: 900, grow: 1, ta: 'e' })),
      tx(line, 14, L.text, { wt: 700 }),
      x.over && !x.claimed ? await claimBtn(reached ? 100 : 30) : null);
  }
  const top = Math.max(1, me, th);
  const bar = async (n: number, mine: boolean) => row({ gap: 8, al: 'c' }, avImg(await discK(x.friend, 30, mine), 30),
    row({ grow: 1, h: 12, r: 6, bg: alpha(L.text, 0.1), clip: true, al: 's' }, colN({ h: 12, r: 6, bg: mine ? V : V2, pw: Math.max(0.03, n / top) })),
    row({ gap: 3, fit: true, al: 'c' }, tx(num(n), 15, L.text, { wt: 800 }), tx(m.unit(k), 12, alpha(L.text, 0.7), { wt: 600 })));
  const line = x.over ? (me > th ? c('cl.won', { name: who }) : me === th ? c('cl.tie') : c('cl.lost', { name: who }))
    : me > th ? c('cl.ahead', { n: num(me - th) }) : me === th ? c('cl.even') : c('cl.behind', { name: who, n: num(th - me) });
  return colN(base(), head, await bar(me, true), await bar(th, false), tx(line, 14, L.text, { wt: 700 }),
    x.over && !x.claimed ? await claimBtn(me > th ? 100 : me === th ? 60 : 30) : null);
}
