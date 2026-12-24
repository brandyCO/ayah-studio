// Five and ten right answers in a row (owner 2026-12-22, "utmost creativity"; 2026-12-23: "he comes up without fading
// in from outside of the screen view, does the move in the air beautifully and so smoothly, and comes down, disappearing
// out of the screen box", "come up with creative moves"): the user's own character flies up from below the bottom edge
// of the screen, does one move from the move library in the air (moveLib.ts: a somersault, a pirouette with a ta-da, a
// starburst, a rainbow cartwheel across the screen, a dive, claps over its head, an uppercut that punches the number in,
// "oops, too high", a ball of light tossed up that bursts into the number, a big warm hug) and falls straight
// back out of the bottom, never landing, never fading. The number and the light answer what the body does. Ten plays the
// bigger version of a move. Never the same move twice running. Played by the phone over the lesson (the lesson stays
// seen, dimmed): the scene holds the number, its light, the speed lines, the ball of light and the splash; the
// character and the sparks are drawn by the Stage in front of it. About 1.1 s (never over 1.5 s: docs/style.md), tap
// anywhere to skip, haptics only (no sounds), only fades with Reduce Motion (the lesson's own "5 in a row!" line stays).
// Turns are drawn from real turned pictures (figure.ts `turn`), never squeezed like paper.
import { ct } from '../../i18n/course';
import { reduced, momentLight } from '../../ui/juice';
import { AIR, AIR_TOP, AIR_VERSIONS, airArc, airBeats, airOf, type AirArc, type AirBeats } from '../../ui/moveLib';
import { HI5_APART, calmBeats, hi5Beats, hopBeats, hopStand, joy5Beats } from '../../ui/actedMoves';
import { myFigureCode } from '../../ui/actor';
import { DEFAULT, encode, parse } from '../../ui/figure';
import { G } from '../../ui/physics';
import { MOVE_MS } from '../../ui/stageMoves';
import { Scene, argb, drawCanvas, momentsNative, play, ready, want, type MomentEvent, type Played } from '../moment';
import * as stage from '../stage';
import { keepVersion, pickVersion, stageActor, type StageActor } from '../stageActor';
import { FONT, measure, sampled, text } from './draw';

const GOLD = '#FFC800', EDGE = '#D99A00', WHITE = '#FFFFFF';
/** The figure's box: 200 × 262 units, the ground at 250, the top of the head about 230 above it. */
const FIG_W = 200, FIG_H = 262, GROUND = 250, HEAD = 232;
/** How far above its feet a hand reaches (units): a fist punched straight up, hands clapping over the head, hands
 *  letting go of the ball of light. */
const FIST = 245, CLAP = 292;
/** Where the acted five's fist is at the top of its hit (units from the middle, above the feet): sparks fly from it;
 *  and the middle of the starburst behind his fist and head. */
const FIST_X = 40, FIST_UP = 255, STAR_X = 22, STAR_UP = 212, HOP_STAR_X = 104, HOP_STAR_UP = 254;
/** Where the two hands meet at the high five's hit (units above the feet). */
const HANDS_UP = 250;

interface Plan {
  W: number; H: number; aw: number; u: number; rect: { x: number; y: number; w: number; h: number }; ground: number; rise: number;
  numY: number; apex: number; v: number; bottom: number; numUp: number; roof: number;
  /** Played pose to pose (actedMoves.ts): five in a row. */
  acted: boolean;
  /** The hop (Duolingo's rhythm) instead of the flight from below: he stands on his spot, his shadow under him. */
  hop: boolean;
  /** The one-jump five (one flight, one fist at the top): placed like the arc, no starburst, sparks or speed lines. */
  calm: boolean;
}
/** How five and ten move: the hop (owner 2026-12-24, "duolinog ryhtym is like a real jump"), or the one flight from
 *  below the screen it replaced (kept to compare: localStorage flag:rowArc = 1 on this device). */
export type Rhythm = 'hop' | 'arc' | 'calm';
/** (the one-jump five, 2026-12-24: a rough version to compare, behind flag:rowCalm=1) */
export const rowRhythm = (): Rhythm => { try { return localStorage.getItem('flag:rowArc') === '1' ? 'arc' : localStorage.getItem('flag:rowCalm') === '1' ? 'calm' : 'hop'; } catch { return 'hop'; } };
/** The big number's font size (CSS px) and the bottom of its ink below its centre. */
const NUM_SIZE = (n: 5 | 10) => (n === 10 ? 132 : 116);
const inkBelow = (size: number) => { const edge = Math.round(size * 0.06), h = Math.round(size * 1.08) + edge; return -h / 2 + size * 0.9 + edge; };
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
/** Where everything goes on this screen for move `v`: the character's feet fly through 70 % of the height, starting
 *  with the whole character below the bottom of the screen; the number sits above where its head goes. The flight rises
 *  as high as keeps the head clear of the number (ten sits the number higher, for a higher flight); the uppercut's fist
 *  just reaches the number, the cartwheel goes a little higher (upside down at the top) and "oops" goes too high, past
 *  the number, which waits for it to fall back clear. */
function plan(n: 5 | 10, v: number, r: Rhythm = 'hop'): Plan {
  const W = innerWidth, H = innerHeight, big = n === 10, pair = isHi(n, v), acted = n === 5 || pair, name = acted ? 'joy' : airOf(v).name;
  // (the pair share the width: each a little smaller, so both fit side by side with room for their arms)
  const aw = Math.round(pair ? Math.min(W * 0.42, 176, H * 0.22) : Math.min(W * 0.46, 188, H * 0.24)), u = aw / FIG_W;
  const ground = Math.round(H * 0.7), bottom = (H - ground) / u;
  const rect = { x: Math.round((W - aw) / 2), y: 0, w: aw, h: Math.round(FIG_H * u) };
  // How far below its ground it starts: the bottom of the screen, the whole figure and a little more.
  const rise = Math.ceil(bottom + HEAD + 30);
  const size = NUM_SIZE(n), head = ground - HEAD * u, wordsAbove = words(n).pre ? 36 : 0;
  const floor = Math.max(H * (big ? 0.16 : 0.18), 76 + wordsAbove + Math.round(size * 1.08) / 2 - size * 0.18);
  let numY = Math.round(Math.max(floor, head * (big ? 0.4 : 0.5)));
  // The feet's height (units) that keeps the head 14 px under the number's ink (8 units for the stretch), and the most
  // the screen allows with the head still on it.
  const roofOf = (y: number) => (head - (y + inkBelow(size) + 14)) / u - 8;
  const roof = roofOf(numY), sky = (head - Math.max(48, H * 0.07)) / u - 12;
  const lo = big ? 90 : 70, hi = big ? 250 : 170;
  let apex = clamp(roof, lo, hi);
  if (acted) {
    // Five, acted: he hangs at the top for a second, looking at you, so the number sits as high as it may and his head
    // stays under its words even when stretched by the hit (+35 units) and in the settle's overshoot.
    numY = Math.round(floor);
    const numH = Math.round(size * 1.08) + Math.round(size * 0.06), below = numY + numH / 2 + 2 + (words(n).post ? 34 : 0);
    // (the pair's hands meet above their heads at the hit: those stay under the words too)
    apex = clamp((head - (below + 10)) / u - 42 - (pair ? HANDS_UP + 16 - HEAD : 0), 60, hi);
  } else if (name === 'oops') apex = Math.max(apex, Math.min(sky, roof + (big ? 150 : 110)));
  else if (name === 'cartwheel') apex = clamp(roof + 40, lo, hi + 40);
  else if (name === 'clap') apex = clamp(roof - (CLAP - HEAD), lo, hi);
  // (the ball of light gets a good way to fly up to the number)
  else if (name === 'toss') apex = clamp(roof - 120, lo - 20, hi);
  else if (name === 'uppercut') {
    // The fist meets the number's ink a hair before the top (the punch lands while it still rises), the number moved to
    // where the fist goes when the screen limits the flight.
    apex = clamp(roof - (FIST - HEAD) + 26, lo, hi);
    numY = Math.round(ground - (apex + FIST - 12) * u - inkBelow(size));
  }
  apex = Math.round(apex);
  // (the character is placed with its ground just over the top of its flight, moveLib.ts AIR_TOP: it flies below it;
  // the hop's ground is the spot he stands on, so his shadow lies under him)
  const calm = acted && !pair && r === 'calm', hop = acted && r === 'hop';
  rect.y = ground - Math.round(((hop ? hopStand(apex) : apex + AIR_TOP) + GROUND) * u);
  return { W, H, aw, u, rect, ground, rise, numY, apex, v, bottom, numUp: (ground - numY) / u, roof: roofOf(numY), acted, hop, calm };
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

let warmed: { n: 5 | 10; v: number; r: Rhythm; code: string; p: Plan; me: StageActor; fr: StageActor | null } | null = null;
/** Ten's versions from HI on are the high five (HI + the side the user is on); below it, ten plays an air move by its
 *  number (kept for the previews). */
const HI = 100;
const isHi = (n: 5 | 10, v: number) => n === 10 && v >= HI;
const moveOf = (n: 5 | 10, v: number, hop = false, calm = false) => (n === 5 ? (calm ? 'row5c' : hop ? 'row5h' : 'row5') : isHi(n, v) ? (hop ? 'hi5h' : 'hi5') : 'row10');
/** The version the player is asked for: the side (and for the high five, bit 1 for the friend's part). */
const trackV = (n: 5 | 10, v: number) => (isHi(n, v) ? v - HI : v);
/** The key its versions are remembered under and how many it has: five is acted (the move and its mirror), ten is
 *  the high five (the user on the left or on the right). */
const verOf = (n: 5 | 10, v: number): [string, number] => (n === 5 ? ['row5', 2] : isHi(n, v) ? ['hi5', 2] : ['row', AIR_VERSIONS]);
const chooseV = (n: 5 | 10, v?: number) => v ?? (n === 5 ? pickVersion('row5', 2) : HI + pickVersion('hi5', 2));

/** The friend who high-fives the user at ten: always the user's own kind (rulebook section 3: contact only between a
 *  man and a man, a woman and a woman, or a child and a child), dressed so the two are told apart at a glance, hands free. */
export function friendCode(code: string | null | undefined): string | null {
  const f = parse(code ?? myFigureCode()) ?? DEFAULT;
  const skin = f.skin === 4 ? 2 : 4;
  const base = { ...DEFAULT, body: f.body, skin, hold: 0, pet: 0, glasses: 0, pose: 0, bg: 0 };
  // man: a red-checked shemagh on a cream thobe; woman: a green or violet hijab; boy: a shemagh in blue; girl: pink
  const look = f.body === 0 ? { hair: 1, hairC: 0, beard: 2, head: 2, headC: 0, outfit: 0, outC: f.outC === 1 ? 0 : 1 }
    : f.body === 1 ? { beard: 0, head: 4, headC: f.headC === 3 ? 5 : 3, outfit: 3, outC: f.outC === 1 ? 0 : 1 }
      : f.body === 2 ? { beard: 0, hair: 1, hairC: 0, head: 2, headC: 2, outfit: 0, outC: 7 }
        : { beard: 0, head: 4, headC: 6, outfit: 3, outC: 1 };
  return encode({ ...base, ...look });
}

/** Gets the moment for `n` in a row ready ahead (its pictures and the character's flight, with its turned pictures), so
 *  it starts the instant the answer is checked. Asked when the run reaches 3 (for 5) and 8 (for 10). The move is chosen
 *  here (never the one played last); `v` asks for one (moveLib.ts airOf). */
export function warmInARow(n: 5 | 10, code?: string | null, v?: number, r: Rhythm = rowRhythm()): void {
  if (!momentsNative() || !stage.stageOn()) return;
  const c = code ?? undefined;
  if (warmed && warmed.n === n && warmed.r === r && (v === undefined || warmed.v === v)) return;
  const mv = chooseV(n, v), p = plan(n, mv, r), hi = isHi(n, mv);
  drawPictures(n, p);
  // (a character got ready for another size or the other count is let go of: its pictures are drawn for its width)
  if (warmed && (warmed.p.aw !== p.aw || !!warmed.fr !== hi)) dropInARow();
  const me = warmed?.me ?? stageActor('cel-actor row-actor', c, p.aw);
  if (!me) return;
  const fr = hi ? warmed?.fr ?? stageActor('cel-actor row-actor', friendCode(c), p.aw) : null;
  // (its turned pictures drawn in quiet moments between answers, kept on the device; asked for at once when it plays)
  if (!reduced()) {
    void me.warmMove(moveOf(n, mv, p.hop, p.calm), p.rise, p.apex, false, trackV(n, mv));
    if (fr) void fr.warmMove(moveOf(n, mv, p.hop, p.calm), p.rise, p.apex, false, (trackV(n, mv) ^ 1) | 2);
  }
  warmed = { n, v: mv, r, code: c ?? '', p, me, fr };
}
/** Lets go of a character got ready for a run that broke (or a lesson left). */
export function dropInARow(): void { warmed?.me.hide(0, 0); warmed?.fr?.hide(0, 0); warmed = null; }

const SC = () => Math.min(3, window.devicePixelRatio || 1);
interface Pics { num: number; numW: number; numH: number; pre: number; preW: number; preH: number; post: number; postW: number; postH: number; line: number; ring: number; halo: number; orb: number; drop: number; star: number }
const ORB = 60, DROP = 18, STAR = 240;
function drawPictures(n: 5 | 10, p: Plan): Pics {
  const sc = SC(), wd = words(n), size = NUM_SIZE(n);
  const num = bigNumber(wd.num, size, sc);
  const rtl = document.documentElement.dir === 'rtl';
  const tx = (s: string) => (s ? text(s, `800 ${n === 10 ? 28 : 26}px ${FONT}`, WHITE, p.W - 48, 0, rtl, 1.15) : null);
  const pre = tx(wd.pre), post = tx(wd.post);
  const pic = (t: { key: string; draw: (s: number) => HTMLCanvasElement } | null, pri: number) => (t ? want(t.key, () => t.draw(sc), { pri }) : 0);
  const name = p.acted ? 'joy' : airOf(p.v).name;
  return {
    num: want(num.key, num.draw, { pri: 3 }), numW: num.w, numH: num.h,
    pre: pic(pre, 2), preW: pre?.w ?? 0, preH: pre?.h ?? 0,
    post: pic(post, 2), postW: post?.w ?? 0, postH: post?.h ?? 0,
    // A speed line: a soft white streak, bright at its head (the top), gone at its tail.
    line: want(`row|line|${sc}`, () => drawCanvas(8, 120, sc, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, 120); gr.addColorStop(0, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.beginPath(); g.roundRect(0, 0, 8, 120, 4); g.fill();
    }), { pri: 1 }),
    // The splash where the dive goes in at the bottom edge: a flat ring of light.
    ring: name === 'dive' ? want(`row|ring|${sc}`, () => drawCanvas(200, 40, sc, (g) => {
      g.strokeStyle = GOLD; g.lineWidth = 5; g.beginPath(); g.ellipse(100, 20, 96, 16, 0, 0, Math.PI * 2); g.stroke();
    }), { pri: 1 }) : 0,
    // The ring of light the starburst throws out.
    halo: name === 'star' ? want(`row|halo|${sc}`, () => drawCanvas(200, 200, sc, (g) => {
      g.strokeStyle = 'rgba(255,200,0,.9)'; g.lineWidth = 7; g.beginPath(); g.arc(100, 100, 94, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2.5; g.beginPath(); g.arc(100, 100, 86, 0, Math.PI * 2); g.stroke();
    }), { pri: 1 }) : 0,
    // The acted five's hit: a bold flat starburst behind him, gold on the app's darker 3D edge, a lighter star inside.
    star: name === 'joy' ? want(`row|star|${sc}`, () => drawCanvas(STAR, STAR, sc, (g) => {
      const star = (r: number, k: number, dy: number, c: string) => {
        g.fillStyle = c; g.beginPath();
        for (let i = 0; i < 24; i++) { const a = (i * Math.PI) / 12 - Math.PI / 2, q = i % 2 ? r * k : r; g.lineTo(STAR / 2 + q * Math.cos(a), STAR / 2 + dy + q * Math.sin(a)); }
        g.closePath(); g.fill();
      };
      const R = STAR / 2 - 10;
      star(R, 0.66, 8, EDGE); star(R, 0.66, 0, GOLD); star(R * 0.62, 0.7, 0, '#FFE27A');
    }), { pri: 1 }) : 0,
    // The ball of light it tosses: a white core in a gold glow.
    orb: name === 'toss' ? want(`row|orb|${sc}`, () => drawCanvas(ORB, ORB, sc, (g) => {
      const r = ORB / 2, gr = g.createRadialGradient(r, r, 0, r, r, r);
      gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(0.28, '#FFF4C4'); gr.addColorStop(0.5, 'rgba(255,200,0,.7)'); gr.addColorStop(1, 'rgba(255,200,0,0)');
      g.fillStyle = gr; g.fillRect(0, 0, ORB, ORB);
    }), { pri: 1 }) : 0,
    // A drop of light thrown up by the splash.
    drop: name === 'dive' ? want(`row|drop|${sc}`, () => drawCanvas(DROP, DROP, sc, (g) => {
      g.fillStyle = 'rgba(255,214,90,.95)'; g.beginPath(); g.arc(DROP / 2, DROP / 2, DROP / 2 - 1, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,250,228,.95)'; g.beginPath(); g.arc(DROP * 0.4, DROP * 0.38, DROP * 0.18, 0, Math.PI * 2); g.fill();
    }), { pri: 1 }) : 0,
  };
}

/** When a flight `A` that reaches its top too high to be clear of something falls back below feet height `y` (s); its
 *  top when it never rose above it. */
const fallsBelow = (A: AirArc, y: number) => A.top + Math.sqrt(Math.max(0, (2 * (A.apex - y)) / G));
/** When the top of its head crosses the bottom of the screen, rising and falling (s). */
function edgeTimes(A: AirArc, bottom: number) {
  const h = -bottom - HEAD - A.y0, d = A.v0 * A.v0 - 2 * G * h;
  const r = d > 0 ? (A.v0 - Math.sqrt(d)) / G : 0;
  return { in: r, out: A.top + Math.sqrt(Math.max(0, (2 * (A.apex + bottom + HEAD)) / G)) };
}

/** Plays the moment for `n` (5 or 10) right answers in a row; resolves once it is gone. Nothing without the phone's
 *  moments or the Stage. With Reduce Motion there is no flight: the number fades in over the dim with the character
 *  standing under it, smiling, and fades away again. `v` asks for one move (moveLib.ts airOf), else it is chosen. */
export async function playInARow(n: 5 | 10, code?: string | null, v?: number, r: Rhythm = rowRhythm()): Promise<void> {
  if (!momentsNative() || !stage.stageOn()) return;
  warmInARow(n, code, v, r);
  const w = warmed;
  if (!w) return;
  warmed = null;
  const { p, me, fr } = w, mv = w.v, acted = p.acted, hi = isHi(n, mv), { name, dir } = acted ? { name: 'joy', dir: mv % 2 ? -1 : 1 } : airOf(mv);
  const big = n === 10, lite = momentLight(), still = reduced(), g = moveOf(n, mv, p.hop, p.calm), dur = still ? 1500 : MOVE_MS[g];
  const P = drawPictures(n, p);
  const { W, H, u, ground, numY } = p;
  const cx = W / 2, px = (x: number) => cx + x * u, py = (y: number) => ground - y * u;
  // The flight (one gravity, moveLib.ts; the acted five keyed pose to pose, actedMoves.ts) and what the scene answers
  // it with.
  const A = airArc(p.rise, p.apex), J = !acted ? null : p.calm ? calmBeats(p.rise, p.apex, p.bottom, HEAD) : p.hop ? hopBeats(hi, p.rise, p.apex, p.bottom, HEAD)
    : { ...(hi ? hi5Beats : joy5Beats)(p.rise, p.apex, p.bottom, HEAD), lands: [] as number[] };
  const B: AirBeats = J ? {
    // (the number bursts above them as their heads come in; at the hit, sparks at the fist, or where the two hands meet)
    num: J.in + 0.03, hit: false, lines: !p.calm, orb: null, splash: -1,
    bursts: p.calm ? [] : [hi ? { t: J.hit - 0.01, x: 0, y: p.apex + HANDS_UP, n: 34, p: 1 } : { t: J.hit - 0.02, x: FIST_X * dir, y: p.apex + FIST_UP, n: 26, p: 1 }],
  } : airBeats(mv, big, A, p.numUp, p.bottom);
  const E = J ? { in: J.in, out: J.out } : edgeTimes(A, p.bottom);
  const ms = (x: number) => Math.round(x * 1000);
  // The number: on the move's beat (a hit brings it), or once a head that rose past it has fallen back clear.
  const numT = still ? 0.12 : B.hit || J ? B.num : Math.max(B.num, fallsBelow(A, p.roof));
  // The words under the number come in as the head falls clear of them (the character flies up in front of them; the
  // acted five stays under them).
  const postBot = numY + P.numH / 2 + 2 + P.postH;
  const wordsT = still ? 0.2 : J ? numT + 0.06 : Math.max(numT + 0.06, fallsBelow(A, (ground - postBot - 6) / u - HEAD));
  // (the acted five holds until its head has fallen out of the bottom and the words have had a second to be read)
  const endMs = still ? dur - 200 : J ? Math.min(dur, Math.max(ms(E.out) + 20, ms(wordsT) + 1000)) : Math.min(dur - 80, Math.max(ms(E.out) + 60, ms(numT) + 480, ms(wordsT) + 300));

  const s = new Scene(W, H);
  // The lesson stays seen behind a calm dim (never pure black).
  // (the acted five plays on a calmer, cleaner stage: the lesson only just seen)
  const dim = s.layer({ k: 1, c: argb('#0b1320', acted ? 0.84 : big ? 0.62 : 0.56), x: 0, y: 0, w: W, h: H, op: 0 });
  // Light behind the number: a soft gold glow; for ten, slow rays too.
  const gl = Math.min(W * 1.1, 460);
  const rays = big && !lite ? s.layer({ k: 5, c: argb(GOLD, 0.34), sp: 30, wd: 8, st: [[0, '#ff000000'], [0.3, '#99000000'], [0.75, '#00000000']], x: cx - gl / 2, y: numY - gl / 2, w: gl, h: gl, op: 0 }) : -1;
  const glow = s.layer({ k: 3, st: [[0, argb(GOLD, big ? 0.42 : 0.32)], [0.55, argb(GOLD, 0.08)], [1, argb(GOLD, 0)]], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5,
    x: cx - gl * 0.4, y: numY - gl * 0.4, w: gl * 0.8, h: gl * 0.8, op: 0 });
  // A hit (the fist, the ball of light) flashes white where it lands.
  const fl = 220;
  const flash = B.hit ? s.layer({ k: 3, st: [[0, argb(WHITE, 0.95)], [0.35, argb('#FFE9A0', 0.55)], [1, argb(GOLD, 0)]], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5,
    x: cx - fl / 2, y: numY + (name === 'uppercut' ? inkBelow(NUM_SIZE(n)) * 0.7 : 0) - fl / 2, w: fl, h: fl, op: 0 }) : -1;
  // The hop's floor (owner 2026-12-24, "standing in the air"): a lit spot where he lands, so he always stands on
  // something and his own shadow lies on it; it opens as he lands on it, pulses with each landing, goes as he leaves.
  const standY = py(hopStand(p.apex)), pw = Math.round((hi ? 2 * HI5_APART + FIG_W * 0.95 : FIG_W * 1.2) * u), ph = Math.round(pw * (hi ? 0.15 : 0.22));
  const poolOut = J && p.hop ? s.layer({ k: 1, c: '#00000000', x: cx - pw / 2, y: standY - ph / 2, w: pw, h: ph, ox: 0.5, oy: 0.5, op: 0 }) : -1;
  const pool = poolOut >= 0 ? s.layer({ k: 3, st: [[0, argb('#FFF3CF', 0.7)], [0.42, argb('#FFD978', 0.3)], [1, argb('#FFD978', 0)]], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5,
    x: 0, y: 0, w: pw, h: ph, ox: 0.5, oy: 0.5, p: poolOut }) : -1;
  // The number and its words, pivoting on the number's foot so it lands with a squash.
  const holder = s.layer({ k: 1, c: '#00000000', x: cx - P.numW / 2, y: numY - P.numH / 2, w: P.numW, h: P.numH, ox: 0.5, oy: name === 'uppercut' ? 0.95 : 0.85, op: 0 });
  const numL = s.layer({ i: P.num, x: 0, y: 0, w: P.numW, h: P.numH, p: holder, ox: 0.5, oy: 0.85 });
  const preL = P.pre ? s.layer({ i: P.pre, x: cx - P.preW / 2, y: numY - P.numH / 2 - P.preH - 2, w: P.preW, h: P.preH, op: 0 }) : -1;
  const postL = P.post ? s.layer({ i: P.post, x: cx - P.postW / 2, y: numY + P.numH / 2 + 2, w: P.postW, h: P.postH, op: 0 }) : -1;
  // Speed lines under it as it shoots up out of the bottom (three, the middle one longest): not for the cartwheel, which
  // crosses the screen.
  const lineAt = hi ? [[-HI5_APART - 34, 0.8], [-HI5_APART + 30, 1], [HI5_APART - 30, 1], [HI5_APART + 34, 0.8]].map(([x, k]) => [x * u / p.aw, k])
    : [[-0.3, 0.8], [0, 1], [0.3, 0.75]];
  const lines = B.lines ? lineAt.map(([dx, k]) => {
    const lh = (H - ground + 40) * k, lx = cx + dx * p.aw - 3;
    return s.layer({ i: P.line, x: lx, y: ground - 60, w: 6, h: lh, ox: 0.5, oy: 0, op: 0 });
  }) : [];
  // The starburst's ring of light, round the middle of the body.
  const star = B.bursts.find((b) => b.ring);
  const halo = star && P.halo ? s.layer({ i: P.halo, x: px(star.x) - 100 * u, y: py(star.y) - 100 * u, w: 200 * u, h: 200 * u, op: 0 }) : -1;
  // The acted five's starburst, behind his fist and head at the hit: three nested layers so it can pop in, turn slowly
  // through the payoff and shrink away as he falls, each on its own.
  // (never over the words: its top, even at the pop's overshoot, stays 6 px under them; rulebook section 6)
  // (the pair's: smaller, behind the two hands where they meet)
  // (the hop's: a smaller punch flash centred on the raised fist, beside his head, never behind it)
  const sz = Math.round(FIG_W * (hi ? 1.05 : p.hop ? 0.6 : 1.3) * u);
  const scy = Math.max(py(p.apex + (hi ? HANDS_UP - 6 : p.hop ? HOP_STAR_UP : STAR_UP)), postBot + 6 + sz * 0.57);
  const sxy = [px(hi ? 0 : (p.hop ? HOP_STAR_X : STAR_X) * dir) - sz / 2, scy - sz / 2];
  const starOut = J && P.star && !p.calm ? s.layer({ k: 1, c: '#00000000', x: sxy[0], y: sxy[1], w: sz, h: sz, ox: 0.5, oy: 0.5 }) : -1;
  const starPop = starOut >= 0 ? s.layer({ k: 1, c: '#00000000', x: 0, y: 0, w: sz, h: sz, ox: 0.5, oy: 0.5, p: starOut, op: 0 }) : -1;
  const starTurn = starPop >= 0 ? s.layer({ i: P.star, x: 0, y: 0, w: sz, h: sz, ox: 0.5, oy: 0.5, p: starPop }) : -1;
  // The ball of light, with two fainter ones trailing it.
  const orbs = B.orb && P.orb ? [1, 0.5, 0.25].map((op, i) => {
    const z = ORB * (big ? 1.15 : 1) * (1 - 0.18 * i);
    return { l: s.layer({ i: P.orb, x: cx - z / 2, y: ground - z / 2, w: z, h: z, op: 0 }), op, lag: i * 0.035 };
  }) : [];
  // The dive's splash at the bottom edge: a ring of light and drops of light thrown up, falling back under gravity.
  const sx = cx, sy = H - 10;
  const ring = B.splash > 0 && P.ring ? s.layer({ i: P.ring, x: sx - 70, y: sy - 14, w: 140, h: 28, op: 0 }) : -1;
  const drops = B.splash > 0 && P.drop ? [[-150, 620], [-70, 820], [10, 900], [90, 760], [170, 600]].map(([vx, vy]) => ({ l: s.layer({ i: P.drop, x: sx - DROP / 2, y: sy - DROP / 2, w: DROP, h: DROP, op: 0 }), vx, vy })) : [];
  const skip = s.region(null, ['skip'], 'skip');

  const spring = 'cubic-bezier(.2, 1.5, .35, 1)';
  s.cue('in', () => {
    s.anim(dim, [{ opacity: 0 }, { opacity: 1 }], { d: 160, easing: 'ease-out' });
    if (still) {
      // Reduce Motion: only fades.
      s.anim(holder, [{ opacity: 0 }, { opacity: 1 }], { d: 240, dl: 80, easing: 'ease-out', fill: 'backwards' });
      for (const l of [preL, postL, glow]) if (l >= 0) s.anim(l, [{ opacity: 0 }, { opacity: l === glow ? 0.75 : 1 }], { d: 240, dl: 120, easing: 'ease-out', fill: 'backwards' });
      s.hap(120, [10]);
      s.ev(endMs, 'end');
      return;
    }
    const nT = ms(numT);
    // The trail: the lines shoot up behind it as it comes in at the bottom and thin out as it slows.
    lines.forEach((l, i) => {
      s.anim(l, [{ opacity: 0, transform: 'translate(0px, 80px) scale(1, .2)' }, { opacity: 1, transform: 'translate(0px, -40px) scale(1, 1)', offset: 0.45 },
        { opacity: 0, transform: 'translate(0px, -160px) scale(.6, .5)' }], { d: 360, dl: Math.max(0, ms(E.in) - 40) + i * 25, easing: 'ease-out', fill: 'backwards' });
    });
    // The number: popped in on a spring and settling with a small squash; a hit punches it in harder, from its foot.
    s.anim(holder, B.hit ? [
      { opacity: 0, transform: 'scale(.15, .3)' }, { opacity: 1, transform: 'scale(1.3, 1.22)', offset: 0.28 },
      { transform: 'scale(.9, 1.06)', offset: 0.55 }, { transform: 'scale(1.04, .98)', offset: 0.78 }, { opacity: 1, transform: 'scale(1)' },
    ] : [
      { opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1.18, 1.1)', offset: 0.42 },
      { transform: 'scale(.94, 1.04)', offset: 0.7 }, { opacity: 1, transform: 'scale(1)' },
    ], { d: B.hit ? 460 : 420, dl: B.hit ? nT : nT - 40, easing: 'ease-out', fill: 'backwards' });
    // (the acted five's hit lands on the number too: a small bump from its foot)
    if (J) s.anim(numL, [{ transform: 'scale(1)' }, { transform: 'scale(1.08, 1.12)', offset: 0.3 }, { transform: 'scale(.98, 1)', offset: 0.65 }, { transform: 'scale(1)' }], { d: 320, dl: ms(J.hit - 0.04), easing: 'ease-out' });
    if (flash >= 0) s.anim(flash, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1)', offset: 0.18 }, { opacity: 0, transform: 'scale(1.7)' }], { d: 300, dl: nT, easing: 'ease-out', fill: 'backwards' });
    for (const l of [preL, postL]) if (l >= 0) s.anim(l, [{ opacity: 0, transform: 'translate(0px, 10px) scale(.9)' }, { opacity: 1, transform: 'none' }], { d: 260, dl: ms(wordsT), easing: spring, fill: 'backwards' });
    s.anim(glow, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1.15)', offset: 0.5 }, { opacity: 0.75, transform: 'scale(1)' }], { d: 520, dl: nT - 40, easing: 'ease-out', fill: 'backwards' });
    if (rays >= 0) {
      s.anim(rays, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1)' }], { d: 420, dl: nT, easing: spring, fill: 'backwards' });
      s.anim(rays, [{ transform: 'rotate(0deg)' }, { transform: `rotate(${36 * dir}deg)` }], { d: dur, easing: 'linear' });
    }
    if (J && pool >= 0) {
      const L0 = ms(J.lands[0]), L1 = ms(J.lands[1]), t0 = Math.max(0, L0 - 180), t1 = L1 + 520, d = t1 - t0, o = (t: number) => (t - t0) / d;
      s.anim(poolOut, [{ opacity: 0, offset: 0 }, { opacity: 1, offset: o(L0 + 40) }, { opacity: 1, offset: o(L1 + 240) }, { opacity: 0, offset: 1 }], { d, dl: t0, easing: 'linear', fill: 'both' });
      const pd = L1 - L0 + 300, q = (t: number) => t / pd;
      s.anim(pool, [{ transform: 'scale(.55, .7)', offset: 0 }, { transform: 'scale(1.16, 1.28)', offset: q(80) }, { transform: 'scale(1)', offset: q(300) },
        { transform: 'scale(1)', offset: q(L1 - L0) }, { transform: 'scale(1.14, 1.26)', offset: q(L1 - L0 + 80) }, { transform: 'scale(1)', offset: 1 }], { d: pd, dl: L0, easing: 'ease-out', fill: 'backwards' });
    }
    if (J && starPop >= 0) {
      const hit = ms(J.hit - 0.04);
      s.anim(starPop, [{ opacity: 0, transform: 'scale(.15) rotate(-20deg)' }, { opacity: 1, transform: 'scale(1.14, 1.1) rotate(4deg)', offset: 0.4 },
        { transform: 'scale(.95) rotate(-1deg)', offset: 0.7 }, { opacity: 1, transform: 'scale(1) rotate(0deg)' }], { d: 340, dl: hit, easing: 'ease-out', fill: 'backwards' });
      s.anim(starTurn, [{ transform: 'rotate(0deg)' }, { transform: `rotate(${14 * dir}deg)` }], { d: ms(J.fall) - hit, dl: hit, easing: 'linear' });
      // (the hop's is the punch's flash: it shrinks back into the fist that threw it during the pumping, gone well before
      // he falls through it, so it never sits round his head like a halo)
      const gone = p.hop ? { d: 180, dl: hit + 260, to: 'scale(.2)' }
        : { d: 260, dl: ms(J.fall) + 40, to: 'scale(.3)' };
      s.anim(starOut, [{ opacity: 1, transform: 'translate(0px, 0px) scale(1)' }, { opacity: 0, transform: gone.to }], { d: gone.d, dl: gone.dl, easing: 'ease-in', fill: 'forwards' });
    }
    if (halo >= 0 && star) s.anim(halo, [{ opacity: 0, transform: 'scale(.25)' }, { opacity: 1, transform: 'scale(.7)', offset: 0.15 }, { opacity: 0, transform: `scale(${big ? 2.6 : 2.1})` }], { d: 520, dl: ms(star.t), easing: 'ease-out', fill: 'backwards' });
    // The ball of light: its path sampled from the one gravity (moveLib.ts), each trailing ball a little behind.
    if (B.orb) {
      const O = B.orb;
      for (const o of orbs) {
        // (gone the moment it bursts into the number: the last keyframe, which the phone holds)
        const at = (t: number) => { const q = O.at(Math.max(O.from, t - o.lag)); return { x: q[0] * u, y: -q[1] * u, op: t >= O.to ? 0 : o.op }; };
        const sm = sampled(at, O.from + o.lag, O.to + 0.017);
        s.anim(o.l, sm.kfs, { d: sm.d, dl: sm.dl, easing: 'linear' });
      }
    }
    if (ring >= 0) s.anim(ring, [{ opacity: 0, transform: 'scale(.3, .5)' }, { opacity: 1, transform: 'scale(.6, .8)', offset: 0.1 }, { opacity: 0, transform: 'scale(2.3, 1.4)' }], { d: 460, dl: ms(B.splash), easing: 'ease-out', fill: 'backwards' });
    const gpx = G * u;
    for (const d of drops) {
      const sm = sampled((t) => { const q = t - B.splash; return { x: d.vx * q, y: -(d.vy * q - (gpx * 0.16 * q * q) / 2), op: q < 0.3 ? 1 : Math.max(0, 1 - (q - 0.3) / 0.25) }; }, B.splash, B.splash + 0.55);
      s.anim(d.l, sm.kfs, { d: sm.d, dl: sm.dl, easing: 'linear' });
    }
    // Haptics only: a tick as it comes in, one with every clap or burst, a firm one for a hit, the number, the splash.
    s.hap(ms(E.in), [8]);
    // (the acted five: a light tick as he sees the number; the high five: when the friend's look meets the user's)
    if (J) s.hap(ms(J.look), [6]);
    // (the one-jump five: one firm tick with the fist)
    if (J && p.calm) s.hap(ms(J.hit), [12]);
    // (the hop: a soft tick each time his feet land)
    for (const t of J?.lands ?? []) s.hap(ms(t), [7]);
    for (const b of B.bursts) s.hap(ms(b.t), b.p > 0.8 ? [14] : [8]);
    if (!B.bursts.some((b) => Math.abs(b.t - numT) < 0.03)) s.hap(nT, [10]);
    if (B.splash > 0) s.hap(ms(B.splash), [12]);
    s.ev(nT, 'num');
    B.bursts.forEach((b, i) => s.ev(ms(b.t), `b${i}`));
    if (B.splash > 0) s.ev(ms(B.splash), 'splash');
    // Gone once it has dropped back out of sight.
    s.ev(endMs, 'end');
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
  const close = (t: number, actor = t) => {
    if (closed) return;
    closed = true;
    stage.call('sparksDo', { id: sid, a: 'off', ms: t });
    me.hide(0, actor);
    fr?.hide(0, actor);
    void (played?.end(t) ?? Promise.resolve()).then(() => done());
  };
  const burst = (x: number, y: number, k: number, power: number) => stage.call('sparksDo', { id: sid, a: 'burst', x, y, n: Math.round(k * (lite ? 0.6 : 1)), power });
  const on = (e: MomentEvent) => {
    // (the number bursts where it arrives, the uppercut's at the fist that hits it; claps, the star and the hug at the body)
    if (e.n === 'num') { if (name !== 'uppercut' && !p.calm) burst(cx, numY, big ? 46 : B.hit ? 36 : 28, big || B.hit ? 1.05 : 0.8); }
    else if (/^b\d+$/.test(e.n)) {
      const b = B.bursts[Number(e.n.slice(1))];
      if (b) burst(name === 'uppercut' ? cx : px(b.x), name === 'uppercut' ? numY + inkBelow(NUM_SIZE(n)) * 0.5 : py(b.y), b.n, b.p);
    } else if (e.n === 'splash') burst(sx, sy, big ? 30 : 20, 0.75);
    else if (e.n === 'end') close(200, J ? 0 : 200);
    else if (e.n === 'skip') close(140);
  };
  const tv = trackV(n, mv), fv = (tv ^ 1) | 2;
  await Promise.all([ready([P.num, P.pre, P.post, P.line, P.ring, P.halo, P.orb, P.drop, P.star].filter((i) => i), 700),
    (still ? Promise.resolve() : Promise.all([me.warmMove(g, p.rise, p.apex, true, tv), fr?.warmMove(g, p.rise, p.apex, true, fv)])).catch(() => {})]);
  try { played = await play(s, on); } catch { stage.call('sparksDo', { id: sid, a: 'off', ms: 0 }); me.hide(0, 0); fr?.hide(0, 0); return; }
  const [vk] = verOf(n, mv);
  if (still) {
    // (Reduce Motion: the pair stand side by side under the number, laughing)
    const r = { ...p.rect, y: ground - Math.round(GROUND * u) }, off = fr ? Math.round(HI5_APART * u * (tv ? -1 : 1)) : 0;
    me.place({ ...r, x: r.x - off }, 0, true, false); me.face('laugh', dur);
    if (fr) { fr.place({ ...r, x: r.x + off }, 0, true, false); fr.face('laugh', dur); }
  } else {
    // The flight starts before the character is put on screen, so it is never seen standing anywhere; the two together.
    // (the friend's version is kept first, so the user's is the one remembered: never the same side twice running)
    await Promise.all([fr?.move(g, p.rise, p.apex, fv), me.move(g, p.rise, p.apex, tv)]);
    me.place(p.rect, 0, true, true);
    fr?.place(p.rect, 0, true, true);
  }
  keepVersion(vk, hi ? mv - HI : mv);
  // Never left on screen if the phone did not answer.
  setTimeout(() => close(200), dur + 600);
  return gone;
}

/** The moves by name, for the checks (appCheck.ts) and previews. */
export const ROW_MOVES = AIR;
