// The guided tour on the phone (ui/guide.ts keeps the stops and what each one waits for; this draws them). The tour
// lies over everything the phone draws, the native screens, the tab bar and the mushaf, so it is a kit surface of its
// own above them (the page's overlay sat under the native screens: blank stops, Marwan 2026-12-02). A stop with a
// target darkens the screen round it; a tab stop takes the tap inside the hole itself. Built from the stop's own data.
import { colN, row, safe, type N } from '../nativeUi';
import { ui, look, drawn, img, tx, alpha, Taps } from './base';
import { dpr } from '../stage';
import { dir } from '../../i18n';
import { figureSvg, parse } from '../../ui/figure';

export interface GuideView {
  hole: { x: number; y: number; w: number; h: number } | null;
  /** the hole is a button to tap (a tab) */ tap: boolean;
  text: string; next?: string; skip?: string; code: string;
  onNext(): void; onSkip(): void; onHole(): void;
}

const SID = 'guide';
const DIM = '#b3000000';

export function guideSurface() {
  let taps = new Taps(), shown = false, gone = false;
  const off = ui().addListener('tap', (e) => { if (e.sid === SID) taps.fns.get(String(e.tap ?? e.a))?.(); });
  async function paint(v: GuideView) {
    if (gone) return;
    const L = look(), W = innerWidth, H = innerHeight, sf = safe();
    const t = new Taps();
    const fig = parse(v.code);
    const me = fig ? await drawn(`gd-me:${v.code}`, () => { const s = document.createElement('div'); s.style.cssText = 'width:84px;height:108px'; s.innerHTML = figureSvg(fig, { still: true }); const g = s.firstElementChild as SVGElement | null; g?.setAttribute('width', '84'); g?.setAttribute('height', '108'); return s; }, 84, 108) : '';
    const kids: N[] = [];
    const h = v.hole;
    if (h) {
      const pad = v.tap ? 3 : 5;
      const x = Math.max(4, h.x - pad), y = Math.max(4, h.y - pad), w = Math.min(W - 8, h.x + h.w + pad) - x, hh = Math.min(H - 8, h.y + h.h + pad) - y;
      // Four dark boxes round the hole, a soft white ring on it.
      kids.push(colN({ abs: [0, 0, null, 0], h: y, bg: DIM }), colN({ abs: [y + hh, 0, 0, 0], bg: DIM }),
        colN({ abs: [y, null, null, 0], w: x, h: hh, bg: DIM }), colN({ abs: [y, 0, null, x + w], h: hh, bg: DIM }),
        colN({ abs: [y, null, null, x], w, h: hh, r: v.tap ? 17 : 16, bd: [2, alpha('#ffffffff', 0.85)], tap: v.tap ? t.on(v.onHole) : undefined, label: v.text }));
      if (v.tap) {
        const above = y + hh / 2 > H / 2;
        kids.push(colN({ abs: [above ? y - 46 : y + hh + 6, null, null, x + w / 2 - 18], w: 36, h: 40, anim: 'bob' },
          tx(above ? '▼' : '▲', 30, '#ffffd25e', { wt: 900, ta: 'c' })));
      }
    } else kids.push(colN({ abs: [0, 0, 0, 0], bg: '#59000000' }));
    const low = !!h && h.y + h.h / 2 > H / 2;
    const card = row({ gap: 10, al: 'e', p: [0, 14, 0, 14] },
      me ? img(me, 84, 108) : null,
      colN({ grow: 1, p: [14, 16, 14, 16], r: 20, bg: L.card, bd: [2, L.line], edge: [4, L.line], gap: 12 },
        tx(v.text, 16.5, L.text, { wt: 800, lh: 23 }),
        v.next ? row({ self: 'e', p: [10, 18, 10, 18], r: 14, bg: L.accent, edge: [4, alpha(L.text, 0.25)], fit: true, tap: t.on(v.onNext), label: v.next },
          tx(v.next.toUpperCase(), 15, '#ffffffff', { wt: 900, ls: 0.6 })) : null));
    kids.push(colN(low ? { abs: [sf.t + 70, 0, null, 0] } : { abs: [null, 0, sf.b + 96, 0] }, card));
    if (v.skip) kids.push(colN({ abs: [sf.t + 12, dir() === 'rtl' ? null : 14, null, dir() === 'rtl' ? 14 : null], p: [8, 14, 8, 14], r: 99, bg: alpha('#ff000000', 0.45), fit: true, tap: t.on(v.onSkip), label: v.skip },
      tx(v.skip, 14, '#ffffffff', { wt: 800 })));
    const body = colN({ w: W, h: H }, ...kids);
    taps = t;
    if (!shown) { shown = true; await ui().show({ sid: SID, x: 0, y: 0, w: W, h: H, z: 60, bg: '#00000000', body, dpr: dpr(), rtl: dir() === 'rtl' }); }
    else await ui().update({ sid: SID, x: 0, y: 0, w: W, h: H, bg: '#00000000', body });
  }
  return {
    paint: (v: GuideView) => paint(v).catch((e) => console.warn('guide', e)),
    gone() { gone = true; void off.then((h) => h.remove()).catch(() => {}); void ui().move({ sid: SID, op: 0, ms: 220 }).catch(() => {}); setTimeout(() => void ui().gone({ sid: SID }).catch(() => {}), 240); },
  };
}
