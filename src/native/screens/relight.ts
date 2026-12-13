// #/relight/{code} laid out by the phone from the relight's own data (docs/native.md), as the web's (src/ui/relight.ts +
// the Relight rules in styles.css): the theme's night, the friend's flame (out, or caught again), who it is, and one
// button to relight it (signed out: sign in first, then back here).
import { colN, row, type N } from '../nativeUi';
import { cssB, drawn, iconArt, img, surface, svgArt, tx, type Built } from './base';
import { cssText } from '../tokens';
import { account, onAccount } from '../../cloud/auth';
import { giveRelight, relightPreview, type RelightPreview } from '../../together/relight';
import { rewardPalette } from '../../ui/theme';
import { flame } from '../../ui/flame';
import { errMsg, t } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { haptic } from '../../ui/dom';

const PENDING = 'pendingRelight';
/** hsl → #aarrggbb */
function hsl(h: number, s: number, l: number): string {
  s /= 100; l /= 100;
  const k = (n: number) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = (n: number) => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))))).toString(16).padStart(2, '0');
  return `#ff${f(0)}${f(8)}${f(4)}`;
}
const A = (c: string, a = 1) => `#${Math.round(a * 255).toString(16).padStart(2, '0')}${c.replace('#', '').slice(-6)}`;
const mixHex = (a: string, b: string, k: number) => {
  const p = (c: string, i: number) => parseInt(c.replace('#', '').slice(-6).slice(i, i + 2), 16);
  return `#ff${[0, 2, 4].map((i) => Math.round(p(a, i) * k + p(b, i) * (1 - k)).toString(16).padStart(2, '0')).join('')}`;
};

export function mount(root: HTMLElement, at?: string): () => void {
  const code = at ?? '';
  let p: RelightPreview | null | undefined, busy = false, err = '', caught = false;
  const scr = surface('relight', root, async (tp) => {
    const P = rewardPalette(), W = innerWidth, H = innerHeight;
    const n1 = hsl(P.hue, 55, 13), n2 = hsl(P.hue, 40, 7), n3 = hsl(P.hue, 35, 4);
    const hi = mixHex(P.hi, '#ffffff', 0.7), quiet = mixHex(P.hi, '#999999', 0.55), ink = '#fff5f3f7';
    const lit = p?.state === 'relit';
    const [sky, fl] = await Promise.all([
      svgArt(`rl-sky:${P.hue}:${W}x${H}`, `<defs><radialGradient id="g" cx=".5" cy=".75" r=".5" gradientTransform="translate(.5 .75) scale(2.4 1.4) translate(-.5 -.75)"><stop offset="0" stop-color="#${n1.slice(3)}"/><stop offset=".45" stop-color="#${n2.slice(3)}"/><stop offset="1" stop-color="#${n3.slice(3)}"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#g)"/>`, W, H, '#ffffffff', `0 0 ${W} ${H}`),
      drawn(`rl-flame:${lit ? 2 : 0}:${P.hue}`, () => flame(lit ? 2 : 0, 160, true), 160, 160)]);
    const kids: (N | null)[] = [img(fl, 160, 160, { anim: caught ? 'pulse' : undefined })];
    let gapSub = 10, gapAct = 20; // the web keeps an empty line and an empty action box (their gaps stay)
    const h1 = (s: string) => tx(s, 24, ink, { wt: 800, ta: 'c', p: [8, 0, 0, 0] });
    const sub = (s: string) => (s ? tx(s, 15, hi, { wt: 400, ta: 'c', lh: 22 }) : null);
    const bb = cssB('primary brand-btn'), bt = cssText('primary brand-btn');
    const primary = async (label: string, fn: () => void, withIcon = false) => row({ ...bb, p: [14, 24, 14, 24], gap: 8, al: 'c', jc: 'c', self: 'c', fit: true, op: busy ? 0.6 : 1, label,
      tap: busy ? undefined : tp.on(fn) }, withIcon ? img(await iconArt('flame', 18, bt.c ?? '#ffffffff'), 18) : null, tx(label, 16, bt.c ?? '#ffffffff', { wt: 800 }));
    if (p === undefined) kids.push(h1(' '));
    else if (!p) kids.push(h1(t('rl.invalid')));
    else {
      gapSub = 0;
      kids.push(h1(lit ? t('rl.relitTitle', { name: p.name }) : t('rl.outTitle', { name: p.name, n: p.streak })),
        sub(err || (lit ? (p.helper ? t('rl.relitByLine', { name: p.helper }) : '') : p.state === 'expired' ? t('rl.expired') : t('rl.ask', { name: p.name }))));
      if (p.state === 'open') gapAct = 0;
      if (p.state === 'open') {
        if (p.mine) kids.push(tx(t('rl.yours'), 15, quiet, { wt: 400, ta: 'c', p: [10, 0, 0, 0] }));
        else if (!account()) kids.push(tx(t('rl.signInWhy'), 13, quiet, { wt: 400, ta: 'c', p: [10, 0, 0, 0] }),
          await primary(t('rl.signIn'), () => {
            try { sessionStorage.setItem(PENDING, code); } catch { /* ignore */ }
            void import('../../ui/account').then((m) => m.openAccount());
          }));
        else kids.push(colN({ p: [10, 0, 0, 0] }, await primary(t('rl.relight'), async () => {
          busy = true; err = ''; scr.paint();
          try {
            await giveRelight(code);
            haptic(60);
            p = { ...p!, state: 'relit', helper: account()?.name.split(/\s+/)[0] ?? null };
            caught = true;
          } catch (e) { err = errMsg(e); }
          busy = false; scr.paint();
        }, true)));
      }
    }
    const home = (row({ self: 'c', fit: true, p: [8, 16, 8, 16], r: 99, bg: '#0fffffff', bd: [1, '#33ffffff'], edge: [3, '#33ffffff'], label: t('rl.toApp'), tap: tp.on(() => { location.hash = '#/me'; }), k: 'home' },
      tx(t('rl.toApp'), 14, ink, { wt: 700 })));
    const body = colN({ minH: H, p: [24, 16, 24, 16], jc: 'c', al: 'c', gap: 10 },
      img(sky, W, H, { abs: [0, null, null, 0] }),
      ...kids, colN({ p: [8 + gapSub + gapAct, 0, 0, 0], al: 'c' }, home));
    return { body, bg: A(n3) } satisfies Built;
  }, ['theme-changed']);
  const load = async () => { try { p = await relightPreview(code); } catch { p = null; } scr.paint(); };
  void load();
  const off = onAccount(() => void load());
  return () => { off(); scr.gone(); };
}
