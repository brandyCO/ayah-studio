// The badge share card (Duolingo lets you share an achievement; ours, 2026-12-24): a 1080×1350 picture (4:5 post /
// status size) of a badge the user earned, shared with the app link (their friend invite link when signed in). The
// badge large in a sky of its own metal, the user's character cheering beside it (the badge alone without one), its
// name, what it took and the day it was earned. Only what the app counted; no Quran text, no face but their own.
import { fe } from '../i18n/front';
import { locale, t } from '../i18n';
import '../i18n/late';
import { dyt } from '../i18n/daily';
import { badgeGoal, badgeName } from '../i18n/badges';
import type { BadgeDef } from '../data/badges';
import { myFigureCode } from './actor';
import { figureSvg, parse } from './figure';
import { badgePic } from './badge';
import { AWARDS, AWARD_BOX } from './awardSet';
import { img, round, shareImage, storyLink } from './weekStory';

const W = 1080, H = 1350;
// Each tier's sky, from the night above to its metal's glow below.
const SKY: Record<string, [string, string, string]> = {
  bronze: ['#1d1009', '#5a2f17', '#c27a45'], silver: ['#12161d', '#3a4352', '#9eadc2'], gold: ['#1c1203', '#5f3d07', '#e3a92c'],
  platinum: ['#140d2a', '#3f2b78', '#a68be8'], diamond: ['#061226', '#123a78', '#5fb4f0'],
};
/** The family's drawn award (awardSet.ts, the shaped badges with their cast) as a picture, else its medal; [src, w/h]. */
export function awardPic(def: BadgeDef, dark = true): [string, number] {
  const draw = AWARDS[def.fam];
  if (draw) {
    try {
      const el = draw({ step: def.step, earned: true, num: def.need.toLocaleString(locale()), w: AWARD_BOX.w * 4, h: AWARD_BOX.h * 4, dark });
      if (el instanceof SVGSVGElement) {
        if (!el.getAttribute('xmlns')) el.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
        return [`data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(el))}`, AWARD_BOX.w / AWARD_BOX.h];
      }
    } catch { /* the medal below */ }
  }
  return [badgePic(def.tier, def.icon, true), 1];
}
const picImg = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

export async function badgeCanvas(def: BadgeDef, earned?: string): Promise<HTMLCanvasElement> {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d')!;
  g.direction = document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr';
  await document.fonts?.load('900 64px Nunito').catch(() => {});
  const font = (wt: number, px: number) => `${wt} ${px}px Nunito, system-ui, sans-serif`;
  const [a, b, glow] = SKY[def.tier] ?? SKY.gold;
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, a); bg.addColorStop(0.62, b); bg.addColorStop(1, glow);
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  let seed = def.step * 31 + def.fam.length * 7 + 5;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  g.fillStyle = '#fff';
  for (let i = 0; i < 55; i++) { g.globalAlpha = 0.15 + rnd() * 0.55; g.beginPath(); g.arc(rnd() * W, rnd() * 700, 1.2 + rnd() * 2.2, 0, Math.PI * 2); g.fill(); }
  g.globalAlpha = 1;

  g.textAlign = 'center';
  g.fillStyle = 'rgba(255,255,255,.8)'; g.font = font(800, 40);
  g.fillText(fe('ws.brand'), W / 2, 110);
  g.fillStyle = 'rgba(255,255,255,.92)'; g.font = font(900, 44);
  g.fillText(t('bd.new').toUpperCase(), W / 2, 190);

  // The hero: the badge large (slow rays behind it), the character cheering beside it.
  const fig = parse(myFigureCode() ?? '');
  // The art draws lower tiers smaller (they read as lesser in a list); on its own card every badge fills the space.
  const bx = fig ? W / 2 + 150 : W / 2, by = 560, bs = (fig ? 600 : 700) * (AWARDS[def.fam] ? 0.82 : ([1.75, 1.4, 1.12, 1.04, 1][def.step] ?? 1));
  g.save(); g.translate(bx, by); g.fillStyle = 'rgba(255,255,255,.07)';
  for (let i = 0; i < 14; i++) { g.rotate(Math.PI / 7); g.beginPath(); g.moveTo(-24, 0); g.lineTo(24, 0); g.lineTo(80, -620); g.lineTo(-80, -620); g.closePath(); g.fill(); }
  g.restore();
  const halo = g.createRadialGradient(bx, by, 30, bx, by, 380);
  halo.addColorStop(0, 'rgba(255,240,205,.42)'); halo.addColorStop(1, 'rgba(255,240,205,0)');
  g.fillStyle = halo; g.fillRect(bx - 400, by - 400, 800, 800);
  const [src, ar] = awardPic(def);
  const bw = ar < 1 ? bs * ar * 1.1 : bs, bh = ar < 1 ? bs * 1.1 : bs; // a drawn award keeps its taller shape
  g.drawImage(await picImg(src), bx - bw / 2, by - bh / 2, bw, bh);
  if (fig) {
    const s = figureSvg(fig, { still: true, cheer: true }).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="523" ');
    g.drawImage(await img(s), W / 2 - 500, by - 40, 340, 445);
  }
  // The name on a white pill, then what it took and the day.
  g.font = font(900, 54);
  const name = badgeName(def);
  const pw = Math.min(W - 100, g.measureText(name).width + 96);
  g.fillStyle = 'rgba(0,0,0,.22)'; round(g, (W - pw) / 2, 1010, pw, 100, 50); g.fill();
  g.fillStyle = '#fff'; round(g, (W - pw) / 2, 1000, pw, 100, 50); g.fill();
  g.fillStyle = b; g.fillText(name, W / 2, 1068, pw - 60);
  g.fillStyle = 'rgba(255,255,255,.95)'; g.font = font(800, 40);
  g.fillText(badgeGoal(def), W / 2, 1170, W - 140);
  if (earned) {
    const [y, m, d] = earned.split('-').map(Number);
    g.fillStyle = 'rgba(255,255,255,.75)'; g.font = font(700, 32);
    g.fillText(new Intl.DateTimeFormat(locale(), { dateStyle: 'long' }).format(new Date(y, m - 1, d)), W / 2, 1222, W - 140);
  }
  g.fillStyle = '#fff'; g.font = font(900, 44);
  g.fillText(fe('ws.cta'), W / 2, 1300, W - 120);
  return c;
}

/** Shares the card (the share sheet, Web Share with files, else a download and the text copied). */
export async function shareBadge(def: BadgeDef, earned?: string) {
  const [c, link] = await Promise.all([badgeCanvas(def, earned), storyLink()]);
  await shareImage(c, `monaya-badge-${def.id}.png`, dyt('dy.share'), `${badgeName(def)} · ${fe('ws.cta')} ${link}`);
}
