// The five chest builds side by side (owner 2026-12-22): bench/chestkinds.html?dark=1 — closed, ready (glowing) and open.
import { chestParts } from '../src/ui/chestKinds';

const q = new URLSearchParams(location.search);
const dark = q.get('dark') === '1';
const NAMES = ['Wood · up to 10', 'Brass · up to 20', 'Cedar · up to 45', 'Emerald · up to 99', 'Pearl · 100 and more'];
const OPEN = ['the lid flips back', 'the lid swings up, coins spill', 'two doors swing open', 'the crown lifts and floats', 'the dome opens like petals'];
document.body.style.cssText = `margin:0;padding:18px 10px;background:${dark ? '#131f24' : '#f7f7f2'};color:${dark ? '#fff' : '#3c3c3c'};font:800 14px Nunito,system-ui`;
const glowG = (id: string, c: string) => `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity=".95"/><stop offset=".5" stop-color="${c}" stop-opacity=".35"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
function pic(tier: number, state: 'closed' | 'ready' | 'open') {
  const p = chestParts(tier);
  const id = `g${tier}${state}`;
  const gc = ['#ffe9a8', '#ffd36e', '#ffdf80', '#7dffcf', '#fff6c8'][tier];
  const aura = state !== 'closed' && (p.glow || state === 'open')
    ? `<circle cx="100" cy="${(p.top + 170) / 2}" r="${100}" fill="url(#${id})" opacity="${state === 'open' ? 0.9 : 0.55}"/>` : '';
  const rays = p.glow && state !== 'closed' ? Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30} 100 ${(p.top + 170) / 2})" d="M100 ${(p.top + 170) / 2}L94 ${p.top - 40}H106Z" fill="${gc}" opacity="${i % 2 ? .12 : .22}"/>`).join('') : '';
  const shadow = `<ellipse cx="100" cy="171" rx="${p.rx}" ry="7" fill="#000" opacity=".16"/>`;
  const seam = state === 'ready' ? `<path d="M${p.seam[0]} ${p.seam[1]}L${p.seam[2]} ${p.seam[3]}" stroke="${gc}" stroke-width="5" stroke-linecap="round" opacity=".95"/><path d="M${p.seam[0]} ${p.seam[1]}L${p.seam[2]} ${p.seam[3]}" stroke="#fff" stroke-width="2" stroke-linecap="round"/>` : '';
  let body = '';
  if (state !== 'open') body = p.box + p.lid + seam + p.lock;
  else if (p.open === 'flip') body = p.box + p.heap + `<g transform="rotate(-34 52 100)"><g transform="translate(0 102) scale(1 -.75) translate(0 -102)">${p.lid}</g>${p.inside.replace('fill=', 'transform="translate(0 4)" fill=')}</g>`;
  else if (p.open === 'swing') body = p.box + p.heap + `<g transform="translate(0,-26) rotate(-9 30 100)">${p.inside}<g transform="translate(100 100) scale(1 .7) translate(-100 -100)">${p.lid}</g></g>` + [[24, 158], [176, 156], [40, 172], [162, 172]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#ffd23f"/>`).join('');
  else if (p.open === 'doors') body = p.box + p.heap + p.pieces.map((x) => `<g transform="translate(${x.px} ${x.py}) ${x.open} translate(${-x.px} ${-x.py})" opacity=".96">${x.svg}</g>`).join('');
  else if (p.open === 'float') body = p.box + p.heap + `<path d="M40 100L20 30H180L160 100Z" fill="${gc}" opacity=".35"/><g transform="translate(0,-44)">${p.lid}</g>`;
  else body = p.box + p.heap + p.pieces.map((x) => `<g transform="translate(${x.px} ${x.py}) ${x.open} translate(${-x.px} ${-x.py})">${x.svg}</g>`).join('');
  const mute = state === 'closed' ? 'filter="url(#mute)"' : '';
  return `<svg viewBox="-20 ${state === 'open' ? -60 : -30} 240 ${state === 'open' ? 240 : 210}" width="112" height="${state === 'open' ? 112 : 98}"><defs>${glowG(id, gc)}<filter id="mute"><feColorMatrix type="saturate" values=".55"/></filter></defs>${aura}${rays}${shadow}<g ${mute}>${body}</g></svg>`;
}
const head = document.createElement('div');
head.innerHTML = `<div style="font-size:22px;font:900 22px Nunito;margin:0 6px 4px">Five chests, five builds</div><div style="opacity:.7;margin:0 6px 14px;font-weight:700">Closed · ready (light in the seam) · open</div>`;
document.body.append(head);
for (let t = 0; t < 5; t++) {
  const row = document.createElement('div');
  row.style.cssText = `display:grid;grid-template-columns:repeat(3,1fr);align-items:end;justify-items:center;background:${dark ? '#1c2b31' : '#fff'};border-radius:18px;margin:0 0 12px;padding:10px 4px 8px;border:2px solid ${dark ? '#2a3d44' : '#e5e5e5'}`;
  row.innerHTML = pic(t, 'closed') + pic(t, 'ready') + pic(t, 'open')
    + `<div style="grid-column:1/4;justify-self:start;padding:4px 10px 0"><div style="font:900 16px Nunito">${NAMES[t]}</div><div style="opacity:.7;font-weight:700">Opens: ${OPEN[t]}</div></div>`;
  document.body.append(row);
}
