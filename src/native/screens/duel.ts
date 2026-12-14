// The weekly rival on the phone (ui/challenges.ts openDuel is the web's): the kit's own page built from the duel's data.
// Both characters face each other over a VS ring, then the score, last week's chest, the countdowns to the day's and the
// week's end, and today's two duel quests (each opens where it is done). While a rival is there the score follows them
// (a fingerprint every 10 s, the whole duel only when it changed or once a minute); with none, it looks again every 30 s.
import { colN, row, type N } from '../nativeUi';
import { overlay } from './overlay';
import { alpha, avImg, drawn, iconArt, img, tx, type Look, type Taps } from './base';
import * as qp from './questParts';
import * as rp from './rivalParts';
import * as rd from '../../data/rankDay';
import { myFigureCode } from '../../ui/actor';
import { haptic } from '../../ui/dom';
import { t, errMsg } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import type { DuelState } from '../../together/ranks';

const num = (n: number) => n.toLocaleString();
const { SKY, INK, SOFT, GOLD, CORAL } = rp;

// One duel page at a time: a second tap while it opens would stack another page, whose history entry and cover
// (pageOver) were left behind, so the tab bar stayed away (QA run 140).
let duelOpen = false;

export function openDuelNative(onChange?: () => void) {
  if (duelOpen) return;
  duelOpen = true;
  haptic(6);
  // The page opens at once (the tab bar goes with the tap); its code comes in while the first frame is built.
  const mods = Promise.all([import('../../ui/challenges'), import('../../i18n/challenges'), import('../../together/ranks'), import('../../ui/chest'), import('../../data/goals')]);
  void import('../../ui/rankAvatars'); void import('../../ui/figure');
  {
      let st: DuelState | null = null, err = '', seen: string | null = null, fullAt = Date.now(), busy = false;
      const load = async (fresh: boolean) => {
        const rk = (await mods)[2];
        try { st = await rk.myDuel(fresh); err = ''; } catch (e) { if (!st) err = errMsg(e); }
        pg.paint();
      };
      const pg = overlay('duel', async (tp: Taps, _L: Look, close) => {
        busy = true;
        try {
        const [cm, ci, rk, ch, gl] = await mods;
        // What the phone kept first (the rival Goals' card already showed), never "Looking for a rival" while the answer
        // is on its way (QA run 178: 49 s on a slow start, the rival known all along)
        if (!st) st = rk.peekKept<DuelState>('duel');
        const x = await iconArt('close', 22, INK);
        const top = row({ p: [10, 12, 4, 12], bg: SKY }, colN({ w: 42, h: 42, r: 21, al: 'c', jc: 'c', tap: tp.on(close), label: t('common.close') }, img(x, 22)),
          tx(ci.clt('du.title').toUpperCase(), 13, GOLD, { wt: 900, grow: 1, ta: 'c' }), colN({ w: 42, h: 42 }));
        const d = st?.duel ?? null;
        // Never a "?" (QA 2026-12-07): you as your character (the app's own until you make one); a rival without a
        // character shows the disc Ranks shows for them.
        const me = myFigureCode() ?? await import('../../ui/figure').then((m) => m.encode(m.DEFAULT)), them = d && !d.rival.private ? d.rival.figure ?? null : null;
        const themDisc = d && !them ? await rp.avK({ ...d.rival }, 84, false) : '';
        // each side gets half the row less the VS ring: a long name goes smaller and wraps between its words, never cut
        // (the page's sides 32, the row's 24, its gaps 12, the VS ring 56)
        const nameW = Math.max(60, Math.floor((innerWidth - 32 - 24 - 12 - 56) / 2));
        const hero = (code: string | null, id: string, name: string, lead: boolean, disc = '') => colN({ grow: 1, al: 'c', gap: 6 },
          colN({ w: 120, h: 150, al: 'c', jc: disc ? 'c' : 'e', r: 60, bg: lead ? alpha(GOLD, 0.16) : '#14ffffff' },
            code ? tp.actor(id, code, 116, 146) : disc ? avImg(disc, 84) : null),
          tx(name, rp.fitWords(name, 14, 900, nameW), INK, { wt: 900, ta: 'c', ln: 2 }));
        const stage = row({ gap: 6, al: 'c', p: [8, 12, 8, 12] },
          hero(me, 'du-me', ci.clt('tq.you', { n: '' }).trim(), !!d && d.me >= d.them),
          colN({ w: 56, h: 56, r: 28, al: 'c', jc: 'c', bg: GOLD, edge: [4, '#ffc98f12'] }, tx(ci.clt('du.vs').toUpperCase(), 18, '#ff4a2a00', { wt: 900 })),
          d ? hero(them, 'du-them', d.rival.private ? '…' : d.rival.name ?? '…', d.them > d.me, themDisc) : hero(null, 'du-none', '…', false));
        const kids: (N | null)[] = [];
        const last = st?.last;
        if (last) {
          const won = last.me > last.them ? 100 : last.me === last.them ? 60 : 30;
          const chK = await drawn(`du-chest:${won}`, () => ch.chestArt(ch.chestTier(won)), 44, 44);
          kids.push(row({ gap: 10, p: [12, 14, 12, 14], r: 18, bg: GOLD, edge: [4, '#ffc98f12'], label: ci.clt('du.last'),
            tap: tp.on(() => {
              haptic(10);
              const who = last.rival.private ? '…' : last.rival.name ?? '…';
              void cm.openChest(ci.clt('du.title'), () => rk.claimDuel(last.id), who, document.createElement('button')).then(() => load(true));
            }) },
          img(chK, 44), tx(`${ci.clt('du.last')} · ${num(last.me)}–${num(last.them)}`, 15, '#ff4a2a00', { wt: 900, grow: 1 })));
        }
        if (!st) kids.unshift(tx(err || '…', 15, SOFT, { ta: 'c' }));
        else if (!d) {
          kids.unshift(tx(ci.clt('du.waiting'), 17, INK, { wt: 900, ta: 'c' }), tx(ci.clt('du.waitSub'), 13, SOFT, { ta: 'c' }));
        } else {
          const who = d.rival.private ? '…' : d.rival.name ?? '…';
          const r = gl.resetsAt();
          const me0 = rp.myFace();
          const [pK, myAv, thAv, chK0, chK1] = await Promise.all([rp.ptsGoldK(), me0 ? rp.avK(me0, 26) : Promise.resolve(''), rp.avK({ ...d.rival }, 26),
            // the chest whole (its frame sizes the layers; the bare art drew nothing), without its square aura or its Light label (the quest gives XP)
            ...(['locked', 'open'] as const).map((st) => drawn(`du-qchest:${st}`, () => { const e = ch.chest(30, st, ''); e.querySelectorAll('.ck-aura, .ck-amt').forEach((a) => a.remove()); return e; }, 56, 56))]);
          // Today's counts: the server's for both sides; this phone's own until a server that sends them is live.
          const loc = rd.islamicTotals(rd.rankDay(), rd.dayTotals) as Record<string, number>;
          const DL = { ..._L, muted: SOFT, dark: true };
          const qRows = await Promise.all((st.quests ?? []).map(async (q, i) => {
            const mine0 = q.n ?? Math.floor(loc[q.kind] ?? 0), mine = q.done ? Math.max(mine0, q.target) : mine0;
            const theirs = d.rival.private ? null : q.t ?? null;
            const gc = qp.GC[q.kind] ?? GOLD;
            // Duolingo's way: the reward waits at the end of your bar as a chest (open once the quest is done); the rival's
            // bar keeps the same length.
            const side = (av: string, v: number, c: string, end: N | null) => row({ gap: 8, al: 'c' },
              av ? avImg(av, 26) : colN({ w: 26, h: 26, r: 13, bg: '#33ffffff' }),
              colN({ grow: 1 }, qp.barEnd(qp.qBar(DL, v / q.target, c, '#26ffffff', `${num(Math.min(v, q.target))} / ${num(q.target)}`), end, 36)));
            const say = theirs == null ? null : mine > theirs ? tx(ci.clt('cl.ahead', { n: num(mine - theirs) }), 13, GOLD, { wt: 900 })
              : mine < theirs ? tx(ci.clt('cl.behind', { name: who, n: num(theirs - mine) }), 13, CORAL, { wt: 900 })
              : tx(ci.clt('cl.even'), 13, INK, { wt: 900 });
            return row({ gap: 12, p: [12, 12, 12, 12], r: 18, al: 'c', bg: q.done ? alpha('#ff4caf2a', 0.22) : '#1fffffff', edge: [3, '#33000000'], k: `q${i}`,
              tap: tp.on(() => { haptic(8); close(() => cm.goDo(q.kind)); }), label: `${cm.questText(q)} · +30` },
            await qp.questIcon(q.kind, gc, q.done),
            colN({ grow: 1, gap: 7 },
              // the points it gives: the gold mark and a bold number straight on the card, no pill
              row({ gap: 8, al: 'c' }, tx(cm.questText(q), 15, INK, { wt: 800, grow: 1 }),
                row({ gap: 4, al: 'c', fit: true }, img(pK, 20, 20), tx('+30', 16, GOLD, { wt: 900 }))),
              side(myAv, mine, GOLD, img(q.done ? chK1 : chK0, 36, 36)), theirs != null ? side(thAv, theirs, CORAL, null) : null, say));
          }));
          kids.unshift(
            row({ gap: 10, jc: 'c', al: 'c' }, img(pK, 30, 30), tx(num(d.me), 40, GOLD, { wt: 900 }), tx('–', 32, SOFT, { wt: 900 }), tx(num(d.them), 40, CORAL, { wt: 900 })),
            tx(d.me > d.them ? ci.clt('cl.ahead', { n: num(d.me - d.them) }) : d.me === d.them ? ci.clt('cl.even') : ci.clt('cl.behind', { name: who, n: num(d.them - d.me) }), 15, INK, { wt: 800, ta: 'c' }));
          // Time left as Duolingo shows it (Marwan 2026-12-08: "is it cool to have the timers this big?"): one quiet line
          // with an hourglass for the duel, the day's next to its quests, rounded to one unit, never ticking seconds.
          const [hgK, ckK] = await Promise.all([iconArt('hourglass', 16, SOFT), iconArt('clock', 16, GOLD)]);
          kids.push(
            row({ gap: 6, jc: 'c', al: 'c' }, img(hgK, 16), tx(`${ci.clt('du.week')} ${qp.roughLeft(r.week.getTime() - Date.now())}`, 13, SOFT, { wt: 800 })),
            row({ gap: 8, al: 'c' }, tx(ci.clt('du.quests'), 18, INK, { wt: 900, grow: 1 }),
              row({ gap: 4, al: 'c', fit: true }, img(ckK, 16), tx(qp.roughLeft(r.day.getTime() - Date.now()).toLocaleUpperCase(), 13, GOLD, { wt: 900 }))),
            ...qRows,
            tx(ci.clt('du.how'), 12, SOFT));
        }
        return { top, bg: SKY, sky: [[0, SKY], [0.6, '#ff3a2392'], [1, '#ff1b123d']],
          body: colN({ p: [0, 16, 60, 16], gap: 14 }, stage, ...kids) };
        } finally { busy = false; }
      }, { onClose: () => { duelOpen = false; clearInterval(tick); clearInterval(watch); onChange?.(); } });
      // the rounded time left (once a minute), and the score following the rival
      const tick = window.setInterval(() => { if (!document.hidden && !busy && st?.duel) pg.paint(); }, 60_000);
      const watch = window.setInterval(async () => {
        if (document.hidden) return;
        const rk = (await mods)[2];
        if (!st?.duel) { if (Date.now() - fullAt > 30_000) { fullAt = Date.now(); await load(true); } return; }
        const p = await rk.socialPulse('rival').catch(() => null);
        if (p !== null && p === seen && Date.now() - fullAt < 60_000) return;
        seen = p; fullAt = Date.now();
        await load(true);
      }, 10_000);
      void load(false).then(() => load(true));
  }
}
