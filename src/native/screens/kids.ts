// The Kids space laid out by the phone from the space's own data (docs/native.md, docs/kids.md), as the web's
// (src/ui/kids.ts, kidsListen.ts, kidsGate.ts + the Kids rules in styles.css): the calm sky, the path of lanterns with
// their constellations, Noor and the friend on the path (the Stage's own character); listen & repeat driven by
// kidsListen's own logic through its model (never read from a web page); the parent gate, the grown-ups' page, the first
// setup and the family's du'a notes.
import { colN, row, safe, txt, type N } from '../nativeUi';
import { nativeSheet } from '../kit';
import { overlay } from './overlay';
import { chip, iconArt, img, surface, svgArt, tx, type Built, type Look, type Taps } from './base';
import { bigBtn, box, fieldStyle, head } from './dialogs';
import { cleanName, KIDS_SURAHS, kidsSettings, learned, NAME_MAX, setKidsOn, setKidsSettings, setLearned } from '../../data/kids';
import { constellation, kidsPathState, outerSide, pathHeight, pathPoint, takeBloom } from '../../data/kidsPath';
import { keepAllOffline, keptCount } from '../../data/kidsAudio';
import { loadMeta, type SurahMeta } from '../../data/quran';
import { TIMED_RECITERS, reciterById, reciterPickerLabel } from '../../data/reciters';
import { BUDDY, familyNotes, greeting, kidsReciter, leave, unshare } from '../../ui/kids';
import type { KidsSurahApi, KidsSurahModel } from '../../ui/kidsListen';
import { encode, normalize, DEFAULT } from '../../ui/figure';
import { reducedMotion } from '../../light/support';
import { haptic, toast } from '../../ui/dom';
import { dir, surahName, t } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page

// ---------- the Kids palette (styles.css body[data-view="kids"], light and dark) ----------
interface KP { dark: boolean; bg: string; sky: [number, string][]; ink: string; soft: string; card: string; line: string; lamp: string; glow: string; word: string; core: string; halo: string; warm: string; star: string }
const KL: KP = { dark: false, bg: '#ffe6e4f2', sky: [[0, '#ffcfe0f4'], [0.48, '#ffe6e4f2'], [1, '#fff8e2cf']], ink: '#ff24304a', soft: '#ff55607a', card: '#9effffff',
  line: '#2424304a', lamp: '#fff0b54a', glow: '#80f0b54a', word: '#57f0b54a', core: '#ffffd58a', halo: '#80f0a546', warm: '#94ee8a3a', star: '#ffd6953a' };
const KD: KP = { dark: true, bg: '#ff171a3d', sky: [[0, '#ff0b1230'], [0.6, '#ff171a3d'], [1, '#ff2a2145']], ink: '#ffeef0ff', soft: '#ffb7bddc', card: '#12ffffff',
  line: '#29eef0ff', lamp: '#fff3c46b', glow: '#73f3c46b', word: '#47f3c46b', core: '#ffffe3a8', halo: '#6bffc977', warm: '#8cffb258', star: '#fffff3d6' };
const pal = (L: Look) => (L.dark ? KD : KL);
/** The sky fixed to the window (the web's background-attachment: fixed): the surface's gradient runs over 1200 px at least. */
const skyOf = (K: KP): [number, string][] => { const r = Math.min(1, innerHeight / Math.max(innerHeight, 1200)); return K.sky.map(([f, c]) => [f * r, c]); };
const rgba = (c: string) => `rgba(${parseInt(c.slice(3, 5), 16)},${parseInt(c.slice(5, 7), 16)},${parseInt(c.slice(7, 9), 16)},${(parseInt(c.slice(1, 3), 16) / 255).toFixed(3)})`;
const hex = (c: string) => `#${c.slice(3)}`;
const top0 = () => Math.max(14, safe().t);
// The dark sky's stars (the web's radial dots), in a box of the screen.
const STARS: [number, number, number, number][] = [[12, 18, 1, 0.53], [72, 9, 1, 0.6], [38, 30, 1.5, 0.4], [86, 40, 1, 0.47], [22, 62, 1, 0.33], [64, 74, 1.5, 0.33]];
async function starsN(K: KP, w: number, h: number): Promise<N | null> {
  if (!K.dark) return null;
  const k = await svgArt(`kd-stars:${w}x${h}`, STARS.map(([x, y, r, o]) => `<circle cx="${(x * w) / 100}" cy="${(y * h) / 100}" r="${r}" fill="#fff" opacity="${o}"/>`).join(''), w, h, '#ffffffff', `0 0 ${w} ${h}`);
  return img(k, w, h, { abs: [0, null, null, 0] });
}

// ---------- drawings ----------
const LANTERN = (stroke: string, body: string, flame: string) =>
  `<path d="M19 9a5 5 0 0 1 10 0" fill="none" stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round"/><rect x="15" y="10" width="18" height="5" rx="2" fill="none" stroke="${stroke}" stroke-width="1.8"/>`
  + `<path d="M14 16h20l-2.5 32h-15z" ${body} stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round"/><rect x="14.5" y="48" width="19" height="5" rx="2" fill="none" stroke="${stroke}" stroke-width="1.8"/>`
  + (flame ? `<ellipse cx="24" cy="34" rx="4.5" ry="7.5" fill="${flame}"/>` : '');
/** An unlit lantern (outline), 40 × 52. */
const darkLantern = (K: KP, next: boolean) => svgArt(`kd-lan:${K.soft}:${next ? 1 : 0}`, LANTERN(hex(K.soft), `fill="${hex(K.lamp)}" fill-opacity=".1"`, '')
  + `<ellipse cx="24" cy="34" rx="4.5" ry="7.5" fill="${hex(K.lamp)}" fill-opacity="${next ? 0.8 : 0.35}"/>`, 40, 52, '#ffffffff', '0 0 48 64');
/** The next stop's soft glow (behind its ring). */
const nextGlow = (K: KP) => svgArt(`kd-ng:${K.glow}`, `<defs><radialGradient id="g"><stop offset="0" stop-color="${rgba(K.glow)}" stop-opacity=".55"/><stop offset=".7" stop-color="${rgba(K.glow)}" stop-opacity="0"/></radialGradient></defs><circle cx="36" cy="36" r="36" fill="url(#g)"/>`, 72, 72, '#ffffffff', '0 0 72 72');
/** A lit lantern in its glow (the 72 px stop with its radial glow), filled with a flame. */
const litLantern = (K: KP) => svgArt(`kd-lit:${K.lamp}`, `<defs><radialGradient id="g"><stop offset="0" stop-color="${rgba(K.glow)}"/><stop offset=".72" stop-color="${rgba(K.glow)}" stop-opacity="0"/></radialGradient><radialGradient id="f"><stop offset="0" stop-color="#fff6dc"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs>`
  + `<circle cx="36" cy="36" r="36" fill="url(#g)"/><circle cx="36" cy="38" r="12" fill="url(#f)"/><g transform="translate(16 10) scale(.8333)">${LANTERN(hex(K.lamp), `fill="${hex(K.lamp)}" fill-opacity=".55"`, '#fff6dc')}</g>`, 72, 72, '#ffffffff', '0 0 72 72');
/** Noor: a warm core in a soft halo (bright: a wider warm halo). */
const noorArt = (K: KP, mood: 'rest' | 'turn' | 'bright', z = 72) => svgArt(`kd-noor:${mood}:${K.core}:${z}`,
  `<defs><radialGradient id="h"><stop offset="0" stop-color="${rgba(mood === 'rest' ? K.halo : K.warm)}"/>${mood === 'bright' ? `<stop offset=".35" stop-color="${rgba(K.halo)}"/>` : ''}<stop offset=".7" stop-color="${rgba(K.halo)}" stop-opacity="0"/></radialGradient>`
  + `<radialGradient id="c"><stop offset=".3" stop-color="#fffaf0"/><stop offset=".72" stop-color="${hex(K.core)}"/><stop offset="1" stop-color="${hex(K.core)}" stop-opacity="0"/></radialGradient></defs>`
  + `<circle cx="50" cy="50" r="${mood === 'bright' ? 50 : 32}" fill="url(#h)"/><circle cx="50" cy="50" r="${mood === 'bright' ? 13 : mood === 'turn' ? 11 : 10}" fill="${rgba(mood === 'rest' ? K.halo : K.warm)}" opacity=".7"/><circle cx="50" cy="50" r="${mood === 'bright' ? 9 : 7}" fill="url(#c)"/>`,
  z, z, '#ffffffff', '0 0 100 100');
const STAR_PX = 6;
/** A learned surah's constellation (one star per ayah), its box in the stop's own 72 px box. */
async function constN(K: KP, i: number, surah: number, ayahs: number): Promise<{ n: N; x: number; y: number }> {
  const c = constellation(surah, ayahs);
  const pts = c.stars.map((p) => ({ x: p.x * STAR_PX, y: p.y * STAR_PX }));
  const minX = Math.min(...pts.map((p) => p.x)), maxX = Math.max(...pts.map((p) => p.x)), minY = Math.min(...pts.map((p) => p.y)), maxY = Math.max(...pts.map((p) => p.y));
  const pad = 3, w = maxX - minX + pad * 2, h = maxY - minY + pad * 2;
  const out = outerSide(i), cx = 36 + out * (30 + w * 0.3), cy = 36 - (26 + h * 0.25);
  const xy = (k: number) => `${(pts[k].x - minX + pad).toFixed(1)} ${(pts[k].y - minY + pad).toFixed(1)}`;
  const line = c.links.length ? `<path d="${c.links.map(([a, b]) => `M${xy(a)}L${xy(b)}`).join('')}" fill="none" stroke="${hex(K.star)}" stroke-opacity=".38" stroke-width=".8" stroke-linecap="round"/>` : '';
  const dots = pts.map((p, k) => `<circle cx="${(p.x - minX + pad).toFixed(1)}" cy="${(p.y - minY + pad).toFixed(1)}" r="${k === 0 ? 1.6 : 1.15}" fill="${hex(K.star)}"/>`).join('');
  const W = Math.ceil(w), H = Math.ceil(h);
  const k = await svgArt(`kd-const:${surah}:${K.star}`, line + dots, W, H, '#ffffffff', `0 0 ${W} ${H}`);
  return { n: img(k, W, H)!, x: cx - w / 2, y: cy - h / 2 };
}
const buddyCode = (kind: 'boy' | 'girl') => encode(normalize({ ...DEFAULT, beard: 0, glasses: 0, hold: 0, pose: 0, pet: 0, ...BUDDY[kind] } as never));

/** The round parent button (a lock) and the back button of the Kids screens. */
async function roundBtn(K: KP, tp: Taps, icon: string, z: number, iz: number, c: string, label: string, fn: () => void): Promise<N> {
  const k = await iconArt(icon, iz, c);
  return colN({ w: z, h: z, r: z / 2, bg: K.card, bd: [1, K.line], al: 'c', jc: 'c', label, tap: tp.on(() => { haptic(6); fn(); }) }, img(k, iz));
}
const parentBtn = (K: KP, tp: Taps) => roundBtn(K, tp, 'lock', 44, 20, K.soft, t('kids.grownUps'), () => void openParentPage());

// ---------- #/kids: the path ----------
export function mountHome(root: HTMLElement): () => void {
  let meta: SurahMeta[] | null = null;
  const path = kidsPathState(learned(), takeBloom());
  const { lit, next, bloom } = path;
  const home = next >= 0 ? next : lit.lastIndexOf(true);
  const kind = kidsSettings().buddy;
  const justLit = bloom >= 0 && home >= 0 && home !== bloom;
  let noorI = justLit ? bloom : home, bright = bloom >= 0, buddyI = justLit ? bloom : home;
  const timers: number[] = [];
  const later = (ms: number, f: () => void) => { timers.push(window.setTimeout(f, ms)); };
  const scr = surface('kids', root, async (tp, L) => {
    meta ??= await loadMeta();
    const K = pal(L), PW = Math.min(innerWidth, 720), ox = (innerWidth - PW) / 2;
    const pts = path.surahs.map((_, i) => { const p = pathPoint(i); return { x: (p.x * PW) / 100, y: p.y }; });
    const H = pathHeight(pts.length);
    const [unlitK, nextK, glowK, litK, noorK] = await Promise.all([darkLantern(K, false), darkLantern(K, true), nextGlow(K), litLantern(K), noorArt(K, bright ? 'bright' : 'rest')]);
    const kids: (N | null)[] = [];
    // the dotted line, a picture per piece between two lanterns (never one picture the height of the path)
    const segs = await Promise.all(pts.slice(1).map(async (b, j) => {
      const a = pts[j], x0 = Math.floor(Math.min(a.x, b.x)) - 4, x1 = Math.ceil(Math.max(a.x, b.x)) + 4, y0 = a.y - 2, w = x1 - x0, h = b.y - a.y + 4;
      const my = (a.y + b.y) / 2 - y0, ax = a.x - x0, bx = b.x - x0;
      const k = await svgArt(`kd-seg:${j}:${PW}:${K.line}`, `<path d="M${ax} 2 C ${ax} ${my}, ${bx} ${my}, ${bx} ${h - 2}" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>`, w, h, K.line, `0 0 ${w} ${h}`);
      return img(k, w, h, { abs: [y0, null, null, x0] });
    }));
    kids.push(...segs);
    for (let i = 0; i < pts.length; i++) {
      const n = path.surahs[i], s = meta[n - 1], { x, y } = pts[i];
      const name = surahName(s), isAr = name === s.ar;
      const label = `${name}, ${t('common.ayat', { n: s.ayahs })}${lit[i] ? t('kids.learnedAria') : ''}`;
      const go = tp.on(() => { haptic(8); location.hash = `#/kids/${n}`; });
      if (lit[i]) {
        const c = await constN(K, i, n, s.ayahs);
        kids.push({ ...c.n, abs: [y - 36 + c.y, null, null, x - 36 + c.x] });
      }
      kids.push(lit[i]
        ? colN({ abs: [y - 36, null, null, x - 36], w: 72, h: 72, tap: go, label, anim: i === bloom ? 'pulse' : undefined }, img(litK, 72))
        : colN({ abs: [y - 36, null, null, x - 36], w: 72, h: 72, r: 36, bg: i === next ? undefined : K.card, bd: [i === next ? 2 : 1, i === next ? K.lamp : K.line], al: 'c', jc: 'c', tap: go, label,
          anim: i === next && !reducedMotion() ? 'pulse' : undefined }, i === next ? img(glowK, 72, 72, { abs: [-2, null, null, -2] }) : null, img(i === next ? nextK : unlitK, 40, 52)));
      const right = x < PW / 2; // the label on the side with more room
      const lab = colN({ h: 72, jc: 'c', al: right ? 's' : 'e', tap: go, abs: right ? [y - 36, null, null, x + 46] : [y - 36, PW - x + 46, null, null] },
        tx(name, 18, K.ink, { f: isAr ? 'q' : undefined, wt: isAr ? 400 : 700, ln: 1, lh: isAr ? 30 : 23 }),
        isAr ? tx(s.en, 13, K.soft, { wt: 400, ln: 1 }) : tx(s.ar, 17, K.ink, { f: 'q', wt: 400, op: 0.8, ln: 1, lh: 30 }),
        tx(t('common.ayat', { n: s.ayahs }), 13, K.soft, { wt: 400, ln: 1 }));
      kids.push(lab);
    }
    if (kind !== 'none' && buddyI >= 0) {
      const { x, y } = pts[buddyI];
      kids.push(tp.actor('kids-buddy', buddyCode(kind), 54, 71, { abs: [y + 34 - 71, null, null, x + outerSide(buddyI) * 60 - 27] }));
    }
    if (noorI >= 0) {
      const { x, y } = pts[noorI], withBuddy = kind !== 'none';
      const nx = lit[noorI] ? x : x + outerSide(noorI) * (withBuddy ? 60 : 54), ny = y - (lit[noorI] ? 58 : withBuddy ? 74 : 30);
      kids.push(img(noorK, 72, 72, { abs: [ny - 36, null, null, nx - 36], anim: reducedMotion() ? undefined : 'pulse' }));
    }
    const target = bloom >= 0 ? bloom : next;
    const headH = top0() + 50 + 44;
    const body = colN({ minH: innerHeight, p: [0, 0, 40 + safe().b, 0] },
      await starsN(K, innerWidth, innerHeight),
      row({ p: [top0(), 16 + ox, 6, 16 + ox], gap: 12, al: 'c' }, tx(greeting(), 26, K.ink, { wt: 650, grow: 1, lh: 33 }), await parentBtn(K, tp)),
      tx(t('kids.which'), 18, K.soft, { wt: 400, p: [2, 16 + ox, 16, 16 + ox] }),
      colN({ h: H, w: PW, self: 'c' }, ...kids));
    return { body, bg: K.bg, sky: skyOf(K), glide: 900, at: target >= 0 ? Math.max(0, headH + pts[target].y - innerHeight / 2) : 0 } satisfies Built;
  }, ['kids-changed']);
  // The lantern just lit: Noor brightens beside it and glides on, the friend cheers there, then walks on, waving.
  const calm = reducedMotion();
  if (justLit) {
    if (!calm) later(900, () => scr.actor('kids-buddy')?.cheer(1500));
    later(1600, () => { noorI = home; bright = false; scr.paint(); });
    later(2700, () => { buddyI = home; scr.paint(); if (!calm) later(1100, () => scr.actor('kids-buddy')?.wave(1400)); });
  } else {
    if (bright) later(2200, () => { bright = false; scr.paint(); });
    if (!calm && kind !== 'none') later(1100, () => scr.actor('kids-buddy')?.wave(1400));
  }
  familyNotes();
  return () => { timers.forEach(clearTimeout); scr.gone(); };
}

// ---------- #/kids/N: listen & repeat ----------
export async function mountSurah(root: HTMLElement, n: number): Promise<() => void> {
  let api: KidsSurahApi | null = null;
  let scr: ReturnType<typeof surface> | null = null;
  let sig = '';
  const { showKidsSurah } = await import('../../ui/kidsListen');
  const stop = await showKidsSurah(document.createElement('div'), n, (a) => {
    api = a;
    return { changed: () => { const m = a.model(); const s = JSON.stringify(m); if (s !== sig) { sig = s; scr?.paint(); } }, dispose: () => {} };
  });
  if (!api) return stop;
  const A = api as KidsSurahApi;
  scr = surface('kids-surah', root, async (tp, L) => {
    const K = pal(L), m = A.model();
    const PW = Math.min(innerWidth, 720), side = 16 + (innerWidth - PW) / 2;
    const rtl = dir() === 'rtl';
    const [backK, prevK, nextK, playK, clockK, restartK] = await Promise.all([
      iconArt(rtl ? 'right' : 'left', 26, K.ink), iconArt(rtl ? 'right' : 'left', 28, K.ink), iconArt(rtl ? 'left' : 'right', 28, K.ink),
      iconArt(m.state === 'playing' || m.state === 'turn' ? 'pause' : 'play', 34, '#ff2a1d05'), iconArt('clock', 22, K.ink), iconArt('restart', 22, K.ink)]);
    const head = row({ p: [top0(), side, 6, side], gap: 12, al: 'c' },
      colN({ w: 56, h: 56, r: 28, bg: K.card, bd: [1, K.line], al: 'c', jc: 'c', label: t('mushaf.allSurahs'), tap: tp.on(() => { haptic(6); location.hash = '#/kids'; }) }, img(backK, 26)),
      tx(m.title, 22, K.ink, { wt: 600, grow: 1, ta: 'c', lh: 28 }),
      await parentBtn(K, tp));
    const kchip = (k: string, icon: string, small: string, big: string, label: string, fn: () => void): N =>
      row({ k, fit: true, minH: 52, p: [0, 18, 0, 14], r: 24, bd: [1, K.line], bg: K.card, gap: 10, al: 'c', label, tap: tp.on(() => { haptic(6); fn(); }) },
        icon ? img(icon, 22) : null,
        small ? colN({ gap: 1, fit: true }, tx(small.toLocaleUpperCase(), 12, K.ink, { wt: 700, op: 0.7, ls: 0.6, lh: 13 }), tx(big, 14, K.ink, { wt: 700, lh: 16 })) : tx(big, 16, K.ink, { wt: 400 }));
    const kbtn = (label: string, fn: () => void, lamp = false): N => row({ minH: 64, p: [0, 22, 0, 22], r: 32, bg: lamp ? K.lamp : K.card, bd: [1, lamp ? '#00000000' : K.line], al: 'c', jc: 'c', label, tap: tp.on(() => { haptic(8); fn(); }) },
      tx(label, 17, lamp ? '#ff2a1d05' : K.ink, { wt: 600 }));
    // The stage fills the screen between the bar and the controls (the web's flex column).
    const avail = innerHeight - 28 - (top0() + 62) - (12 + 84 + Math.max(8, safe().b)) - (30 + safe().b) - (m.done ? 0 : 62);
    let main: N;
    if (m.done) {
      const glowK = await svgArt(`kd-glow:${K.lamp}`, `<defs><radialGradient id="g"><stop offset="0" stop-color="${hex(K.lamp)}"/><stop offset=".38" stop-color="${rgba(K.glow)}"/><stop offset=".7" stop-color="${rgba(K.glow)}" stop-opacity="0"/></radialGradient></defs><circle cx="48" cy="48" r="48" fill="url(#g)"/>`, 96, 96, '#ffffffff', '0 0 96 96');
      main = colN({ minH: avail + 62, al: 'c', jc: 'c', gap: 6 },
        img(glowK, 96, 96, { anim: reducedMotion() ? undefined : 'pulse' }),
        tx(m.done.title, 30, K.ink, { wt: 700, ta: 'c', p: [8, 0, 0, 0] }),
        tx(m.done.text, 18, K.soft, { wt: 400, ta: 'c' }),
        row({ gap: 12, wrap: true, jc: 'c', p: [14, 0, 0, 0] }, kbtn(t('kids.listenAgain'), () => A.again()), m.done.isLit || m.learned ? null : kbtn(t('kids.weLearned'), () => A.learnedIt(), true)));
    } else {
      const z = Math.round(Math.max(40, Math.min(64, innerWidth * 0.115))), lh = Math.round(z * 2.1);
      // The ayah's words exactly as bundled, wrapped only between words (rule 1); the recited one lit.
      const words = m.words.map((w, i) => txt(w, { k: `w${m.ayah}:${i}`, z, lh, f: 'q', wt: 400, c: K.ink, r: 12, p: [0, Math.round(z * 0.08), 0, Math.round(z * 0.08)],
        bg: m.lit === i ? K.word : undefined, label: m.heard[i] ? t('kids.hearWord') : undefined, tap: tp.on(() => A.tapWord(i)) }));
      main = colN({ minH: avail, jc: 'c', gap: 8, p: [12, 0, 12, 0] },
        colN({ r: 28, p: [8, 4, 8, 4], bg: m.state === 'turn' ? K.word : undefined, anim: m.state === 'turn' && !reducedMotion() ? 'pulse' : undefined },
          row({ wrap: true, jc: 'c', rtl: true, gap: Math.round(z * 0.26) }, ...words)),
        tx(m.ref, 15, K.soft, { wt: 400, ta: 'c', ls: 0.3 }),
        m.meaning ? row({ self: 'c', fit: true, gap: 6, al: 'c', p: [6, 16, 6, 16], r: 18, bg: K.card, bd: [1, K.line] },
          tx(m.meaning.ar, 24, K.ink, { f: 'q', wt: 400, lh: 40 }), tx(m.meaning.m, 19, K.ink, { wt: 400 })) : colN({ h: 30 }),
        m.enOn ? tx(m.en, 17, K.ink, { wt: 400, lh: 26, ta: 'c', rtl: m.enDir === 'rtl', p: [4, 0, 0, 0] }) : null,
        tx(m.status || ' ', 20, K.ink, { wt: 600, ta: 'c', p: [4, 0, 0, 0] }));
    }
    const noorK = await noorArt(K, m.noor === 'turn' ? 'turn' : 'rest', 80);
    const chips = row({ gap: 10, jc: 'c' },
      kchip('sp', clockK, t('kids.speedK'), m.speed === 1 ? t('kids.normal') : t('kids.slow'), m.speed === 1 ? t('kids.speedNormalAria') : t('kids.speedSlowAria'), () => A.speed()),
      kchip('rp', restartK, t('kids.repeatK'), m.repeats === 1 ? t('kids.once') : t('kids.thrice'), m.repeats === 1 ? t('kids.onceAria') : t('kids.thriceAria'), () => A.repeats()),
      m.learned ? kchip('ks', '', '', t('kids.keepsake'), t('kids.keepsakeAria'), () => A.keepsake()) : null);
    const ctl = (k: string, label: string, off: boolean, fn: () => void) =>
      colN({ w: 64, h: 64, r: 32, bg: K.card, bd: [1, K.line], al: 'c', jc: 'c', op: off ? 0.35 : 1, label, tap: off ? undefined : tp.on(() => { haptic(6); fn(); }) }, img(k, 28));
    const playing = m.state === 'playing' || m.state === 'turn';
    const controls = colN({ p: [12, 0, Math.max(8, safe().b), 0] },
      row({ gap: 18, jc: 'c', al: 'c' },
        ctl(prevK, t('kids.prevAyah'), m.ayah === 1, () => A.prev()),
        colN({ w: 84, h: 84, r: 42, bg: K.lamp, al: 'c', jc: 'c', op: m.state === 'loading' ? 0.6 : 1, label: playing ? t('kids.pause') : t('kids.listen'), tap: tp.on(() => { haptic(10); A.play(); }) }, img(playK, 34)),
        ctl(nextK, t('kids.nextAyah'), m.ayah === m.ayahs, () => A.next())),
      img(noorK, 80, 80, { abs: [14, rtl ? null : side - 14, null, rtl ? side - 14 : null], anim: reducedMotion() ? undefined : 'pulse' }));
    const body = colN({ minH: innerHeight, p: [0, 0, 0, 0] },
      await starsN(K, innerWidth, innerHeight),
      head,
      colN({ grow: 1, p: [0, side, 0, side], gap: 10 }, main, m.done ? null : chips),
      controls,
      tx(t('kids.tapWord'), 14, K.soft, { wt: 400, ta: 'c', p: [0, side, 10 + safe().b, side] }));
    return { body, bg: K.bg, sky: skyOf(K) } satisfies Built;
  }, ['kids-changed']);
  return () => { stop(); scr?.gone(); };
}

// ---------- the parent gate: a sum of two numbers between 11 and 19, typed in ----------
const rnd = () => 11 + Math.floor(Math.random() * 9);
export function gateNative(purpose: string): Promise<boolean> {
  return new Promise((resolve) => {
    let a = rnd(), b = rnd(), v = '', ok = false, note = '', first = true;
    const pg = overlay('kgate', async (tp, L, close) => {
      const check = () => {
        if (Number(v.trim()) === a + b) { ok = true; close(); return; }
        a = rnd(); b = rnd(); v = ''; note = t('gate.wrong'); first = true; haptic(20); pg.paint();
      };
      const focus = first;
      first = false;
      return { top: await head(tp, L, purpose, close),
        body: colN({ p: [4, 16, 120, 16], gap: 14 },
          tx(t('gate.ask'), 14, L.muted, { wt: 500 }),
          tx(`${a} + ${b} = ?`, 34, L.text, { wt: 800, ta: 'c', rtl: false, k: `q${a}:${b}` }),
          box(L, 'f:gate', 50),
          bigBtn(L, t('gate.continue'), tp.on(check)),
          note ? tx(note, 14, L.muted, { wt: 500, ta: 'c' }) : null,
          row({ jc: 'c', p: [6, 0, 0, 0], tap: tp.on(close), label: t('common.cancel') }, tx(t('common.cancel'), 15, L.accent, { wt: 800 }))),
        fields: [{ id: 'f:gate', ...fieldStyle(L), hint: t('gate.answer'), num: true, enter: 'done', focus, value: focus ? '' : undefined }] };
    }, { onField: (_f, s, submit) => { v = s.slice(0, 3); if (submit) { if (Number(v.trim()) === a + b) { ok = true; pg.close(); } else { a = rnd(); b = rnd(); v = ''; note = t('gate.wrong'); first = true; pg.paint(); } } },
      onClose: () => resolve(ok) });
  });
}

// ---------- the grown-ups' page, the first setup ----------
const field = (L: Look, label: string, ...kids: (N | null)[]) => colN({ gap: 6, p: [6, 0, 6, 0] }, tx(label, 14, L.muted, { wt: 500 }), ...kids);
const chips = (...c: (N | null)[]) => row({ gap: 8, wrap: true }, ...c);
function buddyChips(L: Look, tp: Taps, repaint: () => void): N {
  const now = kidsSettings().buddy;
  return chips(...(['boy', 'girl', 'none'] as const).map((k) => chip(L, t(k === 'boy' ? 'kids.buddyBoy' : k === 'girl' ? 'kids.buddyGirl' : 'kids.buddyNone'),
    tp.on(() => { setKidsSettings({ buddy: k }); repaint(); }), now === k)));
}

/** ☰ → Kids space, the first time: the parent's short setup. */
export function openSetupNative(enter: () => void) {
  let name = '';
  const pg = overlay('ksetup', async (tp, L, close) => ({
    top: await head(tp, L, t('menu.kids'), close),
    body: colN({ p: [4, 16, 120, 16], gap: 10 },
      tx(t('kids.intro'), 16, L.text, { wt: 500, lh: 24 }),
      tx(t('kids.gateNote'), 13, L.muted, { wt: 400 }),
      field(L, t('kids.buddy'), buddyChips(L, tp, () => pg.paint())),
      field(L, t('kids.nameNote'), box(L, 'f:kname', 50)),
      bigBtn(L, t('kids.open'), tp.on(() => { setKidsSettings({ name }); close(); enter(); }))),
    fields: [{ id: 'f:kname', ...fieldStyle(L), hint: t('kids.nameOptional') }],
  }), { onField: (_f, s) => { name = s.slice(0, NAME_MAX); } });
}

/** The parent page (after the gate): name, reading options, the family circle, the reciter, offline, leaving. */
export async function openParentPage() {
  const { parentGate } = await import('../../ui/kidsGate');
  if (!(await parentGate())) return;
  const k0 = kidsSettings();
  let name = k0.name, dl: string | null = null;
  const meta = await loadMeta();
  const fam = familyState(() => pg.paint());
  const pg = overlay('kparent', async (tp, L, close) => {
    const k = kidsSettings(), id = kidsReciter(), kept = keptCount(id);
    const lit = learned(), list = KIDS_SURAHS.filter((n) => lit[n]);
    const r = reciterById(id);
    const chevK = await iconArt(dir() === 'rtl' ? 'left' : 'right', 18, L.muted);
    return {
      top: await head(tp, L, t('kids.grownUps'), close),
      body: colN({ p: [4, 16, 140, 16], gap: 6 },
        field(L, t('kids.childName'), box(L, 'f:kname', 50)),
        field(L, t('kids.show'), chips(chip(L, t('kids.translation'), tp.on(() => { setKidsSettings({ translation: !k.translation }); pg.paint(); }), k.translation))),
        field(L, t('kids.buddy'), buddyChips(L, tp, () => pg.paint())),
        field(L, t('kids.learnedList'), list.length
          ? chips(...list.map((n) => chip(L, `${surahName(meta[n - 1])} ✕`, tp.on(() => { setLearned(n, false); unshare(n); window.dispatchEvent(new Event('kids-changed')); pg.paint(); }))))
          : tx(t('kids.noneLearned'), 13, L.muted, { wt: 400 })),
        field(L, t('kids.family'), ...fam.nodes(tp, L)),
        field(L, t('kids.reciter'), row({ p: [12, 14, 12, 14], r: 14, bg: L.card, bd: [1.5, L.line], al: 'c', gap: 8, label: t('kids.reciter'),
          tap: tp.on(() => openReciters(() => pg.paint())) }, tx(`${reciterPickerLabel(r)}${r.id === 12 ? t('kids.slowForLearning') : ''}`, 16, L.text, { wt: 600, grow: 1, ln: 2 }), img(chevK, 18))),
        field(L, t('kids.offline'),
          tx(kept >= KIDS_SURAHS.length ? t('kids.keptAll', { n: KIDS_SURAHS.length, reciter: r.short }) : t('kids.kept', { kept, n: KIDS_SURAHS.length, reciter: r.short }), 13, L.muted, { wt: 400 }),
          kept < KIDS_SURAHS.length ? chips(chip(L, dl ?? t('kids.keepAll'), dl ? '' : tp.on(async () => {
            dl = t('kids.downloading', { n: 0, total: KIDS_SURAHS.length }); pg.paint();
            const failed = await keepAllOffline(id, (n, total) => { dl = t('kids.downloading', { n, total }); pg.paint(); });
            dl = null;
            toast(failed ? t('kids.downloadFailed', { n: failed }) : t('kids.downloadDone'));
            pg.paint();
          }))) : null),
        colN({ p: [10, 0, 0, 0] }, bigBtn(L, t('kids.leave'), tp.on(() => { close(); leave(); }))),
        tx(t('kids.privacy'), 13, L.muted, { wt: 400, p: [8, 0, 0, 0] })),
      fields: [{ id: 'f:kname', ...fieldStyle(L), hint: t('kids.childName'), value: name }],
    } satisfies Built;
  }, { onField: (_f, s) => { name = s.slice(0, NAME_MAX); }, onClose: () => {
    if (cleanName(name) !== k0.name) setKidsSettings({ name });
    window.dispatchEvent(new Event('kids-changed'));
  } });
}

/** The reciters for the space (Husary Muallim first: his slow teaching recitation suits repeating). */
function openReciters(done: () => void) {
  const order = [...TIMED_RECITERS.filter((r) => r.id === 12), ...TIMED_RECITERS.filter((r) => r.id !== 12)];
  nativeSheet(async (tp, L, close) => {
    const now = kidsReciter(), okK = await iconArt('check', 20, L.accent);
    return colN({ gap: 2 }, tx(t('kids.reciter'), 18, L.text, { wt: 800, p: [0, 0, 8, 0] }),
      ...order.map((r) => row({ p: [12, 4, 12, 4], gap: 8, al: 'c', label: reciterPickerLabel(r), tap: tp.on(() => { setKidsSettings({ reciter: r.id }); close(); done(); }) },
        tx(`${reciterPickerLabel(r)}${r.id === 12 ? t('kids.slowForLearning') : ''}`, 16, L.text, { wt: r.id === now ? 800 : 500, grow: 1, ln: 2 }),
        r.id === now ? img(okK, 20) : null)));
  }, undefined, true);
}

/** The family circle part of the parent page (as family.ts's familyLinkSection), its state kept here. */
function familyState(repaint: () => void) {
  type Opt = { circle: string; circleName: string; child: string; childName: string };
  let state: 'idle' | 'loading' | 'done' = 'idle', options: Opt[] = [], err = '';
  let mods: [typeof import('../../cloud/auth'), typeof import('../../together/family'), typeof import('../../together/circles')] | null = null;
  void Promise.all([import('../../cloud/auth'), import('../../together/family'), import('../../together/circles')]).then((m) => { mods = m; repaint(); });
  async function load() {
    if (!mods || state !== 'idle') return;
    const [, f, c] = mods;
    state = 'loading';
    try {
      options = [];
      for (const x of (await c.loadCircles()).filter((x) => x.circle.kind === 'family')) {
        const st = await f.loadFamily(x.circle.id);
        for (const ch of st?.children ?? []) if (st && f.canManage(st, ch)) options.push({ circle: x.circle.id, circleName: x.circle.name, child: ch.id, childName: ch.name });
      }
    } catch (e) { err = navigator.onLine ? t('fam.loadAllFailed', { msg: c.errorText(e) }) : t('fam.linkOffline'); }
    state = 'done';
    repaint();
  }
  return {
    nodes(tp: Taps, L: Look): N[] {
      const note = (s: string) => tx(s, 13, L.muted, { wt: 400 });
      if (!mods) return [];
      const [auth, f] = mods;
      if (!auth.account()) return [note(t('fam.signInHint'))];
      const l = f.kidsLink();
      if (l) return [tx(t('fam.linked', { child: l.childName, circle: l.circleName }), 13, L.text, { wt: 500 }),
        chips(chip(L, t('fam.unlink'), tp.on(() => { f.setKidsLink(null); state = 'idle'; repaint(); })))];
      if (state === 'idle') { void load(); return [note('…')]; }
      if (state === 'loading') return [note('…')];
      if (err) return [note(err)];
      if (!options.length) return [note(t('fam.noneToLink'))];
      return [note(t('fam.whichChild')), chips(...options.map((o) => chip(L, `${o.childName} · ${o.circleName}`,
        tp.on(() => { f.setKidsLink(o); toast(t('fam.linkedToast', { child: o.childName })); repaint(); }))))];
    },
  };
}

/** A family du'a note on the path, one at a time: Ameen marks it seen. */
export function showNotesNative(notes: { id: string; body: string; from_name: string }[], childName: string, seen: (id: string) => Promise<unknown>) {
  const n = notes[0];
  if (!n) return;
  nativeSheet(async (tp, L, close) => {
    const K = KD;
    const glow = await svgArt('kd-noteglow', `<defs><radialGradient id="g"><stop offset="0" stop-color="#f3c46b"/><stop offset=".38" stop-color="rgba(243,196,107,.45)"/><stop offset=".7" stop-color="rgba(243,196,107,0)"/></radialGradient></defs><circle cx="32" cy="32" r="32" fill="url(#g)"/>`, 64, 64, '#ffffffff', '0 0 64 64');
    return colN({ bg: '#ff171a3d', r: [24, 24, 0, 0], p: [24, 24, 20, 24], gap: 10, al: 'c' },
      img(glow, 64, 64, { anim: reducedMotion() ? undefined : 'pulse' }),
      tx(t('fam.duaFor', { name: childName }), 15, K.ink, { wt: 500, op: 0.8, ta: 'c' }),
      tx(`“${n.body}”`, 22, K.ink, { wt: 400, lh: 32, ta: 'c', f: 's' }),
      tx(t('fam.from', { name: n.from_name }), 16, K.ink, { wt: 500, op: 0.85, ta: 'c', p: [0, 0, 8, 0] }),
      row({ minH: 64, p: [0, 26, 0, 26], r: 32, bg: K.lamp, al: 'c', jc: 'c', label: t('fam.ameen'), tap: tp.on(() => { haptic(10); close(); }) }, tx(t('fam.ameen'), 17, '#ff2a1d05', { wt: 700 })));
  }, () => {
    void seen(n.id).catch((e) => console.warn('Note not marked as seen', e));
    window.setTimeout(() => showNotesNative(notes.slice(1), childName, seen), 400);
  }, false, true);
}

/** The space opens (after its setup). */
export const enterKids = () => { setKidsOn(true); location.hash = '#/kids'; };

/** main.ts's builder: #/kids and #/kids/N. */
export function mount(root: HTMLElement, at?: string): () => void {
  const n = Number(at);
  if (!n) return mountHome(root);
  let stop: (() => void) | null = null, gone = false;
  void mountSurah(root, n).then((s) => { if (gone) s(); else stop = s; });
  return () => { gone = true; stop?.(); };
}
