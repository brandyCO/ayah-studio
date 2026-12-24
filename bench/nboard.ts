// Storyboard of the character moments (owner 2026-12-24: "i dont know how you will do the rest"): 3–4 key poses each
// for right answer, wrong answer, 10 in a row, lesson complete, flawless and streak kept, drawn by the native mirror
// (bench/nmirror.ts) exactly as the phone draws the user's character, turns included. Each panel is a stage actor holding
// one key pose (move `sbhold`, the pose's index as its `a`); the props (the 10, lanterns, the flame, the tiles) are drawn
// round it. The keys are the same channels the moments will be animated with (keyMoves.ts), so a picked pose becomes a key.
// bench/nboard.html · window.__ready() once every actor is drawn · window.__hold() starts the holds.
import { MOVES, MOVE_MS, MOVE_VERSIONS } from '../src/ui/stageMoves';
import { sample, type Key } from '../src/ui/keyMoves';
import { DEFAULT, encode, normalize, parse, type Fig } from '../src/ui/figure';
import { initI18n } from '../src/i18n';
import { stageActor, type StageActor } from '../src/native/stageActor';
import { figures, pend } from './nmirror';

await initI18n();
type P = { cap: string; t: string; k: Partial<Key>; pose?: string; prop?: string; fig?: number; duo?: Partial<Key>; lift?: number };
type Row = { name: string; len: string; story: string; tag?: 'pick' | 'alt'; panels: P[]; bg?: string };
// (the look the 5 in a row video uses, hands free: a moment's arms act, nothing held)
const MAN: Partial<Fig> = { ...parse('02010110000000')!, hold: 0 };
const FRIEND: Partial<Fig> = { ...MAN, skin: 5, beard: 2, head: 2, headC: 4, outC: 2 };
const FIGS = [MAN, FRIEND];
const REST = { h0: [-0.62, 0.3], h1: [0.62, 0.28] };

// ---------- props (flat, two tones + a darker edge, our colours) ----------
const GOLD = '#FFC93C', GOLD_D = '#E0A100', GOLD_E = '#B57F00';
const ten = (x: number, y: number, s = 1, op = 1, back = false) => `<svg class="pr${back ? ' b' : ''}" style="left:${x}px;top:${y}px;width:${120 * s}px;opacity:${op}" viewBox="0 0 120 80"><text x="60" y="68" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="78" fill="${GOLD_E}">10</text><text x="60" y="62" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="78" fill="${GOLD}">10</text></svg>`;
const lantern = (x: number, y: number, lit = 1, s = 1) => `<svg class="pr" style="left:${x}px;top:${y}px;width:${30 * s}px" viewBox="0 0 30 48">${lit ? `<circle cx="15" cy="27" r="15" fill="#FFD866" opacity=".28"/>` : ''}<path d="M15 2v5" stroke="#8A6A2A" stroke-width="2.4" stroke-linecap="round"/><path d="M9 8h12l-2 4h-8z" fill="#C98A1E"/><path d="M8 12h14c3 6 3 22 0 28H8c-3-6-3-22 0-28z" fill="${lit ? '#FFB43A' : '#7B8191'}"/><path d="M11 15h8c2 5 2 17 0 22h-8c-2-5-2-17 0-22z" fill="${lit ? '#FFF1B0' : '#A7ACB8'}"/><path d="M8 40h14l-2 4h-10z" fill="#C98A1E"/></svg>`;
const flame = (x: number, y: number, s = 1, lean = 0) => `<svg class="pr" style="left:${x}px;top:${y}px;width:${44 * s}px;transform:rotate(${lean}deg);transform-origin:50% 90%" viewBox="0 0 44 60"><ellipse cx="22" cy="40" rx="20" ry="18" fill="#FFB43A" opacity=".22"/><path d="M22 2C30 16 40 24 40 38a18 18 0 0 1-36 0C4 28 12 22 14 12c3 6 6 8 8 8 0-6-2-12 0-18z" fill="#FF7A1A"/><path d="M22 22c5 8 10 12 10 19a10 10 0 0 1-20 0c0-6 4-9 6-14 1 3 3 4 4 4 0-3 0-6 0-9z" fill="#FFC93C"/><path d="M22 36c3 3 5 5 5 8a5 5 0 0 1-10 0c0-3 2-5 5-8z" fill="#FFF6C8"/></svg>`;
const [FX0, FY0, FX1, FY1, FX2, FY2, FX3, FY3] = (new URLSearchParams(location.search).get('fl') ?? '100,248,80,250,96,247,98,252').split(',').map(Number);
const wind = (x: number, y: number, op = 1, flip = false) => `<svg class="pr" style="left:${x}px;top:${y}px;width:70px;opacity:${op};transform:scaleX(${flip ? -1 : 1})" viewBox="0 0 70 50"><g fill="none" stroke="#BFD3EA" stroke-width="4" stroke-linecap="round"><path d="M2 10h40c8 0 10-8 4-9"/><path d="M8 26h52"/><path d="M2 42h36c8 0 10 7 4 8"/></g></svg>`;
const glow = (cx: number, cy: number, s = 1) => `<svg class="pr b" style="left:${cx - 60 * s}px;top:${cy - 60 * s}px;width:${120 * s}px" viewBox="0 0 120 120"><circle cx="60" cy="60" r="58" fill="#FFB43A" opacity=".14"/><circle cx="60" cy="60" r="36" fill="#FFD866" opacity=".2"/></svg>`;
const leaf = (x: number, y: number, r = 0) => `<svg class="pr" style="left:${x}px;top:${y}px;width:18px;transform:rotate(${r}deg)" viewBox="0 0 18 12"><path d="M1 6C5 0 13 0 17 6C13 12 5 12 1 6z" fill="#7DBE4C"/><path d="M2 6h14" stroke="#4E8A2A" stroke-width="1.4"/></svg>`;
const tiles = (x: number, y: number, op = 1) => `<div class="pr tiles" style="left:${x}px;top:${y}px;opacity:${op}">${[['#FFC93C', '#E0A100', '★ 25'], ['#58CC02', '#46A302', '✓ 96%'], ['#1CB0F6', '#1899D6', '⏱ 3:12']].map(([c, d, t]) => `<b style="border-color:${c};box-shadow:0 3px 0 ${d}"><i style="background:${c}"></i>${t}</b>`).join('')}</div>`;
const sparks = (x: number, y: number, c = GOLD) => `<svg class="pr" style="left:${x}px;top:${y}px;width:60px" viewBox="0 0 60 60"><g fill="${c}"><path d="M30 4l3 10 10 3-10 3-3 10-3-10-10-3 10-3z"/><path d="M10 34l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M50 36l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z"/></g></svg>`;
const notebook = (x: number, y: number) => `<svg class="pr" style="left:${x}px;top:${y}px;width:74px" viewBox="0 0 74 80"><rect x="6" y="8" width="58" height="68" rx="6" fill="#3E8EDE"/><rect x="10" y="10" width="50" height="62" rx="4" fill="#FFFDF4"/><g stroke="#CFE0F3" stroke-width="2"><path d="M16 26h38M16 38h38M16 50h38M16 62h38"/></g><g fill="#8A94A6">${[16, 26, 36, 46, 56].map((cx) => `<rect x="${cx - 2}" y="3" width="4" height="12" rx="2"/>`).join('')}</g><path d="M20 44l8 8 18-20" fill="none" stroke="#58CC02" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M52 70l18-30 4 3-18 30-6 3z" fill="#FFC93C"/><path d="M50 76l2-6 4 3z" fill="#5B4A3A"/></svg>`;
const star = (x: number, y: number) => `<svg class="pr" style="left:${x}px;top:${y}px;width:58px" viewBox="0 0 58 58"><path d="M29 4l7 15 16 2-12 11 3 16-14-8-14 8 3-16L6 21l16-2z" fill="${GOLD_E}" transform="translate(0 3)"/><path d="M29 4l7 15 16 2-12 11 3 16-14-8-14 8 3-16L6 21l16-2z" fill="${GOLD}"/><path d="M22 19l7-13 3 7" fill="none" stroke="#FFF4C2" stroke-width="3" stroke-linecap="round"/></svg>`;
const ans = (c: string, label: string) => `<div class="ans" style="background:${c}">${label}</div>`;

// ---------- the moments ----------
const ROWS: Row[] = [
  { name: 'Streak kept', len: '3.0 s · the flame is kept safe, never blown on', story: 'A gust hits the flame in his hands; he turns his back to the wind and cups it close, it grows tall and steady, then he holds it out to you with a nod.', panels: [
    { t: '0.3', cap: 'A gust hits it', k: { h0: [-0.16, 0.42], h1: [0.18, 0.4], hz: [0.8, 0.8], open: [true, true], face: 'wow', look: [0.6, 1.8], tilt: 4, dip: 3, yaw: 8 }, prop: flame(FX0, FY0, 0.75, -40) + wind(190, 236, 1, true) + leaf(206, 226, 30) + leaf(212, 268, -20) },
    { t: '0.8', cap: 'Turns his back, cups it', k: { h0: [-0.34, 0.4], h1: [-0.02, 0.36], hz: [0.9, 0.9], open: [true, true], face: 'kind', look: [-1.2, 1.8], dip: 8, tilt: -6, yaw: -30 }, prop: flame(FX1, FY1, 0.7, -4) + wind(176, 236, 0.6, true) },
    { t: '1.6', cap: 'It grows tall and steady', k: { h0: [-0.16, 0.5], h1: [0.18, 0.48], hz: [0.8, 0.8], open: [true, true], face: 'wow', look: [0.2, -1.2], tilt: -3, dip: 0, yaw: 8 }, prop: glow(FX2 + 24, FY2 + 40, 0.62) + flame(FX2, FY2, 1.08) + sparks(FX2 + 40, FY2 - 30) },
    { t: '2.4', cap: 'Holds it out to you, a nod', k: { h0: [-0.16, 0.48], h1: [0.18, 0.46], hz: [1, 1], open: [true, true], face: 'happy', look: [0, 0], dip: 6, yaw: 0 }, prop: glow(FX3 + 22, FY3 + 38, 0.58) + flame(FX3, FY3, 1.0) },
  ] },
  { name: 'Right answer', len: '0.8 s · plays after most answers, never holds up the next question', story: 'A quick yes: he sees it, a small fist and a nod, then a smile to you. Now and then (about 1 in 4) the thumbs up instead; the hop stays for 5 in a row.', panels: [
    { t: '0.0', cap: 'Sees the answer', k: { ...REST, face: 'wow', look: [1.4, 3], dip: 4, tilt: 7, yaw: 20 }, prop: ans('#58CC02', 'Great!') },
    { t: '0.15', cap: 'Yes: small fist, a nod', k: { h0: [-0.6, 0.3], h1: [0.44, -0.42], hz: [0, 0.3], face: 'laugh', look: [0, 0.6], dip: 5, sq: 0.95, tilt: -2 }, prop: ans('#58CC02', 'Great!') },
    { t: '0.45', cap: 'Smiles to you', k: { h0: [-0.62, 0.3], h1: [0.7, 0.06], hz: [0, 0.5], open: [false, true], face: 'happy', look: [0, 0], dip: 3, tilt: -6, yaw: -12 }, prop: ans('#58CC02', 'Great!') },
    { t: 'or', cap: 'Now and then: thumbs up', k: { face: 'happy', look: [0, 0] }, pose: 'thumb', prop: ans('#58CC02', 'Great!') },
  ] },
  { name: 'Wrong answer', len: '1.2 s · calm, never a frown or a hand on the chin', story: 'Kind first: he looks at you with a soft smile, shows the right answer with an open hand, then an open hand to you: "it\'s all right".', panels: [
    { t: '0.0', cap: 'A kind look at you', k: { ...REST, face: 'kind', look: [0, 0], tilt: 6, dip: 2 }, prop: ans('#FF4B4B', 'Correct answer:') },
    { t: '0.35', cap: 'Shows the right one', k: { h0: [-0.62, 0.3], h1: [0.8, 0.86], hz: [0, 0.2], open: [false, true], face: 'kind', look: [1.6, 3.4], tilt: 8, dip: 5, yaw: 24 }, prop: ans('#FF4B4B', 'Correct answer:') },
    { t: '0.8', cap: '"It\'s all right"', k: { face: 'kind', look: [0, 0], dip: 1.5, tilt: -3 }, pose: 'encourage', prop: ans('#FF4B4B', 'Correct answer:') },
  ] },
  { name: '10 in a row', tag: 'pick', len: '2.8 s · bigger than 5: he does something with the number', story: 'Catch the 10: a real jump (crouch 0.13 s, up 0.2 s), he grabs the 10 out of the air, lands holding it up like a cup, then tosses it back to its place.', panels: [
    { t: '0.5', cap: 'Crouch, eyes on the 10', k: { h0: [-0.44, 0.72], h1: [0.42, 0.74], sq: 0.84, dip: 5, tilt: -3, face: 'excited', look: [0, -2.6], yaw: 22 }, prop: ten(66, 58, 0.9) },
    { t: '0.83', cap: 'Grabs it at the top', k: { h: 56, h0: [-0.3, -1.45], h1: [0.3, -1.45], open: [true, true], sq: 1.12, flare: 0.2, face: 'wow', look: [0, -2.6] }, prop: ten(72, 69, 0.8) },
    { t: '1.4', cap: 'Lands holding it up', k: { h0: [-0.3, -1.06], h1: [0.3, -1.06], open: [true, true], sq: 0.86, dip: 3, flare: 0.3, face: 'laugh', yaw: -35 }, prop: ten(67, 151, 0.8) },
    { t: '2.1', cap: 'Tosses it back, a fist', k: { h0: [-0.6, 0.3], h1: [0.34, -0.2], hz: [0, 0.4], face: 'laugh', look: [0, 0], dip: 2 }, prop: ten(136, 44, 0.62, 0.9) + sparks(70, 70) },
  ] },
  { name: '10 in a row', tag: 'alt', len: 'idea B', story: 'A high five with a friend (same gender only): both jump in from the sides and the hands meet at the top. Riskier: the hands must meet exactly at every angle.', panels: [
    { t: '0.9', cap: 'Hands meet at the top', k: { h: 40, h0: [-0.6, 0.3], h1: [0.5, -1.0], open: [false, true], face: 'laugh', look: [2, -1.6], tilt: 6, yaw: 30 }, duo: { h: 40, h0: [-0.5, -1.0], h1: [0.6, 0.3], open: [true, false], face: 'laugh', look: [-2, -1.6], tilt: -6, yaw: -30 } },
  ] },
  { name: 'Lesson complete', tag: 'pick', len: '3.0 s · with the three tiles (XP · accuracy · time)', story: 'Ta-da: no props. He hops round to face you with a happy "phew", then shows you the tiles with both open hands as they drop in.', panels: [
    { t: '0.2', cap: 'Turns to you', k: { ...REST, face: 'happy', look: [0, 0], yaw: 40, tilt: -3 } },
    { t: '0.7', cap: '"Phew, done!"', k: { h0: [-0.74, 0.5], h1: [0.74, 0.48], open: [true, true], face: 'relief', look: [0, 0], sq: 0.94, dip: 5, tilt: 5 } },
    { t: '1.4', cap: 'Ta-da: look what you did', k: { h0: [-0.84, 0.52], h1: [0.84, 0.52], hz: [0.3, 0.3], open: [true, true], face: 'laugh', look: [0.4, 1.6], dip: 2, flare: 0.1 }, lift: 66, prop: tiles(7, 312) },
  ] },
  { name: 'Lesson complete', tag: 'alt', len: 'idea B', story: 'Ticks the last box in a lesson notebook (spiral rings, ruled lines and a pencil, so it never reads as a mushaf).', panels: [
    { t: '1.0', cap: 'Ticks the last box', k: { h0: [-0.42, 0.34], h1: [0.42, 0.3], hz: [0.6, 0.6], open: [true, true], face: 'happy', look: [0.4, 2.2], dip: 4 }, prop: notebook(84, 262) },
  ] },
  { name: 'Flawless lesson', tag: 'pick', len: '3.5 s · ours: no mistakes = all five lanterns still lit', story: 'The five lanterns (the lesson\'s mistake lamps) come in still lit, one by one; his eyes follow them, he turns to you amazed, then cheers as they glow.', panels: [
    { t: '0.4', cap: 'Eyes follow the lanterns', k: { face: 'wow', look: [-1.8, -2.6], tilt: -4 }, pose: 'surprised', prop: [0, 1, 2, 3, 4].map((i) => lantern(36 + i * 34, 64 + Math.abs(i - 2) * 9, i < 3 ? 1 : 0)).join('') },
    { t: '1.5', cap: 'All five lit: to you', k: { face: 'wow', look: [0, 0] }, pose: 'amazed', prop: [0, 1, 2, 3, 4].map((i) => lantern(36 + i * 34, 64 + Math.abs(i - 2) * 9)).join('') },
    { t: '2.2', cap: 'Cheers, they glow', k: { h: 26, face: 'laugh', look: [0, 0], sq: 1.08, flare: 0.2 }, pose: 'cheer', prop: [0, 1, 2, 3, 4].map((i) => lantern(26 + i * 38, 56 + Math.abs(i - 2) * 9, 1, 1.15)).join('') + sparks(170, 90) },
  ] },
  { name: 'Flawless lesson', tag: 'alt', len: 'idea B', story: 'Polishes a gold star with his sleeve until it shines. Clear, but not ours: the lanterns tie it to the lesson.', panels: [
    { t: '1.6', cap: 'Polishes the star', k: { h0: [-0.34, 0.12], h1: [0.04, 0.06], hz: [0.7, 0.8], open: [true, false], face: 'happy', look: [-0.8, 1.4], dip: 3 }, prop: star(60, 214) + sparks(40, 180) },
  ] },
];

// ---------- the hold: each actor holds its panel's key ----------
const HOLDS: { k: Partial<Key>; pose?: string }[] = [];
MOVES.sbhold = (_t, _d, _R, T, _k, o = {}) => {
  const p = HOLDS[o.a ?? 0] ?? { k: {} };
  const w = sample({ keys: [{ t: 0, ...REST, ...p.k } as Key], d: 1 }, T);
  if (p.pose) w.pose = [p.pose, 1, 1];
  return w;
};
MOVE_MS.sbhold = 60000; MOVE_VERSIONS.sbhold = 1;

// (the character drawn larger than at first, 140 px in a 380 px cell: the props are placed for that and scaled round his feet)
const AW = 176, SC = AW / 140, AX = 120, CH = 450, AY = CH - 34;
const st = document.createElement('style');
st.textContent = `body{margin:0;background:#131a26;font-family:Nunito,system-ui;color:#fff;width:1080px}
.hd{padding:30px 34px 6px}.hd h1{margin:0;font-size:44px;font-weight:900}.hd p{margin:8px 0 0;color:#C2CBD9;font-size:24px;font-weight:700;line-height:1.35}
.row{margin:22px 26px 0;padding:16px 16px 18px;background:#1B2333;border-radius:22px;border:2px solid #2A3447}
.row.alt{margin-top:10px;background:#171E2C;border-style:dashed}
.rh{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap}.rh b{font-size:34px;font-weight:900}.rh span{color:#AFBED3;font-size:21px;font-weight:700}
.tag{font-size:19px!important;font-weight:900!important;padding:3px 10px;border-radius:999px}.tag.pick{background:#58CC02;color:#fff!important}.tag.alt{background:#3A4458;color:#C9D3E3!important}
.story{margin:8px 0 14px;color:#E2E7F0;font-size:23px;font-weight:700;line-height:1.35}
.panels{display:flex;gap:12px}
.cell{position:relative;width:240px;height:${CH}px;border-radius:16px;background:#232D41;overflow:hidden}
.alt .cell{width:240px}
.cell .fg-actor{position:absolute!important;left:${(240 - AW) / 2}px;bottom:34px}
.cell .duo{left:0!important}.cell .duo2{left:96px!important}
/* (the native mirror draws every character on one fixed canvas above the page: props in front go above it, later in the page) */
.pr{position:absolute;z-index:2147483647;pointer-events:none}.pr.b{z-index:1}
.ans{position:absolute;left:0;right:0;bottom:0;height:30px;color:#fff;font-weight:900;font-size:15px;line-height:30px;padding-left:12px;z-index:4}
.cap{position:absolute;left:10px;right:8px;top:8px;z-index:5;font-size:20px;line-height:1.2;font-weight:900;color:#fff;text-shadow:0 2px 0 #131a26}
.cap i{font-style:normal;color:#FFC93C;margin-right:6px}
.tiles{display:flex;gap:6px}.tiles b{display:block;width:70px;height:44px;border:2px solid;border-radius:10px;background:#1B2333;font-size:12px;font-weight:900;text-align:center;line-height:30px;overflow:hidden}
.tiles i{display:block;height:9px}
.foot{margin:20px 34px 34px;color:#AAB6C8;font-size:21px;font-weight:700;line-height:1.4}`;
document.head.append(st);
const hd = document.createElement('div');
hd.className = 'hd';
hd.innerHTML = `<h1>The moments: key poses</h1><p>Today's character, drawn by the phone's own player (turns included). Not every moment is a jump; each one tells one small story. Green tag = my pick, dashed = idea B for the weak ones.</p>`;
document.body.append(hd);
const actors: StageActor[] = [];
const mk = (cell: HTMLElement, k: Partial<Key>, pose: string | undefined, fig: number, cls = '', w = AW) => {
  const f = normalize({ ...DEFAULT, ...FIGS[fig] } as Fig);
  const a = stageActor('bench-actor', encode(f))!;
  a.el.style.cssText = `width:${w}px`;
  if (cls) a.el.classList.add(cls);
  cell.append(a.el);
  HOLDS.push({ k, pose });
  (a as unknown as { _i: number })._i = HOLDS.length - 1;
  actors.push(a);
};
const only = new URLSearchParams(location.search).get('row');
for (const r of ROWS) {
  if (only && !r.name.toLowerCase().startsWith(only)) continue;
  const row = document.createElement('div');
  row.className = `row${r.tag === 'alt' ? ' alt' : ''}`;
  row.innerHTML = `<div class="rh"><b>${r.name}</b>${r.tag ? `<span class="tag ${r.tag}">${r.tag === 'pick' ? 'my pick' : 'idea B'}</span>` : ''}<span>${r.len}</span></div><div class="story">${r.story}</div>`;
  const ps = document.createElement('div'); ps.className = 'panels'; row.append(ps);
  r.panels.forEach((p, i) => {
    const cell = document.createElement('div'); cell.className = 'cell';
    cell.innerHTML = `<div class="cap"><i>${p.t === 'or' ? 'or' : `${r.tag === 'alt' ? '' : i + 1 + ' · '}${p.t} s`}</i>${p.cap}</div>${p.prop ?? ''}`;
    if (p.duo) { mk(cell, p.k, p.pose, 0, 'duo', 140); mk(cell, p.duo, undefined, 1, 'duo2', 140); } else {
      mk(cell, p.k, p.pose, p.fig ?? 0);
      for (const e of cell.querySelectorAll<HTMLElement>('.pr:not(.tiles)')) {
        const x = parseFloat(e.style.left), y = parseFloat(e.style.top), w = parseFloat(e.style.width);
        e.style.left = `${AX + (x - AX) * SC}px`; e.style.top = `${AY + (y - 346) * SC}px`; if (w) e.style.width = `${w * SC}px`;
      }
      for (const e of cell.querySelectorAll<HTMLElement>('.pr.tiles')) e.style.top = `${parseFloat(e.style.top) + CH - 380}px`;
    }
    if (p.lift) (cell.querySelector('.fg-actor') as HTMLElement).style.bottom = `${34 + p.lift}px`;
    ps.append(cell);
  });
  document.body.append(row);
}
const foot = document.createElement('div');
foot.className = 'foot';
foot.textContent = 'Same rules as 5 in a row: Duolingo-style timing (real jumps, never standing in the air), turns only where a person would turn, calm faces after a mistake, haptics only, no sound, Arabic never moves, 60 fps at 6x / 12x / lite, still pictures with Reduce Motion.';
document.body.append(foot);

requestAnimationFrame(() => requestAnimationFrame(() => actors.forEach((a) => a.show())));
const W = window as unknown as Record<string, unknown>;
W.__ready = async () => {
  for (let i = 0; i < 100; i++) { await new Promise((r) => setTimeout(r, 100)); await Promise.all(pend); if ([...figures.values()].every((f) => f.ready())) break; }
  await new Promise((r) => setTimeout(r, 300)); await Promise.all(pend);
};
W.__warm = () => Promise.all(actors.map((a) => a.warmMove('sbhold', 0, (a as unknown as { _i: number })._i, true, 0)));
W.__hold = () => Promise.all(actors.map((a) => a.move('sbhold', 0, (a as unknown as { _i: number })._i, 0)));
W.__n = () => actors.length;
