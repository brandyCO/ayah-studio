// Iftar together (2026-12-01, together moments): in Ramadan, from Maghrib for an hour, News opens on one iftar table —
// the user's character and up to three friends sitting behind a low cloth laid with dates, water and soup. Characters
// only (private friends and friends without one stay off it); nothing is claimed about who is fasting.
import './iftarTable.css';
import { actor, myFigureCode } from './actor';
import { encode, normalize, parse } from './figure';
import { mountKind } from './animals';
import { h } from './dom';
import { seasonNow } from '../data/wardrobe';
import { maghribOf } from '../data/rankDay';
import { nwt } from '../i18n/news';

interface Guest { figure?: string | null; private?: boolean; name?: string | null }

/** Whether it is the iftar hour today (Ramadan, Maghrib → Maghrib + 1 h). */
export function iftarHour(now = new Date()): boolean {
  if (seasonNow(now) !== 'ramadan') return false;
  const day = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const mg = maghribOf(day).getTime(), t = now.getTime();
  return t >= mg && t < mg + 60 * 60e3;
}

// Sitting, a mount left outside (sitting on it would be riding), each holding something for the table.
const seated = (code: string | null | undefined, hold: number): string | null => {
  const f = parse(code ?? null);
  return f ? encode(normalize({ ...f, hold, pose: 1, pet: mountKind(f.pet) ? 0 : f.pet })) : null;
};
const HOLDS = [11, 13, 0, 11];

/** The low table cloth in front: dates, glasses of water and a bowl of soup (drawn once, in the table's own units). */
function cloth(): string {
  const date = (x: number, y: number) => `<ellipse cx="${x}" cy="${y}" rx="4.2" ry="2.8" fill="#8a3f16"/><ellipse cx="${x - 1}" cy="${y - 1}" rx="1.4" ry=".8" fill="#c8743a" opacity=".8"/>`;
  const dish = (x: number) => `<ellipse cx="${x}" cy="40" rx="20" ry="5.5" fill="#f4ead8" stroke="#c9a86a" stroke-width="1.4"/>${[[-8, 37], [0, 36], [8, 37], [-4, 39.5], [5, 39.5]].map(([dx, y]) => date(x + dx, y)).join('')}`;
  const glass = (x: number) => `<path d="M${x - 5} 25H${x + 5}L${x + 4} 42H${x - 4}Z" fill="#dff3ff" stroke="#9ccbe6" stroke-width="1.2"/><path d="M${x - 4.3} 31H${x + 4.3}L${x + 3.8} 41H${x - 3.8}Z" fill="#8fd0f2" opacity=".75"/>`;
  const soup = (x: number) => `<ellipse cx="${x}" cy="40" rx="15" ry="5" fill="#b8572a"/><path d="M${x - 15} 40Q${x} 54 ${x + 15} 40Z" fill="#e9dcc4" stroke="#c9a86a" stroke-width="1.2"/><ellipse cx="${x}" cy="39.6" rx="12" ry="3.4" fill="#e08a3a"/>`;
  let border = '';
  for (let x = 14; x < 400; x += 18) border += `<path d="M${x} 58l4 -4l4 4l-4 4z" fill="#ffd25e" opacity=".9"/>`;
  return `<svg viewBox="0 0 400 72" preserveAspectRatio="none" aria-hidden="true">
    <path d="M6 46Q200 34 394 46L400 66Q200 74 0 66Z" fill="#b8323f"/><path d="M6 46Q200 34 394 46L396 52Q200 42 4 52Z" fill="#d94a55"/>
    <path d="M0 66Q200 74 400 66V72H0Z" fill="#7e1f2a"/>${border}
    ${dish(70)}${glass(118)}${soup(170)}${glass(222)}${dish(276)}${glass(326)}${date(352, 44)}${date(362, 45)}</svg>`;
}

/** The table, or '' outside the iftar hour or without the user's own character. */
export function iftarTable(friends: Guest[]): HTMLElement | '' {
  if (!iftarHour()) return '';
  const me = seated(myFigureCode(), HOLDS[0]);
  if (!me) return '';
  const them = friends.filter((f) => !f.private && f.figure).slice(0, 3);
  const people = [me, ...them.map((f, i) => seated(f.figure, HOLDS[i + 1]))].map((c) => actor('if-guest', c)).filter((a): a is NonNullable<typeof a> => !!a);
  // You sit in the middle of the row, friends either side.
  const row = h('div', { class: `if-row n${people.length}` });
  const order = people.length > 2 ? [people[1], people[0], ...people.slice(2)] : people;
  order.forEach((a) => row.append(a.el));
  const lamp = h('span', { class: 'if-lamp', 'aria-hidden': 'true' });
  lamp.innerHTML = '<svg viewBox="0 0 40 70"><path d="M20 0V12" stroke="#c9a86a" stroke-width="2"/><path d="M12 14H28L32 22H8Z" fill="#e0b04a"/><path d="M9 22H31L27 50H13Z" fill="#ffe7a3" stroke="#e0b04a" stroke-width="2"/><path d="M13 50H27L24 58H16Z" fill="#e0b04a"/><circle cx="20" cy="36" r="6" fill="#fff6cf"/></svg>';
  const table = h('div', { class: 'if-cloth' });
  table.innerHTML = cloth();
  const el = h('section', { class: 'if-card', 'aria-label': nwt('nw.iftar') },
    h('div', { class: 'if-sky', 'aria-hidden': 'true' }, h('i', { class: 'if-moon' }), lamp),
    h('div', { class: 'if-stage', 'aria-hidden': 'true' }, row, table),
    h('div', { class: 'if-txt' }, h('b', {}, nwt('nw.iftar')), h('small', {}, nwt('nw.iftarSub'))));
  // Each in turn nods to the table, then you raise your hands for the du'a at breaking the fast.
  setTimeout(() => { order.forEach((a, i) => setTimeout(() => a.nod(), i * 500)); setTimeout(() => people[0].dua(), order.length * 500 + 400); }, 700);
  return el;
}
