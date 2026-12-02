// The weekly rival on the phone (ui/challenges.ts openDuel is the web's): the kit's own page built from the duel's data.
// Both characters face each other over a VS ring, then the score, last week's chest, the countdowns to the day's and the
// week's end, and today's two duel quests (each opens where it is done). While a rival is there the score follows them
// (a fingerprint every 10 s, the whole duel only when it changed or once a minute); with none, it looks again every 30 s.
import { colN, row, type N } from '../nativeUi';
import { overlay } from './overlay';
import { alpha, drawn, iconArt, img, tx, type Look, type Taps } from './base';
import { myFigureCode } from '../../ui/actor';
import { haptic } from '../../ui/dom';
import { t, errMsg } from '../../i18n';
import type { DuelState } from '../../together/ranks';

const num = (n: number) => n.toLocaleString();
const SKY = '#ff241a5c', INK = '#ffffffff', SOFT = '#c8ffffff', GOLD = '#ffffd25e';

export function openDuelNative(onChange?: () => void) {
  haptic(6);
  void Promise.all([import('../../ui/challenges'), import('../../i18n/challenges'), import('../../together/ranks'), import('../../ui/chest'), import('../../data/goals')])
    .then(([cm, ci, rk, ch, gl]) => {
      let st: DuelState | null = null, err = '', seen: string | null = null, fullAt = Date.now();
      const load = async (fresh: boolean) => {
        try { st = await rk.myDuel(fresh); err = ''; } catch (e) { if (!st) err = errMsg(e); }
        pg.paint();
      };
      const clk = (ms: number, days = false) => cm.clock(ms, days);
      const pg = overlay('duel', async (tp: Taps, _L: Look, close) => {
        const x = await iconArt('close', 22, INK);
        const top = row({ p: [10, 12, 4, 12], bg: SKY }, colN({ w: 42, h: 42, r: 21, al: 'c', jc: 'c', tap: tp.on(close), label: t('common.close') }, img(x, 22)),
          tx(ci.clt('du.title').toUpperCase(), 13, GOLD, { wt: 900, grow: 1, ta: 'c' }), colN({ w: 42, h: 42 }));
        const d = st?.duel ?? null;
        const me = myFigureCode(), them = d && !d.rival.private ? d.rival.figure ?? null : null;
        const hero = (code: string | null, id: string, name: string, lead: boolean) => colN({ grow: 1, al: 'c', gap: 6 },
          colN({ w: 120, h: 150, al: 'c', jc: 'e', r: 60, bg: lead ? alpha(GOLD, 0.16) : '#14ffffff' },
            code ? tp.actor(id, code, 116, 146) : tx('?', 54, SOFT, { wt: 900 })),
          tx(name, 14, INK, { wt: 900, ta: 'c', ln: 1 }));
        const stage = row({ gap: 6, al: 'c', p: [8, 12, 8, 12] },
          hero(me, 'du-me', ci.clt('tq.you', { n: '' }).trim(), !!d && d.me >= d.them),
          colN({ w: 56, h: 56, r: 28, al: 'c', jc: 'c', bg: GOLD, edge: [4, '#ffc98f12'] }, tx(ci.clt('du.vs').toUpperCase(), 18, '#ff4a2a00', { wt: 900 })),
          d ? hero(them, 'du-them', d.rival.private ? '…' : d.rival.name ?? '…', d.them > d.me) : hero(null, 'du-none', '…', false));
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
          const qIcons = await Promise.all((st.quests ?? []).map((q) => iconArt(q.done ? 'check' : cm.QUEST_IC[q.kind], 20, q.done ? '#ff4caf2a' : INK)));
          kids.unshift(
            row({ gap: 14, jc: 'c' }, tx(num(d.me), 40, GOLD, { wt: 900 }), tx('–', 32, SOFT, { wt: 900 }), tx(num(d.them), 40, INK, { wt: 900 })),
            tx(d.me > d.them ? ci.clt('cl.ahead', { n: num(d.me - d.them) }) : d.me === d.them ? ci.clt('cl.even') : ci.clt('cl.behind', { name: who, n: num(d.them - d.me) }), 15, INK, { wt: 800, ta: 'c' }));
          kids.push(
            row({ gap: 10 },
              colN({ grow: 1, al: 'c', p: [10, 8, 10, 8], r: 16, bg: '#1affffff' }, tx(ci.clt('du.today'), 12, SOFT, { wt: 800 }), tx(clk(r.day.getTime() - Date.now()), 20, INK, { wt: 900 })),
              colN({ grow: 1, al: 'c', p: [10, 8, 10, 8], r: 16, bg: '#1affffff' }, tx(ci.clt('du.week'), 12, SOFT, { wt: 800 }), tx(clk(r.week.getTime() - Date.now(), true), 20, INK, { wt: 900 }))),
            tx(ci.clt('du.quests'), 16, INK, { wt: 900 }),
            ...(st.quests ?? []).map((q, i) => row({ gap: 12, p: [12, 14, 12, 14], r: 16, bg: q.done ? alpha('#ff4caf2a', 0.22) : '#1fffffff', k: `q${i}`,
              tap: tp.on(() => { haptic(8); close(); cm.goDo(q.kind); }), label: cm.questText(q) },
            img(qIcons[i], 20), tx(cm.questText(q), 14, INK, { wt: 800, grow: 1 }), tx('+30', 13, GOLD, { wt: 900 }), tx('›', 18, SOFT, { wt: 900 }))),
            tx(ci.clt('du.how'), 12, SOFT));
        }
        return { top, bg: SKY, sky: [[0, SKY], [0.6, '#ff3a2392'], [1, '#ff1b123d']],
          body: colN({ p: [0, 16, 60, 16], gap: 14 }, stage, ...kids) };
      }, { onClose: () => { clearInterval(tick); clearInterval(watch); onChange?.(); } });
      // the clocks (once a second), and the score following the rival
      const tick = window.setInterval(() => { if (!document.hidden && st?.duel) pg.paint(); }, 1000);
      const watch = window.setInterval(async () => {
        if (document.hidden) return;
        if (!st?.duel) { if (Date.now() - fullAt > 30_000) { fullAt = Date.now(); await load(true); } return; }
        const p = await rk.socialPulse('rival').catch(() => null);
        if (p !== null && p === seen && Date.now() - fullAt < 60_000) return;
        seen = p; fullAt = Date.now();
        await load(true);
      }, 10_000);
      void load(false).then(() => load(true));
    });
}
