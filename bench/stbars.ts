// Bench: the Studio's bars as the phone draws them (studioBars.ts trees, lay() + mockDraw()), above the page's own.
import { mockIcons, fontsIn } from '../src/native/readerBars';
import { studioTrees, type Btn } from '../src/native/studio/studioBars';
import { lay, mockDraw, canvasMeasure } from '../src/native/nativeUi';
import { icon as svgIcon } from '../src/ui/icons';
const b = (label: string, icon?: string, text?: string, o: Partial<Btn> = {}): Btn => ({ label, icon, text, on: () => {}, ...o });
const qs = new URLSearchParams(location.search), sub = qs.has('sub');
void (async () => {
  await fontsIn();
  mockIcons();
  document.body.classList.add('studio-bench');
  const tools = sub ? { back: b('Text'), key: 't', items: [b('Style', 'text'), b('Effect', 'sparkle', undefined, { sel: true }), b('Size', 'size'), b('Translation', 'globe'), b('Move', 'move', undefined, { off: true })] }
    : { back: null, key: 'tools', items: ['Media:image', 'Text:text', 'Audio:music', 'Effects:sparkle', 'Filters:filter', 'Adjust:adjust', 'Format:layout'].map((x) => b(x.split(':')[0], x.split(':')[1])) };
  const trees = await studioTrees(
    { close: b('Close', 'close'), ayah: b('Other ayat', undefined, qs.get('ayah') ?? 'Al-Ikhlas 112:1–4'), drafts: b('Drafts', 'film'), quality: b('1080P', undefined, '1080P'), exp: b('Export', undefined, qs.get('ex') ?? 'Export') },
    { time: '00:03 / 00:21', restart: b('Restart', 'restart'), play: b('Play', 'play'), undo: b('Undo', 'undo', undefined, { off: true }), redo: b('Redo', 'redo', undefined, { off: true }), full: b('Full', 'full') },
    tools);
  const cx = document.createElement('canvas').getContext('2d')!;
  // the icons the phone would get as art, drawn here from the same SVGs in their colours
  const imgs = new Map<string, CanvasImageSource>();
  const keys = new Set<string>();
  const walk = (n: { img?: string; kids?: unknown[] }) => { if (n.img) keys.add(n.img); for (const k of (n.kids ?? []) as typeof n[]) walk(k); };
  trees.forEach(walk);
  await Promise.all([...keys].map((k) => new Promise<void>((ok) => {
    const [, name, size, col] = k.split(':');
    const el = svgIcon(name, Number(size)); el.setAttribute('color', '#' + col.slice(3)); el.setAttribute('width', size); el.setAttribute('height', size);
    const im = new Image(); im.onload = () => { imgs.set(k, im); ok(); }; im.onerror = () => ok();
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(el.outerHTML.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'));
  })));
  for (const t of trees) {
    const W = innerWidth, bx = lay(t, W, canvasMeasure(cx), false);
    const c = document.createElement('canvas'); c.width = W * 2; c.height = Math.ceil(bx.h * 2); c.style.cssText = `width:${W}px;display:block;margin:0 0 10px;outline:1px dashed #f0f3`;
    const g = c.getContext('2d')!; g.scale(2, 2); mockDraw(g, t, bx, 0, 0, imgs, false);
    document.body.append(c);
  }
  const I = (n: string, z?: number) => svgIcon(n, z).outerHTML;
  const web = document.createElement('div');
  web.className = 'studio';
  web.style.cssText = 'height:auto;display:block';
  web.innerHTML = `<header class="studio-top"><div class="top-left"><a class="ctl">${I('close')}</a><button class="chip top-ayat">Al-Ikhlas 112:1–4${I('down', 14)}</button><a class="ctl">${I('film')}</a></div>
   <div class="top-right"><button class="quality"><span>1080P</span>${I('down', 16)}</button><button class="primary brand-btn export-open">Export</button></div></header>
   <div class="transport" style="margin:10px 0"><span class="time">00:03 / 00:21</span><div class="play-group"><button class="ctl">${I('restart')}</button><button class="ctl play">${I('play', 26)}</button></div><div class="ctl-group"><button class="ctl" disabled>${I('undo')}</button><button class="ctl" disabled>${I('redo')}</button><button class="ctl">${I('full')}</button></div></div>
   <nav class="toolbar">${sub ? `<button class="tool back"><span class="tool-icon">${I('back')}</span><span>Text</span></button>` + ['Style:text', 'Effect:sparkle', 'Size:size', 'Translation:globe', 'Move:move'].map((x, i) => `<button class="tool${i === 1 ? ' on' : ''}"${i === 4 ? ' disabled' : ''}><span class="tool-icon">${I(x.split(':')[1])}</span><span>${x.split(':')[0]}</span></button>`).join('')
     : ['Media:image', 'Text:text', 'Audio:music', 'Effects:sparkle', 'Filters:filter', 'Adjust:adjust', 'Format:layout'].map((x) => `<button class="tool"><span class="tool-icon">${I(x.split(':')[1])}</span><span>${x.split(':')[0]}</span></button>`).join('')}</nav>`;
  document.body.append(web);
  document.title = 'ready';
})();
