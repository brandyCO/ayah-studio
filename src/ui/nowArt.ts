// The now-playing cover (owner 2026-12-07: "colored card of player… the brand colors… so it pops out"): handed to the
// phone's media card (Android notification / lock screen, PlaybackService.java) and to the page's Media Session (iPhone
// lock screen, Control Centre). Android 13+ colours the whole card from the cover and lays its own title over it, so the
// cover is a picture with no words: the brand's violet edge to edge, the gold ayah marker with its star, and the user's
// own character (every user has their own, owner rule) in front, head and shoulders, like the app icon. A user without
// a character gets the app icon's own character (public/icon-a-512.png; on Android the same picture is in the app,
// res/drawable-nodpi/media_cover.png, so the card is coloured from its very first frame).

/** The user's character code (actor.ts myFigureCode, without loading the character code here). */
export function myFigureCode(): string | null {
  try { const c = localStorage.getItem('rankFigure'); return c && /^[0-9a-z]{14}(?:[0-9a-z]{8})?$/.test(c) ? c : null; } catch { return null; }
}

const S = 320; // what the card shows (≈ 140 dp on a 3× screen); small to send and to keep in the session
let made: { code: string; url: string } | null = null;

const load = (src: string) => new Promise<HTMLImageElement>((ok, no) => {
  const i = new Image();
  i.onload = () => ok(i);
  i.onerror = no;
  i.src = src;
});
const cap = <T>(p: Promise<T>, ms: number) => Promise.race([p, new Promise<never>((_, no) => setTimeout(() => no(new Error('slow')), ms))]);

/** The eight-pointed marker (two rounded squares, one turned 45°) as one path. */
function marker(g: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  g.beginPath();
  for (const turn of [0, Math.PI / 4]) {
    g.save(); g.translate(cx, cy); g.rotate(turn);
    g.roundRect(-r, -r, 2 * r, 2 * r, r * 0.18);
    g.restore();
  }
}

/** A JPEG data URL of the cover, or '' (the app's own cover stays). `withDefault`: draw the app icon's character
 *  when the user has none (the web and iPhone, which have no bundled cover). */
export async function nowArt(withDefault = true): Promise<string> {
  const code = myFigureCode() ?? '';
  if (made && made.code === code) return made.url;
  if (!code && !withDefault) return '';
  try {
    const c = document.createElement('canvas');
    c.width = c.height = S;
    const g = c.getContext('2d')!;
    if (!code) {
      g.drawImage(await cap(load('icon-a-512.png'), 3000), 0, 0, S, S);
    } else {
      const { figureSvg, parse } = await import('./figure');
      const f = parse(code);
      if (!f) return '';
      const svg = figureSvg(f, { still: true }).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="524" ');
      const fig = await cap(load(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`), 3000);
      // The violet of the app icon, a little light from the top left.
      const bg = g.createLinearGradient(0, 0, S, S);
      bg.addColorStop(0, '#6d4fe0');
      bg.addColorStop(0.55, '#5b3fbf');
      bg.addColorStop(1, '#3f2a96');
      g.fillStyle = bg;
      g.fillRect(0, 0, S, S);
      // The gold marker behind the head, edged in cream, and the small white star above it (as on the icon).
      const cx = S / 2, cy = S * 0.5, r = S * 0.3;
      marker(g, cx, cy, r + S * 0.035); g.fillStyle = '#fff4dc'; g.fill('nonzero');
      marker(g, cx, cy, r); g.fillStyle = '#ffc800'; g.fill('nonzero');
      g.save(); g.translate(cx, S * 0.075); g.fillStyle = '#fff';
      g.beginPath();
      for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4, d = k % 2 ? S * 0.012 : S * 0.045; g.lineTo(Math.sin(a) * d, -Math.cos(a) * d); }
      g.closePath(); g.fill(); g.restore();
      // Head and shoulders, as on the icon: the drawing's box is 200 × 262 and the top of the head sits near y 28, so it
      // is scaled for the head to start a fifth of the way down and the shoulders to reach the foot.
      const k = S / 168;
      g.drawImage(fig, 0, 0, fig.naturalWidth, fig.naturalHeight, cx - 100 * k, S * 0.2 - 28 * k, 200 * k, 262 * k);
    }
    const url = c.toDataURL('image/jpeg', 0.9);
    if (!url.startsWith('data:image/jpeg')) return '';
    made = { code, url };
    return url;
  } catch {
    return '';
  }
}
