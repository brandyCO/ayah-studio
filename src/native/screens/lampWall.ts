// The lamp wall on the phone (ui/lampWall.ts is the web's): the kit's own page built from the wall's data (the copy kept
// on this device first, then the fresh one): lamps hanging at their own heights in a night sky, each with the name it
// was lit for and its Ameens. A lamp opens a sheet with its du'a (Sahih Muslim's wording, never free text), Ameen, and
// Report / Take it down; Light a lamp opens the form (a name field, him / her, one of the four du'as, the size).
import { colN, row, type N } from '../nativeUi';
import { nativeSheet } from '../kit';
import { overlay } from './overlay';
import { alpha, drawn, iconArt, img, mix, svgArt, tx, type Taps, lightStarK } from './base';
import { account } from '../../cloud/auth';
import { wallet } from '../../data/garden';
import { keptWall, lampWall, lightLamp, LAMP_SIZES, removeLamp, reportLamp, sayAmeen, type Lamp, type Wall } from '../../together/lampWall';
import { dir, lang, t } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { DUAS, lwt, type LampKey } from '../../i18n/lampWall';
import { haptic, toast } from '../../ui/dom';
import { star } from '../../ui/lightChip';

const num = (n: number) => n.toLocaleString();
const NIGHT = '#ff0d1233', GOLD = '#ffffd25e', INK = '#ffffffff', SOFT = '#b3ffffff';
const sfx = (fn: (s: typeof import('../../ui/sfx').sfx) => void) => void import('../../ui/sfx').then((m) => fn(m.sfx)).catch(() => {});
const GLASS = ['#ffe9a8', '#ffd9b0', '#fff1c9'];
const seedOf = (id: string) => [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const sizeOf = (light: number) => (light >= 250 ? 'l' : light >= 100 ? 'm' : 's');
const DIM = { s: [36, 58], m: [44, 70], l: [54, 86] } as const;

/** A hanging lamp (glow, chain, cap, glass with its flame, base), one picture per size and tint. */
const lampArt = (size: 's' | 'm' | 'l', hue: number) => {
  const [w, h] = DIM[size];
  return svgArt(`lw-lamp:${hue}`, `<circle cx="20" cy="38" r="19" fill="#ffc94a" opacity=".28"/><circle cx="20" cy="38" r="12" fill="#ffe08a" opacity=".35"/>`
    + `<path d="M20 0v14" stroke="#c9a45a" stroke-width="1.6"/><path d="M11 19q9-10 18 0z" fill="#d4a94a"/><path d="M11 19h18v2H11z" fill="#a8792f"/>`
    + `<rect x="11" y="21" width="18" height="23" rx="6" fill="${GLASS[hue]}" opacity=".95"/>`
    + `<path d="M20 25c-4 6-3.4 12 0 13 3.4-1 4-7 0-13z" fill="#ff9f1c"/><path d="M20 30c-1.6 3-1.3 6 0 6.5 1.3-.5 1.6-3.5 0-6.5z" fill="#fff3c4"/>`
    + `<rect x="13" y="44" width="14" height="5" rx="2" fill="#b8863b"/><path d="M17 49h6l-3 4z" fill="#a8792f"/>`, w, h, '#ffffffff', '0 0 40 64');
};

export function openLampWallNative(o: { onChange?: () => void } = {}) {
  haptic(6);
  let wall: Wall | null = account() ? keptWall() : null;
  let failed = '';
  const refresh = async () => {
    if (!account()) return;
    try { wall = await lampWall(); failed = ''; } catch (e) { if (!wall) failed = navigator.onLine ? (e as Error).message : lwt('lw.offline'); }
    pg.paint();
  };

  const lampNode = (tp: Taps, l: Lamp, k: string, w: number, h: number) => {
    const seed = seedOf(l.id);
    return colN({ grow: 1, al: 'c', gap: 4, p: [12 + (seed % 46), 2, 10, 2], tap: tp.on(() => openLamp(l)), label: lwtName(l), k: l.id },
      img(k, w, h),
      tx(l.for, 13, INK, { wt: 900, ta: 'c', ln: 1 }),
      l.ameen ? tx(`🤲 ${num(l.ameen)}`, 11.5, SOFT, { wt: 800, ta: 'c' }) : null);
  };
  const lwtName = (l: Lamp) => lwt('lw.forName', { name: l.for });

  const pg = overlay('lampwall', async (tp, _L, close) => {
    const backK = await iconArt('back', 24, INK);
    const top = row({ p: [10, 12, 8, 12], gap: 6, bg: NIGHT },
      colN({ w: 42, h: 42, al: 'c', jc: 'c', r: 21, tap: tp.on(() => { haptic(6); close(); }), label: t('common.close') }, img(backK, 24)),
      tx(lwt('lw.title'), 22, INK, { wt: 900, grow: 1, ln: 1 }));
    const kids: (N | null)[] = [tx(lwt('lw.sub'), 14, SOFT, { ta: 'c' })];
    let dock: N | undefined;
    if (!account()) {
      kids.push(colN({ gap: 12, al: 'c', p: [30, 0, 0, 0] }, tx(lwt('lw.signIn'), 15, INK, { ta: 'c' }),
        row({ p: [10, 18, 10, 18], r: 99, fit: true, bg: '#26ffffff', tap: tp.on(() => { close(); location.hash = '#/ranks'; }), label: lwt('lw.toRanks') },
          tx(lwt('lw.toRanks'), 14, INK, { wt: 900 }))));
    } else if (!wall) {
      kids.push(tx(failed || lwt('lw.loading'), 14, SOFT, { ta: 'c', p: [30, 0, 0, 0] }));
    } else {
      kids.push(tx(lwt('lw.counts', { w: num(wall.week), n: num(wall.total) }) + (wall.mine ? ` · ${lwt('lw.mine', { n: num(wall.mine) })}` : ''), 12.5, GOLD, { wt: 800, ta: 'c' }));
      if (!wall.lamps.length) kids.push(tx(lwt('lw.empty'), 14, SOFT, { ta: 'c', p: [30, 0, 0, 0] }));
      else {
        kids.push(colN({ h: 3, r: 2, bg: '#66c9a45a' }));
        const arts = await Promise.all(wall.lamps.map((l) => lampArt(sizeOf(l.light), (seedOf(l.id) >> 7) % 3)));
        for (let i = 0; i < wall.lamps.length; i += 3) {
          const part = wall.lamps.slice(i, i + 3).map((l, j) => { const [w, h] = DIM[sizeOf(l.light)]; return lampNode(tp, l, arts[i + j], w, h); });
          while (part.length < 3) part.push(colN({ grow: 1 }));
          kids.push(row({ gap: 6, al: 's', k: `r${i}` }, ...part));
        }
      }
      const lampK = await iconArt('lamp', 20, '#ff4a2a00');
      dock = colN({ p: [10, 16, 12, 16], gap: 6, bg: alpha(NIGHT, 0.94) },
        row({ p: [14, 16, 14, 16], r: 16, jc: 'c', al: 'c', gap: 8, bg: GOLD, edge: [4, '#ffc98f12'], tap: tp.on(() => openForm()), label: lwt('lw.light') },
          img(lampK, 20), tx(lwt('lw.light'), 16, '#ff4a2a00', { wt: 900 })),
        tx(lwt('lw.note'), 11.5, SOFT, { ta: 'c' }));
    }
    return { top, body: colN({ p: [6, 16, 160, 16], gap: 12 }, ...kids), dock, bg: NIGHT,
      sky: [[0, NIGHT], [0.5, '#ff1b1650'], [1, '#ff2a1d5a']] };
  }, { events: ['account-changed'], onClose: () => o.onChange?.() });
  void refresh();

  // A lamp's du'a, with Ameen, and Report / Take it down (asked once more before it is done).
  function openLamp(l: Lamp) {
    haptic(6);
    let asking = false;
    const du = DUAS[l.dua] ?? DUAS[0];
    const g = l.he ? 0 : 1;
    const sh = nativeSheet(async (tp, L, close) => {
      const [w, h] = DIM.l;
      const big = await lampArt('l', (seedOf(l.id) >> 7) % 3);
      const amen = row({ p: [14, 16, 14, 16], r: 16, jc: 'c', al: 'c', bg: l.said || l.me ? L.soft : L.accent, op: l.me ? 0.5 : 1,
        tap: l.said || l.me ? undefined : tp.on(async () => {
          l.said = true; l.ameen += 1; haptic(14); sfx((x) => x.shimmer()); void sh.update();
          try { l.ameen = await sayAmeen(l.id); void sh.update(); pg.paint(); } catch (e) { toast((e as Error).message); }
        }), label: lwt('lw.ameen') },
      tx(l.said ? `✓ ${lwt('lw.said')}` : `🤲 ${lwt('lw.ameen')}`, 16, l.said || l.me ? L.text : L.ink, { wt: 900 }));
      const ask = asking ? colN({ gap: 10 },
        tx(l.me ? lwt('lw.removeAsk') : lwt('lw.reportAsk'), 14, L.text),
        row({ gap: 10 },
          row({ grow: 1, p: [12, 12, 12, 12], r: 14, jc: 'c', bg: L.soft, bd: [1.5, L.line], tap: tp.on(() => { asking = false; void sh.update(); }), label: t('common.cancel') },
            tx(t('common.cancel'), 15, L.text, { wt: 900 })),
          row({ grow: 1, p: [12, 12, 12, 12], r: 14, jc: 'c', bg: '#ffe5484d', tap: tp.on(async () => {
            try {
              if (l.me) {
                await removeLamp(l.id);
                if (wall) { wall.lamps = wall.lamps.filter((x) => x.id !== l.id); wall.total--; }
                pg.paint();
              } else { await reportLamp(l.id); toast(lwt('lw.reported')); }
              close();
            } catch (e) { toast((e as Error).message); }
          }), label: l.me ? lwt('lw.remove') : lwt('lw.report') },
          tx(l.me ? lwt('lw.remove') : lwt('lw.report'), 15, '#ffffffff', { wt: 900 }))))
        : row({ p: [8, 14, 8, 14], r: 99, fit: true, self: 'c', bg: L.soft, tap: tp.on(() => { asking = true; void sh.update(); }), label: l.me ? lwt('lw.remove') : lwt('lw.report') },
          tx(l.me ? lwt('lw.remove') : lwt('lw.report'), 13, L.muted, { wt: 800 }));
      return colN({ gap: 12 },
        row({ gap: 8 }, tx(lwtName(l), 20, L.text, { wt: 900, grow: 1 }),
          row({ w: 36, h: 36, r: 18, jc: 'c', al: 'c', tap: tp.on(close), label: t('common.close') }, tx('✕', 16, L.muted, { wt: 900 }))),
        colN({ al: 'c', p: [6, 0, 6, 0], r: 18, bg: NIGHT }, img(big, w * 1.4, h * 1.4)),
        tx(du.ar[g], 22, L.text, { wt: 700, ta: 'c', rtl: true }),
        lang() === 'ar' ? null : tx(du.en[g], 14, L.text, { ta: 'c' }),
        tx(`${lwt('lw.src', { n: du.src })} · ${l.me ? lwt('lw.yours') : l.by ? lwt('lw.by', { name: l.by }) : lwt('lw.byHidden')}`, 12, L.muted, { ta: 'c' }),
        amen,
        l.ameen ? tx(lwt('lw.ameenN', { n: num(l.ameen) }), 12.5, L.muted, { ta: 'c' }) : null,
        ask);
    });
  }

  // Lighting a lamp: a name, him / her, one du'a, the size, show my name.
  function openForm() {
    haptic(6);
    let he = true, dua = 0, size: number = LAMP_SIZES[1], showMe = false, name = '', first = true, busy = false;
    const form = overlay('lampform', async (tp, L, close) => {
      const g = he ? 0 : 1, left = wallet(), nm = name.trim();
      const [starK, lampsK] = await Promise.all([lightStarK(24), Promise.all(LAMP_SIZES.map((n) => lampArt(sizeOf(n), 0)))]);
      const pick = (on: boolean, label: string, fn: () => void, k?: string) => row({ p: [8, 16, 8, 16], r: 99, fit: true, k, bg: on ? L.accent : L.soft, bd: [1.5, on ? L.accent : L.line],
        tap: tp.on(() => { fn(); haptic(4); form.paint(); }), label }, tx(label, 14, on ? L.ink : L.text, { wt: 800 }));
      const lab = (s: string) => tx(s, 13, L.muted, { wt: 900 });
      const short = left < size;
      const body = colN({ p: [4, 16, 140, 16], gap: 12 },
        row({ gap: 4, fit: true }, img(starK, 18), tx(num(left), 14, L.text, { wt: 900 })),
        lab(lwt('lw.name')),
        colN({ id: 'f:name', h: 50, r: 14, bg: L.card, bd: [1.5, L.line] }),
        row({ gap: 8 }, pick(he, lwt('lw.him'), () => { he = true; }), pick(!he, lwt('lw.her'), () => { he = false; })),
        lab(lwt('lw.dua')),
        ...DUAS.map((d, i) => colN({ gap: 4, p: [12, 14, 12, 14], r: 16, bg: dua === i ? alpha(L.accent, 0.12) : L.card, bd: [dua === i ? 2.5 : 1.5, dua === i ? L.accent : L.line],
          tap: tp.on(() => { dua = i; haptic(4); form.paint(); }), label: d.en[g], k: `d${i}` },
        tx(d.ar[g], 18, L.text, { wt: 700, rtl: true, ta: 'e' }), lang() === 'ar' ? null : tx(d.en[g], 12.5, L.muted))),
        lab(lwt('lw.size')),
        row({ gap: 8, al: 'x' }, ...LAMP_SIZES.map((n, i) => {
          const [w, h] = DIM[sizeOf(n)];
          return colN({ grow: 1, al: 'c', jc: 'e', gap: 4, p: [10, 4, 10, 4], r: 16, bg: size === n ? alpha(L.accent, 0.12) : L.card, bd: [size === n ? 2.5 : 1.5, size === n ? L.accent : L.line],
            tap: tp.on(() => { size = n; haptic(4); form.paint(); }), label: lwt(`lw.s${n}` as LampKey), k: `s${n}` },
          colN({ r: 12, bg: NIGHT, p: [4, 10, 4, 10] }, img(lampsK[i], w * 0.8, h * 0.8)),
          tx(lwt(`lw.s${n}` as LampKey), 13, L.text, { wt: 900 }),
          row({ gap: 3, fit: true }, img(starK, 14), tx(String(n), 12.5, L.text, { wt: 900 })));
        })),
        row({ gap: 8 }, pick(showMe, lwt('lw.showMe'), () => { showMe = !showMe; })),
        row({ p: [14, 16, 14, 16], r: 16, jc: 'c', al: 'c', gap: 6, bg: L.accent, edge: [4, mix('#ff000000', L.accent, 0.25)], op: !nm || short || busy ? 0.45 : 1,
          tap: !nm || short || busy ? undefined : tp.on(() => void go(close)), label: lwt('lw.light') },
        short ? tx(lwt('lw.need', { n: num(size - left) }), 16, L.ink, { wt: 900 })
          : row({ gap: 6, fit: true }, tx(lwt('lw.go', { n: '' }), 16, L.ink, { wt: 900 }), img(starK, 18), tx(String(size), 16, L.ink, { wt: 900 }))));
      const focus = first;
      first = false;
      const backK = await iconArt('back', 24, L.text);
      return { top: row({ p: [10, 12, 8, 12], gap: 6, bg: L.bg },
        colN({ w: 42, h: 42, al: 'c', jc: 'c', r: 21, tap: tp.on(() => { haptic(6); close(); }), label: t('common.close') }, img(backK, 24)),
        tx(lwt('lw.light'), 22, L.text, { wt: 900, grow: 1, ln: 1 })),
      body, fields: [{ id: 'f:name', c: L.text, hc: L.muted, z: 17, rtl: dir() === 'rtl', hint: lwt('lw.namePh'), enter: 'done', focus, value: focus ? name : undefined }] };
    }, { onField: (_f, v) => { const had = !!name.trim(); name = v.slice(0, 24); if (had !== !!name.trim()) form.paint(); } });
    async function go(close: () => void) {
      busy = true; form.paint();
      try {
        const id = await lightLamp(name, he, dua, size, showMe);
        haptic(24);
        sfx((x) => { x.pop(0, true); x.shimmer(); });
        toast(lwt('lw.lit'));
        const mine: Lamp = { id, for: name.trim().replace(/\s+/g, ' '), he, dua, light: size, at: new Date().toISOString(), me: true, by: null, ameen: 0, said: false };
        if (wall) { wall.lamps.unshift(mine); wall.total++; wall.week++; wall.mine++; } else wall = { total: 1, week: 1, mine: 1, lamps: [mine] };
        close();
        pg.paint();
        void refresh();
      } catch (e) { toast((e as Error).message === 'need' ? lwt('lw.need', { n: num(size - wallet()) }) : (e as Error).message); busy = false; form.paint(); }
    }
  }
}
