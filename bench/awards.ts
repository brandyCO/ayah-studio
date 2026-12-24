// Award badges bench: the app's drawings (src/ui/awardArt.ts) on an Achievements page. Column A = the user's own character
// (the first sketch), B = the cast (Marwan's pick 24 Dec 11:14Z). ?only=streak,pages  ?big=1  ?who=woman|boy|girl  ?light=1
import { AWARD_FAMS as FAMS, badgeSvg, crescent, type Fam } from '../src/ui/awardArt';
import type { Fig } from '../src/ui/figure';

const q = new URLSearchParams(location.search);
const BODY = { man: {}, woman: { body: 1, head: 4, headC: 6, outfit: 3, outC: 8, skin: 1 }, boy: { body: 2, head: 1, headC: 0, outfit: 0, outC: 7, skin: 3 }, girl: { body: 3, head: 4, headC: 3, outfit: 3, outC: 9, skin: 4 } } as Record<string, Partial<Fig>>;
const WHO = BODY[q.get('who') ?? 'man'] ?? {};
const DARK = !q.get('light');
if (!DARK) document.documentElement.style.cssText = 'background:#fff;color:#3C3C3C';
function badge(F: Fam, step: number, earned = true, w = 112, cast = false, num: string | null = earned ? F.tiers[step] : null): string {
  return badgeSvg(F, { step, earned, num, w, dark: DARK, who: cast ? undefined : WHO });
}
// ------------------------------------------------------------------------------------------------ personal records
function recEmblem(k: string, n: string): string {
  const num = (y: number, c: string, fs = 34) => `<text x="60" y="${y}" text-anchor="middle" font-family="Nunito" font-weight="1000" font-size="${fs}" fill="#fff" stroke="${c}" stroke-width="7" stroke-linejoin="round" paint-order="stroke">${n}</text>`;
  if (k === 'streak') return `<g transform="translate(60 54) scale(1.5)"><path d="M0,-34 C14,-18 30,-8 28,10 C26,28 12,34 0,34 C-12,34 -26,28 -28,10 C-30,-6 -16,-12 -10,-28 C-6,-18 -2,-14 0,-34Z" fill="#C94A12" transform="translate(0 3)"/><path d="M0,-34 C14,-18 30,-8 28,10 C26,28 12,34 0,34 C-12,34 -26,28 -28,10 C-30,-6 -16,-12 -10,-28 C-6,-18 -2,-14 0,-34Z" fill="#FF9D2E"/><path d="M0,-34 C14,-18 30,-8 28,10 C26,28 12,34 0,34Z" fill="#F2701E"/><path d="M0,-6 C8,2 16,10 14,20 C12,28 4,30 0,30 C-4,30 -12,28 -14,20 C-16,10 -6,4 0,-6Z" fill="#FFE38A"/></g>${num(98, '#B23A0E')}`;
  if (k === 'perfect') return `<g transform="translate(60 54)"><path d="M0,-46 L13,-16 46,-14 20,8 28,40 0,22 -28,40 -20,8 -46,-14 -13,-16Z" fill="#B87300" transform="translate(0 4)"/><path d="M0,-46 L13,-16 46,-14 20,8 28,40 0,22 -28,40 -20,8 -46,-14 -13,-16Z" fill="#FFC800"/><path d="M0,-46 L13,-16 46,-14 20,8 0,0Z" fill="#FFE680"/><path d="M0,0 L20,8 28,40 0,22Z" fill="#EE9F00"/></g>${num(98, '#946000')}`;
  if (k === 'xp') return `<g transform="translate(60 52)"><rect x="-38" y="-38" width="76" height="76" rx="20" fill="#4E32B8" transform="translate(0 4) rotate(45)"/><rect x="-38" y="-38" width="76" height="76" rx="20" fill="#7C5CFA" transform="rotate(45)"/><path d="M-22,6 L0,-16 22,6" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-22,22 L0,0 22,22" stroke="#D9CFFF" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>${num(100, '#3B2596')}`;
  return `<g transform="translate(60 52)"><path d="M-36,-38 L36,-38 36,6 Q36,30 0,46 Q-36,30 -36,6Z" fill="#1E7A58" transform="translate(0 4)"/><path d="M-36,-38 L36,-38 36,6 Q36,30 0,46 Q-36,30 -36,6Z" fill="#2CC48E"/><path d="M-36,-38 L0,-38 0,46 Q-36,30 -36,6Z" fill="#5FE0B0"/>${crescent(-2, -4, 18, '#FFF3B0')}</g>${num(100, '#13563D')}`;
}
const RECS = [['streak', '150', 'Longest streak', 'Nov 13', '#5A2A16'], ['perfect', '86', 'Perfect lessons', 'Dec 20', '#4D3A0A'], ['xp', '629', 'Most XP', 'Dec 19', '#2B2160'], ['league', '#1', 'Highest league', 'Dec 12', '#123F30']];
const recRow = () => `<div class="recs">${RECS.map(([k, n, t, d, bg]) => `<div class="rec" style="background:${bg}"><svg viewBox="0 0 120 112" width="96" height="90">${recEmblem(k, n)}</svg><b>${t}</b><i>${d}</i></div>`).join('')}</div>`;

// ------------------------------------------------------------------------------------------------ the page
const g = document.getElementById('g')!;
const only = q.get('only')?.split(',');
const fams = only ? FAMS.filter((f) => only.includes(f.id)) : FAMS;
// each family shown at a tier, as a real account would hold them
const SHOW: Record<string, number> = { streak: 2, pages: 1, surahs: 0, juz: 1, kahf: 2, listen: 1, lessons: 3, memo: 1, trees: 0, water: 1, strong: 0, dhikr: 2,
  adhkar: 1, lanterns: 2, nights: 1, fullday: 4, goals: 1, weeks: 0, league: 2, top3: 1, wins: 0, reels: 1, shares: 2 };
if (q.get('review')) {
  // Every family at the sizes the app shows them: 100 px on Achievements, 36 px in Stats and claim rows.
  g.className = 'rev';
  g.innerHTML = `<div style="display:grid;grid-template-columns:repeat(8,128px);gap:10px 6px">${fams.map((f) => `<div style="text-align:center">${badge(f, SHOW[f.id] ?? 0, true, 100, true)}
    <div style="display:flex;justify-content:center;gap:6px;margin:2px 0">${badge(f, SHOW[f.id] ?? 0, true, 31, true)}${badge(f, SHOW[f.id] ?? 0, false, 31, true, null)}</div><b style="font:700 12px system-ui">${f.name}</b></div>`).join('')}</div>`;
} else if (q.get('big')) {
  g.className = 'big';
  g.innerHTML = fams.map((f) => `<div class="aw">${badge(f, SHOW[f.id] ?? 0, true, 360, !!q.get('cast'))}<b>${f.name}</b></div>`).join('');
} else {
  g.className = 'all';
  const col = (cast: boolean, title: string, sub: string) => `<div class="ph"><h2>${title}<small>${sub}</small></h2>
    <div class="grid">${fams.map((f) => `<div class="aw">${badge(f, SHOW[f.id] ?? 0, true, 112, cast)}<b>${f.name}</b><i>${(SHOW[f.id] ?? 0) + 1} of 5</i></div>`).join('')}</div></div>`;
  g.innerHTML = `<div class="top"><i>‹</i>Achievements</div><h2>Personal records</h2>${recRow()}
  <div class="cols">${col(false, 'A · Your own character', 'Every badge played by you, in what you wear')}${col(true, 'B · A cast of people', 'Different people play each badge, like Duolingo')}</div>
  <div class="cols"><div class="ph"><h2>Not won yet<small>The outline in grey, the scene as a silhouette</small></h2>
  <div class="grid">${['weeks', 'wins', 'strong'].map((id) => FAMS.find((f) => f.id === id)!).map((f) => `<div class="aw lk">${badge(f, 0, false)}<b>${f.name}</b><i>0 of 5</i></div>`).join('')}</div>
  <h2>In claim rows and Stats</h2>
  <div class="sm">${[36, 48, 56].map((sz) => `<div><div class="sq" style="width:${sz + 8}px;height:${sz + 8}px">${badge(FAMS[0], 2, true, Math.round(sz / 1.15))}</div><span>${sz} px</span></div>`).join('')}
    ${[36, 48, 56].map((sz) => `<div><div class="sq" style="width:${sz + 8}px;height:${sz + 8}px">${badge(FAMS[11], 2, true, Math.round(sz / 1.15), true)}</div><span>${sz} px</span></div>`).join('')}</div></div>
  <div class="ph"><h2>One family, five tiers<small>Bronze · Silver studs · Gold gems + olive branches · Platinum · Diamond crystal edge</small></h2>
  <div class="grid">${[0, 1, 2, 3, 4].map((t) => `<div class="aw">${badge(FAMS[0], t, true, 112, true)}<b>${['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond'][t]}</b><i>${FAMS[0].tiers[t]} days</i></div>`).join('')}</div></div></div>`;
}
document.fonts.ready.then(() => { (window as unknown as { __ready: boolean }).__ready = true; });
