// Bench: the reader's bars as the phone draws them (readerBars.ts trees, nativeUi's lay() + mockDraw()).
import { barTrees, fontsIn, type Act } from '../src/native/readerBars';
import { lay, mockDraw, canvasMeasure } from '../src/native/nativeUi';
import { icon as svgIcon } from '../src/ui/icons';
const a = (label: string, icon?: string, text?: string): Act => ({ label, icon, text, on: () => {} });
const rtl = new URLSearchParams(location.search).has('rtl');
void (async () => {
  // ?theme=ultraviolet: a brand theme as the app applies it (its night surfaces are hsl())
  const th = new URLSearchParams(location.search).get('theme');
  if (th) { try { localStorage.setItem('brandTheme', th); } catch { /* private */ } (await import('../src/ui/theme')).applyTheme(th); }
  await fontsIn();
  const trees = await barTrees(
    { title: new URLSearchParams(location.search).get('t') ?? '2. Al-Baqarah', sub: 'Juz 1 · Page 2', back: a('back', 'back'), acts: [a('l', 'listen'), a('m', 'sprout'), a('s', 'search'), a('c', 'plus')],
      today: [{ icon: 'sparkle', text: "Today's ayah · Al-Baqarah 2:286", inline: true, on: () => {}, acts: [a('Listen', 'play'), a('Reel', 'film')] },
        { icon: 'bookmark', text: 'Bookmark · Al-Kahf 18:10', on: () => {} }] },
    { label: 'Al-Baqarah 2:255 · 1 ayah', est: '42 s · Alafasy', clear: a('x', undefined, '✕'), acts: [a('l', undefined, '▶'), a('b', 'bookmark'), a('c', 'copy')],
      chips: [a('Translation', undefined, 'Translation'), a('Reflect', 'pen', 'Reflect'), a('Memorise', 'sprout', 'Memorise')], reel: a('Make a reel', 'film', 'Make a reel') },
    { ref: 'Al-Baqarah · 2:255', loading: false, playing: true, who: a('r', undefined, 'Alafasy ▾'), prev: a('p', 'left'), play: a('Pause'), next: a('n', 'right'), follow: null, more: a('m', undefined, '⋯'), close: a('c', 'close') });
  const cx = document.createElement('canvas').getContext('2d')!;
  for (const [i, t] of trees.entries()) {
    const W = i === 0 ? innerWidth : Math.min(560, innerWidth - 24), b = lay(t, W, canvasMeasure(cx), rtl);
    const c = document.createElement('canvas'); c.width = W * 2; c.height = Math.ceil(b.h * 2) + 16; c.style.cssText = `width:${W}px;display:block;margin:8px 12px`;
    const g = c.getContext('2d')!; g.scale(2, 2); mockDraw(g, t, b, 0, 0, new Map(), rtl);
    document.body.append(c);
  }
  // The same three bars as the web builds them (its classes, styles.css), under the phone's, to compare.
  const I = (n: string, z = 20) => svgIcon(n, z).outerHTML;
  const title = new URLSearchParams(location.search).get('t') ?? '2. Al-Baqarah';
  const web = document.createElement('div');
  web.innerHTML = `<header class="mushaf-bar show" style="position:static;transform:none">
    <a class="icon-btn back-btn">${I('back', 22)}</a><div class="brand"><h1>${title}</h1><p class="muted">Juz 1 · Page 2</p></div>
    <button class="icon-btn">${I('listen')}</button><button class="icon-btn">${I('sprout')}</button><button class="icon-btn">${I('search')}</button><button class="icon-btn">${I('plus')}</button>
    <nav class="today"><div class="today-block inline"><button class="today-item"><span class="today-icon">${I('sparkle', 18)}</span><span class="today-text">Today's ayah · Al-Baqarah 2:286</span></button><div class="today-actions"><button class="today-ico">${I('play', 18)}</button><button class="today-ico">${I('film', 18)}</button></div></div>
    <button class="today-item"><span class="today-icon">${I('bookmark', 18)}</span><span>Bookmark · Al-Kahf 18:10</span></button></nav></header>
  <div class="selbar show" style="position:static;transform:none;margin:8px 12px"><button class="icon-btn">✕</button><span class="sel-label">Al-Baqarah 2:255 · 1 ayah · 42 s · Alafasy</span><button class="icon-btn">▶</button><button class="icon-btn">${I('bookmark')}</button><button class="icon-btn">${I('copy')}</button><button class="chip">Translation</button><button class="chip">${I('pen', 18)}Reflect</button><button class="chip">${I('sprout', 18)}Memorise</button><button class="primary brand-btn">${I('film', 18)}Make a reel</button></div>
  <div class="player show" style="position:static;transform:none;margin:8px 12px"><button class="icon-btn">${I('left')}</button><button class="icon-btn pl-play">${I('pause', 22)}</button><button class="icon-btn">${I('right')}</button><div class="pl-info"><span class="pl-ref">Al-Baqarah · 2:255</span><button class="pl-reciter">Alafasy ▾</button></div><button class="icon-btn pl-more">⋯</button><button class="icon-btn">${I('close')}</button></div>`;
  document.body.append(web);
  document.title = 'ready';
})();
