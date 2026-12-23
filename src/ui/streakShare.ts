// The streak milestone card (owner 2026-12-22, item 35: "a share card after streak milestones, 7, 30, 100, 365 days"):
// the streak moment of those days has a Share button that sends this 1080×1350 picture (a 4:5 post / status size)
// with the app link (the friend invite link when signed in). Our own flame in the theme's colours with the big number,
// the user's character cheering beside it (the flame alone without one), each milestone's own sky — lanterns for 7,
// rising lanterns for 30, the dawn for 100, the dawn and the crescent for 365. Only numbers the app counted itself; no
// Quran text, no faces but the user's own character.
import { fe } from '../i18n/front';
import { locale } from '../i18n';
import '../i18n/late';
import { dyt } from '../i18n/daily';
import { myFigureCode } from './actor';
import { figureSvg, parse } from './figure';
import { drawFire } from './flatFireCore';
import { themeFire } from './flatFire';
import { lanternSvg, MOON_SVG } from './milestone';
import { rewardPalette } from './theme';
import { img, round, shareImage, storyLink } from './weekStory';

const W = 1080, H = 1350;

export async function streakCanvas(days: number): Promise<HTMLCanvasElement> {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d')!;
  g.direction = document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr';
  await document.fonts?.load('900 64px Nunito').catch(() => {});
  const font = (wt: number, px: number) => `${wt} ${px}px Nunito, system-ui, sans-serif`;
  const P = rewardPalette();
  const dawn = days >= 100;
  // The sky: the theme's night, or for 100 and 365 the dawn coming up from below.
  const bg = g.createLinearGradient(0, 0, 0, H);
  if (dawn) { bg.addColorStop(0, '#1d1240'); bg.addColorStop(0.45, '#6b3f8f'); bg.addColorStop(0.75, '#e0708a'); bg.addColorStop(1, '#ffb877'); }
  else { bg.addColorStop(0, `hsl(${P.hue} 50% 9%)`); bg.addColorStop(0.6, `hsl(${P.hue} 45% 17%)`); bg.addColorStop(1, `hsl(${P.hue} 40% 26%)`); }
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  let seed = days * 7 + 3;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  g.fillStyle = '#fff';
  for (let i = 0; i < 60; i++) { g.globalAlpha = 0.18 + rnd() * 0.6; g.beginPath(); g.arc(rnd() * W, rnd() * (dawn ? 520 : 760), 1.3 + rnd() * 2.4, 0, Math.PI * 2); g.fill(); }
  g.globalAlpha = 1;
  if (dawn) {
    // A sun low behind the flame, slow rays round it.
    const cx = W / 2, cy = 1010;
    g.save(); g.translate(cx, cy); g.fillStyle = 'rgba(255,230,170,.16)';
    for (let i = 0; i < 16; i++) { g.rotate(Math.PI / 8); g.beginPath(); g.moveTo(-26, 0); g.lineTo(26, 0); g.lineTo(70, -900); g.lineTo(-70, -900); g.closePath(); g.fill(); }
    g.restore();
    const sun = g.createRadialGradient(cx, cy, 20, cx, cy, 330);
    sun.addColorStop(0, '#fff9e0'); sun.addColorStop(0.35, '#ffd88a'); sun.addColorStop(1, 'rgba(255,190,110,0)');
    g.fillStyle = sun; g.fillRect(cx - 340, cy - 340, 680, 680);
    g.fillStyle = '#2d1b3d';
    g.beginPath(); g.moveTo(0, H); g.lineTo(0, 1120); g.ellipse(W / 2, 1120, W * 0.62, 90, 0, Math.PI, Math.PI * 2); g.lineTo(W, H); g.closePath(); g.fill();
  }
  if (days >= 365) g.drawImage(await img(MOON_SVG), 860, 150, 130, 130);
  // Lanterns: seven in an arc over the flame (7), a dozen rising up the sides (30 and 365).
  const lanterns: [number, number, number][] = [];
  if (days === 7) for (let i = 0; i < 7; i++) { const a = Math.PI * (0.12 + 0.76 * i / 6); lanterns.push([W / 2 - Math.cos(a) * 400, 620 - Math.sin(a) * 300, 1]); }
  else if (days === 30 || days >= 365) for (let i = 0; i < 12; i++) { const side = i % 2 ? 1 : -1; lanterns.push([W / 2 + side * (360 + rnd() * 120), 260 + rnd() * 760, 0.7 + rnd() * 0.5]); }
  for (const [i, [x, y, k]] of lanterns.entries()) {
    const glow = g.createRadialGradient(x, y, 4, x, y, 70 * k);
    glow.addColorStop(0, 'rgba(255,214,120,.5)'); glow.addColorStop(1, 'rgba(255,214,120,0)');
    g.fillStyle = glow; g.fillRect(x - 70 * k, y - 70 * k, 140 * k, 140 * k);
    g.drawImage(await img(lanternSvg(i)), x - 30 * k, y - 45 * k, 60 * k, 90 * k);
  }

  g.textAlign = 'center';
  g.fillStyle = 'rgba(255,255,255,.8)'; g.font = font(800, 40);
  g.fillText(fe('ws.brand'), W / 2, 110);

  // The hero: the flame with the number on it, the character cheering beside it.
  const fig = parse(myFigureCode() ?? '');
  const fx = fig ? W / 2 + 170 : W / 2, fy = 960, k = fig ? 3.6 : 4.4;
  const halo = g.createRadialGradient(fx, fy - 200, 20, fx, fy - 200, 420);
  halo.addColorStop(0, 'rgba(255,236,190,.45)'); halo.addColorStop(1, 'rgba(255,236,190,0)');
  g.fillStyle = halo; g.fillRect(fx - 440, fy - 640, 880, 880);
  g.save(); g.translate(fx, fy); g.scale(k, k);
  drawFire(g, 0, 0, { w: 40, h: 104, lean: 5.5, bump: 31, sq: 1 }, themeFire(), 0);
  g.restore();
  const num = days.toLocaleString(locale());
  g.font = font(900, num.length > 3 ? 120 : 150);
  g.lineWidth = 14; g.lineJoin = 'round'; g.strokeStyle = 'rgba(0,0,0,.16)';
  g.strokeText(num, fx, fy - 80);
  g.fillStyle = '#fff'; g.fillText(num, fx, fy - 80);
  if (fig) {
    const s = figureSvg(fig, { still: true, cheer: true }).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="523" ');
    g.drawImage(await img(s), W / 2 - 470, fy - 470, 380, 497);
  }
  // "day streak" on a white pill under them.
  g.font = font(900, 52);
  const label = fe('ws.streak');
  const pw = Math.min(W - 120, g.measureText(label).width + 90);
  g.fillStyle = 'rgba(0,0,0,.2)'; round(g, (W - pw) / 2, 1062, pw, 96, 48); g.fill();
  g.fillStyle = '#fff'; round(g, (W - pw) / 2, 1052, pw, 96, 48); g.fill();
  g.fillStyle = P.deep; g.fillText(label, W / 2, 1118, pw - 60);

  g.fillStyle = '#fff'; g.font = font(900, 46);
  g.fillText(fe('ws.cta'), W / 2, 1260, W - 120);
  return c;
}

/** Shares the card for `days` (the share sheet, Web Share with files, else a download and the text copied). */
export async function shareStreak(days: number) {
  const [c, link] = await Promise.all([streakCanvas(days), storyLink()]);
  await shareImage(c, `monaya-streak-${days}.png`, dyt('dy.share'), `${days.toLocaleString(locale())} ${fe('ws.streak')} · ${fe('ws.cta')} ${link}`);
}
