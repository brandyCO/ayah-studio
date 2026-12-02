// The live opening checked in a browser (src/native/openingPack.ts → StageOpening.java): the pack built as the page
// builds it, then played the way the phone plays it (the native player mirrored by nmirror.ts, the pop as the view's
// scale from his feet, the wordmark rising in). bench/nopening.html?fig={…} · window.__go() starts it · __size.
import { DEFAULT, encode, normalize, type Fig } from '../src/ui/figure';
import { initI18n } from '../src/i18n';
import { openingActor } from '../src/native/stageActor';
import { VB, wordmark } from '../src/native/openingPack';
import { pend } from './nmirror';

const q = new URLSearchParams(location.search);
await initI18n();
const f = normalize({ ...DEFAULT, face: 1, ...(q.get('fig') ? JSON.parse(q.get('fig')!) : {}) } as Fig);
const code = encode(f);
const d = devicePixelRatio || 1;
const fw = Math.min(innerWidth * d * 0.94, (innerHeight * d * 0.66) / (VB[3] / VB[2]));
const unit = Math.round((fw / VB[2]) * 100) / 100;
const a = (await openingActor(code, unit, 'calm', [{ g: 'greet' }]))!;
const word = await wordmark(unit);
const pack = JSON.stringify({ v: 1, unit, vb: VB, ...a, word });
const st = (globalThis as unknown as { __stage: (k: string, o: unknown) => void }).__stage;
st('actor', { id: 1, scope: a.scope, bold: false, hold: a.hold, phase: 0, feel: a.feel, rig: a.rig });
st('parts', { scope: a.scope, list: a.parts });
for (const [k, t] of Object.entries(a.tracks)) st('track', { scope: a.scope, key: k, ...t });
await Promise.all(pend);

// The phone's geometry (StageOpening.play), in CSS pixels.
const s = fw / VB[2] / d, left = (innerWidth - fw / d) / 2, top = (innerHeight - VB[3] * s) / 2 - 0.05 * innerHeight;
const ox = left - VB[0] * s, oy = top - VB[1] * s;
const cv = document.querySelector('canvas')!;
cv.style.transformOrigin = `${ox + 100 * s}px ${oy + 250 * s}px`;
cv.style.scale = '0.01';
const img = new Image();
img.src = `data:image/png;base64,${word.png}`;
img.style.cssText = `position:fixed;left:${ox + word.x * s}px;top:${oy + word.y * s}px;width:${word.w * s}px;height:${word.h * s}px;opacity:0`;
document.body.append(img);
(window as unknown as Record<string, unknown>).__size = pack.length;
(window as unknown as Record<string, unknown>).__go = () => {
  st('show', { id: 1, rect: { x: ox, y: oy, w: 200 * s, h: 262 * s }, dpr: d, dx: 0, delay: 0, ms: 0 });
  st('act', { id: 1, a: 'face', key: 'happy', ms: 1e9 });
  cv.animate([{ scale: '0.01' }, { scale: '1' }], { duration: 240, delay: 20, easing: 'cubic-bezier(.34,1.5,.64,1)', fill: 'forwards' });
  setTimeout(() => { st('act', { id: 1, a: 'play', key: 'greet' }); st('act', { id: 1, a: 'face', key: 'happy', ms: 1e9 }); }, 240);
  img.animate([{ opacity: 0, transform: `translateY(${10 * s}px) scale(.9)` }, { opacity: 1, transform: 'none' }],
    { duration: 280, delay: 200, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'forwards' });
};
