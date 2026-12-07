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
  const key = `${s}|${reciter}`;
  const had = cache.get(key);
  if (had) return had;
  try {
    await Promise.all([document.fonts.load('64px UthmanicHafs', ar), document.fonts.load('800 40px Nunito', en)]).catch(() => {});
    const S = 512, c = document.createElement('canvas');
    c.width = c.height = S;
    const g = c.getContext('2d')!;
    const col = surahTheme(s).c;
    const bg = g.createLinearGradient(0, 0, S, S);
    bg.addColorStop(0, shade(col, 0.12));
    bg.addColorStop(0.55, shade(col, -0.35));
    bg.addColorStop(1, shade(col, -0.72));
    g.fillStyle = bg;
    g.fillRect(0, 0, S, S);
    const glow = g.createRadialGradient(S * 0.5, S * 0.36, 10, S * 0.5, S * 0.36, S * 0.62);
    glow.addColorStop(0, 'rgba(255,236,190,.38)');
    glow.addColorStop(1, 'rgba(255,236,190,0)');
    g.fillStyle = glow;
    g.fillRect(0, 0, S, S);
    // The eight-pointed star (two squares), a fine gold line round the name.
    g.save();
    g.translate(S / 2, S * 0.38);
    g.strokeStyle = 'rgba(255,214,120,.55)';
    g.lineWidth = 3;
    for (const r of [0, Math.PI / 4]) { g.save(); g.rotate(r); g.strokeRect(-128, -128, 256, 256); g.restore(); }
    g.strokeStyle = 'rgba(255,214,120,.25)';
    g.lineWidth = 2;
    g.beginPath(); g.arc(0, 0, 112, 0, Math.PI * 2); g.stroke();
    g.restore();
    // The surah's name: Arabic large, fitted inside the star.
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#fff';
    g.shadowColor = 'rgba(0,0,0,.35)';
    g.shadowBlur = 18;
    let z = 92;
    g.font = `${z}px UthmanicHafs, AmiriQuran, serif`;
    while (g.measureText(ar).width > 300 && z > 40) { z -= 4; g.font = `${z}px UthmanicHafs, AmiriQuran, serif`; }
    g.direction = 'rtl';
    g.fillText(ar, S / 2, S * 0.38 + z * 0.12);
    g.direction = 'ltr';
    g.shadowBlur = 0;
    const fit = (text: string, w: number, size: number, weight: number) => {
      let k = size;
      g.font = `${weight} ${k}px Nunito, system-ui, sans-serif`;
      while (g.measureText(text).width > w && k > 16) { k -= 2; g.font = `${weight} ${k}px Nunito, system-ui, sans-serif`; }
    };
    fit(en, 440, 44, 900);
    g.fillText(en, S / 2, S * 0.72);
    g.fillStyle = 'rgba(255,255,255,.78)';
    fit(reciter, 440, 28, 700);
    g.fillText(reciter, S / 2, S * 0.81);
    g.fillStyle = 'rgba(255,214,120,.9)';
    g.font = '800 20px Nunito, system-ui, sans-serif';
    g.fillText('AYAH STUDIO', S / 2, S * 0.93);
    const url = c.toDataURL('image/png');
    if (cache.size > 6) cache.delete(cache.keys().next().value!);
    cache.set(key, url);
    return url;
  } catch {
    return '';
  }
}
