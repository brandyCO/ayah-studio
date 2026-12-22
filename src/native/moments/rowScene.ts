// Five and ten right answers in a row (owner 2026-12-22, "utmost creativity"): the user's own character shoots up from
// below the screen, turns round in the air in front of a big gold number and lands on its feet with a squash, a bounce
// and a cheer. Ten is bigger: higher, a tucked somersault first, then a turn round on the way down, a harder landing
// with a ring of light on the ground and rays behind the number. Played by the phone over the lesson (the lesson stays
// seen, dimmed): the scene holds the number, its light, the speed lines and the landing marks; the character and the
// sparks are drawn by the Stage in front of it. 1.45 s and 1.5 s (a celebration is never longer: docs/style.md),
// tap anywhere to skip, haptics only (no sounds), nothing at all with Reduce Motion (the lesson's own "5 in a row!"
// line stays). The character's moves are stageMoves.ts `leap5` / `leap10`; its turn is drawn from real turned
// pictures (figure.ts `turn`), never squeezed like paper.
import { ct } from '../../i18n/course';
import { reduced, momentLight } from '../../ui/juice';
import { MOVE_MS, fallTime, leapArc } from '../../ui/stageMoves';
import { Scene, argb, drawCanvas, momentsNative, play, ready, want, type MomentEvent, type Played } from '../moment';
import * as stage from '../stage';
import { stageActor, type StageActor } from '../stageActor';
import { FONT, measure, text } from './draw';

const GOLD = '#FFC800', EDGE = '#D99A00', WHITE = '#FFFFFF';
/** The figure's box: 200 × 262 units, the ground at 250, the top of the head about 230 above it. */
const FIG_W = 200, FIG_H = 262, GROUND = 250, HEAD = 232;

interface Plan { W: number; H: number; aw: number; u: number; rect: { x: number; y: number; w: number; h: number }; ground: number; rise: number; numY: number; apex: number; clear: number }
/** The big number's font size (CSS px) and the bottom of its ink below its centre. */
const NUM_SIZE = (n: 5 | 10) => (n === 10 ? 132 : 116);
const inkBelow = (size: number) => { const edge = Math.round(size * 0.06), h = Math.round(size * 1.08) + edge; return -h / 2 + size * 0.9 + edge; };
/** Where everything goes on this screen: the character lands at 70 % of the height, the number sits above where its
 *  head will be, and the leap starts with the whole character below the bottom of the screen. The leap rises only as
 *  high as keeps the head clear of the number (10 sits the number higher to leap higher than 5). */
function plan(n: 5 | 10): Plan {
  const W = innerWidth, H = innerHeight;
  const aw = Math.round(Math.min(W * 0.46, 188, H * 0.24)), u = aw / FIG_W;
  const ground = Math.round(H * 0.7);
  const rect = { x: Math.round((W - aw) / 2), y: ground - Math.round(GROUND * u), w: aw, h: Math.round(FIG_H * u) };
  // The rise in figure units: from the ground down past the bottom of the screen, plus the whole figure, plus a little.
  const rise = Math.ceil((H - ground) / u + HEAD + 30);
  // The number's centre: between the top of the screen and the top of the landed head (higher for ten), clear of the
  // top bar and of any words above it.
  const size = NUM_SIZE(n), head = ground - HEAD * u, wordsAbove = words(n).pre ? 36 : 0;
  const floor = Math.max(H * (n === 10 ? 0.16 : 0.18), 76 + wordsAbove + Math.round(size * 1.08) / 2 - size * 0.18);
  const numY = Math.round(Math.max(floor, head * (n === 10 ? 0.4 : 0.5)));
  // How high the leap goes (box units). Five: the head stays 14 px under the number's ink at the top (8 units kept for
  // the stretch and the head's lift as it goes light). Ten leaps higher, past where the number will be (it is not there
  // yet), the head kept on screen; a higher jump hangs longer under the same gravity. Its number bursts in as the head
  // falls back clear of it (`clear`).
  const roof = (head - (numY + inkBelow(size) + 14)) / u - 8;
  const sky = (head - Math.max(48, H * 0.07)) / u - 12;
  const apex = n === 10 ? Math.round(Math.max(90, roof, Math.min(320, sky))) : Math.round(Math.max(70, Math.min(150, roof)));
  return { W, H, aw, u, rect, ground, rise, numY, apex, clear: Math.max(0, roof) };
}

/** The template "{n} in a row!" in this language, split round the number: words before it, words after it (a piece
 *  with no letters, such as "¡" or "!", goes with the number instead). */
function words(n: number): { pre: string; num: string; post: string } {
  const T = '\u2063';
  const s = ct('c.combo', { n: T });
  const i = s.indexOf(T);
  if (i < 0) return { pre: '', num: String(n), post: s };
  let pre = s.slice(0, i).trim(), post = s.slice(i + T.length).trim(), num = String(n);
  const L = /\p{L}/u;
  if (pre && !L.test(pre)) { num = pre + num; pre = ''; }
  if (post && !L.test(post)) { num += post; post = ''; }
  return { pre, num, post };
}

/** The big number, flat gold with a darker edge under it (the app's 3D edge), drawn in the app's own font. */
function bigNumber(s: string, size: number, sc: number) {
  const font = `900 ${size}px ${FONT}`;
  measure.font = font;
  const w = Math.ceil(measure.measureText(s).width) + 16, edge = Math.round(size * 0.06), h = Math.round(size * 1.08) + edge;
  return {
    w, h, key: `row|num|${s}|${size}|${sc}`,
    draw: () => drawCanvas(w, h, sc, (g) => {
      g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineJoin = 'round';
      g.fillStyle = EDGE; g.fillText(s, w / 2, size * 0.54 + edge);
      g.strokeStyle = EDGE; g.lineWidth = size * 0.05; g.strokeText(s, w / 2, size * 0.54 + edge);
      g.fillStyle = GOLD; g.fillText(s, w / 2, size * 0.54);
    }),
  };
}

let warmed: { n: 5 | 10; code: string; p: Plan; me: StageActor } | null = null;

/** Gets the moment for `n` in a row ready ahead (its pictures and the character's leap, with its turned pictures), so
 *  it starts the instant the answer is checked. Asked when the run reaches 3 (for 5) and 8 (for 10). */
export function warmInARow(n: 5 | 10, code?: string | null): void {
  if (!momentsNative() || !stage.stageOn()) return;
  const c = code ?? undefined;
  if (warmed && warmed.n === n) return;
  const p = plan(n);
  drawPictures(n, p);
  const me = warmed?.me ?? stageActor('cel-actor row-actor', c, p.aw);
  if (!me) return;
  // (its turned pictures drawn in quiet moments between answers, kept on the device; asked for at once when it plays)
  if (!reduced()) void me.warmLeap(n, p.rise, p.apex);
  warmed = { n, code: c ?? '', p, me };
}
/** Lets go of a character got ready for a run that broke (or a lesson left). */
export function dropInARow(): void { warmed?.me.hide(0, 0); warmed = null; }

const SC = () => Math.min(3, window.devicePixelRatio || 1);
interface Pics { num: number; numW: number; numH: number; pre: number; preW: number; preH: number; post: number; postW: number; postH: number; line: number; ring: number; puff: number }
function drawPictures(n: 5 | 10, p: Plan): Pics {
  const sc = SC(), wd = words(n), size = NUM_SIZE(n);
  const num = bigNumber(wd.num, size, sc);
  const rtl = document.documentElement.dir === 'rtl';
  const tx = (s: string) => (s ? text(s, `800 ${n === 10 ? 28 : 26}px ${FONT}`, WHITE, p.W - 48, 0, rtl, 1.15) : null);
  const pre = tx(wd.pre), post = tx(wd.post);
  const pic = (t: { key: string; draw: (s: number) => HTMLCanvasElement } | null, pri: number) => (t ? want(t.key, () => t.draw(sc), { pri }) : 0);
  return {
    num: want(num.key, num.draw, { pri: 3 }), numW: num.w, numH: num.h,
    pre: pic(pre, 2), preW: pre?.w ?? 0, preH: pre?.h ?? 0,
    post: pic(post, 2), postW: post?.w ?? 0, postH: post?.h ?? 0,
    // A speed line: a soft white streak, bright at its head (the top), gone at its tail.
    line: want(`row|line|${sc}`, () => drawCanvas(8, 120, sc, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, 120); gr.addColorStop(0, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.beginPath(); g.roundRect(0, 0, 8, 120, 4); g.fill();
    }), { pri: 1 }),
    // The ring of light on the ground at a big landing: a flat ellipse outline in gold.
    ring: want(`row|ring|${sc}`, () => drawCanvas(200, 40, sc, (g) => {
      g.strokeStyle = GOLD; g.lineWidth = 5; g.beginPath(); g.ellipse(100, 20, 96, 16, 0, 0, Math.PI * 2); g.stroke();
    }), { pri: 1 }),
    // A puff of dust kicked up sideways at a landing (for ten, gold: Light dust).
    puff: want(`row|puff|${n}|${sc}`, () => drawCanvas(40, 40, sc, (g) => {
      g.fillStyle = n === 10 ? 'rgba(255,214,90,.92)' : 'rgba(236,240,246,.9)'; g.beginPath(); g.arc(20, 20, 18, 0, Math.PI * 2); g.fill();
      if (n === 10) { g.fillStyle = 'rgba(255,246,214,.9)'; g.beginPath(); g.arc(15, 14, 7, 0, Math.PI * 2); g.fill(); }
    }), { pri: 1 }),
  };
}

/** Plays the moment for `n` (5 or 10) right answers in a row; resolves once it is gone. Nothing without the phone's
 *  moments or the Stage. With Reduce Motion there is no leap: the number fades in over the dim with the character
 *  standing under it, smiling, and fades away again. */
export async function playInARow(n: 5 | 10, code?: string | null): Promise<void> {
  if (!momentsNative() || !stage.stageOn()) return;
  warmInARow(n, code);
  const w = warmed;
  if (!w) return;
  warmed = null;
  const { p, me } = w;
  const big = n === 10, lite = momentLight(), still = reduced(), dur = still ? 1500 : MOVE_MS[big ? 'leap10' : 'leap5'];
  const P = drawPictures(n, p);
  const { W, H, u, ground, numY } = p;
  const cx = W / 2;
  // The leap's own arc (stageMoves.ts, one gravity): when it leaves the ground, when the number arrives (five: at the top
  // of the rise; ten: as the head falls back clear of it), the landing.
  const A = leapArc(n, p.rise, p.apex);
  const off = still ? 0 : Math.round(A.t0 * 1000);
  const top = still ? 120 : Math.round((A.top + (big ? fallTime(p.apex - p.clear) : 0)) * 1000), land = still ? 200 : Math.round(A.land * 1000);

  const s = new Scene(W, H);
  // The lesson stays seen behind a calm dim (never pure black).
  const dim = s.layer({ k: 1, c: argb('#0b1320', big ? 0.62 : 0.56), x: 0, y: 0, w: W, h: H, op: 0 });
  // Light behind the number: a soft gold glow; for ten, slow rays too.
  const gl = Math.min(W * 1.1, 460);
  const rays = big && !lite ? s.layer({ k: 5, c: argb(GOLD, 0.34), sp: 30, wd: 8, st: [[0, '#ff000000'], [0.3, '#99000000'], [0.75, '#00000000']], x: cx - gl / 2, y: numY - gl / 2, w: gl, h: gl, op: 0 }) : -1;
  const glow = s.layer({ k: 3, st: [[0, argb(GOLD, big ? 0.42 : 0.32)], [0.55, argb(GOLD, 0.08)], [1, argb(GOLD, 0)]], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5,
    x: cx - gl * 0.4, y: numY - gl * 0.4, w: gl * 0.8, h: gl * 0.8, op: 0 });
  // The number and its words, pivoting on the number's foot so it lands with a squash.
  const holder = s.layer({ k: 1, c: '#00000000', x: cx - P.numW / 2, y: numY - P.numH / 2, w: P.numW, h: P.numH, ox: 0.5, oy: 0.85, op: 0 });
  s.layer({ i: P.num, x: 0, y: 0, w: P.numW, h: P.numH, p: holder });
  const preL = P.pre ? s.layer({ i: P.pre, x: cx - P.preW / 2, y: numY - P.numH / 2 - P.preH - 2, w: P.preW, h: P.preH, op: 0 }) : -1;
  const postL = P.post ? s.layer({ i: P.post, x: cx - P.postW / 2, y: numY + P.numH / 2 + 2, w: P.postW, h: P.postH, op: 0 }) : -1;
  // Speed lines under the rising character (three, the middle one longest).
  const lines = [[-0.3, 0.8], [0, 1], [0.3, 0.75]].map(([dx, k]) => {
    const lh = (H - ground + 40) * k, lx = cx + dx * p.aw - 3;
    return s.layer({ i: P.line, x: lx, y: ground - 60, w: 6, h: lh, ox: 0.5, oy: 0, op: 0 });
  });
  // At the landing: dust puffs out to both sides; for ten a ring of light runs out along the ground.
  const puffs = (big ? [-1, 1, -0.6, 0.6] : [-1, 1]).map((sd) => s.layer({ i: P.puff, x: cx + Math.sign(sd) * 34 * u - 11, y: ground - 16, w: 22, h: 22, op: 0 }));
  const ring = big ? s.layer({ i: P.ring, x: cx - 90 * u, y: ground - 18 * u, w: 180 * u, h: 36 * u, op: 0 }) : -1;
  const skip = s.region(null, ['skip'], 'skip');

  const spring = 'cubic-bezier(.2, 1.5, .35, 1)';
  s.cue('in', () => {
    s.anim(dim, [{ opacity: 0 }, { opacity: 1 }], { d: 160, easing: 'ease-out' });
    if (still) {
      // Reduce Motion: only fades.
      s.anim(holder, [{ opacity: 0 }, { opacity: 1 }], { d: 240, dl: 80, easing: 'ease-out', fill: 'backwards' });
      for (const l of [preL, postL, glow]) if (l >= 0) s.anim(l, [{ opacity: 0 }, { opacity: l === glow ? 0.75 : 1 }], { d: 240, dl: 120, easing: 'ease-out', fill: 'backwards' });
      s.hap(top, [10]);
      s.ev(dur - 200, 'end');
      return;
    }
    // The trail: the lines shoot up behind the character and thin out as it slows near the top.
    lines.forEach((l, i) => {
      s.anim(l, [{ opacity: 0, transform: 'translate(0px, 80px) scale(1, .2)' }, { opacity: 1, transform: 'translate(0px, -40px) scale(1, 1)', offset: 0.45 },
        { opacity: 0, transform: 'translate(0px, -160px) scale(.6, .5)' }], { d: 380, dl: off + 20 + i * 25, easing: 'ease-out', fill: 'backwards' });
    });
    // The number arrives as the character reaches the top: popped in on a spring, settling with a small squash.
    s.anim(holder, [
      { opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1.18, 1.1)', offset: 0.42 },
      { transform: 'scale(.94, 1.04)', offset: 0.7 }, { opacity: 1, transform: 'scale(1)' },
    ], { d: 420, dl: top - 40, easing: 'ease-out', fill: 'backwards' });
    // The words come in once the character has landed clear of them (it flies up in front of the number).
    for (const l of [preL, postL]) if (l >= 0) s.anim(l, [{ opacity: 0, transform: 'translate(0px, 10px) scale(.9)' }, { opacity: 1, transform: 'none' }], { d: 260, dl: land + 40, easing: spring, fill: 'backwards' });
    s.anim(glow, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1.15)', offset: 0.5 }, { opacity: 0.75, transform: 'scale(1)' }], { d: 520, dl: top - 40, easing: 'ease-out', fill: 'backwards' });
    if (rays >= 0) {
      s.anim(rays, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1)' }], { d: 420, dl: top, easing: spring, fill: 'backwards' });
      s.anim(rays, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(40deg)' }], { d: dur, easing: 'linear' });
    }
    // The landing: the number gets a nudge from the thump, dust puffs out, and for ten the ring runs out.
    s.anim(holder, [{ transform: 'scale(1)' }, { transform: 'scale(1.06, .92)', offset: 0.3 }, { transform: 'scale(1)' }], { d: 260, dl: land, easing: 'ease-out' });
    puffs.forEach((l, i) => {
      // (for ten two more, smaller and slower, rising higher: a cloud of gold dust)
      const sd = i % 2 ? 1 : -1, far = i > 1 ? 30 : big ? 58 : 44, upk = i > 1 ? 30 : 10;
      s.anim(l, [{ opacity: 0, transform: 'translate(0px, 0px) scale(.4)' }, { opacity: 0.9, transform: `translate(${sd * 8 * u}px, 0px) scale(.6)`, offset: 0.08 },
        { opacity: 0, transform: `translate(${sd * far * u}px, ${-upk * u}px) scale(${i > 1 ? 1.1 : 1.4})` }],
        { d: i > 1 ? 620 : 420, dl: land + (i > 1 ? 40 : 0), easing: 'ease-out', fill: 'backwards' });
    });
    if (ring >= 0) s.anim(ring, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(.45)', offset: 0.06 }, { opacity: 0, transform: 'scale(2.2)' }],
      { d: 520, dl: land, easing: 'ease-out', fill: 'backwards' });
    // Haptics only: a light tick at take-off, one as the number lands, the thump of the landing.
    s.hap(off, [8]);
    s.hap(top, [10]);
    s.hap(land, big ? [22, 40, 12] : [16]);
    s.ev(top, 'top');
    s.ev(land, 'land');
    // Gone once it has dropped back out of sight.
    s.ev(dur - 150, 'end');
  });
  s.cue('skip', () => { s.tap(0, skip, false); }, { fin: true });
  s.data.start = 'in';
  s.own.push(...[P.pre, P.post].filter((i) => i));

  // ---- played; the page answers the beats with sparks (the Stage) and puts everything away at the end
  const sid = stage.stageId();
  stage.call('sparks', { id: sid, rect: { x: 0, y: 0, w: W, h: H }, dpr: stage.dpr(), lite, colors: [GOLD, '#FFE27A', WHITE, '#7FD4FF'].map((x) => stage.argb(x)) });
  let played: Played | null = null, closed = false;
  let done!: () => void;
  const gone = new Promise<void>((r) => { done = r; });
  const close = (ms: number) => {
    if (closed) return;
    closed = true;
    stage.call('sparksDo', { id: sid, a: 'off', ms });
    me.hide(0, ms);
    void (played?.end(ms) ?? Promise.resolve()).then(() => done());
  };
  const on = (e: MomentEvent) => {
    if (e.n === 'top') stage.call('sparksDo', { id: sid, a: 'burst', x: cx, y: numY, n: big ? 46 : 28, power: big ? 1.05 : 0.8 });
    else if (e.n === 'land') stage.call('sparksDo', { id: sid, a: 'burst', x: cx, y: ground - 6, n: big ? 60 : 30, power: big ? 1.15 : 0.85 });
    else if (e.n === 'end') close(200);
    else if (e.n === 'skip') close(140);
  };
  await Promise.all([ready([P.num, P.pre, P.post, P.line, P.ring, P.puff].filter((i) => i), 700), (reduced() ? Promise.resolve() : me.warmLeap(n, p.rise, p.apex, true)).catch(() => {})]);
  try { played = await play(s, on); } catch { stage.call('sparksDo', { id: sid, a: 'off', ms: 0 }); me.hide(0, 0); return; }
  if (still) { me.place(p.rect, 0, true, false); me.face('laugh', dur); }
  else {
    // The leap starts before the character is put on screen, so it is never seen standing where it will land.
    await me.leap(n, p.rise, p.apex);
    me.place(p.rect, 0, true, true);
  }
  // Never left on screen if the phone did not answer.
  setTimeout(() => close(200), dur + 600);
  return gone;
}
