// The launch screen with the v5 character (cute redesign, phase 1), drawn by the app's own actor and rig so the opening
// matches the character people see everywhere else. scripts/opening-v5.mjs renders it frame by frame through
// window.__frame(t) and scripts/opening_anim.py --frames packs the frames into res/raw/opening.webp.
// On the splash's plain violet the character pops up out of its place and settles, gives the salam (hand on the heart,
// a small bow, eyes closed in a smile), looks up happy with the hand still on the heart and holds that until the app is
// ready, while "ayah studio" rises in under him. ~1.5 s, no jumps (owner: "too much jumping").
import { actor } from '../src/ui/actor';
import { DEFAULT, encode, normalize, type Fig, type Xp } from '../src/ui/figure';
import { gesture } from '../src/ui/rig';

/** The frame in figure units (the old Launch's view, scripts/opening_anim.py) and CSS pixels per unit. */
const VB = [-160, -64, 520, 435], PX = 1.8;
const GREET_AT = 0.24, GREET_HOLD = 1.25, END = GREET_AT + GREET_HOLD;
const u = (v: number) => `${(v * PX).toFixed(2)}px`;

const stage = document.createElement('div');
stage.id = 'stage';
stage.style.cssText = `position:relative;overflow:hidden;width:${u(VB[2])};height:${u(VB[3])};background:#5b3fbf`;
document.body.append(stage);

const f: Fig = normalize({ ...DEFAULT, face: 1 });
const a = actor('launch-actor', encode(f))!;
a.el.style.cssText = `position:absolute;left:${u(-VB[0])};top:${u(-VB[1])};width:${u(200)};display:block;transform-origin:50% 96%`;
stage.append(a.el);

const word = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
word.setAttribute('viewBox', `${VB.join(' ')}`);
word.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible';
word.innerHTML = '<g id="wm" style="transform-box:fill-box;transform-origin:50% 60%"><text x="100" y="330" text-anchor="middle" '
  + 'font-family="Nunito" font-weight="900" font-size="62" fill="#fff" letter-spacing="-0.5">ayah studio</text></g>';
stage.append(word);

const backOut = (s: number) => (x: number) => { const y = x - 1; return 1 + y * y * ((s + 1) * y + s); };
const smooth = (x: number) => x * x * (3 - 2 * x);
const seg = (t: number, a0: number, b0: number) => Math.max(0, Math.min(1, (t - a0) / (b0 - a0)));

let greet: Animation[] = [];
let ready: Promise<void> | null = null;
/** Sets up once (timers held back, so nothing resets behind the frame), then holds every animation at `t` seconds. */
async function frame(t: number) {
  if (!ready) {
    ready = (async () => {
      await document.fonts.load('900 62px Nunito', 'ayah studio');
      await document.fonts.ready;
      const st = window.setTimeout;
      (window as unknown as { setTimeout: unknown }).setTimeout = () => 0;
      try {
        const before = new Set(document.getAnimations());
        gesture(a.el, 'greet', { fig: f, persona: 'calm', face: () => {} });
        greet = document.getAnimations().filter((x) => !before.has(x));
      } finally { window.setTimeout = st; }
    })();
  }
  await ready;
  const st = window.setTimeout;
  (window as unknown as { setTimeout: unknown }).setTimeout = () => 0;
  try {
    // Happy as it pops up, the salam's closed-eye smile through the bow, happy again as it looks up.
    const g = t - GREET_AT;
    a.face((g < 0 ? 'happy' : g < 0.62 ? 'peace' : 'happy') as Xp, 1e6);
  } finally { window.setTimeout = st; }
  for (const an of document.getAnimations()) {
    an.pause();
    an.currentTime = greet.includes(an) ? Math.max(0, Math.min(GREET_HOLD, t - GREET_AT)) * 1000 : t * 1000;
  }
  // The pop: up out of its place with a little overshoot, then settled.
  const p = t < 0.02 ? 0 : backOut(1.3)(seg(t, 0.02, 0.26));
  a.el.style.scale = `${p}`;
  a.el.style.opacity = t < 0.02 ? '0' : '1';
  // The name rises in under him.
  const w = seg(t, 0.2, 0.48), k = 0.9 + 0.1 * backOut(1.4)(w);
  const wm = word.querySelector<SVGGElement>('#wm')!;
  wm.style.opacity = `${smooth(w)}`;
  wm.style.transform = `translateY(${(10 * (1 - smooth(w))).toFixed(2)}px) scale(${k.toFixed(4)})`;
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
}
Object.assign(window, { __frame: frame, __end: END });
