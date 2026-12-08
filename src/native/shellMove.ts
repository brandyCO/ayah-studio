// The app's frame moved natively (going native, owner 2026-12-02: "transition the whole app to native", "60fps,
// enterprise level"; phase 3). A screen opening slides in, going back slides it away, a sheet rises from the bottom,
// all moved by the phone itself (Android ShellPlugin.java, iPhone ShellPlugin.swift): the phone lays a picture of the
// screen as it is over the page (`freeze`), the page changes underneath unseen (a heavy screen builds there, never
// half-drawn on the glass), then the phone moves the picture and the page's own view on its animation clock (`play`),
// so a busy page cannot stutter it. Every word, button, language and screen reader label stay the page's own. The
// mushaf and the studio keep their own motion; tab to tab stays instant. Anything that fails or takes too long: the
// page shows as it is, without the move (the web's own animations, as on the website).
import { registerPlugin } from '@capacitor/core';
import { hasPlugin } from '../native';
import { feature } from '../features';
import { argb, dpr } from './stage';

type Kind = 'push' | 'pop' | 'up' | 'down' | 'fade';
interface ShellPlugin {
  freeze(o: Record<string, never>): Promise<void>;
  play(o: { kind: Kind; ms: number; rtl: boolean; dpr: number; top?: number; dim?: string }): Promise<void>;
  thaw(o: Record<string, never>): Promise<void>;
  /** The last move's frames, counted by the phone. */
  stat(o: Record<string, never>): Promise<{ frames: number; slow: number; worst: number; ms: number }>;
}
const Shell = registerPlugin<ShellPlugin>('Shell');
type Mock = (k: string, o: unknown) => Promise<unknown>;
const mock = () => (globalThis as { __shell?: Mock }).__shell; // bench/nshell.ts

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let can: boolean | null = null;
/** Whether the phone moves the frame here: the app with the Shell plugin, native motion not turned off in Device
 *  check, motion not reduced. */
export function moveOn(): boolean {
  if (can === null) can = feature('nativeAnim') && (hasPlugin('Shell') || !!mock());
  return can && !reduced();
}

function send(k: keyof ShellPlugin, o: unknown): Promise<unknown> {
  const m = mock();
  if (m) return m(k, o);
  return (Shell[k] as (x: unknown) => Promise<unknown>)(o);
}
let fails = 0;
function failed(e: unknown) {
  // Three failures in a row (an old phone without the copy, a web view that refuses): the web's own motion from now on.
  if (++fails >= 3) can = false;
  if (import.meta.env.DEV) console.warn('shellMove', e);
}
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
/** The page's next frame drawn and handed over (two frames: laid out, then composited). */
const painted = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));

/** A picture of the screen over the page; false when the phone could not take one in time (the page goes on). */
async function freeze(): Promise<boolean> {
  let done = false;
  const p = send('freeze', {}).then(() => { done = true; return true; }, (e) => { failed(e); return false; });
  const ok = await Promise.race([p, sleep(220).then(() => false)]);
  if (!ok && !done) void p.then((late) => { if (late) void send('thaw', {}).catch(() => {}); });
  return ok;
}
const NAMES: Record<Kind, string> = { push: 'Native · screen opens', pop: 'Native · screen back', up: 'Native · sheet rises', down: 'Native · sheet closes', fade: 'Native · screen fades' };
function play(kind: Kind, o: { ms?: number; top?: number; dim?: string } = {}) {
  fails = 0;
  const ms = o.ms ?? (kind === 'up' ? 340 : kind === 'down' ? 240 : 320);
  void send('play', { kind, ms, rtl: document.documentElement.dir === 'rtl', dpr: dpr(), top: o.top, dim: o.dim })
    .then(() => {
      // Device check's smoothness table: the phone's own count of this move's frames.
      setTimeout(() => void send('stat', {}).then((s) => import('../fps').then((m) => m.fpsAdd(NAMES[kind], s as never))).catch(() => {}), ms + 300);
    }, (e) => { failed(e); void send('thaw', {}).catch(() => {}); });
}

let busy = false;
/** Changes the screen (`change`, the router) under a native slide: the old screen's picture held while the new one
 *  builds (up to `wait` ms; a slower one slides in as it stands, its skeleton showing), then moved. */
export async function moveScreens(kind: Kind, change: () => Promise<void>, wait = 300): Promise<void> {
  if (busy || !moveOn()) return change();
  busy = true;
  try {
    // A note over the screen being left goes at once, before the picture (QA 8 Dec: the note closed on the change of
    // address but was in the picture, so it came back for the fade).
    window.dispatchEvent(new Event('kit-leave'));
    const ok = await freeze();
    const run = change();
    if (!ok) return await run;
    const ready = await Promise.race([run.then(() => true, () => true), sleep(wait).then(() => false)]);
    // Built: its first frame on the glass, then the move. Still building: moved now, as it stands.
    if (ready) await painted();
    play(kind);
    await run;
  } finally { busy = false; }
}

// ---------- which move a change of address is
const TAB_ROOTS = new Set(['', 'goals', 'learn', 'ranks', 'me']);
const OWN_MOTION = new Set(['s', 'reel', 't', 'ramadan', 'kids', 'search']); // the reader, the studio, redirects, the Kids space
const parts = (hash: string) => hash.replace(/^#\/?/, '').split('/').filter(Boolean);
/** How deep a screen sits: the tab roots 1, screens opened from them 2 and deeper by their address. */
function depth(p: string[]) {
  if (p.length <= 1 && TAB_ROOTS.has(p[0] ?? '')) return 1;
  return Math.max(2, p.length);
}
const trail: string[] = [];
/** push, pop or none (a tab, the reader, the studio: their own motion) for a move from one address to another. */
export function moveKind(from: string, to: string): Kind | null {
  if (from === to) return null;
  const a = parts(from), b = parts(to);
  // Back to where we came from: the browser's / Android's back or a ‹ button.
  const back = trail.length >= 2 && trail[trail.length - 2] === to;
  if (back) trail.pop(); else { trail.push(to); if (trail.length > 30) trail.shift(); }
  if (OWN_MOTION.has(a[0] ?? '') || OWN_MOTION.has(b[0] ?? '')) return null;
  const da = depth(a), db = depth(b);
  if (da === 1 && db === 1) return null; // tab to tab: instant, as it is
  if (back) return 'pop';
  if (db === 1) return 'fade'; // a tab from a screen opened inside another
  if (db < da) return 'pop';
  return db > da || a[0] !== b[0] ? 'push' : 'fade';
}

// ---------- sheets rising
/** A bottom sheet: as wide as the screen and standing on its bottom edge. */
function isBottomSheet(r: DOMRect) {
  return r.height > 0 && r.bottom >= innerHeight - 2 && r.top > 40 && r.width >= innerWidth * 0.9;
}
/** The sheet's backdrop colour (#aarrggbb), the app's usual dim when it has none of its own. */
function dimOf(d: HTMLDialogElement) {
  const bd = getComputedStyle(d, '::backdrop').backgroundColor;
  return bd && bd !== 'rgba(0, 0, 0, 0)' && bd !== 'transparent' ? argb(bd) : '#73000000';
}
let patched = false;
/** Bottom sheets (every `showModal()` of one) rise natively: opened unseen, the screen's picture taken, then the
 *  sheet (the page itself) moved up from below while the dim comes over the picture above it. */
export function startShellMove() {
  if (patched || !moveOn()) return;
  patched = true;
  // Starts the trail where the app opened, so its first back is known.
  trail.push(location.hash);
  const open = HTMLDialogElement.prototype.showModal;
  const shut = HTMLDialogElement.prototype.close;
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    // Opened again while its native close waits for the picture: closed now, as the caller expects.
    if (this.dataset.ntClosing) { delete this.dataset.ntClosing; if (this.open) shut.call(this); }
    if (busy || !moveOn() || this.open) return open.call(this);
    this.classList.add('nt-hold');
    open.call(this);
    // A full page (the shop, …: `data-nt="push"`) slides in like a screen, one that covers it all (the onboarding,
    // the hifz goal: `data-nt="fade"`) fades in over it; a bottom sheet rises.
    const page = this.dataset.nt === 'push' || this.dataset.nt === 'fade';
    if (!page && !isBottomSheet(this.getBoundingClientRect())) { this.classList.remove('nt-hold'); return; }
    const d = this;
    busy = true;
    void (async () => {
      try {
        const ok = await freeze();
        d.classList.remove('nt-hold');
        if (!ok) return; // the sheet's own CSS rise
        if (!d.open) { void send('thaw', {}).catch(() => {}); return; }
        d.classList.add('nt-still');
        d.addEventListener('close', () => d.classList.remove('nt-still'), { once: true });
        await painted();
        if (page) { play(d.dataset.nt as Kind); return; }
        const r = d.getBoundingClientRect();
        play('up', { top: r.top, dim: dimOf(d) });
      } finally { busy = false; }
    })();
  };
  // Closing one that rose natively: the picture taken first (the close waits for it, ≤ 220 ms), then the sheet
  // slides down off it. Closed and removed at once by its caller: it simply goes, as on the website.
  const close = shut;
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement, rv?: string) {
    const d = this;
    if (busy || !d.open || !d.classList.contains('nt-still') || d.dataset.ntClosing || !moveOn()) return close.call(d, rv);
    const page = d.dataset.nt === 'push' || d.dataset.nt === 'fade';
    const r = d.getBoundingClientRect();
    if (!page && !isBottomSheet(r)) return close.call(d, rv);
    d.dataset.ntClosing = '1';
    busy = true;
    const dim = dimOf(d);
    void (async () => {
      try {
        const ok = await freeze();
        if (!d.dataset.ntClosing) { if (ok) void send('thaw', {}).catch(() => {}); return; } // opened again meanwhile
        const there = d.isConnected && d.open;
        close.call(d, rv);
        if (!ok) return;
        if (!there) { void send('thaw', {}).catch(() => {}); return; }
        await painted();
        if (page) play(d.dataset.nt === 'fade' ? 'fade' : 'pop'); else play('down', { top: r.top, dim });
      } finally { delete d.dataset.ntClosing; busy = false; }
    })();
  };
}
