// A Hijri month's badge (data/monthBadge.ts), flat two-tone like the other badges (ui/flat.ts style): a twelve-scallop
// rosette in the month's own colour with a chunky darker edge, a lighter disc, the crescent and a star, and the month's
// number on a ribbon. Locked: the same shape in grey.
const HUES: [string, string, string][] = [ // face, edge, disc (Muharram … Dhu al-Hijjah)
  ['#3f6fd8', '#2a4ea3', '#dfe8ff'], ['#2a9d8f', '#1c6f65', '#d9f5f1'], ['#e76f51', '#b44b31', '#ffe4dc'],
  ['#e9964a', '#b56d2c', '#ffeedd'], ['#7fae6e', '#5a8a4b', '#e7f5e1'], ['#4f8f5b', '#376a40', '#dff0e2'],
  ['#8f56d9', '#6539a8', '#efe4ff'], ['#e0559f', '#ad3a76', '#ffe2f1'], ['#e0a114', '#ad7a06', '#fff3d1'],
  ['#1ba7c9', '#11799a', '#dcf5fc'], ['#7a5f8a', '#56406a', '#efe6f4'], ['#2b9348', '#1d6b33', '#dcf3e2'],
];
const GREY: [string, string, string] = ['#a9b0ba', '#7f8792', '#e6e9ed'];

function rosette(cx: number, cy: number, r: number, k = 12, dip = 0.86): string {
  let d = '';
  for (let i = 0; i < k * 2; i++) {
    const a = (i / (k * 2)) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? r * dip : r;
    d += `${i ? 'L' : 'M'}${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)}`;
  }
  return `${d}Z`;
}
/** The badge as an SVG string on a 100 × 100 box. */
export function monthBadgeSvg(month: number, locked = false): string {
  const [face, edge, disc] = locked ? GREY : HUES[(month - 1 + 12) % 12];
  const ink = locked ? '#8a929c' : edge;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
<path d="M30 70 L22 96 L33 90 L39 99 L45 74Z" fill="${edge}"/><path d="M70 70 L78 96 L67 90 L61 99 L55 74Z" fill="${edge}"/>
<path d="${rosette(50, 47, 40)}" fill="${edge}" transform="translate(0 4)"/>
<path d="${rosette(50, 47, 40)}" fill="${face}"/>
<circle cx="50" cy="47" r="27" fill="${disc}"/>
<path d="M57 32a16 16 0 1 0 0 30a19 19 0 0 1 0-30z" fill="${ink}"/>
<path d="M63 40l1.8 3.8 4.2.5-3.1 2.9.8 4.1-3.7-2-3.7 2 .8-4.1-3.1-2.9 4.2-.5z" fill="${ink}"/>
<path d="M33 66h34l-3 8h-28z" fill="${edge}"/><path d="M33 64h34l-3 8h-28z" fill="${face}"/>
<text x="50" y="71" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="8" fill="#ffffff">${month}</text>
<path d="M22 30a30 30 0 0 1 22-14" stroke="#ffffff" stroke-opacity=".45" stroke-width="4" stroke-linecap="round" fill="none"/>
</svg>`;
}
/** The badge as an element (for pictures the phone draws, and the claim moment's prize). */
export function monthBadgeEl(month: number, size: number, locked = false): HTMLElement {
  const s = document.createElement('span');
  s.style.cssText = `display:inline-block;width:${size}px;height:${size}px;line-height:0`;
  s.innerHTML = monthBadgeSvg(month, locked).replace('<svg ', `<svg width="${size}" height="${size}" `);
  return s;
}
