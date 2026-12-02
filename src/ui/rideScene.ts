// A rider's profile (owner 2026-12-01: "the ability to display that in their profile"): a character that rides its horse
// or camel is shown riding across the desert instead of sitting in its room. The mount canters (or walks) in place while
// the desert slides past behind it in three layers, each at its own pace, each moving exactly one of its own repeats per
// gait cycle, so the loop never jumps: the near sand fastest, the dunes behind slower, the far ones slowest. Flat colour
// in the sky of the hour; only transform moves, on the compositor, in time with the gait (animals.css).
import { h } from './dom';
import { actor, type Actor } from './actor';
import { parse, rides } from './figure';
import { mountKind } from './animals';
import './rideScene.css';

type Sky = 'dawn' | 'day' | 'dusk' | 'night';
const skyOf = (hr: number): Sky => (hr >= 5 && hr < 8 ? 'dawn' : hr >= 8 && hr < 16 ? 'day' : hr >= 16 && hr < 19 ? 'dusk' : 'night');
// sky top, sky low, far dunes, mid dunes, mid shade, sand, sand ripples, plants, palm trunk
const PAL: Record<Sky, string[]> = {
  dawn: ['#FFB7A6', '#FFE7C7', '#F3CDA6', '#E8B286', '#D79A70', '#F6D3A3', '#E3B27E', '#6FA35C', '#9A6E48'],
  day: ['#7CC8FF', '#D9F2FF', '#F5DCA8', '#EEC27E', '#DCA866', '#F8DBA2', '#E6BA78', '#5FA84E', '#8A6A44'],
  dusk: ['#B45A8E', '#FFB46E', '#E8A66E', '#D68A58', '#BF7146', '#EDB67E', '#D2955E', '#5E8A48', '#7A5634'],
  night: ['#141A44', '#33407E', '#5C5C8E', '#4C4C7C', '#40406C', '#6E6A9C', '#5E5A8A', '#3E4E6E', '#3C3550'],
};
const n2 = (n: number) => Math.round(n * 100) / 100;

/** The sky: its gradient, the sun (or the moon and stars), a cloud or two by day. Units: the scene is 160 × 100. */
function skySvg(sky: Sky): string {
  const P = PAL[sky];
  let s = `<defs><linearGradient id="rs-g-${sky}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P[0]}"/><stop offset=".75" stop-color="${P[1]}"/></linearGradient></defs>`
    + `<rect width="160" height="100" fill="url(#rs-g-${sky})"/>`;
  if (sky === 'night') {
    s += [[18, 12, 1], [40, 22, .8], [62, 8, 1.1], [96, 16, .8], [118, 30, 1], [140, 10, .9], [150, 34, .7], [28, 34, .7], [80, 30, .7]]
      .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFF6D8"/>`).join('');
    // A crescent cut from the disc (a darker disc over it showed against the sky's gradient).
    s += `<path d="M135.4,24.4 A9,9 0 1 1 124.5,11.7 A8,8 0 0 0 135.4,24.4 Z" fill="#FFF2C2"/>`;
  } else {
    const [x, y, r] = sky === 'day' ? [128, 18, 9] : sky === 'dawn' ? [36, 44, 10] : [124, 46, 13];
    s += `<circle cx="${x}" cy="${y}" r="${r + 5}" fill="#FFF3C4" opacity=".35"/><circle cx="${x}" cy="${y}" r="${r}" fill="${sky === 'dusk' ? '#FFD27A' : '#FFE68A'}"/>`;
    if (sky === 'day') s += [[34, 18, 1], [86, 28, .8]].map(([cx, cy, k]) => `<g fill="#FFFFFF" opacity=".9"><rect x="${cx - 12 * k}" y="${cy - 3 * k}" width="${24 * k}" height="${7 * k}" rx="${3.5 * k}"/><circle cx="${cx - 3 * k}" cy="${cy - 3 * k}" r="${5 * k}"/><circle cx="${cx + 5 * k}" cy="${cy - 2 * k}" r="${4 * k}"/></g>`).join('');
  }
  return `<svg class="rs-sky" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s}</svg>`;
}

/** A palm: its trunk leaning a little, five fronds, dates (units: base at x, y). */
const palm = (x: number, y: number, k: number, leaf: string, trunk: string) => {
  const tx = x + 3 * k, ty = y - 26 * k;
  const fronds = [[-13, 3], [-9, -5], [0, -8], [9, -5], [13, 3]].map(([dx, dy]) =>
    `<path d="M${n2(tx)},${n2(ty)} Q${n2(tx + dx * k * .6)},${n2(ty + (dy - 6) * k)} ${n2(tx + dx * k)},${n2(ty + dy * k)}" fill="none" stroke="${leaf}" stroke-width="${n2(3.2 * k)}" stroke-linecap="round"/>`).join('');
  return `<path d="M${x},${y} Q${n2(x + 4 * k)},${n2(y - 13 * k)} ${n2(tx)},${n2(ty)}" fill="none" stroke="${trunk}" stroke-width="${n2(2.6 * k)}" stroke-linecap="round"/>${fronds}`
    + `<circle cx="${n2(tx - 1.5 * k)}" cy="${n2(ty + 2 * k)}" r="${n2(1.3 * k)}" fill="#B5652E"/><circle cx="${n2(tx + 1.5 * k)}" cy="${n2(ty + 2.4 * k)}" r="${n2(1.3 * k)}" fill="#B5652E"/>`;
};
/** A desert shrub: three soft rounds. */
const shrub = (x: number, y: number, k: number, c: string) => [[-2.4, 0, 2.4], [2.2, .2, 2.2], [0, -1.8, 2.6]].map(([dx, dy, r]) => `<circle cx="${n2(x + dx * k)}" cy="${n2(y + dy * k)}" r="${n2(r * k)}" fill="${c}"/>`).join('');

/** One layer of the desert as a strip twice the scene wide, its art repeated every `per` units (the scene is 160 wide). */
function strip(layer: 'far' | 'mid' | 'near', per: number, sky: Sky): string {
  const P = PAL[sky];
  const one = (o: number): string => {
    const x = (u: number) => n2(o + u * per);
    if (layer === 'far') return `<path d="M${x(0)},62 Q${x(.25)},${50} ${x(.5)},${52} Q${x(.75)},${55} ${x(1)},62 V100 H${x(0)} Z" fill="${P[2]}"/>`;
    if (layer === 'mid') {
      return `<path d="M${x(0)},72 Q${x(.3)},${58} ${x(.55)},${61} Q${x(.8)},${65} ${x(1)},72 V100 H${x(0)} Z" fill="${P[3]}"/>`
        + `<path d="M${x(.55)},61 Q${x(.8)},${65} ${x(1)},72 V100 H${x(.62)} Q${x(.62)},${78} ${x(.55)},61 Z" fill="${P[4]}"/>`
        + palm(o + per * .3, 64, 1, P[7], P[8]) + (per > 70 ? palm(o + per * .36, 65.5, .75, P[7], P[8]) : '');
    }
    return `<path d="M${x(0)},84 Q${x(.25)},${82} ${x(.5)},${83.5} Q${x(.75)},${85} ${x(1)},84 V100 H${x(0)} Z" fill="${P[5]}"/>`
      + [[.1, 90, .3], [.45, 94, .25], [.7, 89, .22]].map(([u, y, w]) => `<path d="M${x(u)},${y} q${n2(per * w / 2)},-1.6 ${n2(per * w)},0" fill="none" stroke="${P[6]}" stroke-width="1.1" stroke-linecap="round"/>`).join('')
      + shrub(o + per * .78, 82.6, .8, P[7]) + `<ellipse cx="${x(.28)}" cy="96" rx="2.6" ry="1.4" fill="${P[6]}"/>`;
  };
  const n = Math.ceil(320 / per) + 1;
  return `<svg viewBox="0 0 320 100" preserveAspectRatio="xMinYMid slice" aria-hidden="true">${Array.from({ length: n }, (_, i) => one(i * per)).join('')}</svg>`;
}

/** The scene for a rider (or null when `code` does not ride): `ride` is its actor. */
export function rideStage(code: string | null): { scene: HTMLElement; who: Actor } | null {
  const f = parse(code);
  if (!f || !rides(f)) return null;
  const who = actor('rs-actor', code, { ride: true });
  if (!who) return null;
  const sky = skyOf(new Date().getHours());
  const camel = mountKind(f.pet) === 'camel';
  // Each layer's repeat (scene units) is what it moves in one gait cycle: a horse covers ground only while it canters.
  const per = camel ? { near: 64, mid: 64, far: 64 } : { near: 160, mid: 80, far: 40 };
  const lay = (k: 'far' | 'mid' | 'near') => h('div', { class: `rs-strip rs-${k}`, style: `--rs:-${n2(per[k] / 320 * 100)}%` });
  const scene = h('div', { class: `ride-scene sky-${sky} k-${camel ? 'camel' : 'horse'}` });
  scene.insertAdjacentHTML('afterbegin', skySvg(sky));
  for (const k of ['far', 'mid', 'near'] as const) { const s = lay(k); s.innerHTML = strip(k, per[k], sky); scene.append(s); }
  scene.append(h('div', { class: 'rs-who' }, who.el));
  return { scene, who };
}
