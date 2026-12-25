// "Your room" on Me (owner idea 2026-11-10): a small room for the user's character, decorated with what they
// have won. The window shows the sky of this hour; trophies from Ranks weeks (#1 gold, #2 silver, #3 bronze)
// and the best badges stand on the shelves; a framed flame holds the best streak; the wardrobe's rarest piece
// hangs as a small star when it is legendary. The character sits on a cushion (reading by day, its lantern at
// night) and hops when tapped. Share sends the character card (charCard.ts). Drawn flat in the reward style.
import { kitOn } from '../native';
import { coverWhileOpen } from './coverPage';
import { actor, dayLook, glance, myFigureCode, nod, type Actor } from './actor';
import { encode, figureSvg, mountArt, normalize, parse, WARDROBE } from './figure';
import { mountKind } from './animals';
import { circlePath, mix, shine, starPath } from './flat';
import { edge, two } from './roomHQ';
import { BADGES, badgeStates } from '../data/badges';
import { hifzAll, prizeWins } from '../data/garden';
import { streak } from '../data/journey';
import { ownsPiece } from '../data/wardrobe';
import { rt, type RankKey } from '../i18n/ranks';
import { badgeArt } from './badge';
import { hifzBadge, parseHifz } from './hifzBadge';
import { trophy } from './rankAvatars';
import { SLOTS, readRoomCode, roomLook, roomLookShown, type Slot } from '../data/roomItems';
import { hijri, ramadanNight, seasonNow } from '../data/wardrobe';
import { maghribOf } from '../data/rankDay';
import { yearsWithApp } from '../data/years';
import { CAT_BOX, CAT_VB, catArt, floorArt, hijriDayArt, itemArt, plantSplit, rugArt, seasonArt, setGrow, specialArt, viewArt, wallArt, type Special } from './roomArt';
import { lite, reduced } from './juice';
import { h, haptic } from './dom';
import { sfx } from './sfx';
import './room.css';

type Sky = 'dawn' | 'day' | 'dusk' | 'night';
const skyOf = (hr: number): Sky => (hr >= 5 && hr < 8 ? 'dawn' : hr >= 8 && hr < 16 ? 'day' : hr >= 16 && hr < 19 ? 'dusk' : 'night');
const SKY: Record<Sky, [string, string]> = { dawn: ['#ffc7a8', '#f08aa0'], day: ['#9fd8ff', '#5aa9ec'], dusk: ['#ffb86b', '#d9607a'], night: ['#2b2f7a', '#141640'] };

/** The room's back: wall, window with this hour's sky, shelves, the flame frame, floor and rug (viewBox 320×200). */
/** Under the flame's frame, a brass plaque that grows with each year (2026-12-01): a dot lights for each month with the
 *  app, and each whole year becomes a gold star beside them (up to five shown, then the number). */
function yearPlaque(years: number, months: number, night: boolean): string {
  const bar = 'M118 63H166Q168 63 168 65V70Q168 72 166 72H118Q116 72 116 70V65Q116 63 118 63Z';
  const stars = Math.min(years, 5), x0 = 121 + stars * 6;
  const st = Array.from({ length: stars }, (_, i) => `<path d="${starPath(122 + i * 6, 67.5, 2.6, 1.1, 5)}" fill="#ffe08a" stroke="#a8650e" stroke-width=".5"/>`).join('');
  const more = years > 5 ? `<text x="${x0 + 1}" y="70" font-size="5.4" font-weight="900" fill="#fff4cc" font-family="Nunito, system-ui, sans-serif">${years}</text>` : '';
  const room = (165 - (years > 5 ? x0 + 8 : x0)) / 12;
  const dots = Array.from({ length: 12 }, (_, i) => `<circle cx="${((years > 5 ? x0 + 8 : x0) + room * (i + 0.5)).toFixed(1)}" cy="67.5" r="${Math.min(1.3, room * 0.34).toFixed(2)}" fill="${i < months ? '#ffe08a' : night ? '#4a3a6a' : '#7a5230'}"${i < months ? '' : ' opacity=".55"'}/>`).join('');
  return `${edge(bar, night ? '#1c1838' : '#7a5230', 2)}${two(bar, '#c99a4a', '#a8772a', 0, -1)}${st}${more}${dots}`;
}

export function backSvg(sky: Sky, best: number, star: boolean, look: Partial<Record<Slot, string>> = {}, season: string | null = null, still = false,
  more: { days?: number; special?: Special | null; live?: boolean; mount?: number; years?: { years: number; months: number } } = {}): string {
  const night = sky === 'night';
  // The live room (buildScene) draws the plant, the cat and the vignette on HTML layers of their own (`lifeLayers()`).
  const live = !!more.live;
  // Ramadan: the iftar spread on the floor from Maghrib for an hour; in the last ten nights the window's sky darkens and
  // its stars grow brighter each night.
  let ram: { iftar?: boolean; ten?: number } = {};
  if (season === 'ramadan') {
    const now = new Date(), mg = maghribOf(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`).getTime();
    ram = { iftar: now.getTime() >= mg && now.getTime() < mg + 60 * 60e3, ten: ramadanNight(now) };
  }
  const sea = seasonArt(season, night, still, ram);
  const hd = hijriDayArt(hijriDay(), night);
  const sp = specialArt(more.special ?? null, night, still);
  setGrow(more.days ?? best);
  const wall = night ? '#3b3466' : '#f3e2c7', wallSh = night ? '#2e2852' : '#e6cfac';
  const [s1, s2] = SKY[sky];
  const win = 'M26 104V52Q26 26 64 26Q102 26 102 52V104Z';
  const glass = 'M33 98V54Q33 33 64 33Q95 33 95 54V98Z';
  const sun = sky === 'night'
    ? `<path d="${circlePath(78, 52, 9)}" fill="#fff4c4"/><path d="${circlePath(82, 49, 8)}" fill="${s1}"/>
       ${[[44, 48], [56, 66], [86, 78], [48, 84]].map(([x, y]) => `<path d="${starPath(x, y, 2.4, 1, 4)}" fill="#fff" opacity=".85"/>`).join('')}`
    : sky === 'day'
      ? `<path d="${circlePath(80, 50, 9)}" fill="#fff6c9"/><path d="M40 80Q46 72 54 76Q60 70 68 76Q74 76 74 82H40Z" fill="#fff" opacity=".9"/>`
      : `<path d="${circlePath(64, 92, 13)}" fill="#fff1c4" opacity=".95"/><path d="M33 90H95" stroke="#fff" stroke-width="1.5" opacity=".4"/>`;
  const plank = (y: number) => `${edge(`M190 ${y}H306V${y + 7}H190Z`, night ? '#1c1838' : '#a8784a', 3)}${two(`M190 ${y}H306V${y + 7}H190Z`, night ? '#7a5a9c' : '#d9a36a', night ? '#5b4380' : '#b9834c', 0, -2)}`;
  const frame = 'M120 22H164V60H120Z';
  // The flame's frame grows with the best streak (streak milestones, 2026-11-11): wood, then bronze at 7 days,
  // silver at 30, gold with gems at 100, and a crescent on top at 365.
  const fm = best >= 100 ? ['#e8b85e', '#c38f35'] : best >= 30 ? ['#dfe6ee', '#a9b4c2'] : best >= 7 ? ['#d99a5b', '#a8652e'] : ['#b98a5a', '#8f6236'];
  const flame = 'M142 28Q151 37 150 44Q149 51 142 52Q135 51 134 44Q134 39 138 35Q139 40 142 40Q144 34 142 28Z';
  // A mount (rare looks) waits outside the window, its back over the sill and its head looking in.
  const ma = more.mount ? mountArt(more.mount) : '';
  const mount = ma ? `<g clip-path="url(#rmglass)"><g transform="${mountKind(more.mount ?? 0) === 'camel' ? 'translate(44 112)' : 'translate(48 114)'} scale(.13)">${ma}</g></g>` : '';
  return `<svg class="rm-back" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="rmsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s2}"/><stop offset="1" stop-color="${s1}"/></linearGradient>
      <radialGradient id="rmglow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd27a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>
      <radialGradient id="rmwin" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${night ? '#b8c8ff' : '#fff4c8'}" stop-opacity="${night ? .22 : .5}"/><stop offset="1" stop-color="${night ? '#b8c8ff' : '#fff4c8'}" stop-opacity="0"/></radialGradient>
      <linearGradient id="rmpool" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${night ? '#c8d4ff' : '#fff2c0'}" stop-opacity="${night ? .2 : .42}"/><stop offset="1" stop-color="${night ? '#c8d4ff' : '#fff2c0'}" stop-opacity="0"/></linearGradient>
      <radialGradient id="rmsh" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#1a0c08" stop-opacity=".42"/><stop offset=".6" stop-color="#1a0c08" stop-opacity=".18"/><stop offset="1" stop-color="#1a0c08" stop-opacity="0"/></radialGradient>
      <radialGradient id="rmvig" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#140a26" stop-opacity="0"/><stop offset="1" stop-color="#140a26" stop-opacity="${night ? .45 : .28}"/></radialGradient></defs>
    <clipPath id="rmglass"><path d="${glass}"/></clipPath>
    <rect width="320" height="146" fill="${wall}"/><rect y="132" width="320" height="14" fill="${wallSh}"/>
    ${wallArt(look.wall, night)}
    <ellipse cx="64" cy="70" rx="78" ry="64" fill="url(#rmwin)"/>
    ${edge(win, night ? '#1c1838' : '#a8784a', 3)}${two(win, night ? '#8a6bb0' : '#e0b07a', night ? '#634a8a' : '#c08a52')}
    <path d="${glass}" fill="url(#rmsky)"/><g clip-path="url(#rmglass)">${sun}</g>${viewArt(look.view, sky)}${mount}${hd}${sea.window}${sp.window}
    <path d="M64 33V98M33 66H95" stroke="${night ? '#634a8a' : '#c08a52'}" stroke-width="3"/>
    ${shine('M38 92V58Q38 42 52 38', 2, .4)}${look.curtain ? itemArt(look.curtain, 'curtain', night, still) : ''}
    <g class="rm-frame">${edge(frame, night ? '#1c1838' : '#8f6236', 3)}${two(frame, fm[0], fm[1], -1.5, -1.5)}<rect x="125" y="27" width="34" height="28" fill="#2a2150"/>
    ${best >= 100 ? `${two(circlePath(120, 22, 2.6), '#ff6b7d', '#c32a43', -.6, -.6)}${two(circlePath(164, 22, 2.6), '#6fe0f5', '#1f9cc0', -.6, -.6)}${two(circlePath(120, 60, 2.6), '#6fe0f5', '#1f9cc0', -.6, -.6)}${two(circlePath(164, 60, 2.6), '#ff6b7d', '#c32a43', -.6, -.6)}` : ''}
    ${best >= 365 ? `${edge('M142 9Q133 13 134 20Q137 15 142 15Q147 15 150 20Q151 13 142 9Z', '#a8650e', 1.6)}${two('M142 9Q133 13 134 20Q137 15 142 15Q147 15 150 20Q151 13 142 9Z', '#ffe08a', '#e0a92f', -1, -1)}` : ''}
    ${two(flame, '#ffb03a', '#ff6a3d', -1, -1)}<text x="155" y="53" text-anchor="middle" font-size="9" font-weight="900" fill="#fff" font-family="Nunito, system-ui, sans-serif">${best}</text></g>
    ${more.years ? yearPlaque(more.years.years, more.years.months, night) : ''}
    ${star ? `${edge(starPath(178, 30, 8, 3.6, 8), '#a8650e', 2)}${two(starPath(178, 30, 8, 3.6, 8), '#ffd25e', '#e09a1f', -1.5, -1.5)}` : ''}
    ${plank(70)}${plank(118)}
    ${two('M0 146H320V200H0Z', night ? '#5b4a7a' : '#c99a6a', night ? '#463a62' : '#b5875a', 0, -3)}
    ${look.floor ? floorArt(look.floor, night) : [160, 176, 190].map((y) => `<path d="M0 ${y}H320" stroke="${mix(night ? '#463a62' : '#b5875a', 0.12)}" stroke-width="1.2" opacity=".6"/>`).join('')}
    ${sp.room}${rugArt(look.rug, night)}
    <path d="M34 146H100L196 200H52Z" fill="url(#rmpool)"/>${sea.room}
    ${look.seat ? '<ellipse cx="70" cy="190" rx="40" ry="7" fill="url(#rmsh)"/>' : ''}${look.plant ? '<ellipse cx="22" cy="188" rx="22" ry="5" fill="url(#rmsh)"/>' : ''}
    ${look.side ? '<ellipse cx="272" cy="192" rx="46" ry="7" fill="url(#rmsh)"/>' : ''}${look.pet ? '<ellipse cx="211" cy="191" rx="20" ry="4" fill="url(#rmsh)"/>' : ''}
    ${look.seat ? itemArt(look.seat, 'seat', night, still) : ''}
    ${look.plant && !live ? itemArt(look.plant, 'plant', night, still) : ''}${look.side ? itemArt(look.side, 'side', night, still) : ''}
    ${look.pet && !live ? itemArt(look.pet, 'pet', night, still) : ''}
    ${look.hang ? itemArt(look.hang, 'hang', night, still) : ''}${sea.top}
    ${night && look.hang ? '<ellipse cx="111" cy="46" rx="60" ry="46" fill="url(#rmglow)" opacity=".7"/><ellipse cx="111" cy="186" rx="70" ry="12" fill="url(#rmglow)" opacity=".5"/>' : ''}
    ${live ? '' : '<rect width="320" height="200" fill="url(#rmvig)" pointer-events="none"/>'}
  </svg>`;
}

/** The Hijri days outside the seasons that show in the room: Ashura and the White Days. */
function hijriDay(now = new Date()): 'ashura' | 'white' | null {
  const h = hijri(now);
  if (!h) return null;
  if (h.month === 1 && (h.day === 9 || h.day === 10)) return 'ashura';
  return h.day >= 13 && h.day <= 15 ? 'white' : null;
}

/** Today's special touch (round 5): Jumu'ah on Fridays, the odd nights of Ramadan's last ten (an Islamic night begins
 *  at sunset, so the evening before counts), the day of Arafah (9 Dhul Hijjah). */
/** The sky the room's window shows now (its picture's night look too). */
export const roomSky = (now = new Date()): Sky => skyOf(now.getHours());
/** What of the time and the calendar a picture of the room shows (the sky, the season, a special day, Ramadan's iftar hour
 *  and night): a picture kept under it stays right until one of these changes, so a phone opened an hour later shows the
 *  picture it kept instead of drawing the room again (rig 2026-12-25: Me's room was keyed by the hour). */
export function roomTime(now = new Date()): string {
  const season = seasonNow(now);
  let ram = '';
  if (season === 'ramadan') {
    const mg = maghribOf(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`).getTime();
    ram = `${now.getTime() >= mg && now.getTime() < mg + 60 * 60e3 ? 'i' : ''}${ramadanNight(now) ?? ''}`;
  }
  return [skyOf(now.getHours()), season ?? '', specialNow(now) ?? '', hijriDay(now) ?? '', ram].join(':');
}
export function specialNow(now = new Date()): Special | null {
  const hr = now.getHours();
  const hj = hijri(now);
  if (hj?.month === 9) {
    const night = hr >= 18 ? hj.day + 1 : hr < 5 ? hj.day : 0;
    if (night >= 21 && night <= 29 && night % 2) return 'qadr';
  }
  if (hj?.month === 12 && hj.day === 9) return 'arafah';
  return now.getDay() === 5 ? 'jumuah' : null;
}

// ---- Room life (cute redesign 2026-12-01): what moves in the room moves on small HTML layers, by transform and opacity
// only, so the compositor plays it without repainting anything. The back above is drawn once and never animates (its
// SVG animations repainted the whole room every frame: a 12× slowed phone was ~96 % busy just showing it).
/** An SVG layer over the room at (x, y, w, h) in its 320×200 units, drawing `inner` in the view-box `vb`. */
function svgLayer(cls: string, box: readonly number[], vb: readonly number[], inner: string): HTMLElement {
  const e = h('span', { class: `rm-l ${cls}`, 'aria-hidden': 'true' });
  e.style.cssText = `left:${(box[0] / 3.2).toFixed(3)}%;top:${(box[1] / 2).toFixed(3)}%;width:${(box[2] / 3.2).toFixed(3)}%;height:${(box[3] / 2).toFixed(3)}%`;
  e.innerHTML = `<svg viewBox="${vb.join(' ')}" preserveAspectRatio="none">${inner}</svg>`;
  return e;
}
const at = (cls: string, box: readonly number[]) => svgLayer(cls, box, box, '');
/** Rising wisps (tea, the dallah, incense): two or three soft lines that drift up and fade, one after another. */
function wisps(x: number, y: number, night: boolean, tall: boolean): HTMLElement[] {
  const n = tall ? 3 : 2, hh = tall ? 46 : 28, w = 16;
  const c = night ? '#e6e0ff' : '#ffffff';
  return Array.from({ length: n }, (_, i) => {
    const d = tall ? `M${6 + i} ${hh - 2}Q${1 + i} ${hh - 14} ${8} ${hh - 24}Q${14} ${hh - 34} ${7 + i} ${3}` : `M${5 + i * 3} ${hh - 2}Q${2 + i * 3} ${hh - 9} ${6 + i * 3} ${hh - 15}Q${10 + i * 3} ${hh - 21} ${5 + i * 3} ${3}`;
    const e = svgLayer(`rm-wisp${tall ? ' tall' : ''}`, [x - 4, y - hh + 2, w, hh], [0, 0, w, hh], `<path d="${d}" stroke="${c}" stroke-width="${tall ? 2.6 - i * .5 : 2}" fill="none" stroke-linecap="round"/>`);
    e.style.animationDelay = `${-(i * (tall ? 5 : 3.6)) / n}s`;
    return e;
  });
}
/** The layers for this room: the plant's leaves swaying over its pot, the cat (tail, ear, blink; asleep it breathes and
 *  dreams), a lantern's warm pulse, steam over the tea, the fountain's ripple, and the room's vignette above them all. */
function lifeLayers(look: Partial<Record<Slot, string>>, night: boolean): { els: HTMLElement[]; cat: HTMLElement | null } {
  const els: HTMLElement[] = [];
  if (look.plant) {
    const p = plantSplit(look.plant);
    const box = [-10, 52, 66, 112];
    els.push(svgLayer('rm-plant', box, box, p.top), svgLayer('rm-pot', [0, 150, 44, 46], [0, 150, 44, 46], p.pot));
  }
  if (look.side === 'tea') els.push(...wisps(248, 142, night, false));
  else if (look.side === 'dallah') els.push(...wisps(250, 140, night, false));
  else if (look.side === 'incense') els.push(...wisps(274, 144, night, true));
  else if (look.side === 'fountain') els.push(at('rm-ripple', [258, 172, 32, 8]), at('rm-ripple b', [258, 172, 32, 8]));
  if (look.hang) els.push(at(`rm-pulse${night ? ' night' : ''}`, [71, -14, 80, 80]));
  if (night && look.side === 'lamp') els.push(at('rm-pulse night low', [247, 110, 60, 60]));
  let cat: HTMLElement | null = null;
  if (look.pet) {
    const a = catArt(look.pet, night);
    cat = h('span', { class: `rm-cat${night ? ' asleep' : ''}`, 'aria-hidden': 'true' });
    cat.style.cssText = `left:${(CAT_BOX[0] / 3.2).toFixed(3)}%;top:${(CAT_BOX[1] / 2).toFixed(3)}%;width:${(CAT_BOX[2] / 3.2).toFixed(3)}%;height:${(CAT_BOX[3] / 2).toFixed(3)}%`;
    const part = (cls: string, inner: string) => { const e = h('span', { class: cls }); e.innerHTML = `<svg viewBox="${CAT_VB.join(' ')}" preserveAspectRatio="none">${inner}</svg>`; return e; };
    if (night) {
      const z = (i: number) => { const e = h('span', { class: `rm-z z${i}` }); e.innerHTML = '<svg viewBox="0 0 10 10"><text x="5" y="8.5" text-anchor="middle" font-size="10" font-weight="900" fill="#e6e0ff" font-family="Nunito, system-ui, sans-serif">z</text></svg>'; return e; };
      cat.append(part('rm-cat-body', a.body), z(0), z(1));
    } else cat.append(part('rm-cat-tail', a.tail), part('rm-cat-ear', a.ear), part('rm-cat-body', a.body), part('rm-cat-lids', a.lids));
    els.push(cat);
  }
  els.push(h('span', { class: `rm-vig${night ? ' night' : ''}`, 'aria-hidden': 'true' }));
  return { els, cat };
}

type Built = { scene: HTMLElement; draw: () => void; sit: string; code: string; night: boolean; cups: number };

/** The room itself (back, shelves, the character on its cushion), or null without a character. */
/** A friend's room seen on a visit (round 5): their character, their room code (roomItems.ts). */
/** Someone else's room: their character, room code and (from their profile) best badges. */
export interface Visit { figure: string | null; room: string | null; badges?: string[]; best?: number }
function buildScene(visit?: Visit, picture = false): Built | null {
  const code = visit ? visit.figure : myFigureCode();
  const f = parse(code);
  if (!f) return null;
  const theirs = visit ? readRoomCode(visit.room) : null;
  const look = visit ? theirs?.look ?? {} : null;
  const sky = skyOf(new Date().getHours());
  const night = sky === 'night';
  const best = visit ? theirs?.best || visit.best || 0 : Math.max(streak().best, streak().days);
  const legendary = !visit && Object.entries(WARDROBE).some(([id, p]) => (p.r === 'legendary' || p.r === 'mythic') && ownsPiece(id));
  const scene = h('div', { class: `rm-scene sky-${sky}${lite() ? ' lite' : ''}` });
  const life = h('div', { class: 'rm-life' });
  let cat: HTMLElement | null = null;
  const draw = () => {
    const shown = look ?? roomLookShown();
    const html = backSvg(sky, best, legendary, shown, seasonNow(), true, { days: visit ? best : streak().days, special: specialNow(), live: true, mount: mountKind(f.pet) ? f.pet : 0, years: visit ? undefined : yearsWithApp() });
    const old = scene.querySelector('.rm-back');
    if (old) old.outerHTML = html; else scene.insertAdjacentHTML('afterbegin', html);
    const l = lifeLayers(shown, night);
    life.replaceChildren(...l.els);
    cat = l.cat;
  };
  draw();
  scene.append(life);
  // A tap on the cat: it shuts its eyes happily and swishes its tail (asleep it just sleeps on).
  life.addEventListener('click', (e) => {
    const c = (e.target as Element).closest?.('.rm-cat');
    if (!c || c.classList.contains('asleep')) return;
    haptic(4);
    pet(c);
  });
  // Top shelf: trophies (newest first, up to 5). Lower shelf: the best badges earned (up to 4).
  const wins = visit ? (theirs?.cups ?? []).map((place) => ({ place, week: '' })) : prizeWins().slice(0, 5);
  const top = h('div', { class: 'rm-shelf top' }, ...wins.map((w) => h('span', { class: `rm-cup p${w.place}`, title: w.week ? `#${w.place} · ${w.week}` : `#${w.place}` }, trophy(w.place, 30))));
  if (!wins.length && !visit) top.append(h('span', { class: 'rm-empty' }, rt('room.emptyCups')));
  const order = { diamond: 0, platinum: 1, emerald: 2, gold: 2, silver: 3, bronze: 4 } as const;
  const got = visit ? (visit.badges ?? []).map((id) => BADGES.find((b) => b.id === id)).filter((d) => !!d).slice(0, 4).map((def) => ({ def: def! })) : badgeStates().filter((b) => b.earned).sort((a, b) => order[a.def.tier] - order[b.def.tier]).slice(0, 4);
  // The Hifz badges held (the best two) stand first on the lower shelf.
  const hz = visit ? parseHifz(visit.badges).list : hifzAll().sort((x, y) => y.tier - x.tier || y.s - x.s).slice(0, 2);
  const low = h('div', { class: 'rm-shelf low' }, ...hz.map((x) => hifzBadge(x.s, x.tier, 30)), ...got.slice(0, hz.length ? 3 : 4).map((b) => badgeArt(b.def.tier, b.def.icon, true, 30, true)));
  if (!got.length && !hz.length && !visit) low.append(h('span', { class: 'rm-empty' }, rt('room.emptyBadges')));
  // The character on its cushion: reading by day, its lantern at night.
  // A friend sits with free hands, so their wave never makes a mushaf or lantern vanish for a moment (a gesture puts
  // the drawn arms, and what they hold, aside while it plays).
  // In Ramadan your own character keeps the day's quiet moment here too: the suhoor water, the first date at Maghrib,
  // du'a on the odd nights of the last ten.
  const ram = visit ? null : dayLook(code, { read: false, bedtime: false });
  const rm = ram && (ram.mode === 'suhoor' || ram.mode === 'iftar' || ram.mode === 'qadr') ? ram : null;
  // A mount (camel, horse) waits outside: indoors only the small companions sit with the character.
  const unmounted = (c: string) => { const g = parse(c); return g && mountKind(g.pet) ? encode({ ...g, pet: 0 }) : c; };
  const sit = unmounted(rm?.code ?? encode(normalize({ ...f, pose: 1, hold: visit ? 0 : night ? 5 : f.hold === 0 || f.hold === 1 ? 2 : f.hold })));
  const cushion = h('span', { class: 'rm-cushion', 'aria-hidden': 'true' });
  // A picture of the room (the profile's card) never makes a live character: on the phone it was handed to the
  // phone's layer and stood floating over the profile, never scrolling (Marwan 2026-12-05).
  const a: Actor | null = picture ? null : actor('rm-actor', sit);
  if (a) {
    // A tap: your own character is happy to see you; a friend's waves back.
    // (Your own keeps its mushaf or lantern in hand: held in both hands, only its body, head and face act.)
    if (rm) a.face(rm.mode === 'suhoor' ? 'sleepy' : rm.mode === 'iftar' ? 'peace' : 'dua', 0);
    a.el.addEventListener('click', () => { haptic(6); sfx.tick(); if (visit) a.wave(1800); else if (rm) a.nod(); else glad(a); beats.later(4000); });
    scene.append(cushion, a.el);
  } else if (picture) scene.append(cushion);
  scene.append(top, low);
  // Speed (round 3): the room's small animations (lantern glow, smoke, swaying plant, twinkling lights, the
  // character's idle loop) play for a while when it comes into view or is tapped, then rest, so a phone sitting
  // on Me does not keep repainting it.
  // The back has no animations any more and the layers cost the main thread nothing, so the room stays awake longer
  // (45 s); what rests is the character's own idle and its little moments below.
  // The character's own idle (blinks, darting pupils, drawn inside its SVG, so the phone restyles it every frame) still
  // rests after 14 s as before; its small moments in the room (glances, nods, waves) and the layers go on.
  let restT = 0, stillT = 0;
  const beats = roomBeats(scene, a, () => cat, night, !!visit, !visit && !night && parse(sit)?.hold === 2, !!rm);
  const wake = () => {
    const was = scene.classList.contains('rest');
    scene.classList.remove('rest', 'still');
    clearTimeout(restT); clearTimeout(stillT);
    restT = window.setTimeout(sleep, 45000);
    stillT = window.setTimeout(() => scene.classList.add('still'), 14000);
    if (was) beats.later(visit ? 8000 : 2500); // a friend has just waved hello
  };
  const sleep = () => { clearTimeout(stillT); scene.classList.add('rest'); beats.stop(); };
  scene.classList.add('rest');
  new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) wake(); else { clearTimeout(restT); sleep(); } }).observe(scene);
  scene.addEventListener('pointerdown', wake);
  // Greet once when the room comes into view: a friend waves, your own looks up happy and nods.
  if (a) {
    const io = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) { io.disconnect(); setTimeout(() => (visit ? a.salam() : rm ? a.nod() : glad(a)), 300); } }, { threshold: 0.6 });
    io.observe(scene);
  }
  return { scene, draw, sit, code: code!, night, cups: wins.length };
}

/** Your character glad to see you, without letting go of what it holds (rig.ts keeps held items in hand). */
function glad(a: Actor) {
  a.happy();
}

/** The cat being stroked: happy closed eyes and a quicker swish for a moment. */
function pet(c: Element) {
  c.classList.remove('pet');
  void (c as HTMLElement).offsetWidth;
  c.classList.add('pet');
  setTimeout(() => c.classList.remove('pet'), 1700);
}

/** The character's quiet life in its room, a small moment every 6–10 s while the room is awake and on screen: in your
 *  own room it reads (two small nods down the page), now and then looks out of the window for a while, or glances
 *  over at the cat, which blinks back; by lantern light it looks out at the night sky. A friend's character waves
 *  now and then. Nothing during a recitation (it is listening) and nothing with reduced motion. */
function roomBeats(scene: HTMLElement, a: Actor | null, cat: () => HTMLElement | null, night: boolean, visit: boolean, reading = false, quiet = false) {
  let t = 0, n = 0;
  const stop = () => { clearTimeout(t); t = 0; };
  const beat = () => {
    t = 0;
    if (!a || !scene.isConnected || scene.classList.contains('rest') || a.el.classList.contains('fg-off')) return;
    if (!document.documentElement.classList.contains('reciting')) {
      n++;
      const c = cat();
      if (visit) a.wave(1800);
      else if (quiet) nod(a.el, 1.5);
      else if (night) { if (n % 2) glance(a.el, -1, 2800); else if (c) { glance(a.el, 1, 1600); } }
      else if (n % 3 === 2) glance(a.el, -1, 2600);
      else if (c && n % 5 === 4) { glance(a.el, 1, 1600); setTimeout(() => { if (!c.classList.contains('asleep')) pet(c); }, 700); }
      else if (reading) { a.face('read', 3600); nod(a.el, 2.5); setTimeout(() => nod(a.el, 2.5), 1600); }
      else { nod(a.el, 2.5); setTimeout(() => nod(a.el, 2.5), 900); }
    }
    later();
  };
  function later(ms = (visit ? 7000 : 6000) + Math.random() * 4000) {
    if (reduced() || !a) return;
    clearTimeout(t);
    t = window.setTimeout(beat, ms);
  }
  return { later, stop };
}

const shareChar = async (code: string) => {
  haptic(6);
  const m = await import('./charCard');
  void m.shareCharCard(code);
};

/** The room card, or null without a character. `edit` opens the builder. */
export function roomCard(edit: () => void): HTMLElement | null {
  const b = buildScene();
  if (!b) return null;
  return h('section', { class: 'me-card rm-card' },
    h('h2', { class: 'me-h' }, rt('room.title')),
    b.scene,
    h('div', { class: 'rm-btns' }, h('button', { class: 'primary brand-btn', type: 'button', onclick: async () => {
      haptic(6);
      (await import('./roomShop')).openRoomShop(b.draw, b.sit);
    } }, rt('room.decorate')), h('button', { class: 'chip', type: 'button', onclick: () => edit() }, rt('room.edit')),
    h('button', { class: 'chip', type: 'button', onclick: () => void shareChar(b.code) }, rt('room.share')),
    h('button', { class: 'chip', type: 'button', onclick: () => { haptic(6); void import('./stickers').then((m) => m.openStickers(b.code)); } }, rt('st.stickers'))),
    h('p', { class: 'muted small' }, b.cups ? rt('room.sub', { n: b.cups }) : rt('room.subEmpty')));
}

/** #/me/room (owner request 2026-11-10): the whole screen is the room. A small back and the Light star float
 *  at the top; the room is wider than a phone, so it can be swiped sideways; the floor runs on into a dock with
 *  a button per place (showing what stands there now), Shop, Dress up and Share. Decorating opens as a low
 *  panel over the room, which changes behind it at once. */
export function roomScreen(edit: () => void, top: HTMLElement): HTMLElement | null {
  const b = buildScene();
  if (!b) return null;
  const room = h('div', { class: 'rm-room' }, b.scene);
  const stage = h('div', { class: 'rm-stage' }, room);
  const slots = h('div', { class: 'rm-slots' });
  const shop = (slot?: Slot) => void import('./roomShop').then((m) => {
    haptic(6);
    m.openRoomShop(() => { b.draw(); paintSlots(); }, b.sit, { slot, inRoom: true });
  });
  const paintSlots = () => void import('./roomShop').then((m) => {
    const look = roomLook();
    slots.replaceChildren(...SLOTS.map((s) => {
      const btn = h('button', { class: `rm-slot-b${look[s] ? ' set' : ''}`, type: 'button', onclick: () => shop(s) },
        h('span', { class: 'rm-slot-art', 'aria-hidden': 'true' }), h('span', { class: 'rm-slot-n' }, rt(`rs.${s}` as RankKey)));
      btn.querySelector('.rm-slot-art')!.innerHTML = m.tileArt(s, look[s] ?? null);
      return btn;
    }));
  });
  paintSlots();
  const el = h('div', { class: `rm-full${b.night ? ' night' : ''}` },
    top,
    stage,
    h('div', { class: 'rm-dock' },
      // The empty shelf already says how to fill it: the dock repeats nothing (front-end review G10).
      b.cups ? h('p', { class: 'rm-full-sub small' }, rt('room.sub', { n: b.cups })) : '',
      slots,
      h('div', { class: 'rm-dock-main' },
        h('button', { class: 'primary brand-btn rm-shop-b', type: 'button', onclick: () => shop() }, `✦ ${rt('rs.shop')}`),
        h('button', { class: 'chip', type: 'button', onclick: () => edit() }, rt('room.edit')),
        h('button', { class: 'chip', type: 'button', onclick: () => void shareChar(b.code) }, rt('room.share')),
        h('button', { class: 'chip', type: 'button', onclick: () => { haptic(6); void import('./stickers').then((m) => m.openStickers(b.code)); } }, rt('st.stickers')))));
  // The room is wider than a phone: it opens at the window, then glides over to the character and the
  // shelves, which shows it can be swiped sideways.
  requestAnimationFrame(() => {
    const to = (stage.scrollWidth - stage.clientWidth) * 0.8;
    if (to <= 0) return;
    if (reduced()) { stage.scrollLeft = to; return; }
    setTimeout(() => stage.scrollTo({ left: to, behavior: 'smooth' }), 500);
  });
  return el;
}

/** A friend's room, view only (round 5): opened from their row on the boards. Their character sits in it and waves;
 *  a tap makes them hop. Nothing can be changed. */
/** The room for a picture on the phone (native/screens/room.ts): the scene without its character (the phone stands the
 *  seated character `sit` in its place: left 29 %, bottom 15 %, 23 % wide), `w` CSS px wide. */
export function roomPicture(w: number, v?: Visit, withFig = false): { scene: HTMLElement; sit: string; code: string; cups: number; night: boolean } | null {
  const b = buildScene(v, true);
  if (!b) return null;
  // The seated character drawn into the picture itself (the profile's room card, the room panned sideways): it moves
  // with the room and is never missing (Marwan 2026-12-05, "I didn't see my character in the room card").
  const g = withFig ? parse(b.sit) : null;
  if (g) {
    const e = h('span', { class: 'rm-fig', 'aria-hidden': 'true' });
    e.style.cssText = 'position:absolute;left:29%;bottom:15%;width:23%;aspect-ratio:1/1.31;display:block;z-index:1';
    e.innerHTML = figureSvg(g, { still: true });
    (e.firstElementChild as HTMLElement | null)?.setAttribute('style', 'width:100%;height:100%;display:block');
    b.scene.append(e);
  }
  b.scene.style.width = `${w}px`;
  b.scene.classList.add('rest', 'still');
  return { scene: b.scene, sit: b.sit, code: b.code, cups: b.cups, night: b.night };
}
export { shareChar };
/** A room scene to place in another page (the profile's header): yours with no `v`, else someone else's. */
export function roomStage(v?: Visit): HTMLElement | null { return buildScene(v)?.scene ?? null; }

export function openVisit(v: Visit & { name: string | null }) {
  if (kitOn()) { void import('../native/screens/room').then((m) => m.openVisitNative(v)); return; }
  const b = buildScene(v);
  if (!b) return;
  // The whole screen, like your own room (Marwan 2026-12-02: a friend's room opened as a small card).
  const close = () => d.close();
  const stage = h('div', { class: 'rm-stage' }, h('div', { class: 'rm-room' }, b.scene));
  const d = h('dialog', { class: `rm-full rm-visit${b.night ? ' night' : ''}` },
    h('div', { class: 'rm-full-bar' },
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': rt('room.close'), onclick: close }, '‹'),
      h('h1', {}, rt('room.visit', { name: v.name ?? '' }))),
    stage,
    h('div', { class: 'rm-dock' }, h('p', { class: 'rm-full-sub small' }, rt('room.visitSub'))));
  d.addEventListener('close', () => d.remove());
  window.addEventListener('hashchange', close, { once: true });
  document.body.append(d);
  d.showModal();
  coverWhileOpen(d);
  requestAnimationFrame(() => {
    const to = (stage.scrollWidth - stage.clientWidth) * 0.8;
    if (to > 0) stage.scrollLeft = to;
  });
  haptic(6);
}
