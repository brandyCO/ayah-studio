// The phone's replay of a recorded frame (rec.ts), on a page canvas: what StageRemote.java and the iPhone's StageRemote do,
// line for line. The page draws it where the phone cannot (under a sheet or a toast), and the benches check recordings with it.
/** Draws frame `o` on `g`, its matrices after `base` (where the frame's canvas sits in `g`'s pixels). */
export function replay(g: CanvasRenderingContext2D, o: Float32Array, imgs: Map<number, CanvasImageSource>, base: number[] = [1, 0, 0, 1, 0, 0]) {
  let i = 0;
  const [A, B, C, D, E, F] = base;
  const mat = () => {
    const a = o[i], b = o[i + 1], c = o[i + 2], d = o[i + 3], e = o[i + 4], f = o[i + 5]; i += 6;
    g.setTransform(A * a + C * b, B * a + D * b, A * c + C * d, B * c + D * d, A * e + C * f + E, B * e + D * f + F);
  };
  const path = () => {
    const n = o[i++], end = i + n; g.beginPath();
    while (i < end) {
      const c = o[i++];
      if (c === 0) { g.moveTo(o[i], o[i + 1]); i += 2; } else if (c === 1) { g.lineTo(o[i], o[i + 1]); i += 2; }
      else if (c === 2) { g.quadraticCurveTo(o[i], o[i + 1], o[i + 2], o[i + 3]); i += 4; }
      else if (c === 3) { g.bezierCurveTo(o[i], o[i + 1], o[i + 2], o[i + 3], o[i + 4], o[i + 5]); i += 6; } else g.closePath();
    }
  };
  const col = (a: number) => `rgba(${Math.round(o[a] * 255)},${Math.round(o[a + 1] * 255)},${Math.round(o[a + 2] * 255)},${o[a + 3]})`;
  const paint = (): () => string | CanvasGradient => {
    if (o[i++] === 0) { const c = col(i); i += 4; return () => c; }
    const p = [o[i], o[i + 1], o[i + 2], o[i + 3], o[i + 4], o[i + 5]] as const; i += 6;
    const n = o[i++], st: [number, string][] = [];
    for (let k = 0; k < n; k++) { st.push([o[i], col(i + 1)]); i += 5; }
    return () => { const gr = g.createRadialGradient(...p); st.forEach(([a, c]) => gr.addColorStop(a, c)); return gr; };
  };
  while (i < o.length) {
    const op = o[i++];
    if (op === 1) {
      const id = o[i], a = o[i + 1]; i += 2; mat();
      const sx = o[i], sy = o[i + 1], sw = o[i + 2], sh = o[i + 3]; i += 4;
      const im = imgs.get(id); if (!im) continue;
      g.globalAlpha = a; g.drawImage(im, sx, sy, sw, sh, sx, sy, sw, sh);
    } else if (op === 2) { const a = o[i++], p = paint(); mat(); path(); g.globalAlpha = a; g.fillStyle = p(); g.fill(); }
    else if (op === 3) {
      const a = o[i++], p = paint(), lw = o[i++], cap = o[i++]; mat(); path();
      g.globalAlpha = a; g.strokeStyle = p(); g.lineWidth = lw; g.lineCap = cap === 1 ? 'round' : cap === 2 ? 'square' : 'butt'; g.stroke();
    } else if (op === 4) { mat(); path(); g.clip(); }
    else if (op === 5) g.save(); else if (op === 6) g.restore();
  }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
}

/** remoteFolk.ts `encode` read back (as the phones read it): each frame's list and kind. */
export function decodeFrames(b64: string): { f: Float32Array; sig: number }[] {
  const s = atob(b64), u = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  const d = new Float32Array(u.buffer), out: { f: Float32Array; sig: number }[] = [];
  let i = 0, prev: Float32Array | null = null;
  while (i < d.length) {
    const n = d[i], sig = d[i + 1], kind = d[i + 2]; i += 3;
    let f: Float32Array;
    if (kind === 1 && prev) { f = prev.slice(); const m = d[i++]; for (let j = 0; j < m; j++) { f[d[i]] = d[i + 1]; i += 2; } }
    else { f = d.slice(i, i + n); i += n; }
    out.push({ f, sig }); prev = f;
  }
  return out;
}

/** Frame `a` eased towards `b` by `q` when they are the same kind, else whichever is nearer (as the phones do). */
export function between(a: { f: Float32Array; sig: number }, b: { f: Float32Array; sig: number } | undefined, q: number): Float32Array {
  if (!b || q <= 0) return a.f;
  if (b.sig !== a.sig || b.f.length !== a.f.length) return q < 0.5 ? a.f : b.f;
  const o = new Float32Array(a.f.length);
  for (let i = 0; i < o.length; i++) o[i] = a.f[i] + (b.f[i] - a.f[i]) * q;
  return o;
}
