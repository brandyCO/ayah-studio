// See nbarrace.html.
export {};

const COST = Number(new URLSearchParams(location.search).get('cost') ?? 300), FONT = Number(new URLSearchParams(location.search).get('font') ?? 0);
const sim = { inAt: 0, busyTill: 0, v: { shown: false, gone: true, y: -999, anim: null as any }, calls: [] as string[] };
const now = () => performance.now();
const yAt = (t: number) => { const a = sim.v.anim; if (!a) return sim.v.y; const k = Math.min(1, Math.max(0, (t - a.t0) / Math.max(1, a.ms))); return a.from + (a.to - a.from) * k; };
let q = Promise.resolve();
const ui = (f: () => any, cost = 0) => (q = q.then(async () => { const w = sim.busyTill - now(); if (w > 0) await new Promise((r) => setTimeout(r, w)); const r = f(); if (cost) { sim.busyTill = now() + cost; if (sim.v.anim) { const a = sim.v.anim; a.t0 += cost; } } return r; })) as Promise<any>;
const impl: Record<string, (o: any) => Promise<any>> = {
  show: (o) => ui(() => { sim.calls.push('show'); sim.v.anim = null; sim.v.y = o.y; sim.v.gone = false; return { h: o.h }; }, COST),
  update: (o) => ui(() => { sim.calls.push('update'); return { h: o.h }; }, COST),
  move: (o) => ui(() => { sim.calls.push('move'); const t = now(); const from = yAt(t); if (!o.ms) { sim.v.anim = null; sim.v.y = o.y; } else sim.v.anim = { t0: t, ms: o.ms, from, to: o.y }; if (o.ms && o.y >= 0) sim.inAt = t; sim.v.y = o.y; }),
  font: () => new Promise((r) => setTimeout(() => r({}), FONT / 5)),
  hide: (o) => ui(() => { sim.calls.push('hide'); sim.v.gone = true; return { y: 0 }; }),
  gone: (o) => ui(() => { sim.calls.push('gone'); sim.v.gone = true; }),
  addListener: async () => ({ remove() {} }),
};
(window as any).CapacitorCustomPlatform = { name: 'android', plugins: {} };
(window as any).Capacitor = { PluginHeaders: [{ name: 'NativeUi', methods: ['show', 'update', 'move', 'hide', 'gone', 'font', 'art', 'drop', 'appearance', 'kept'].map((name) => ({ name, rtype: 'promise' })).concat(['addListener', 'removeListener'].map((name) => ({ name, rtype: 'callback' }))) }],
  nativeCallback: () => 'cb',
  nativePromise: (_p: string, m: string, o: any) => (impl[m] ?? (async () => ({})))(o) };
const rb = await import('../src/native/readerBars');
const nui = await import('../src/native/nativeUi');
(window as any).__sim = sim;
(window as any).__visible = () => { const t = now() + 400; return !sim.v.gone && yAt(t) > -20; }; // where it will stand once the slide ends
(window as any).__make = () => {
  const bar = rb.nativeBar<{ n: number; lines: number }>({ sid: 'top-x', side: 'top', fail: (e) => { (window as any).__failed = String(e); },
    draw: async (m) => nui.row({}, nui.txt('Al-Faatiha ' + m.lines), ...Array.from({ length: m.lines }, (_, i) => nui.txt('line ' + i))) });
  return bar;
};
(window as any).__ready = true;
