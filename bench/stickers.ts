// The Learn path's picture stickers (surahTheme.ts stickerEl): every motif, grey (locked) and in its colour (open),
// on the path's own ground. ?dark=1 night colours; ?size=N sticker size in px; ?unlock=S the unlock moment for surah S.
import '../src/ui/learnPath.css';
import { stickerEl, themeVars } from '../src/ui/surahTheme';
import { initI18n } from '../src/i18n';

const q = new URLSearchParams(location.search);
await initI18n();
const MOTIFS = ['arch', 'dawn', 'peaks', 'storm', 'honey', 'night', 'cave', 'lamp', 'web', 'ornament', 'smoke', 'dunes', 'rooms',
  'wind', 'star', 'moon', 'rows', 'pen', 'stairs', 'stars', 'city', 'sun', 'fig', 'time', 'rope', 'palm', 'dome', 'waves', 'flower',
  'rain', 'lantern', 'g0', 'g1', 'g2', 'g3'];
const HUES = [1, 18, 46, 24, 54, 95, 89, 7, 3, 2, 5, 6];
if (q.get('unlock')) {
  const s = Number(q.get('unlock'));
  void import('../src/ui/sceneUnlock').then((m) => m.sceneUnlock(s, 'Al-Kahf', q.get('m') ?? undefined));
} else {
  if (q.get('dark')) document.documentElement.style.colorScheme = 'dark';
  const size = Number(q.get('size') ?? 96);
  const screen = document.createElement('div');
  screen.className = 'screen lp';
  screen.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(' + (size * 2 + 24) + 'px,1fr));gap:18px;padding:16px';
  MOTIFS.forEach((m, i) => {
    const cell = document.createElement('div');
    cell.style.cssText = `display:flex;gap:12px;align-items:center;${themeVars(HUES[i % HUES.length])}`;
    for (const st of ['locked', 'open']) {
      const d = document.createElement('span');
      d.className = `lp-scene ${st}`;
      d.style.cssText = `position:relative;display:block;width:${size}px;height:${size}px`;
      const pic = document.createElement('span');
      pic.className = 'lp-pic';
      pic.append(stickerEl(m));
      d.append(pic);
      cell.append(d);
    }
    const lab = document.createElement('small'); lab.textContent = m; lab.style.cssText = 'font:700 11px sans-serif;opacity:.6';
    cell.append(lab);
    screen.append(cell);
  });
  document.body.append(screen);
}
