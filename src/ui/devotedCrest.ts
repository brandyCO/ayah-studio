// Devoted's own mark (owner 2026-12-13: "I hope Devoted feels premium like Duolingo's Super"): an eight-pointed khatam
// star in Devoted's violet, rimmed in the Light's gold, the Light star at its heart and one sweep of sheen. The sheen
// lives only here (badges, frames, the reveal, art); Devoted's buttons stay flat violet with a darker edge (8 Dec
// rulebook: no gradient buttons). The same drawing on the Devoted page, the member badge and the joining moment.
const V = '#7c4dff', VD = '#5b34d6', VN = '#3a1f8f', G = '#ffc83d', GD = '#d99a12', GL = '#fff1b8';
const pts = (r: number, k: number, rot = 0) => Array.from({ length: 16 }, (_, i) => {
  const a = rot + (i * Math.PI) / 8, rr = i % 2 ? r * k : r;
  return `${(50 + Math.cos(a) * rr).toFixed(2)},${(50 + Math.sin(a) * rr).toFixed(2)}`;
}).join(' ');
const LSTAR = (r: number) => Array.from({ length: 8 }, (_, i) => {
  const a = -Math.PI / 2 + (i * Math.PI) / 4, rr = i % 2 ? r * 0.42 : r;
  return `${(50 + Math.cos(a) * rr).toFixed(2)},${(50 + Math.sin(a) * rr).toFixed(2)}`;
}).join(' ');

/** The crest, inside a 0 0 100 100 box. `sheen` adds the gold-white sweep (off where it is tiny). */
export function devotedCrest(sheen = true, id = 'dvc'): string {
  return `<defs><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${GL}"/><stop offset=".45" stop-color="${G}"/><stop offset="1" stop-color="${GD}"/></linearGradient>`
    + `<linearGradient id="${id}v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${V}"/><stop offset="1" stop-color="${VD}"/></linearGradient>`
    + `<clipPath id="${id}c"><polygon points="${pts(40, 0.8, Math.PI / 16)}"/></clipPath></defs>`
    + `<polygon points="${pts(48, 0.8, Math.PI / 16)}" fill="${GD}" transform="translate(0 2.4)"/>`
    + `<polygon points="${pts(48, 0.8, Math.PI / 16)}" fill="url(#${id}g)"/>`
    + `<polygon points="${pts(40, 0.8, Math.PI / 16)}" fill="url(#${id}v)"/>`
    + `<circle cx="50" cy="50" r="23" fill="${VN}" opacity=".45"/>`
    + `<polygon points="${LSTAR(22)}" fill="${GD}" transform="translate(0 1.6)"/><polygon points="${LSTAR(22)}" fill="url(#${id}g)"/>`
    + `<polygon points="${LSTAR(9)}" fill="${GL}" opacity=".9"/>`
    + (sheen ? `<g clip-path="url(#${id}c)" opacity=".55"><path d="M18 -4L40 -4L4 96L-18 96Z" fill="#fff" opacity=".5"/><path d="M46 -4L52 -4L16 96L10 96Z" fill="#fff" opacity=".7"/></g>` : '');
}

/** The member badge beside a name on the web boards and profiles (rank_face.dv): the crest, small. */
export function crestBadge(on: boolean | undefined, size = 15): HTMLElement | string {
  if (!on) return '';
  const el = document.createElement('span');
  el.style.cssText = `display:inline-block;width:${size}px;height:${size}px;vertical-align:-2px;margin-inline-start:4px`;
  el.innerHTML = `<svg viewBox="0 0 100 100" width="${size}" height="${size}" aria-label="Devoted">${devotedCrest(false, `cb${size}`)}</svg>`;
  return el;
}
