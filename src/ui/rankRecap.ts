// Week recap card (owner request 2026-11-09; shown from the player's Friday Maghrib, when their week ends; redrawn for the
// Ranks selling design 2026-12-24): last week's league as a picture to share — the league's colours, the five leagues,
// the character on the step of its place, the XP and this device's own pages and listening. Drawn on a canvas (1080×1350,
// a 4:5 post / status size), shared as a PNG (Android share sheet, Web Share with files, else a download).
// No Quran text and no faces on it; only numbers the app checked itself.
import { rt, type RankKey } from '../i18n/ranks';
import { isNative, shareFile } from '../native';
import { lastWeekLocal, tierOf, type Status } from '../together/ranks';
import { tierEmblem } from './rankMoment';
import { toast } from './dom';
import { myFigureCode } from './actor';
import { figureSvg, parse } from './figure';
import { lampOf } from '../data/shop';
import { streak } from '../data/journey';
import { lang } from '../i18n';

const W = 1080, H = 1350;
/** The separator between two phrases (native screens' SEP(): an Arabic comma in Arabic-script languages, never a middle dot). */
const SEP = () => (['ar', 'ur', 'fa', 'ps', 'ckb'].includes(lang()) ? '، ' : ' · ');
const tierName = (n: number) => rt(`rk.tier.${tierOf(n)}` as RankKey);
const num = (n: number) => n.toLocaleString();

function svgImage(svg: SVGSVGElement, size: number): Promise<HTMLImageElement> {
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
  return new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
}

/** What the card shows: last week's league and place, and the league the player is in now. */
export interface WeekCard { tier: number; tierNow: number; place: number; size: number; score: number; weekStart: string }

/** The league colours of the Ranks hero (ranks.css `.rk-hero.t0…t4`), so the card looks like the board it came from. */
const HERO = ['#c8693a', '#4f55c9', '#12a594', '#c0507a', '#e9a514'];
/** The podium steps (native ranks.ts STEP): gold, silver, bronze; their numbers. */
const STEP = [['#ffe08a', '#e0a526', '#5a3e00'], ['#eef2f7', '#a9b6c6', '#3d4757'], ['#f3c39a', '#c07a45', '#5b2e10']];
const mixC = (a: string, b: string, k: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const x = p(a), y = p(b);
  return `rgb(${x.map((v, i) => Math.round(v * k + y[i] * (1 - k))).join(',')})`;
};

/** The card for last week (Ranks selling design): the league's own colours and rays, the five leagues with this one lit,
 *  the player's character in their whole look standing on the step of their place, the numbers the app checked. */
export async function recapCanvas(d: WeekCard): Promise<HTMLCanvasElement> {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d')!;
  g.direction = document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr';
  await document.fonts?.load('900 64px Nunito').catch(() => {});
  const t = Math.max(0, Math.min(4, d.tierNow)), tc = HERO[t];
  // The hero's sky: light at the top, the league colour, deep at the edges; slow rays from behind the character.
  const bg = g.createRadialGradient(W / 2, 0, 40, W / 2, 0, H * 1.05);
  bg.addColorStop(0, mixC(tc, '#ffffff', 0.85)); bg.addColorStop(0.55, mixC(tc, '#10241d', 0.7)); bg.addColorStop(1, mixC(tc, '#07130f', 0.35));
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.save();
  g.translate(W / 2, 520);
  g.fillStyle = 'rgba(255,255,255,.13)';
  for (let i = 0; i < 20; i++) { g.rotate(Math.PI * 2 / 20); g.beginPath(); g.moveTo(0, 0); g.lineTo(-90, -1400); g.lineTo(90, -1400); g.closePath(); g.fill(); }
  g.restore();
  const glow = g.createRadialGradient(W / 2, 520, 30, W / 2, 520, 440);
  glow.addColorStop(0, 'rgba(255,255,255,.35)'); glow.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = glow; g.fillRect(0, 0, W, H);

  const font = (w: number, px: number) => `${w} ${px}px Nunito, system-ui, sans-serif`;
  const shadowed = (f: () => void) => { g.save(); g.shadowColor = 'rgba(0,0,0,.28)'; g.shadowBlur = 10; g.shadowOffsetY = 3; f(); g.restore(); };
  g.textAlign = 'center';
  g.fillStyle = 'rgba(255,255,255,.9)';
  g.font = font(800, 36);
  g.fillText('Monaya', W / 2, 74);
  shadowed(() => { g.fillStyle = '#fff'; g.font = font(900, 60); g.fillText(rt('rk.recapTitle'), W / 2, 146); });

  // The five leagues in the order of the journey (the board's ladder): those passed with a tick, this one large.
  const ems = await Promise.all([0, 1, 2, 3, 4].map((n) => svgImage(tierEmblem(n), n === t ? 96 : 56)));
  const ws = ems.map((_, n) => (n === t ? 96 : 56)), gap = 26;
  // Right to left in Arabic-script languages, like the board's ladder.
  const rtl = g.direction === 'rtl';
  let lx = (W - ws.reduce((a, b) => a + b, 0) - gap * 4) / 2;
  (rtl ? [...ems.keys()].reverse() : [...ems.keys()]).forEach((n) => {
    const im = ems[n];
    const s = ws[n], y = 276 - s;
    g.save();
    if (n > t) { g.globalAlpha = 0.5; g.filter = 'grayscale(1) brightness(.8)'; }
    g.drawImage(im, lx, y, s, s);
    g.restore();
    if (n < t) {
      g.fillStyle = '#1f9d55'; g.strokeStyle = '#fff'; g.lineWidth = 4;
      g.beginPath(); g.arc(lx + s - 6, y + s - 6, 15, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = '#fff'; g.font = font(900, 18); g.fillText('✓', lx + s - 6, y + s);
    }
    lx += s + gap;
  });

  // The character standing on the step of their place (gold / silver / bronze for the top 3, else white).
  const fig = parse(myFigureCode() ?? '');
  const stepY = 708, stepW = 360, stepH = 130, sx = (W - stepW) / 2;
  const [s1, s2, sn] = d.place <= 3 ? STEP[d.place - 1] : ['#ffffff', mixC(tc, '#ffffff', 0.45), mixC(tc, '#000000', 0.55)];
  if (fig) {
    const svg = figureSvg(fig, { still: true, cheer: true }).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="340" height="446" ');
    const im = await new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`; });
    g.drawImage(im, (W - 340) / 2, stepY - 426, 340, 446);
  } else {
    const em = await svgImage(tierEmblem(t), 300);
    g.drawImage(em, (W - 300) / 2, stepY - 330, 300, 300);
  }
  g.fillStyle = 'rgba(0,0,0,.22)';
  round(g, sx, stepY + 12, stepW, stepH, 28); g.fill();
  const sg = g.createLinearGradient(0, stepY, 0, stepY + stepH);
  sg.addColorStop(0, s1); sg.addColorStop(1, s2);
  g.fillStyle = sg;
  round(g, sx, stepY, stepW, stepH, 28); g.fill();
  g.fillStyle = 'rgba(255,255,255,.55)';
  round(g, sx + 18, stepY + 10, stepW - 36, 10, 5); g.fill();
  g.fillStyle = sn;
  g.font = font(900, 96);
  g.fillText(`#${d.place}`, W / 2, stepY + 100);

  shadowed(() => {
    g.fillStyle = '#fff';
    g.font = font(800, 42);
    g.fillText(rt('rk.recapOf', { n: d.size, tier: tierName(d.tier) }), W / 2, stepY + stepH + 64);
  });
  const up = d.tierNow > d.tier;
  const moved = up ? rt('rk.recapUp', { tier: tierName(d.tierNow) }) : d.tierNow < d.tier ? rt('rk.recapFresh', { tier: tierName(d.tierNow) }) : rt('rk.recapStay', { tier: tierName(d.tierNow) });
  // Moving up sits in a white pill with a green arrow; otherwise a plain line.
  g.font = font(900, 38);
  const mw = g.measureText(moved).width + (up ? 70 : 0);
  const my = stepY + stepH + 88;
  if (up) {
    g.fillStyle = '#fff';
    round(g, (W - mw - 48) / 2, my, mw + 48, 62, 31); g.fill();
    g.fillStyle = '#1f9d55';
    g.fillText(`▲  ${moved}`, W / 2, my + 45);
  } else {
    g.fillStyle = 'rgba(255,255,255,.92)';
    g.fillText(moved, W / 2, my + 45);
  }

  // Up to three tiles: XP, then this device's pages, minutes and streak where it has them (never a 0).
  const mine = lastWeekLocal(d.weekStart);
  const days = streak().days;
  const tiles = ([[d.score, rt('rk.recapPts'), '#6c5ce7'], [mine.pages, rt('rk.recapPages'), '#12a594'], [mine.listen, rt('rk.recapMin'), '#2f7fd6'], [days, rt('rk.recapStreak'), '#f08a1c']] as [number, string, string][])
    .filter(([v], i) => i === 0 || v > 0).slice(0, 3);
  const tw = 290, tgap = 26, tx0 = (W - (tw * tiles.length + tgap * (tiles.length - 1))) / 2, ty = 1010, th = 136;
  tiles.forEach(([n, label, col], i) => {
    const x = tx0 + i * (tw + tgap);
    g.fillStyle = 'rgba(0,0,0,.2)';
    round(g, x, ty + 8, tw, th, 32); g.fill();
    g.fillStyle = '#fff';
    round(g, x, ty, tw, th, 32); g.fill();
    g.fillStyle = col;
    g.font = font(900, 62);
    g.fillText(num(n), x + tw / 2, ty + 72);
    g.fillStyle = '#5b5a6e';
    g.font = font(800, 28);
    g.fillText(label, x + tw / 2, ty + 112);
  });
  const lamp = lampOf();
  shadowed(() => {
    g.fillStyle = '#fff';
    g.font = font(900, 40);
    g.fillText(rt('rk.recapCta'), W / 2, 1244);
  });
  g.fillStyle = 'rgba(255,255,255,.82)';
  g.font = font(700, 28);
  g.fillText(lamp ? `✦ ${rt(`rk.lamp${lamp}` as RankKey)}${SEP()}${rt('rk.recapNote')}` : rt('rk.recapNote'), W / 2, 1294);
  return c;
}

function round(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

/** Shares the card for last week from the Ranks screen (needs `s.last`). */
export const shareRecap = (s: Status, link: string) => shareWeek({ tier: s.last!.tier, tierNow: s.tier, place: s.last!.place, size: s.last!.size, score: s.last!.score, weekStart: s.weekStart }, link);

/** Shares the card (with a line and the app link): from the Ranks screen and from the moving-up moment. */
export async function shareWeek(d: WeekCard, link: string) {
  try {
    const c = await recapCanvas(d);
    const blob = await new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('no image'))), 'image/png'));
    const name = `monaya-week-${d.weekStart}.png`;
    const text = `${rt('rk.recapText', { place: d.place, tier: tierName(d.tier) })} ${link}`;
    if (isNative()) {
      const { Filesystem, Directory } = await import('@capacitor/filesystem');
      const data = await new Promise<string>((ok) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.readAsDataURL(blob); });
      const { uri } = await Filesystem.writeFile({ directory: Directory.Cache, path: name, data });
      await shareFile(uri, rt('rk.recapShare'), text);
      return;
    }
    const file = new File([blob], name, { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], text }); return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    try { await navigator.clipboard.writeText(text); } catch { /* ignore */ }
    toast(rt('rk.recapSaved'));
  } catch (e) { if ((e as Error).name !== 'AbortError') toast((e as Error).message); }
}
