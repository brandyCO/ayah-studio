// Bench: the reader's bars as the phone draws them (readerBars.ts trees, nativeUi's lay() + mockDraw()).
import { barTrees, fontsIn, type Act } from '../src/native/readerBars';
import { lay, mockDraw, canvasMeasure } from '../src/native/nativeUi';
const a = (label: string, icon?: string, text?: string): Act => ({ label, icon, text, on: () => {} });
const rtl = new URLSearchParams(location.search).has('rtl');
void (async () => {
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
  document.title = 'ready';
})();
