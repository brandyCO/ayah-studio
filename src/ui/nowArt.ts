// The now-playing cover (owner request 2026-12-07: "premium, like Spotify and Anghami"): one square picture per surah
// and reciter, drawn here and handed to the phone's media card (Android notification / lock screen, PlaybackService.java)
// and to the page's Media Session (iPhone lock screen, Control Centre). The surah's own colour as a deep gradient with
// a soft light, an eight-pointed star, the surah's name in Arabic (the bundled Quran font; the name only, never ayah
// text) and in English, the reciter, and the app's name small at the foot.
import { surahTheme } from './surahTheme';

const cache = new Map<string, string>();

function shade(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
  return `rgb(${f(n >> 16 & 255)},${f(n >> 8 & 255)},${f(n & 255)})`;
}

/** A PNG data URL (512 × 512), or '' when the phone cannot draw it. */
export async function nowArt(s: number, ar: string, en: string, reciter: string): Promise<string> {
  const key = `${s}`; // the reciter is the card's second line, not on the cover
  const had = cache.get(key);
  if (had) return had;
  try {
    await Promise.all([document.fonts.load('64px UthmanicHafs', ar), document.fonts.load('800 40px Nunito', en)]).catch(() => {});
    const S = 512, c = document.createElement('canvas');
    c.width = c.height = S;
    const g = c.getContext('2d')!;
    // The brand's violet (owner 2026-12-07: "colorful… the brand colors… so it pops out in the notifications"): Android
    // colours its media card from the cover, so a vivid violet cover gives a violet card. The surah's own colour stays
    // as a thin ring round the star.
    const bg = g.createLinearGradient(0, 0, S, S);
    bg.addColorStop(0, '#7b5cf0');
    bg.addColorStop(0.5, '#5b3fbf');
    bg.addColorStop(1, '#2e1b78');
    g.fillStyle = bg;
    g.fillRect(0, 0, S, S);
    const glow = g.createRadialGradient(S * 0.5, S * 0.4, 8, S * 0.5, S * 0.4, S * 0.6);
    glow.addColorStop(0, 'rgba(255,214,110,.42)');
    glow.addColorStop(0.55, 'rgba(255,200,0,.10)');
    glow.addColorStop(1, 'rgba(255,200,0,0)');
    g.fillStyle = glow;
    g.fillRect(0, 0, S, S);
    // The eight-pointed star (two squares) in gold, the surah's colour as a ring inside it.
    g.save();
    g.translate(S / 2, S * 0.4);
    g.strokeStyle = '#ffc800';
    g.lineWidth = 6;
    g.lineJoin = 'round';
    for (const r of [0, Math.PI / 4]) { g.save(); g.rotate(r); g.strokeRect(-150, -150, 300, 300); g.restore(); }
    g.strokeStyle = shade(surahTheme(s).c, 0.35);
    g.lineWidth = 4;
    g.beginPath(); g.arc(0, 0, 134, 0, Math.PI * 2); g.stroke();
    g.restore();
    // The surah's name: Arabic as large as fits inside the star.
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#fff';
    g.shadowColor = 'rgba(20,8,60,.55)';
    g.shadowBlur = 16;
    let z = 128;
    g.font = `${z}px UthmanicHafs, AmiriQuran, serif`;
    while (g.measureText(ar).width > 250 && z > 48) { z -= 4; g.font = `${z}px UthmanicHafs, AmiriQuran, serif`; }
    g.direction = 'rtl';
    g.fillText(ar, S / 2, S * 0.4 + z * 0.12);
    g.direction = 'ltr';
    const fit = (text: string, w: number, size: number, weight: number) => {
      let k = size;
      g.font = `${weight} ${k}px Nunito, system-ui, sans-serif`;
      while (g.measureText(text).width > w && k > 18) { k -= 2; g.font = `${weight} ${k}px Nunito, system-ui, sans-serif`; }
    };
    fit(en, 460, 52, 900);
    g.fillText(en, S / 2, S * 0.8);
    g.shadowBlur = 0;
    g.fillStyle = '#ffc800';
    g.font = '900 24px Nunito, system-ui, sans-serif';
    g.fillText('AYAMO', S / 2, S * 0.92);
    const url = c.toDataURL('image/png');
    if (cache.size > 6) cache.delete(cache.keys().next().value!);
    cache.set(key, url);
    return url;
  } catch {
    return '';
  }
}
