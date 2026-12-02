// The live opening (owner 2026-12-02, "OKAY MAKE IT LIVE NATIVE"): the launch screen played by the phone's own
// character player (StageOpening.java / StagePlugin.swift `Opening`) instead of a pre-rendered video, with the user's
// own character. The phone starts before the page exists, so the page hands over what it needs once, in a quiet
// moment after start: the rig, the pictures at the opening's size, the greeting as numbers and the "ayah studio"
// wordmark. The phone keeps them in a file and plays them from the next start on; with nothing kept (the very first
// start after installing) it plays opening.webp as before. Made again only when the character, personality or screen
// size changed (localStorage `openingSig`, this device only).
import { hasPlugin } from '../native';
import { myFigureCode } from '../ui/actor';
import { DEFAULT, encode, normalize } from '../ui/figure';
import { persona } from '../data/persona';
import { openingActor } from './stageActor';
import { Stage } from './stage';

/** Bump when the choreography or the pack's shape changes (the phone refuses packs of another version). */
const V = 1;
/** The opening's frame (bench/launch.ts): figure units, the character at 0..200 × 0..262. */
export const VB = [-160, -64, 520, 435];

/** The frame's width on screen in device pixels, as AppActivity places it. */
function frameWidth(): number {
  const d = window.devicePixelRatio || 1;
  const W = Math.max(innerWidth, screen.width) * d, H = Math.max(innerHeight, screen.height) * d;
  return Math.min(W * 0.94, (H * 0.66) / (VB[3] / VB[2]));
}

export async function wordmark(unit: number) {
  await document.fonts.load('900 62px Nunito', 'ayah studio').catch(() => []);
  const fs = 62 * unit;
  const m = new OffscreenCanvas(1, 1).getContext('2d') as OffscreenCanvasRenderingContext2D;
  const font = `900 ${fs}px Nunito, system-ui, sans-serif`;
  m.font = font;
  (m as unknown as { letterSpacing: string }).letterSpacing = `${-0.5 * unit}px`;
  const tm = m.measureText('ayah studio');
  const pad = Math.ceil(4 * unit);
  const w = Math.ceil(tm.actualBoundingBoxLeft + tm.actualBoundingBoxRight) + 2 * pad;
  const asc = Math.ceil(tm.actualBoundingBoxAscent), desc = Math.ceil(tm.actualBoundingBoxDescent);
  const hgt = asc + desc + 2 * pad;
  const c = new OffscreenCanvas(w, hgt);
  const g = c.getContext('2d') as OffscreenCanvasRenderingContext2D;
  g.font = font;
  (g as unknown as { letterSpacing: string }).letterSpacing = `${-0.5 * unit}px`;
  g.fillStyle = '#fff';
  g.fillText('ayah studio', pad + tm.actualBoundingBoxLeft, pad + asc);
  const blob = await c.convertToBlob({ type: 'image/png' });
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  // Where it sits, in figure units: centred on x 100, its baseline at y 330.
  const x = 100 - w / unit / 2, y = 330 - (pad + asc) / unit;
  return { png: btoa(s), x, y, w: w / unit, h: hgt / unit };
}

let busy = false;
/** Hands the phone what it needs to play the opening itself, when anything about it changed. */
export async function saveOpening() {
  if (busy || !hasPlugin('Stage') || typeof OffscreenCanvas === 'undefined') return;
  const code = myFigureCode() ?? encode(normalize({ ...DEFAULT, face: 1 }));
  const who = persona();
  const unit = Math.round((frameWidth() / VB[2]) * 100) / 100;
  const sig = `${V}|${code}|${who}|${unit}`;
  try { if (localStorage.getItem('openingSig') === sig) return; } catch { return; }
  busy = true;
  try {
    const px = unit; // device pixels per figure unit: the pictures are drawn exactly at the size the phone shows them
    const a = await openingActor(code, px, who, [{ g: 'greet' }]);
    if (!a) return;
    const word = await wordmark(unit);
    const pack = JSON.stringify({ v: V, sig, unit, vb: VB, ...a, word });
    await (Stage as unknown as { saveOpening(o: { pack: string }): Promise<void> }).saveOpening({ pack });
    try { localStorage.setItem('openingSig', sig); } catch { /* full */ }
  } catch { /* the video plays as before */ } finally { busy = false; }
}
