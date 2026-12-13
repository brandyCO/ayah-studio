// My year with the Quran (2026-12-01, the plan's "yearly recap card at Eid al-Fitr"): on the three days of Eid al-Fitr,
// a 9:16 story card of the year from last Eid to this one (or from the first day with the app, if later) — the user's
// character cheering under Eid pennants and lanterns, and up to six of the year's biggest numbers. Only what the app
// counted itself (all devices combined), never a 0, no Quran text. Inside the story safe area (y 250–1650 of 1920).
// Me shows "Your year is ready" once a year (`yearStorySeen` = the Hijri year).
import { addDays, allDays } from '../data/journey';
import { dayTotals } from '../data/rankDay';
import { hijriDate } from '../data/hijri';
import { seasonNow } from '../data/wardrobe';
import { firstDay } from '../data/years';
import { fe, type FrontKey } from '../i18n/front';
import { locale, t } from '../i18n';
import '../i18n/late'; // the English strings outside the first page
import { myFigureCode } from './actor';
import { figureSvg, parse } from './figure';
import { img, round, shareImage, storyLink } from './weekStory';
import { toast } from './dom';

const W = 1080, H = 1920;
const keyOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/** A date range in the reader's language (formatRange keeps right-to-left languages in order). */
export const range = (f: Intl.DateTimeFormat, a: Date, b: Date) => { try { return f.formatRange(a, b); } catch { return `${f.format(a)} – ${f.format(b)}`; } };
const parseKey = (k: string) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };

/** The year to show: from last 1 Shawwal (or the first day with the app) to the last day of this Ramadan; null outside 1–3 Shawwal. */
export function eidYear(now = new Date()): { from: string; to: string; year: number } | null {
  const h = hijriDate(now);
  if (!h || h.month !== 10 || h.day > 3) return null;
  const eid = addDays(keyOf(now), -(h.day - 1));
  let prev: string | null = null;
  for (let back = 352; back <= 357 && !prev; back++) {
    const k = addDays(eid, -back), x = hijriDate(parseKey(k));
    if (x && x.month === 10 && x.day === 1) prev = k;
  }
  if (!prev) return null;
  const f = firstDay();
  const first = f === null ? prev : keyOf(new Date(f));
  return { from: first > prev ? first : prev, to: addDays(eid, -1), year: h.year };
}

export interface YearTot { pages: number; listen: number; surahs: number; juz: number; lessons: number; memorised: number; adhkar: number; dhikr: number; lit: number }
export function yearTotals(from: string, to: string): YearTot {
  const tot: YearTot = { pages: 0, listen: 0, surahs: 0, juz: 0, lessons: 0, memorised: 0, adhkar: 0, dhikr: 0, lit: 0 };
  const days = allDays();
  for (let k = from; k <= to; k = addDays(k, 1)) {
    const d = dayTotals(k), r = days[k];
    tot.pages += d.pages; tot.listen += d.listen; tot.surahs += d.surahs; tot.lessons += d.lessons; tot.adhkar += d.adhkar; tot.dhikr += d.dhikr;
    tot.juz += r?.j?.length ?? 0; tot.memorised += r?.m ?? 0; tot.lit += r?.f ? 1 : 0;
  }
  return tot;
}
const any = (t: YearTot) => t.pages + t.listen + t.surahs + t.lessons + t.adhkar + t.dhikr + t.lit > 0;

/** Me's card: on 1–3 Shawwal, when the year had something in it and at least two weeks, until shared or closed. */
export function yearDue(now = new Date()): boolean {
  if (seasonNow(now) !== 'fitr') return false;
  const y = eidYear(now);
  if (!y || addDays(y.from, 14) > y.to || !any(yearTotals(y.from, y.to))) return false;
  try { return localStorage.getItem('yearStorySeen') !== String(y.year); } catch { return false; }
}
export const yearSeen = () => { const y = eidYear(); try { if (y) localStorage.setItem('yearStorySeen', String(y.year)); } catch { /* ignore */ } };

/** Pennants on a sagging string from x0 to x1. */
function pennants(g: CanvasRenderingContext2D, x0: number, x1: number, y: number, sag: number, n: number, cols: string[]) {
  const at = (u: number) => [x0 + (x1 - x0) * u, y + sag * 4 * u * (1 - u)] as const;
  g.strokeStyle = 'rgba(255,240,210,.7)'; g.lineWidth = 4;
  g.beginPath();
  for (let i = 0; i <= 40; i++) { const [x, yy] = at(i / 40); if (i) g.lineTo(x, yy); else g.moveTo(x, yy); }
  g.stroke();
  for (let i = 0; i < n; i++) {
    const [ax, ay] = at((i + 0.15) / n), [bx, by] = at((i + 0.85) / n);
    const mx = (ax + bx) / 2, my = (ay + by) / 2 + 74;
    g.fillStyle = cols[i % cols.length];
    g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.lineTo(mx, my); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,.28)';
    g.beginPath(); g.moveTo(ax, ay); g.lineTo((ax + bx) / 2, (ay + by) / 2); g.lineTo(mx, my); g.closePath(); g.fill();
  }
}
/** A hanging brass lantern with its glow. */
function lantern(g: CanvasRenderingContext2D, x: number, top: number, y: number, k: number) {
  const glow = g.createRadialGradient(x, y + 40 * k, 8, x, y + 40 * k, 150 * k);
  glow.addColorStop(0, 'rgba(255,214,130,.55)'); glow.addColorStop(1, 'rgba(255,214,130,0)');
  g.fillStyle = glow; g.fillRect(x - 160 * k, y - 120 * k, 320 * k, 320 * k);
  g.strokeStyle = '#d9b468'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(x, top); g.lineTo(x, y); g.stroke();
  g.save(); g.translate(x, y); g.scale(k, k);
  g.fillStyle = '#d9a640';
  g.beginPath(); g.moveTo(-14, 0); g.lineTo(14, 0); g.lineTo(26, 18); g.lineTo(-26, 18); g.closePath(); g.fill();
  g.fillStyle = '#ffe6a0'; g.strokeStyle = '#d9a640'; g.lineWidth = 5;
  g.beginPath(); g.moveTo(-24, 18); g.lineTo(24, 18); g.lineTo(18, 82); g.lineTo(-18, 82); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#fff6d2'; g.beginPath(); g.ellipse(0, 50, 9, 14, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#d9a640';
  g.beginPath(); g.moveTo(-18, 82); g.lineTo(18, 82); g.lineTo(9, 96); g.lineTo(-9, 96); g.closePath(); g.fill();
  g.restore();
}
function crescent(g: CanvasRenderingContext2D, x: number, y: number, r: number) {
  const halo = g.createRadialGradient(x, y, r * 0.5, x, y, r * 2.8);
  halo.addColorStop(0, 'rgba(255,230,170,.45)'); halo.addColorStop(1, 'rgba(255,230,170,0)');
  g.fillStyle = halo; g.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
  g.save(); g.fillStyle = '#ffe9b0';
  g.beginPath(); g.rect(0, 0, W, H); g.arc(x + r * 0.48, y - r * 0.36, r * 0.88, 0, Math.PI * 2); g.clip('evenodd');
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.restore();
  // A small five-pointed star inside the crescent's opening.
  g.save(); g.translate(x + r * 0.62, y - r * 0.12); g.fillStyle = '#ffe9b0'; g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.12 : r * 0.28; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  g.closePath(); g.fill(); g.restore();
}

/** `over`: totals to draw instead of the journey's (previews). */
export async function yearCanvas(now = new Date(), over?: YearTot): Promise<HTMLCanvasElement> {
  const y = eidYear(now);
  if (!y) throw new Error('not Eid');
  const tot = over ?? yearTotals(y.from, y.to);
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d')!;
  g.direction = document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr';
  await document.fonts?.load('900 64px Nunito').catch(() => {});
  const font = (wt: number, px: number) => `${wt} ${px}px Nunito, system-ui, sans-serif`;
  // The night of Eid: deep blue above, emerald, a warm gold glow low down.
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#0d1736'); bg.addColorStop(0.4, '#123f4f'); bg.addColorStop(0.75, '#1e6a5c'); bg.addColorStop(1, '#e7b25c');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  g.fillStyle = '#fff';
  for (let i = 0; i < 80; i++) { g.globalAlpha = 0.2 + rnd() * 0.6; g.beginPath(); g.arc(rnd() * W, rnd() * 1000, 1.3 + rnd() * 2.4, 0, Math.PI * 2); g.fill(); }
  g.globalAlpha = 1;
  const cols = ['#ff6b6b', '#ffd25e', '#4cd4b0', '#a08bff', '#ff9f43', '#5ec8ff'];
  pennants(g, -20, W + 20, 70, 90, 11, cols);
  pennants(g, -20, W + 20, 30, 40, 9, cols.slice(3).concat(cols.slice(0, 3)));

  g.textAlign = 'center';
  g.fillStyle = '#ffd98a'; g.font = font(900, 44);
  g.fillText(t('ram.eid'), W / 2, 300);
  g.fillStyle = '#fff'; g.font = font(900, 76);
  g.fillText(fe('yr.title'), W / 2, 392);
  const fmt = new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short', year: 'numeric' });
  g.fillStyle = 'rgba(255,255,255,.72)'; g.font = font(700, 34);
  g.fillText(range(fmt, parseKey(y.from), parseKey(y.to)), W / 2, 448);

  // The hero: the character cheering between two lanterns under the crescent; the crescent alone without one.
  lantern(g, 74, 0, 560, 1.15);
  lantern(g, 1006, 0, 620, 1);
  const glow = g.createRadialGradient(W / 2, 760, 30, W / 2, 760, 420);
  glow.addColorStop(0, 'rgba(255,236,190,.5)'); glow.addColorStop(1, 'rgba(255,236,190,0)');
  g.fillStyle = glow; g.fillRect(0, 340, W, 840);
  const fig = parse(myFigureCode() ?? '');
  if (fig) {
    crescent(g, 820, 520, 46);
    const s = figureSvg(fig, { still: true, cheer: true }).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="420" height="549" ');
    g.drawImage(await img(s), W / 2 - 210, 480, 420, 549);
  } else crescent(g, W / 2, 760, 150);

  // Up to six tiles, the year's biggest things; never a 0.
  const hours = Math.round(tot.listen / 3600);
  const listen: [number, FrontKey] = hours >= 1 ? [hours, 'yr.hours'] : [Math.floor(tot.listen / 60), 'ws.listen'];
  const tiles = ([[tot.pages, 'ws.pages', '#12a594'], [listen[0], listen[1], '#2f7fd6'], [tot.lit, 'yr.days', '#e8590c'],
    [tot.surahs, 'ws.surahs', '#0b8a7a'], [tot.juz, 'yr.juz', '#b7791f'], [tot.memorised, 'yr.memorised', '#4caf2a'],
    [tot.lessons, 'ws.lessons', '#4caf2a'], [tot.adhkar, 'ws.adhkar', '#6c5ce7'], [tot.dhikr, 'ws.dhikr', '#ff6b4a']] as [number, FrontKey, string][])
    .filter(([v]) => v > 0).slice(0, 6);
  const tw = 450, th = 150, gap = 24, y0 = 1060;
  tiles.forEach(([n, key, col], i) => {
    const r = Math.floor(i / 2), inRow = Math.min(2, tiles.length - r * 2), ci = i % 2;
    const x = (W - (tw * inRow + gap * (inRow - 1))) / 2 + ci * (tw + gap), yy = y0 + r * (th + gap);
    g.fillStyle = 'rgba(0,0,0,.2)'; round(g, x, yy + 10, tw, th, 38); g.fill();
    g.fillStyle = '#fff'; round(g, x, yy, tw, th, 38); g.fill();
    g.fillStyle = col; g.font = font(900, 72); g.fillText(n.toLocaleString(locale()), x + tw / 2, yy + 82);
    g.fillStyle = '#55546a'; g.font = font(800, 31); g.fillText(fe(key), x + tw / 2, yy + 126);
  });
  const rows = Math.ceil(tiles.length / 2);
  g.fillStyle = '#fff'; g.font = font(900, 44);
  g.fillText(fe('ws.cta'), W / 2, Math.min(1630, y0 + rows * (th + gap) + 70));
  return c;
}

/** Shares the year's card (and marks this Eid's card seen). */
export async function shareYear() {
  try {
    const c = await yearCanvas();
    const text = `${fe('yr.text')} ${await storyLink()}`;
    yearSeen();
    await shareImage(c, `ayah-studio-my-year-${eidYear()?.year ?? ''}.png`, fe('yr.share'), text);
  } catch (e) { toast((e as Error).message); }
}
