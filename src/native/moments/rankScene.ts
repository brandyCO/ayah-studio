// The Ranks moments as the phone's own scenes, built from their data (docs/native.md: a moment is a scene built from
// its data, never read from a hidden web moment): Monday's reveal (last week's emblem waits while the place counts
// down and the points up, then lifts away as the new one blooms in, sinks as the new one settles, or pulses with
// rings when staying) and the players passed (your row glides up the ladder past theirs). The layout is cel.css and
// ranks.css (.rkm-*) written out as numbers; the emblems and avatars are drawn from their own SVG. The page plays only
// the sounds, the sparks (Stage) and the characters' feelings.
import { sfx } from '../../ui/sfx';
import { holdPage, momentLight } from '../../ui/juice';
import { holdMoment } from '../../quiet';
import { rewardPalette, rgba } from '../../ui/theme';
import { avatarSvg, TIER_RING } from '../../ui/rankAvatars';
import { tierEmblem } from '../../ui/rankMoment';
import { dir } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { Scene, argb, drawCanvas, play, ready, want, type MomentEvent, type Played } from '../moment';
import * as stage from '../stage';
import { stageActor, type StageActor } from '../stageActor';
import { charState } from '../../ui/charStates';
import { nFlare } from './flare';
import { FONT, cText, celOk, cssBox, cssCol, cssText, measure, mixHex, paintBox, round, shadowBox, svgCanvas, tCol, tFont, text, tok, type Txt } from './draw';

interface Common { ok: string; colors: string[] }
export interface RankWeekData extends Common {
  kind: 'week';
  dir: 'up' | 'down' | 'stay';
  tier: number; tierNow: number;
  place: number; size: number; score: number;
  me: { avatar: number | null; figure: string | null; name: string };
  words: { kick: string; of: string; pts: string; title: string; sub: string; share?: string };
  /** Shares the week's card (moving up, or a top 3 place): a Share button above Continue. */
  share?: () => void;
}
export interface RankPassedRow { name: string; avatar: number | null; figure: string | null; tier: number; me: boolean }
export interface RankPassedData extends Common {
  kind: 'passed';
  /** The players passed (top first), then you. */
  rows: RankPassedRow[];
  /** Both characters under the ladder (yours, the first one passed), or null. */
  duo: { me: string; them: string } | null;
  words: { kick: string; title: string; sub: string; you: string };
}
export type RankData = RankWeekData | RankPassedData;

/** Plays it; false when the phone could not (nothing is shown then). Resolves when closed. */
export async function playRankScene(d: RankData): Promise<boolean> {
  try { return await run(d); } catch (e) { console.warn('[w] rank moment', e); return false; }
}

const vib = (p: number[]) => { try { navigator.vibrate?.(p); } catch { /* */ } };

async function run(d: RankData): Promise<boolean> {
  const SC = Math.min(3, window.devicePixelRatio || 1);
  const W = innerWidth, H = innerHeight, rtl = dir() === 'rtl';
  const P = rewardPalette();
  // cel.css / ranks.css themselves (tokens.ts): the night (--rw-night → --rw-night3), the words, stats, rows, Continue
  const IN = ['cel go rkm rkm-' + d.kind];
  const night = cssCol(tok('rw-night'), `hsl(${P.hue} 55% 13%)`), night3 = cssCol(tok('rw-night3'), `hsl(${P.hue} 35% 4%)`);
  const tKi = cssText('cel-kicker', [...IN, 'cel-text']), tTi = cssText('cel-title', [...IN, 'cel-text']), tSu = cssText('cel-sub', [...IN, 'cel-text']);
  const tStat = cssText('rkm-stat', [...IN, 'rkm-stats']), tNum = { ...cssText('rkm-num', [...IN, 'rkm-stats', 'rkm-stat']), wt: 700 }; // a <b> on the page: bolder than the stat (400 → 700)
  const tMe = cssText('rkm-me', IN), bMe = cssBox('rkm-me', IN);
  const soft = tCol(tStat, mixHex(P.hi, '#bbbbbb', 0.4)), subCol = tCol(tSu, soft);
  const pics: number[] = [];
  const pic = (key: string, make: () => HTMLCanvasElement | Promise<HTMLCanvasElement | null> | null) => { const i = want(key, make); pics.push(i); return i; };
  const tpic = (t: Txt) => pic(t.key, () => t.draw(SC));
  const avatarPic = (i: number | null, figure: string | null, tier: number, px: number) => pic(`rk-av|${i}|${figure}|${tier}|${px}|${SC}`, () => svgCanvas(px, px, '1 1 38 38',
    `<defs><clipPath id="c"><circle cx="20" cy="20" r="17"/></clipPath></defs><circle cx="20" cy="20" r="17" fill="rgba(255,255,255,.12)"/>`
    + `<g clip-path="url(#c)">${avatarSvg(i, figure)}</g><circle cx="20" cy="20" r="17.6" fill="none" stroke="${TIER_RING[Math.max(0, Math.min(4, tier))]}" stroke-width="2"/>`, SC));

  // The shared words: kicker, title, line, Continue (cel.css).
  const kickT = cText(d.words.kick.toUpperCase(), tKi, P.n3, Math.min(340, W - 32), rtl);
  const titleT = cText(d.words.title, tTi, '#f5f3f7', Math.min(340, W - 32), rtl);
  const subT = cText(d.words.sub, tSu, subCol, Math.min(340, W - 32), rtl);
  const ok = celOk(d.ok, IN, W - 36, rtl), okT = ok.T, okW = ok.w, okH = ok.h;

  const s = new Scene(W, H);
  const bg = s.layer({ k: 1, c: argb(night3), x: 0, y: 0, w: W, h: H });
  s.layer({ k: 3, st: [[0, argb(night)], [1, argb(night3)]], cx: 0.5, cy: 0.4, rx: 0.9, ry: 0.6, x: 0, y: 0, w: W, h: H, p: bg });
  const at = (t: Txt, x: number, y: number, p = -1, op = 0) => s.layer({ i: tpic(t), x, y, w: t.w, h: t.h, p, op });
  const okLayer = (x: number, y: number) => {
    const l = s.layer({ i: pic(`${ok.key}|${SC}`, () => ok.draw(SC)), x: x - 20, y: y - 20, w: okW + 40, h: okH + 40, op: 0 });
    s.layer({ i: tpic(okT), x: 20 + (okW - okT.w) / 2, y: 20 + (okH - okT.h) / 2, w: okT.w, h: okT.h, p: l });
    return l;
  };
  const rise = (l: number, dl: number, d = 500, title = false) => s.anim(l, title
    ? [{ opacity: 0, transform: 'translateY(14px) scale(.9)' }, { opacity: 1, transform: 'none' }]
    : [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { d, dl, easing: title ? 'cubic-bezier(.2, 1.3, .4, 1)' : 'ease-out', fill: 'backwards' });

  const sid = stage.stageOn() ? stage.stageId() : 0;
  const spark = (x: number, y: number, n: number, power: number) => { if (sid) stage.call('sparksDo', { id: sid, a: 'burst', x, y, n, power }); };
  const evs: Record<string, () => void> = {};
  const actors: StageActor[] = [];
  let closeAt = 900, okR = { x: 0, y: 0 };

  if (d.kind === 'week') {
    // ---- the column: the stage (min(64vw, 240) square), the words, Continue; centred like .cel
    const S = Math.min(W * 0.64, 240);
    const tc = TIER_RING[d.tierNow], tf = TIER_RING[d.tier];
    const numFont = tFont(tNum);
    const labFont = tFont(tStat);
    const countPts = d.score < 1000;
    const placeLab = text(d.words.of, labFont, soft, 140, 0, rtl);
    const ptsLab = text(d.words.pts, labFont, soft, 140, 0, rtl);
    measure.font = numFont;
    const placeW = measure.measureText(`#${d.size}`).width, ptsStr = d.score.toLocaleString();
    const ptsW = measure.measureText(ptsStr).width;
    const numH = Math.round(tNum.lh || (tNum.z ?? 28) * 1.1);
    const colW = [Math.max(placeW, placeLab.w), Math.max(ptsW, ptsLab.w)];
    const statsW = colW[0] + 22 + colW[1], statsH = numH + placeLab.h;
    const nameT = cText(d.me.name, tMe, '#ffffff', Math.min(240, W - 80), rtl);
    const mP = bMe.p ?? [4, 12, 4, 4], pillW = mP[3] + 30 + 8 + nameT.w + mP[1], pillH = 30 + mP[0] + mP[2];
    // Share (Ranks selling design): an outlined button of Continue's size just above it.
    const tOk = cssText('cel-ok', IN);
    const shareT = d.share && d.words.share ? text(d.words.share, tFont(tOk), '#ffffff', okW - 24, 0, rtl) : null;
    const shareH = shareT ? okH + 12 : 0;
    const total = S + 8 + 10 + kickT.h + 8 + statsH + 2 + 6 + titleT.h + 2 + subT.h + 10 + pillH + 10 + 14 + shareH + okH;
    let y = Math.max(24, (H - total) / 2);
    const stX = (W - S) / 2, stY = y; y += S + 8 + 10;
    const kickY = y; y += kickT.h + 8;
    const statsY = y; y += statsH + 2 + 6;
    const titleY = y; y += titleT.h + 2;
    const subY = y; y += subT.h + 10;
    const pillY = y; y += pillH + 10 + 14 + shareH;
    okR = { x: (W - okW) / 2, y: Math.min(y, H - 24 - okH) };

    // ---- the stage
    const st = s.layer({ k: 1, c: '#00000000', x: stX, y: stY, w: S, h: S });
    // The opening flare under the emblem (rankMoment.ts burst → flare.ts): up legendary and kept, stay rare.
    const fl = d.dir === 'down' ? null : nFlare(s, pics, d.dir === 'up' ? 3 : 1, S / 2, S / 2, S * 0.9, SC, d.dir === 'up' ? 0 : 2600, st);
    const E = S * 0.72, ex = (S - E) / 2;
    const emb = (n: number) => pic(`rk-em|${n}|${Math.round(E)}|${SC}`, () => svgCanvas(E, E, '0 0 100 100', tierEmblem(n).innerHTML, SC));
    const glowOf = (col: string) => s.layer({ k: 3, st: [[0, argb(col, 0.55)], [0.45, argb(col, 0.25)], [0.7, argb(col, 0)]], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5,
      x: ex - E * 0.25, y: ex - E * 0.25, w: E * 1.5, h: E * 1.5, p: st, op: 0 });
    const rays = s.layer({ k: 5, c: argb(tc, 0.3), sp: 22, wd: 6, st: [[0, '#ff000000'], [0.21, '#ff000000'], [0.707, '#00000000']], x: -0.3 * S, y: -0.3 * S, w: 1.6 * S, h: 1.6 * S, p: st, op: 0 });
    const RW = S * 0.8;
    const ring = s.layer({ i: pic(`rk-ring|${tc}|${Math.round(RW)}|${SC}`, () => drawCanvas(RW, RW, SC, (g) => {
      g.strokeStyle = tc; g.lineWidth = 2;
      g.beginPath(); g.arc(RW / 2, RW / 2, RW / 2 - 1, 0, Math.PI * 2); g.stroke();
    })), x: (S - RW) / 2, y: (S - RW) / 2, w: RW, h: RW, p: st, op: 0 });
    const stay = d.dir === 'stay';
    const gFrom = stay ? -1 : glowOf(tf);
    const from = stay ? -1 : s.layer({ i: emb(d.tier), x: ex, y: ex, w: E, h: E, p: st, op: 0 });
    const gTo = glowOf(tc);
    const to = s.layer({ i: emb(d.tierNow), x: ex, y: ex, w: E, h: E, p: st, op: 0 });
    let arrow = -1;
    if (!stay) {
      const col = d.dir === 'down' ? mixHex(tf, '#bbbbbb', 0.4) : tc;
      const aT = text(d.dir === 'down' ? '▼' : '▲', `800 30px ${FONT}`, col, 60, 0, false);
      arrow = at(aT, (S - aT.w) / 2, d.dir === 'down' ? S * 1.06 - aT.h : -0.06 * S, st);
    }

    // ---- the words
    const kick = at(kickT, (W - kickT.w) / 2, kickY);
    const stats = s.layer({ k: 1, c: '#00000000', x: (W - statsW) / 2, y: statsY, w: statsW, h: statsH, op: 0 });
    const colX = rtl ? [colW[1] + 22, 0] : [0, colW[0] + 22];
    measure.font = numFont;
    const gw = Math.ceil(Math.max(measure.measureText('0').width, measure.measureText('#').width) + 1);
    const strip = pic(`rk-gl|${numFont}|${SC}`, () => drawCanvas(gw * 11, numH, SC, (g) => {
      g.font = numFont; g.fillStyle = tCol(tNum, '#ffffff'); g.textAlign = 'center'; g.textBaseline = 'middle';
      '0123456789#'.split('').forEach((ch, j) => g.fillText(ch, gw * j + gw / 2, numH / 2 + 1));
    }));
    const placeN = s.layer({ k: 2, i: strip, gw, pw: gw - measure.measureText('0').width + measure.measureText('#').width, al: 1, pre: 1, v: d.size, x: colX[0] + colW[0] / 2 - (placeW + 40) / 2, y: 0, w: placeW + 40, h: numH, p: stats });
    const ptsN = countPts
      ? s.layer({ k: 2, i: strip, gw, al: 1, pre: 0, v: 0, x: colX[1] + colW[1] / 2 - (ptsW + 40) / 2, y: 0, w: ptsW + 40, h: numH, p: stats })
      : at(text(ptsStr, numFont, tCol(tNum, '#ffffff'), 200, 0, false), colX[1] + (colW[1] - ptsW) / 2 - 2, 0, stats, 1);
    at(placeLab, colX[0] + (colW[0] - placeLab.w) / 2, numH, stats, 1);
    at(ptsLab, colX[1] + (colW[1] - ptsLab.w) / 2, numH, stats, 1);
    const title = at(titleT, (W - titleT.w) / 2, titleY);
    const sub = at(subT, (W - subT.w) / 2, subY);
    // You: the pill with your avatar and name (.rkm-me).
    const pill = s.layer({ i: pic(`rk-pill|${Math.round(pillW)}|${SC}`, () => drawCanvas(pillW, pillH, SC, (g) => {
      paintBox(g, { ...bMe, r: pillH / 2 }, 0, 0, pillW, pillH, 'rgba(255,255,255,.08)');
    })), x: (W - pillW) / 2, y: pillY, w: pillW, h: pillH, op: 0 });
    s.layer({ i: avatarPic(d.me.avatar, d.me.figure, d.tierNow, 30), x: rtl ? pillW - mP[3] - 30 : mP[3], y: mP[0], w: 30, h: 30, p: pill });
    at(nameT, rtl ? mP[1] : mP[3] + 38, (pillH - nameT.h) / 2, pill, 1);
    const okL = okLayer(okR.x, okR.y);
    const okBtn = s.region([okR.x - 4, okR.y - 4, okW + 8, okH + 8], [], 'ok', false, true);
    let shareL = -1, shareBtn = -1;
    if (shareT) {
      const sy = okR.y - shareH;
      shareL = s.layer({ i: pic(`rk-share|${Math.round(okW)}|${okH}|${SC}`, () => drawCanvas(okW, okH, SC, (g) => {
        g.fillStyle = 'rgba(255,255,255,.1)'; g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2;
        g.beginPath(); g.roundRect(1, 1, okW - 2, okH - 2, Math.min(16, okH / 2)); g.fill(); g.stroke();
      })), x: okR.x, y: sy, w: okW, h: okH, op: 0 });
      s.layer({ i: tpic(shareT), x: (okW - shareT.w) / 2, y: (okH - shareT.h) / 2, w: shareT.w, h: shareT.h, p: shareL });
      shareBtn = s.region([okR.x - 4, sy - 4, okW + 8, okH + 8], [], 'share', false, true);
      evs.share = () => { sfx.pop(1); d.share?.(); };
    }
    const anywhere = s.region(null, [], 'ok', false, true);
    const lift = E;
    closeAt = 2400;

    s.cue('in', () => {
      s.anim(bg, [{ opacity: 0 }, { opacity: 1 }], { d: 300, easing: 'ease-out' });
      const wait = (l: number) => s.anim(l, [{ opacity: 0, transform: 'scale(.7)' }, { opacity: 1, transform: 'scale(1.04)', offset: 0.6 }, { opacity: 1, transform: 'scale(1)' }], { d: 1300, easing: 'ease-out' });
      if (stay) { wait(to); wait(gTo); } else { wait(from); wait(gFrom); }
      rise(kick, 500); rise(stats, 200); rise(title, 1550, 700, true); rise(sub, 1750); rise(pill, 1950); rise(okL, 2200);
      if (shareL >= 0) { rise(shareL, 2100); s.tap(2100, shareBtn, true); }
      s.count(placeN, d.size, d.place, 900, 250);
      if (countPts) s.count(ptsN, 0, d.score, 900, 250);
      s.ev(1150, 'counted');
      s.at(1150, () => s.anim(stats, [{ scale: '1' }, { scale: '1.08', offset: 0.4 }, { scale: '1' }], { d: 320, easing: 'ease-out' }));
      s.hap(0, [8]);
      s.tap(2200, okBtn, true);
      if (shareL < 0) s.tap(closeAt, anywhere, true); // with Share, only Continue closes it
      s.at(1300, () => {
        s.ev(0, 'go');
        if (d.dir === 'up') {
          s.anim(from, [{ opacity: 1, transform: 'none' }, { transform: 'scale(1.06)', offset: 0.3 }, { opacity: 0, transform: `translateY(${-0.46 * lift}px) scale(.5)` }], { d: 700, easing: 'cubic-bezier(.5, 0, .7, .4)' });
          s.anim(gFrom, [{ opacity: 1 }, { opacity: 0 }], { d: 600 });
          const bloomIn = [{ opacity: 0, transform: `translateY(${0.3 * lift}px) scale(.3)` }, { opacity: 1, transform: `translateY(${-0.03 * lift}px) scale(1.12)`, offset: 0.6 }, { opacity: 1, transform: 'none' }];
          s.anim(to, bloomIn, { d: 1000, dl: 350, easing: 'cubic-bezier(.2, 1.4, .4, 1)', fill: 'backwards' });
          s.anim(gTo, bloomIn, { d: 1000, dl: 350, easing: 'cubic-bezier(.2, 1.4, .4, 1)', fill: 'backwards' });
          s.anim(rays, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 0.9, transform: 'scale(1)' }], { d: 1200, dl: 400, easing: 'ease-out', fill: 'backwards' });
          s.anim(rays, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { d: 30000, it: 0, easing: 'linear' });
          s.anim(arrow, [{ opacity: 0, transform: 'translateY(60px) scale(.6)' }, { opacity: 1, offset: 0.4 }, { opacity: 1, transform: 'translateY(-8px) scale(1)' }], { d: 1100, dl: 200, easing: 'ease-out', fill: 'backwards' });
          fl?.burst();
          s.ev(350, 'motes');
        } else if (d.dir === 'down') {
          s.anim(from, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateY(${0.26 * lift}px) scale(.82)` }], { d: 900, easing: 'ease-in' });
          s.anim(gFrom, [{ opacity: 1 }, { opacity: 0 }], { d: 700 });
          const settle = [{ opacity: 0, transform: `translateY(${-0.22 * lift}px) scale(.9)` }, { opacity: 1, transform: 'none' }];
          s.anim(to, settle, { d: 1100, dl: 500, easing: 'cubic-bezier(.2, .9, .3, 1)', fill: 'backwards' });
          s.anim(gTo, settle, { d: 1100, dl: 500, easing: 'cubic-bezier(.2, .9, .3, 1)', fill: 'backwards' });
          s.anim(arrow, [{ opacity: 0, transform: 'translateY(-20px)' }, { opacity: 0.8, offset: 0.4 }, { opacity: 0, transform: 'translateY(16px)' }], { d: 1200, easing: 'ease-in-out' });
          s.hap(0, [10]);
        } else {
          s.anim(ring, [{ opacity: 0.9, transform: 'scale(.85)' }, { opacity: 0, transform: 'scale(1.5)' }], { d: 1600, it: 2, easing: 'ease-out' });
          s.anim(gTo, [{ opacity: 1, transform: 'scale(1)' }, { opacity: 1, transform: 'scale(1.35)', offset: 0.5 }, { opacity: 1, transform: 'scale(1)' }], { d: 1600, easing: 'ease-in-out' });
          fl?.burst();
        }
      });
    });
    // Your character watches beside the emblem (.rkm-actor: start -24 %, bottom -8 %, 40 % wide).
    const aw = S * 0.4, ah = aw * 262 / 200;
    const me = stageActor('rkm-actor', d.me.figure, aw);
    if (me) { me.place({ x: rtl ? stX + S * 1.24 - aw : stX - S * 0.24, y: stY + S * 1.08 - ah, w: aw, h: ah }, 0, true); actors.push(me); }
    const cx = stX + S / 2, cy = stY + S / 2;
    evs.counted = () => sfx.tick();
    evs.go = () => {
      if (d.dir === 'up') { spark(cx, cy, 70, 1.05); sfx.open(); me?.proud(); }
      else if (d.dir === 'stay') { spark(cx, cy, 28, 0.6); sfx.pop(2); me?.happy(); me?.face('proud', 1800); }
      else { vib([10]); me?.encourage(); }
    };
    evs.motes = () => { if (sid) stage.call('sparksDo', { id: sid, a: 'motes', on: true }); sfx.shimmer(); };
  } else {
    // ---- the ladder (.rkm-ladder: rows 52 tall, 8 apart; min(86vw, 320) wide), the duo, the words
    const LW = Math.min(W * 0.86, 320);
    const n = d.rows.length, k = n - 1, ROW = 60, RH = 52;
    const ladH = n * RH + (n - 1) * 8;
    const duoH = d.duo ? 14 + 92 * 262 / 200 : 0;
    const total = ladH + duoH + 10 + kickT.h + 4 + titleT.h + 2 + subT.h + 10 + 14 + okH;
    let y = Math.max(24, (H - total) / 2);
    const lx = (W - LW) / 2, ly = y; y += ladH;
    const duoY = y + 14; y += duoH + 10;
    const kickY = y; y += kickT.h + 4;
    const titleY = y; y += titleT.h + 2;
    const subY = y; y += subT.h + 10 + 14;
    okR = { x: (W - okW) / 2, y: Math.min(y, H - 24 - okH) };
    // The opening flare under the ladder as your row lands (rankMoment.ts burst(40) → flare.ts, epic).
    const fl = nFlare(s, pics, 2, W / 2, ly + duoH / 2 + 22, Math.min(420, Math.min(LW, ladH + duoH) * 0.9), SC, 2600);

    const RI = [...IN, 'rkm-ladder'];
    const bRow = cssBox('rkm-row', RI), bRowMe = cssBox('rkm-row me', RI), tName = cssText('rkm-name', [...RI, 'rkm-row']);
    const bYou = cssBox('rk-you', [...RI, 'rkm-row me', 'rkm-name']), tYou = cssText('rk-you', [...RI, 'rkm-row me', 'rkm-name']);
    const tUp = cssText('rkm-up', [...RI, 'rkm-row me']), tDown = cssText('rkm-down', [...RI, 'rkm-row']);
    const nameFont = tFont(tName);
    const fit = (s0: string, max: number) => {
      measure.font = nameFont;
      if (measure.measureText(s0).width <= max) return s0;
      let t = s0;
      while (t.length > 1 && measure.measureText(`${t}…`).width > max) t = t.slice(0, -1);
      return `${t.trimEnd()}…`;
    };
    const rowL = d.rows.map((r, i) => {
      const hold = s.layer({ k: 1, c: '#00000000', x: lx, y: ly + i * (RH + 8), w: LW, h: RH });
      const bgP = pic(`rk-row|${r.me ? P.n3 : ''}|${Math.round(LW)}|${SC}`, () => drawCanvas(LW + 48, RH + 48, SC, (g) => {
        shadowBox(g, r.me ? bRowMe : bRow, 24.5, 24.5, LW - 1, RH - 1, SC, r.me ? rgba(P.n3, 0.3) : 'rgba(255,255,255,.07)');
      }));
      const l = s.layer({ i: bgP, x: -24, y: -24, w: LW + 48, h: RH + 48, p: hold, op: 0 });
      const av = 34, ax = rtl ? 24 + LW - 9 - av : 24 + 9;
      s.layer({ i: avatarPic(r.avatar, r.figure, r.tier, av), x: ax, y: 24 + (RH - av) / 2, w: av, h: av, p: l });
      const youT = r.me ? cText(d.words.you, tYou, '#ffffff', 80, rtl) : null;
      const yP = bYou.p ?? [1, 6, 1, 6], youW = youT ? youT.w + yP[1] + yP[3] : 0;
      const arrT = cText(r.me ? '▲' : '▼', r.me ? tUp : tDown, r.me ? '#4ade80' : '#f87171', 30, false);
      const nameMax = LW - 9 - av - 10 - 14 - arrT.w - 10 - (youW ? youW + 6 : 0);
      const nameT = cText(fit(r.name, nameMax), tName, '#ffffff', nameMax + 8, rtl);
      const nx = rtl ? ax - 10 - nameT.w : ax + av + 10;
      at(nameT, nx, 24 + (RH - nameT.h) / 2, l, 1);
      if (youT) {
        const yx = rtl ? nx - 6 - youW : nx + nameT.w + 6, yh = youT.h + yP[0] + yP[2];
        const yl = s.layer({ i: pic(`rk-you|${Math.round(youW)}|${SC}`, () => drawCanvas(youW, yh, SC, (g) => {
          paintBox(g, { ...bYou, r: yh / 2 }, 0, 0, youW, yh, P.deep);
        })), x: yx, y: 24 + (RH - yh) / 2, w: youW, h: yh, p: l });
        at(youT, yP[3], yP[0], yl, 1);
      }
      const arr = at(arrT, rtl ? 24 + 14 : 24 + LW - 14 - arrT.w, 24 + (RH - arrT.h) / 2, l, 0);
      return { hold, l, arr };
    });
    const kick = at(kickT, (W - kickT.w) / 2, kickY);
    const title = at(titleT, (W - titleT.w) / 2, titleY);
    const sub = at(subT, (W - subT.w) / 2, subY);
    const okL = okLayer(okR.x, okR.y);
    const okBtn = s.region([okR.x - 4, okR.y - 4, okW + 8, okH + 8], [], 'ok', false, true);
    const anywhere = s.region(null, [], 'ok', false, true);
    const mine = rowL[rowL.length - 1];
    const T = 260;
    closeAt = 900;
    s.cue('in', () => {
      s.anim(bg, [{ opacity: 0 }, { opacity: 1 }], { d: 300, easing: 'ease-out' });
      rowL.forEach(({ l }, i) => s.anim(l, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { d: 280, dl: i * 40, easing: 'ease-out', fill: 'backwards' }));
      rise(kick, 100, 350); rise(title, 450, 500, true); rise(sub, 600, 400); rise(okL, 750, 350);
      s.tap(750, okBtn, true);
      s.tap(closeAt, anywhere, true);
      s.at(T, () => {
        s.ev(0, 'go');
        rowL.slice(0, -1).forEach(({ hold }) => s.anim(hold, [{ transform: 'translateY(0px)' }, { transform: `translateY(${ROW}px)` }], { d: 380, dl: 120, easing: 'cubic-bezier(.3, 0, .2, 1)', fill: 'backwards' }));
        s.anim(mine.hold, [{ transform: 'translateY(0px) scale(1)' }, { transform: `translateY(${-ROW * k}px) scale(1.04)` }], { d: 520, easing: 'cubic-bezier(.45, -0.15, .25, 1.25)' });
        for (const r of rowL) s.anim(r.arr, [{ opacity: 0 }, { opacity: 1 }], { d: 200, dl: 450, fill: 'backwards' });
        for (let j = 0; j < k; j++) s.ev(120 + j * 90, 'tick');
        s.ev(480 + k * 60, 'landed');
        fl.burst(480 + k * 60);
        s.at(480 + k * 60, () => s.anim(mine.l, [{ scale: '1' }, { scale: '1.12', offset: 0.4 }, { scale: '1' }], { d: 320, easing: 'ease-out' }));
      });
    });
    // Both characters under the ladder (.rkm-duo: 92 px each, 6 apart): theirs first, then yours.
    let meA: StageActor | null = null, themA: StageActor | null = null;
    if (d.duo) {
      const aw = 92, ah = aw * 262 / 200;
      themA = stageActor('rkm-duo-a', d.duo.them, aw);
      meA = stageActor('rkm-duo-a', d.duo.me, aw);
      const xs = rtl ? [W / 2 + 3, W / 2 - 3 - aw] : [W / 2 - 3 - aw, W / 2 + 3];
      [themA, meA].forEach((a, i) => { if (a) { a.place({ x: xs[i], y: duoY, w: aw, h: ah }, 0, true); actors.push(a); } });
    }
    evs.go = () => sfx.whoosh();
    evs.tick = () => sfx.tick();
    evs.landed = () => {
      spark(W / 2, ly + 22, 40, 0.7);
      sfx.shimmer();
      if (meA && themA) { charState(meA, 'cheer'); window.setTimeout(() => charState(themA, 'wave'), 350); }
    };
  }
  s.data.start = 'in';
  s.own.push(...pics);

  // ---- played
  if (sid) stage.call('sparks', { id: sid, rect: { x: 0, y: 0, w: W, h: H }, dpr: stage.dpr(), lite: momentLight(), colors: d.colors.map((x) => stage.argb(x)) });
  let played: Played | null = null, closed = false;
  let done!: () => void;
  const finished = new Promise<void>((r) => { done = r; });
  const close = () => {
    if (closed) return;
    closed = true;
    window.removeEventListener('hashchange', close);
    document.removeEventListener('keydown', onKey);
    if (sid) stage.call('sparksDo', { id: sid, a: 'off', ms: 200 });
    for (const a of actors) a.hide(0, 220);
    holdPage(false);
    void (played?.end(260) ?? Promise.resolve()).then(() => done());
  };
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
  const on = (e: MomentEvent) => {
    if (e.n === 'ok') { close(); return; }
    if (!closed) evs[e.n]?.();
  };
  // The wait for the pictures already holds what passes through the native bridge in the background (quiet.ts: the page
  // fonts, translations, hadith lists), not only the moment once it plays: right after a start they shared it with the
  // reveal's emblem and text (QA 2026-12-25: only the rays for 15 s at 6x). The page is covered only once the moment
  // plays (holdPage below), so Ranks' podium never disappears while the pictures are still on their way.
  holdMoment(true);
  try {
    await ready(pics, 2500);
    try { played = await play(s, on); } catch {
      if (sid) stage.call('sparksDo', { id: sid, a: 'off', ms: 0 });
      for (const a of actors) a.hide(0, 0);
      return false;
    }
    // The characters come in beside the emblem / under the ladder (the web's fg-actor-in, .5 s late).
    for (const a of actors) a.show(0, 500, 400);
    window.addEventListener('hashchange', close);
    document.addEventListener('keydown', onKey);
    holdPage(true);
  } finally { holdMoment(false); }
  await finished;
  return true;
}
