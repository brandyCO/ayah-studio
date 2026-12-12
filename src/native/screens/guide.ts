// The guided tour on the phone (ui/guide.ts keeps the stops and what each one waits for; this draws them). The tour
// lies over everything the phone draws, the native screens, the tab bar and the mushaf, so it is a kit surface of its
// own above them (the page's overlay sat under the native screens: blank stops, Marwan 2026-12-02). A stop with a
// target darkens the screen round it; a tab stop takes the tap inside the hole itself. Built from the stop's own data.
import { colN, row, safe, type N } from '../nativeUi';
import { ui, look, drawn, img, tx, Taps } from './base';
import { dpr } from '../stage';
import { dir } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { figureSvg, parse } from '../../ui/figure';
import { argb, cssBox, cssText, cssVal } from '../tokens';
import '../../ui/guide.css';

export interface GuideView {
  hole: { x: number; y: number; w: number; h: number } | null;
  /** the hole is a button to tap (a tab) */ tap: boolean;
  text: string; next?: string; skip?: string; code: string;
  onNext(): void; onSkip(): void; onHole(): void;
}

const SID = 'guide';
// The look, read from the web's own rules (guide.css: .gd-*), never typed here (docs/native.md).
const GD = ['gd in'], CD = [...GD, 'gd-card'];
/** The hole's three shadows: the dim round it, the gold ring, the glow (in that order in .gd-hole). */
let holeC: string[] | null = null;
const holeColours = () => {
  if (holeC) return holeC;
  const g = document.createElement('div'), e = document.createElement('div');
  g.className = 'gd in'; g.style.visibility = 'hidden'; e.className = 'gd-hole'; g.append(e); document.body.append(g);
  const v = getComputedStyle(e).boxShadow; g.remove();
  return (holeC = (v.match(/rgba?\([^)]*\)/g) ?? []).map((c) => argb(c)));
};
addEventListener('theme-changed', () => { holeC = null; });

export function guideSurface() {
  let taps = new Taps(), shown = false, gone = false;
  const off = ui().addListener('tap', (e) => { if (e.sid === SID) taps.fns.get(String(e.tap ?? e.a))?.(); });
  async function paint(v: GuideView) {
    if (gone) return;
    const L = look(), W = innerWidth, H = innerHeight, sf = safe();
    const t = new Taps();
    const fig = parse(v.code);
    // .gd-actor: 92 px beside the bubble; with no hole (.gd.no-hole) min(46vw, 190px) standing over it
    const aw = v.hole ? 84 : Math.round(Math.min(W * 0.46, 190)), ah = Math.round(aw * 108 / 84);
    const me = fig ? await drawn(`gd-me:${v.code}:${aw}`, () => { const s = document.createElement('div'); s.style.cssText = `width:${aw}px;height:${ah}px`; s.innerHTML = figureSvg(fig, { still: true }); const g = s.firstElementChild as SVGElement | null; g?.setAttribute('width', String(aw)); g?.setAttribute('height', String(ah)); return s; }, aw, ah) : '';
    const kids: N[] = [];
    const h = v.hole;
    const [DIM, RING, GLOW] = holeColours(), arrowC = cssVal('svg:', [...GD, 'gd-arrow'], 'stroke');
    if (h) {
      const pad = v.tap ? 3 : 5;
      const x = Math.max(4, h.x - pad), y = Math.max(4, h.y - pad), w = Math.min(W - 8, h.x + h.w + pad) - x, hh = Math.min(H - 8, h.y + h.h + pad) - y;
      // Four dark boxes round the hole, a soft white ring on it.
      kids.push(colN({ abs: [0, 0, null, 0], h: y, bg: DIM }), colN({ abs: [y + hh, 0, 0, 0], bg: DIM }),
        colN({ abs: [y, null, null, 0], w: x, h: hh, bg: DIM }), colN({ abs: [y, 0, null, x + w], h: hh, bg: DIM }),
        colN({ abs: [y, null, null, x], w, h: hh, r: v.tap ? 17 : 16, bd: [3, RING], sh: GLOW ? [0, 22, GLOW] : undefined, tap: v.tap ? t.on(v.onHole) : undefined, label: v.text }));
      if (v.tap) {
        const above = y + hh / 2 > H / 2;
        kids.push(colN({ abs: [above ? y - 46 : y + hh + 6, null, null, x + w / 2 - 18], w: 36, h: 40, anim: 'bob' },
          tx(above ? '▼' : '▲', 30, arrowC, { wt: 900, ta: 'c' })));
      }
    } else kids.push(colN({ abs: [0, 0, 0, 0], bg: DIM }));
    const low = !!h && h.y + h.h / 2 > H / 2;
    const bub = cssBox('gd-bubble', CD), say = cssText('p:gd-say', [...CD, 'gd-bubble']), nxB = cssBox('button:gd-next', [...CD, 'gd-bubble']), nxT = cssText('button:gd-next', [...CD, 'gd-bubble']);
    const mid = !h, bw = Math.min(W - 24, 420);
    const bubble = colN({ ...bub, grow: mid ? 0 : 1, w: mid ? bw : undefined, gap: 10 },
      tx(v.text, say.z!, say.c ?? L.text, { wt: say.wt, lh: say.lh, ta: mid ? 'c' : undefined, w: mid ? bw - (bub.p?.[1] ?? 16) - (bub.p?.[3] ?? 16) : undefined }),
      v.next ? row({ ...nxB, self: mid ? 'c' : 'e', fit: true, tap: t.on(v.onNext), label: v.next },
        tx(v.next, nxT.z!, nxT.c ?? L.text, { wt: nxT.wt })) : null);
    if (mid) {
      // centred on the screen: the character standing over the bubble
      const card = colN({ al: 'c', gap: 10, p: [0, 12, 0, 12] }, me ? img(me, aw, ah) : null, bubble);
      kids.push(colN({ abs: [0, 0, null, 0], h: H, jc: 'c' }, card));
    } else {
      const card = row({ gap: 10, al: 'e', p: [0, 12, 0, 12] }, me ? img(me, aw, ah) : null, bubble);
      kids.push(colN(low ? { abs: [sf.t + 64, 0, null, 0] } : { abs: [null, 0, sf.b + 96, 0] }, card));
    }
    // .gd-skip sits at the inline end (right in English, left in Arabic)
    const skB = cssBox('button:gd-skip', GD), skT = cssText('button:gd-skip', GD);
    if (v.skip) kids.push(colN({ ...skB, abs: [sf.t + 12, dir() === 'rtl' ? null : 12, null, dir() === 'rtl' ? 12 : null], fit: true, tap: t.on(v.onSkip), label: v.skip },
      tx(v.skip, skT.z!, skT.c ?? L.text, { wt: skT.wt })));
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
