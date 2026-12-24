// Attitudes bench (bench/att.html): ?mode=faces | all (every attitude on four people) | sheet (the comparison picture).
import { DEFAULT, figureSvg, bustMarkup, normalize, XPS, XPS2, type Fig } from '../src/ui/figure';
import { ATTITUDE_NAMES, attitudeOpts, attitudesFor, personBust, personSvg } from '../src/ui/attitudes';
const g = document.getElementById('g')!;
const q = new URLSearchParams(location.search);
const cell = (svg: string, label: string, w = 150) => { const d = document.createElement('div'); d.className = 'c'; d.style.width = w + 'px'; d.innerHTML = svg + `<div>${label}</div>`; g.appendChild(d); };
const F = (o: Partial<Fig>) => normalize({ ...DEFAULT, hold: 0, ...o } as Fig);
// Ten people like the class's (teacher, students, a mother, a grandfather).
export const PEOPLE: [string, Fig][] = [
  ['Ustadh Bilal', F({ body: 0, skin: 3, beard: 2, head: 1, outfit: 1, outC: 2 })],
  ['Yusuf', F({ body: 2, skin: 1, hair: 1, head: 1, headC: 6, outfit: 2, outC: 7 })],
  ['Noor', F({ body: 3, skin: 4, head: 4, headC: 3, glasses: 1, outfit: 3, outC: 5 })],
  ['Zayd', F({ body: 2, skin: 2, hair: 2, hairC: 1, head: 0, outfit: 1, outC: 3 })],
  ['Salma', F({ body: 3, skin: 2, head: 4, headC: 5, outfit: 3, outC: 1 })],
  ['Adam', F({ body: 2, skin: 6, hair: 1, head: 1, headC: 3, outfit: 0, outC: 6 })],
  ['Layla', F({ body: 3, skin: 1, head: 4, headC: 7, outfit: 3, outC: 2 })],
  ['Omar', F({ body: 2, skin: 3, hair: 6, hairC: 2, head: 0, outfit: 2, outC: 4 })],
  ['Umm Yusuf', F({ body: 1, skin: 2, head: 4, headC: 1, outfit: 3, outC: 8 })],
  ['Jiddo Hasan', F({ body: 0, skin: 4, beard: 3, age: 1, head: 2, headC: 0, outfit: 0, outC: 0 })],
];
if (q.get('mode') === 'faces') {
  for (const [, f] of PEOPLE.slice(0, 3)) for (const x of [...XPS, ...XPS2]) cell(figureSvg(f, { still: true, plain: true, xp: x, size: 110 }), x, 110);
} else if (q.get('mode') === 'all') {
  for (const i of (q.get('who') ?? '0,2,1,8').split(',').map(Number)) { const f = PEOPLE[i][1]; for (const a of [...ATTITUDE_NAMES, 'salam', 'focused'] as const) cell(personSvg(f, a, { size: +(q.get('w') ?? 120) }), a, +(q.get('w') ?? 120)); }
} else if (q.get('mode') === 'bust') {
  for (const i of (q.get('who') ?? '0,2,1,8').split(',').map(Number)) { const f = PEOPLE[i][1]; for (const a of ATTITUDE_NAMES) cell(`<svg viewBox="3 3 34 34" width="96" height="96">${personBust(f, a)}</svg>`, a, 100); }
}
if (q.get('mode') === 'sheet') {
  document.body.style.background = '#16201d'; g.style.display = 'block'; g.style.padding = '28px 34px';
  const ids = PEOPLE.map(([n]) => n.toLowerCase().replace(/\s+/g, '-'));
  const att = attitudesFor(ids.map((id) => ({ id })));
  const bust = (svg: string, s: number) => `<svg viewBox="3 3 34 34" width="${s}" height="${s}">${svg}</svg>`;
  const row = (cells: string[]) => `<div style="display:flex;gap:6px;align-items:flex-end">${cells.join('')}</div>`;
  const col = (top: string, lab: string, w: number) => `<div style="width:${w}px;text-align:center">${top}<div style="font:700 15px system-ui;color:#9fb3ac;margin-top:2px">${lab}</div></div>`;
  const h = (t: string, sub = '') => `<div style="font:800 30px system-ui;color:#fff;margin:26px 0 4px">${t}</div>${sub ? `<div style="font:600 18px system-ui;color:#9fb3ac;margin-bottom:12px">${sub}</div>` : ''}`;
  const W = 124;
  const now = (f: Fig) => figureSvg(f, { still: true, size: W }), set = (f: Fig, a: string) => personSvg(f, a as never, { size: W });
  const list = (rows: string[][]) => `<div style="background:#1f2a27;border-radius:22px;padding:10px 14px;width:430px">${rows.map(([p, n, sub]) => `<div style="display:flex;align-items:center;gap:14px;padding:9px 0;border-bottom:1px solid #2c3a36">${p}<div><div style="font:800 21px system-ui;color:#fff">${n}</div><div style="font:600 16px system-ui;color:#9fb3ac">${sub}</div></div></div>`).join('')}</div>`;
  g.innerHTML = `<div style="font:900 40px system-ui;color:#fff">Ten people: as they are now, then with the attitudes</div>`
    + `<div style="font:600 20px system-ui;color:#9fb3ac;margin-top:6px">Same character, face, proportions and clothes. Only the pose changes: angle, head tilt, gaze, weight, arms, face.</div>`
    + h('Now', 'Every one faces front, the same smile, arms hanging down')
    + row(PEOPLE.map(([n, f]) => col(bust(bustMarkup(f), 96), n.split(' ')[0], W))) + row(PEOPLE.map(([, f]) => col(now(f), '', W)))
    + h('With the attitudes', 'Each person\'s own, picked from their id; no one matches any of the four before them')
    + row(PEOPLE.map(([, f], i) => col(bust(personBust(f, att[i]), 96), att[i], W))) + row(PEOPLE.map(([, f], i) => col(set(f, att[i]), '', W)))
    + h('In a list, at phone size', 'Now (left) and with the attitudes (right)')
    + `<div style="display:flex;gap:30px">${list(PEOPLE.slice(1, 7).map(([n, f]) => [bust(bustMarkup(f), 58), n, 'No portion yet']))}${list(PEOPLE.slice(1, 7).map(([n, f], i) => [bust(personBust(f, att[i + 1]), 58), n, 'No portion yet']))}</div>`;
}
if (q.get('mode') === 'turns') {
  // Faces at growing turns (the grin must stay on the face): ?who=i,j&xp=happy,laugh
  const T = [0, 14, 22, 28, 34, 42, 50];
  for (const i of (q.get('who') ?? '0,1,2').split(',').map(Number)) for (const x of (q.get('xp') ?? 'happy,laugh,excited').split(',')) for (const tn of T)
    cell(`<svg viewBox="40 40 120 110" width="150" height="137">${figureSvg(PEOPLE[i][1], { still: true, plain: true, xp: x as never, turn: tn }).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`, `${x} ${tn}°`, 150);
}
if (q.get('mode') === 'cost') {
  const t = (fn: () => string) => { fn(); const a = performance.now(); for (let k = 0; k < 20; k++) PEOPLE.forEach(([, f]) => fn.call(f)); return (performance.now() - a) / 200; };
  let i = 0; const next = () => PEOPLE[i++ % 10][1];
  const r = { front: t(() => figureSvg(next(), { still: true })), set: t(() => figureSvg(next(), attitudeOpts(PEOPLE[i % 10][1], ATTITUDE_NAMES[i % 10]))), kept: t(() => personSvg(next(), ATTITUDE_NAMES[i % 10])),
    bustNow: t(() => bustMarkup(next())), turnOnly: t(() => figureSvg(next(), { still: true, turn: 20 + i % 3 })), tiltOnly: t(() => figureSvg(next(), { still: true, xp: 'kind', tilt: 4 + i % 3, gaze: [.3, 0] })), bustSet: t(() => personBust(next(), ATTITUDE_NAMES[i % 10])) };
  g.textContent = JSON.stringify(r);
}
(window as any).__ready = true;
