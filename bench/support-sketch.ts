// Sketch only (bench/support-sketch.html): the page and the two badge options, drawn with the app's own characters.
import { DEFAULT, figureSvg, normalize, type Fig } from '../src/ui/figure';

const fig = (f: Partial<Fig>, pose?: string) => figureSvg(normalize({ ...DEFAULT, ...f } as Fig), { still: true, plain: true, pose: pose as never });
const put = (parent: HTMLElement, svg: string, x: number, y: number, w: number, flip = false) => {
  const d = document.createElement('div'); d.className = 'fig';
  d.style.cssText = `left:${x}px;bottom:${y}px;width:${w}px;height:${w * 1.31}px;${flip ? 'transform:scaleX(-1)' : ''}`;
  d.innerHTML = svg; parent.append(d);
};

// A: an open door, square-topped (not the Night Reader arch), light pouring out onto the ground.
export const doorBadge = (s: number, open = 2) => `<svg viewBox="0 0 100 100" width="${s}" height="${s}">
  <path d="M30 84 L70 84 L96 98 L4 98 Z" fill="#ffd479" opacity=".7"/>
  <rect x="14" y="10" width="72" height="78" rx="12" fill="#0a5e4c"/>
  <rect x="14" y="5" width="72" height="78" rx="12" fill="#11866d"/>
  <rect x="27" y="17" width="46" height="66" rx="5" fill="url(#gl)"/>
  ${open === 3 ? '' : '<path d="M60 17 L73 17 L73 83 L60 83 Z" fill="#0c735d"/>'}
  ${open === 1 ? '<path d="M73 17 L38 21 L38 80 L73 83 Z" fill="#0a5e4c"/><circle cx="42" cy="52" r="2.8" fill="#ffd479"/>' : open === 2 ? '<path d="M60 17 L48 23 L48 80 L60 83 Z" fill="#0a5e4c"/><circle cx="51.5" cy="52" r="2.8" fill="#ffd479"/>' : ''}
  <defs><radialGradient id="gl" cx="38%" cy="62%" r="70%"><stop offset="0" stop-color="#fffbe9"/><stop offset=".5" stop-color="#ffe39a"/><stop offset="1" stop-color="#f5b648"/></radialGradient></defs>
</svg>`;

// B: Monaya's ayah marker (two rounded squares, one turned 45°), gold rim, a heart inside.
const sq = (r: number, rot: number, fill: string) => `<rect x="${50 - r}" y="${50 - r}" width="${2 * r}" height="${2 * r}" rx="${r * 0.28}" fill="${fill}" transform="rotate(${rot} 50 50)"/>`;
export const markerBadge = (s: number) => `<svg viewBox="0 0 100 100" width="${s}" height="${s}">
  <g transform="translate(0 3)">${sq(34, 0, '#c98a22')}${sq(34, 45, '#c98a22')}</g>
  ${sq(34, 0, '#f5b648')}${sq(34, 45, '#f5b648')}
  ${sq(27, 0, '#fff4dc')}${sq(27, 45, '#fff4dc')}
  <g transform="translate(50 52) scale(1.32) translate(-50 -52)"><path d="M50 70s-15-9.2-19.2-18.4C27.8 44.8 32 37 39.4 37c4.2 0 7.2 2.4 10.6 6.2 3.4-3.8 6.4-6.2 10.6-6.2 7.4 0 11.6 7.8 8.6 14.6C65 60.8 50 70 50 70z" fill="#ff5a36"/></g>
  <path d="M34 40c-3.4.8-5.2 4-4.6 7.4" stroke="#fff" stroke-opacity=".75" stroke-width="3" fill="none" stroke-linecap="round"/>
</svg>`;

// The page's scene: the user's own character holds the door open, three of the app's people walk towards the light.
const scene = document.getElementById('scene')!;
put(scene, fig({}, 'welcome'), 214, 36, 92);
// visitors walking towards the light, turned in profile-ish (flipped), in a line; the boy already in the doorway
put(scene, fig({ body: 3, head: 4, headC: 5, outfit: 3, outC: 6, hold: 0, beard: 0 }), 8, 36, 50, true);
put(scene, fig({ body: 1, head: 4, headC: 3, outfit: 3, outC: 2, hold: 0, beard: 0 }), 44, 36, 70, true);
put(scene, fig({ body: 2, head: 1, outfit: 0, outC: 4, hold: 0, beard: 0, skin: 4 }), 142, 46, 44, true);

const names = ['Open the door', 'Hold it open', 'Open it wide'], prices = ['$1.99', '$4.99', '$9.99'];
document.getElementById('amts')!.innerHTML = names.map((n, i) => `<div class="amt"><i>${doorBadge(30, i + 1)}</i><b>${n}</b><span>${prices[i]}</span></div>`).join('');
document.getElementById('markSmall')!.innerHTML = doorBadge(34);
document.getElementById('bA')!.innerHTML = doorBadge(170);
document.getElementById('bB')!.innerHTML = markerBadge(170);

const av = fig({});
const rows = (badge: (s: number) => string) => [['4', 'Marwan', '1,240'], ['5', 'Aisha', '1,180']].map(([p, n, x], i) =>
  `<div class="row"><span class="pl">${p}</span><span class="av">${av}</span><span class="nm">${n}${i === 0 ? badge(16) : ''}</span><span class="xp">${x} XP</span></div>`).join('');
for (const id of ['rowsD', 'rowsL']) document.getElementById(id)!.innerHTML = `<p>A</p>${rows(doorBadge)}<p style="margin-top:10px">B</p>${rows(markerBadge)}`;
