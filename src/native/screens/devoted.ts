// #/me/devoted on the phone (docs/native.md, docs/devoted.md): the Devoted plan laid out by the kit from the app's own
// state: what is always free, what Devoted adds, the plans with the store's own prices (yearly, monthly, family, and the
// Ramadan year in its window), the trial line, Restore; when on: the plan's state, Manage, the streak repair and the
// family with its hifz board. #/me/devoted/{CODE} is a family invite: a sheet asks to join.
// Also here: the short offer sheet shown after a good moment (offerAfterMoment) and the trial reminder.
import { colN, row, safe, type N } from '../nativeUi';
import { Taps, alpha, iconArt, img, lightStarK, meCard, surface, svgArt, tx, type Built, type Look } from './base';
import { nativeSheet } from '../kit';
import { bigBtn } from './dialogs';
import { dvt, type DevotedKey } from '../../i18n/devoted';
import { locale, t } from '../../i18n';
import { haptic, toast } from '../../ui/dom';
import { account, signIn } from '../../cloud/auth';
import { buy, canBuy, manage, myFamily, joinFamily, leaveFamily, removeFromFamily, refreshDevoted, restore, storeOffers, type Family, type Offer } from '../../cloud/billing';
import { devoted, FREE_VOICE_CHECKS, repairLeft, type Plan } from '../../data/devoted';
import { noteClosedPlans, offerDeclined, offerDue, offerShown, offerTaken, ramadanWindow, winbackDue, winbackShown, type OfferWhy } from '../../data/offers';
import { pitch } from '../../data/devotedPitch';
import { repairStreak } from '../../data/shop';
import { streak } from '../../data/journey';
import { isIOS, shareableLink } from '../../native';
import { feel } from '../../haptics';
import { crestArt } from './devotedTag';
import { drawn, drawnDone } from './base';
import { hijriDate } from '../../data/hijri';
import { DEVOTED_SETS, encode, figureSvg } from '../../ui/figure';
import { SIGN } from '../../ui/figureBuilder';
import { DEVOTED_PERSONAS } from '../../data/persona';
import { devotedDiscEl, devotedFig } from '../../ui/devotedLook';
import { ownsPiece } from '../../data/wardrobe';
import { rt, type RankKey } from '../../i18n/ranks';
import { scheduleInexact } from '../../inexactNotes';
import { VOICE_CHECK } from '../../voiceCheck';

// Devoted's colour role: a deep violet with the Light's gold (flat, a darker edge; no gradient on buttons).
const VIOLET = '#ff7c4dff', VIOLET_E = '#ff5b34d6', GOLD = '#ffffc83d', WHITE = '#ffffffff';
// The page's night: deep violet into near black; text white and lilac; cards a veil of white.
const SKY0 = '#ff3a2490', SKY1 = '#ff22154f', NIGHT = '#ff140c30', INK = '#ffffffff', SOFT = '#ffd6ccf5', CARD = '#1affffff', LINE = '#26ffffff';
const card = (o: Partial<N>, ...k: (N | null)[]) => colN({ r: 22, p: [16, 16, 16, 16], bg: CARD, bd: [1, LINE], ...o }, ...k);
const num = (x?: string) => Number((x ?? '').split(':')[1]) || 0;
/** A yearly price as so much a month, in the store's own currency (from its micros; nothing made up). */
function perMonth(o?: Offer): string | undefined {
  if (!o || !o.micros || !o.currency) return undefined;
  try { return dvt('dv.eqMonth', { price: new Intl.NumberFormat(locale(), { style: 'currency', currency: o.currency, maximumFractionDigits: 2 }).format(o.micros / 1e6 / 12) }); } catch { return undefined; }
}
/** Days until the next Hijri month begins (the next look), by the Umm al-Qura calendar. */
function daysToNextMonth(): number {
  const now = new Date(), m = hijriDate(now)?.month;
  if (!m) return 0;
  for (let i = 1; i <= 31; i++) { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i); if (hijriDate(d)?.month !== m) return i; }
  return 0;
}
const store = () => dvt(isIOS() ? 'dv.appStore' : 'dv.play');
const day = (ms: number) => new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(ms));
const btnV = (label: string, tap: string | undefined, o: Partial<N> = {}): N =>
  row({ bg: tap ? VIOLET : alpha(VIOLET, 0.45), edge: [4, VIOLET_E], r: 16, minH: 54, jc: 'c', al: 'c', p: [12, 16, 12, 16], tap, label, ...o },
    tx(label, 17, WHITE, { wt: 900, ta: 'c' }));


const wornCode = (m: number) => encode(devotedFig(m));

/** The offer to show for a plan: the free-trial one when this account may have it, else the base plan. */
function pick(offers: Offer[], plan: Plan): Offer | undefined {
  const all = offers.filter((o) => o.plan === plan && !o.ramadan && !o.winback);
  return all.find((o) => o.trialDays > 0) ?? all.find((o) => o.basePlan === plan || o.plan === 'family') ?? all[0];
}

/** The joining moment (the phone's own scene); a toast where the phone cannot play it. */
async function welcome() {
  const m = await import('../moment');
  if (!m.momentsNative()) { toast(dvt('dv.thanks')); return; }
  const month = hijriDate(new Date())?.month ?? 0;
  const ok = await (await import('../moments/devotedScene')).playDevotedWelcome({ figure: wornCode(month),
    words: { kicker: dvt('dv.wKick'), title: dvt('dv.wTitle'), line: dvt(VOICE_CHECK ? 'dv.wLine' : 'dv.wLineNv', { month: dvt(`dv.month.${month}` as DevotedKey) }), go: dvt('dv.wGo') } });
  if (!ok) toast(dvt('dv.thanks'));
}

export function mount(root: HTMLElement, at?: string): () => void {
  let offers: Offer[] | null = null, storeDown = false, notYet = false, fam: Family | null = null, busy = false;
  let chosen: Plan | 'ramadan' = ramadanWindow() ? 'ramadan' : 'year';
  // Not yet Devoted: four full screens one after another, like Duolingo Super (owner 2026-12-14, "all in one single page,
  // not like Duolingo"): the look, Free beside Devoted, the year of looks, the free week and the plans.
  const STEPS = 6;
  let step = 0, slide: 1 | -1 | 0 = 0;
  const go = (to: number) => { if (to < 0) { history.back(); return; } haptic(6); slide = to > step ? 1 : -1;
    // The character leaves with its step (falls back with it), never cut off where it stood.
    if (step === 0 && to > 0) scr.actor('dv-me')?.hide(-Math.round(innerWidth * 0.28), 260); step = Math.min(STEPS - 1, to); scr.paint(); };
  const load = async () => {
    const [o] = await Promise.all([
      storeOffers().catch(() => { storeDown = true; return []; }),
      refreshDevoted().catch(() => { /* offline: the phone's last answer */ }),
    ]);
    offers = o;
    // No plans from the store (its products not set up yet, or no store on this phone): say so plainly, never a dead button.
    notYet = !o.length && canBuy() && !storeDown;
    if (!o.some((x) => x.ramadan) && chosen === 'ramadan') chosen = 'year';
    if (devoted().on && account()) fam = await myFamily().catch(() => null);
    scr.paint();
  };

  const act = async (f: () => Promise<void>) => { if (busy) return; busy = true; scr.paint(); try { await f(); } finally { busy = false; scr.paint(); } };
  const purchase = (o: Offer) => act(async () => {
    haptic(10);
    const r = await buy(o);
    if (r === 'signin') { await signIn().catch(() => { /* cancelled */ }); return; }
    if (r === 'done') { feel('confirm'); void welcome(); if (devoted().plan === 'family') fam = await myFamily().catch(() => null); void scheduleTrialReminder(); }
    else if (r === 'pending') toast(dvt('dv.pending'));
    else if (r === 'failed') toast(dvt('dv.failed'));
  });


  // The page in Devoted's own night (owner 2026-12-14, "even better designed", Duolingo Super's bar): the user's own
  // character, alive, in this month's look before its scene; the year of looks; Free beside Devoted; how the free week
  // works; the plans. Art carries the sheen; buttons stay flat violet with a darker edge (8 Dec rulebook).
  const scr = surface('devoted', root, async (tp: Taps, L: Look): Promise<Built> => {
    const d = devoted(), signedIn = !!account();
    const month = hijriDate(new Date())?.month ?? 0, set = DEVOTED_SETS[month];
    const worn = devotedFig(month), code = encode(worn);
    const W = innerWidth, HERO = Math.min(W - 64, 280), A = Math.round(HERO * 0.66), CAL = Math.min(52, Math.floor((W - 32 - 28 - 50) / 6));
    const mine = (m: number) => !!DEVOTED_SETS[m] && ownsPiece(DEVOTED_SETS[m][0]);
    const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    // Only the pictures this step shows, and the next step's in the background (QA run 195: all 21 pictures of every step
    // queued on the first open held it 13-31 s at 6x CPU). A member's page shows the calendar at once.
    const steps0 = !d.on, needCal = !steps0 || step === 3, needP = steps0 && step === 2;
    const calDraw = () => MONTHS.map((m) => { const bg = num(DEVOTED_SETS[m]?.[2]), dim = m !== month && !mine(m); return drawn(`dv-cal:${bg}:${CAL}:${dim ? 1 : 0}`, () => devotedDiscEl(bg, CAL, dim), CAL, CAL); });
    const [backK, checkK, lockK, crestK, crestS, starK, discK, ...calK] = await Promise.all([
      iconArt('back', 24, INK), iconArt('check', 14, NIGHT), iconArt('lock', 12, SOFT), crestArt(40), crestArt(20), lightStarK(26),
      drawn(`dv-disc:${worn.bg}:${HERO}`, () => devotedDiscEl(worn.bg, HERO), HERO, HERO),
      ...(needCal ? calDraw() : [])]);
    if (steps0 && step === 2) void calDraw();

    const steps = !d.on;
    const back = colN({ w: 42, h: 42, al: 'c', jc: 'c', r: 21, tap: tp.on(() => (steps ? go(step - 1) : (haptic(6), history.back()))), label: t('common.close') }, img(backK, 24));
    // Steps: back, the progress dots in the middle, and a way straight to the plans for those who already want it.
    const top = steps
      ? row({ p: [10, 12, 8, 12], gap: 6, al: 'c', bg: SKY0 }, back,
        row({ grow: 1, gap: 5, al: 'c', jc: 'c' }, ...Array.from({ length: STEPS }, (_, i) =>
          colN({ k: `p${i}`, w: i === step ? 22 : 8, h: 8, r: 4, bg: i <= step ? GOLD : alpha(INK, 0.28) }))),
        colN({ w: 92, h: 42, al: 'e', jc: 'c', tap: step < STEPS - 1 ? tp.on(() => go(STEPS - 1)) : undefined, label: dvt('dv.toPlans') },
          step < STEPS - 1 ? tx(dvt('dv.toPlans'), 14, GOLD, { wt: 800, ta: 'e', ln: 1 }) : null))
      : row({ p: [10, 12, 8, 12], gap: 6, al: 'c', bg: SKY0 }, back,
        row({ grow: 1, gap: 8, al: 'c' }, img(crestK, 30, 30), tx(dvt('dv.title'), 21, GOLD, { wt: 900, ln: 1 })));
    const big = (v: string): N => tx(v, 28, INK, { wt: 900, ta: 'c', lh: 34, anim: 'drop', k: `big${step}` });

    // The hero: this month's scene as a big gold-rimmed disc, the user's character standing in front of it, alive.
    const hero = colN({ al: 'c', gap: 8, p: [4, 0, 0, 0] },
      colN({ w: HERO + 40, h: Math.round(HERO * 1.08) + 20 },
        colN({ abs: [0, null, null, 0], w: HERO + 40, h: HERO + 40, r: (HERO + 40) / 2, bg: alpha(GOLD, 0.07) }),
        colN({ abs: [8, null, null, 8], w: HERO + 24, h: HERO + 24, r: (HERO + 24) / 2, bg: alpha(GOLD, 0.09) }),
        img(discK, HERO, HERO, { abs: [20, null, null, 20] }),
        ...([[0.02, 0.1, 26, 0], [0.86, 0.04, 20, 1], [0.92, 0.62, 16, 2], [0.04, 0.7, 14, 3]] as const).map(([fx, fy, z, i]) =>
          img(starK, z, z, { abs: [Math.round(fy * HERO), null, null, Math.round(fx * HERO)], anim: 'star', k: `st${i}` })),
        colN({ abs: [Math.round(HERO * 0.2) + 20, null, null, Math.round((HERO - A) / 2) + 20], w: A, h: Math.round(A * 1.25) }, tp.actor('dv-me', code, A, Math.round(A * 1.25)))),
      // Not yet Devoted: the person's own streak or hifz when there is one to speak of (only true numbers).
      d.on ? tx(dvt('dv.on'), 28, INK, { wt: 900, ta: 'c', lh: 34 })
        : (() => { const p = pitch(); return p ? tx(dvt(p.k, { n: p.n }), 25, INK, { wt: 900, ta: 'c', lh: 31 }) : tx(dvt('dv.head'), 28, INK, { wt: 900, ta: 'c', lh: 34 }); })(),
      d.on ? tx(d.member ? dvt('dv.through') : d.trial ? dvt('dv.trialEnds', { date: day(d.until) }) : d.renews ? dvt('dv.renews', { date: day(d.until) }) : dvt('dv.ends', { date: day(d.until) }), 15, SOFT, { wt: 700, ta: 'c', lh: 21 })
        : tx(dvt('dv.sub'), 15, SOFT, { wt: 500, ta: 'c', lh: 21 }),
      set ? row({ gap: 6, al: 'c', jc: 'c', p: [6, 12, 6, 12], r: 99, bg: alpha(GOLD, 0.14), bd: [1, alpha(GOLD, 0.5)], fit: true },
        tx(`${dvt('dv.monthNow')} · ${dvt(`dv.month.${month}` as DevotedKey)}`, 13, GOLD, { wt: 900 })) : null);

    // A member: this month's look, claimed or waiting.
    const claim = d.on && set ? card({ gap: 10 },
      tx(mine(month) ? dvt('dv.claimed') : dvt('dv.claimWait', { month: dvt(`dv.month.${month}` as DevotedKey) }), 18, INK, { wt: 900, ta: 'c' }),
      tx(set.map((x) => rt(`fb.${x.replace(':', '.')}` as RankKey)).join(' · '), 14, SOFT, { wt: 600, ta: 'c', lh: 20 }),
      mine(month) ? null : btnV(dvt('dv.claimNow'), tp.on(() => { haptic(8); location.hash = '#/me/wardrobe'; }))) : null;

    // The year of looks: all twelve Hijri months, this one lit, the ones claimed marked, the rest waiting.
    const left = daysToNextMonth();
    const calCell = (m: number, i: number) => colN({ grow: 1, al: 'c', gap: 3 },
      colN({ w: CAL + 6, h: CAL + 6, r: (CAL + 6) / 2, al: 'c', jc: 'c', bd: m === month ? [3, GOLD] : undefined },
        calK[i] ? img(calK[i], CAL, CAL) : colN({ w: CAL, h: CAL, r: CAL / 2, bg: alpha(GOLD, 0.12) })),
      tx(dvt(`dv.month.${m}` as DevotedKey), 10, m === month ? GOLD : SOFT, { wt: 800, ta: 'c', ln: 2, lh: 12 }),
      m === month ? colN({ p: [1, 6, 1, 6], r: 99, bg: GOLD, fit: true }, tx(dvt('dv.calNow'), 9, NIGHT, { wt: 900 }))
        : mine(m) ? colN({ w: 16, h: 16, r: 8, al: 'c', jc: 'c', bg: GOLD }, img(checkK, 12, 12)) : img(lockK, 12, 12));
    const cal = !needCal ? null : card({ gap: 12 },
      steps ? null : tx(dvt('dv.calHead'), 19, INK, { wt: 900 }),
      tx(dvt('dv.calSub'), 14, SOFT, { wt: 500, lh: 20 }),
      row({ gap: 4, al: 's' }, ...MONTHS.slice(0, 6).map((m, i) => calCell(m, i))),
      row({ gap: 4, al: 's' }, ...MONTHS.slice(6).map((m, i) => calCell(m, i + 6))),
      left ? tx(dvt('dv.calNext', { n: left }), 13, GOLD, { wt: 800, ta: 'c' }) : null);

    // The eight Devoted personalities, each on the user's own character (in this month's look) doing its own move: the
    // thing Devoted changes in every moment, shown as it will be (Marwan 2026-12-14, "display the devoted personalities").
    const PW = Math.floor((W - 32 - 3 * 8) / 4), PH = Math.round(PW * 1.12);
    const svgEl = (html: string) => { const t0 = document.createElement('template'); t0.innerHTML = html.trim(); return t0.content.firstElementChild as SVGSVGElement; };
    const pDraw = () => DEVOTED_PERSONAS.map((p) => drawn(`dv-p:${code}:${p}:${PW}`, () => svgEl(figureSvg(worn, { still: true, plain: true, pose: SIGN[p] })), PW - 8, PH - 8));
    const pK = needP ? await Promise.all(pDraw()) : [];
    if (steps0 && step === 1) void pDraw();
    const ptile = (i: number): N => colN({ k: `pt${i}`, w: PW, al: 'c', gap: 4, p: [6, 2, 8, 2], r: 16, bg: alpha(VIOLET, 0.22), bd: [1.5, alpha(GOLD, 0.35)] },
      img(pK[i], PW - 8, PH - 8, { anim: 'bob', k: `pb${i}` }),
      tx(dvt(`dv.persona.${DEVOTED_PERSONAS[i]}` as DevotedKey), 12, INK, { wt: 900, ta: 'c', ln: 1 }));
    const personas = !needP ? null : colN({ gap: 8 },
      row({ gap: 8 }, ...[0, 1, 2, 3].map(ptile)), row({ gap: 8 }, ...[4, 5, 6, 7].map(ptile)),
      tx(dvt('dv.personaNote'), 14, SOFT, { wt: 500, ta: 'c', lh: 20, p: [6, 4, 0, 4] }));

    // Free beside Devoted: the Devoted column lit in violet with a gold rim at its head.
    const C1 = 74, C2 = 92;
    const cell = (v: string | null, dv: boolean, last = false): N => colN({ w: dv ? C2 : C1, minH: 44, al: 'c', jc: 'c', p: [6, 4, 6, 4],
      ...(dv ? { bg: alpha(VIOLET, 0.32), r: last ? 14 : 0 } : {}) },
      v === '✓' ? colN({ w: 24, h: 24, r: 12, al: 'c', jc: 'c', bg: GOLD }, img(checkK, 14, 14)) : tx(v ?? '–', 13, dv ? INK : SOFT, { wt: dv ? 900 : 600, ta: 'c', lh: 17 }));
    const ROWS: [DevotedKey, string, string][] = [
      ...(VOICE_CHECK ? [['dv.cVoice', dvt('dv.vDay', { n: FREE_VOICE_CHECKS }), dvt('dv.vAll')] as [DevotedKey, string, string]] : []), ['dv.cLamps', dvt('dv.vDay', { n: 5 }), dvt('dv.vAll')],
      ['dv.cFreeze', '1', dvt('dv.vFreeze')], ['dv.cTasbih', dvt('dv.vPreview'), dvt('dv.vFull')],
      ['dv.cLook', '–', '✓'], ['dv.cPersona', '4', '12'], ['dv.cHifz', '–', dvt('dv.soon')], ['dv.cStudio', '–', dvt('dv.soon')]];
    const table = card({ gap: 0 },
      row({ al: 'e', p: [0, 0, 6, 0] }, tx(dvt('dv.cmpHead'), 19, INK, { wt: 900, grow: 1 }),
        colN({ w: C1, al: 'c', p: [0, 0, 8, 0] }, tx(dvt('dv.cmpFree'), 13, SOFT, { wt: 800 })),
        colN({ w: C2, al: 'c', gap: 2, p: [10, 4, 8, 4], r: 14, bg: alpha(VIOLET, 0.32), bd: [1.5, alpha(GOLD, 0.6)] }, img(crestS, 20, 20), tx(dvt('dv.tag'), 13, GOLD, { wt: 900 }))),
      ...ROWS.flatMap(([k, f, v], i) => [i ? row({}, colN({ grow: 1, h: 1, bg: LINE }), colN({ w: C1, h: 1, bg: LINE }), colN({ w: C2, h: 1, bg: alpha(VIOLET, 0.32) })) : null,
        row({ al: 'c' }, tx(dvt(k), 14, INK, { wt: 700, grow: 1, lh: 19, p: [8, 8, 8, 0] }), cell(f, false), cell(v, true, i === ROWS.length - 1))]));

    // The plans, with the store's own prices.
    const o = offers ?? [];
    const ram = o.find((x) => x.ramadan), yr = pick(o, 'year'), mo = pick(o, 'month'), fa = pick(o, 'family');
    const tile = (k: Plan | 'ramadan', off: Offer | undefined, title: string, line: string, badge?: string, eq?: string): N | null => {
      if (!off) return null;
      const on = chosen === k;
      return colN({ r: 18, p: [14, 16, 14, 16], gap: 3, bg: on ? alpha(VIOLET, 0.34) : CARD, bd: [2, on ? GOLD : LINE], edge: [4, on ? '#ff8a6a1c' : '#33000000'],
        tap: tp.on(() => { haptic(6); chosen = k; scr.paint(); }), label: title },
      row({ gap: 8, al: 'c' }, colN({ w: 22, h: 22, r: 11, al: 'c', jc: 'c', bd: [2, on ? GOLD : SOFT], bg: on ? GOLD : undefined }, on ? img(checkK, 14, 14) : null),
        tx(title, 17, INK, { wt: 900, grow: 1 }), badge ? colN({ p: [3, 9, 3, 9], r: 99, bg: GOLD, fit: true }, tx(badge, 11, NIGHT, { wt: 900 })) : null),
      row({ gap: 8, al: 'c', p: [0, 0, 0, 30] }, tx(line, 14, SOFT, { wt: 600, lh: 19, grow: 1 }), eq ? tx(eq, 14, GOLD, { wt: 900 }) : null));
    };
    const plans = d.on || !canBuy() ? null : colN({ gap: 10 },
      tile('ramadan', ram, dvt('dv.ramadan'), `${dvt('dv.perYear', { price: ram?.price ?? '' })} · ${dvt('dv.ramadanSub')}`, '🌙', perMonth(ram)),
      tile('year', yr, dvt('dv.year'), dvt('dv.perYear', { price: yr?.price ?? '' }), ram ? undefined : dvt('dv.best'), perMonth(yr)),
      tile('month', mo, dvt('dv.month'), dvt('dv.perMonth', { price: mo?.price ?? '' })),
      tile('family', fa, dvt('dv.family'), `${dvt('dv.perYear', { price: fa?.price ?? '' })} · ${dvt('dv.familySub')}`),
      offers === null ? tx('…', 16, SOFT, { ta: 'c' }) : null,
      storeDown ? tx(dvt('dv.noStore'), 14, SOFT, { wt: 600, ta: 'c' }) : null);
    const sel = chosen === 'ramadan' ? ram : chosen === 'year' ? yr : chosen === 'month' ? mo : fa;

    // How the free week works: today, the reminder two days before, the day the plan starts.
    const tlRow = (title: string, sub: string, lit: boolean, more: boolean) => row({ gap: 12, al: 's' },
      colN({ w: 22, al: 'c' }, colN({ w: 18, h: 18, r: 9, bg: lit ? GOLD : undefined, bd: lit ? undefined : [2.5, SOFT] }), more ? colN({ w: 2, h: 34, bg: LINE }) : null),
      colN({ grow: 1, gap: 2, p: [0, 0, 8, 0] }, tx(title, 15, lit ? GOLD : INK, { wt: 900 }), tx(sub, 13, SOFT, { wt: 500, lh: 18 })));
    const n = sel?.trialDays ?? 0;
    const timeline = !d.on && canBuy() && n > 2 ? card({ gap: 10 },
      tx(dvt('dv.tlHead'), 19, INK, { wt: 900 }),
      colN({ gap: 0 },
        tlRow(dvt('dv.tlToday'), dvt('dv.tlTodaySub'), true, true),
        tlRow(dvt('dv.tlDay', { n: n - 2 }), dvt('dv.tlRemind'), false, true),
        tlRow(dvt('dv.tlDay', { n }), dvt('dv.tlStart', { store: store() }), false, false))) : null;

    // Signed in and Devoted: the streak repair and the family.
    const lost = streak().lost;
    const repair = d.on && lost?.days.length && repairLeft() ? meCard(L, { gap: 8 },
      tx(dvt('dv.repairSub', { n: lost.n }), 15, L.text, { wt: 600, lh: 21 }),
      bigBtn(L, dvt('dv.repair'), tp.on(() => { if (repairStreak()) { feel('confirm'); toast(dvt('dv.repaired')); scr.paint(); } }))) : null;
    const famCard = fam ? card({ gap: 10 },
      tx(dvt('dv.famBoard'), 18, INK, { wt: 900 }),
      ...fam.members.map((m) => row({ gap: 10, al: 'c', p: [2, 0, 2, 0] },
        colN({ w: 36, h: 36, r: 18, al: 'c', jc: 'c', bg: alpha(GOLD, 0.2) }, tx((m.name || '?').slice(0, 1).toUpperCase(), 16, GOLD, { wt: 900 })),
        colN({ grow: 1 }, tx(m.name || dvt('dv.family'), 15, INK, { wt: 800, ln: 1 }), tx(`${dvt('dv.famPages', { n: m.pages })} · 🔥 ${m.streak}`, 13, SOFT, { wt: 600 })),
        fam!.owner && !m.owner ? colN({ p: [6, 10, 6, 10], r: 12, bd: [1.5, LINE], tap: tp.on(() => act(async () => { await removeFromFamily(m.id); fam = await myFamily(); })), label: dvt('dv.famRemove') }, tx(dvt('dv.famRemove'), 13, SOFT, { wt: 700 })) : null)),
      fam.owner ? (fam.members.length < fam.max ? btnV(dvt('dv.famInvite'), tp.on(() => void invite(fam!.code))) : tx(dvt('dv.famFull'), 14, SOFT, { wt: 600 }))
        : bigBtn(L, dvt('dv.famLeave'), tp.on(() => act(async () => { await leaveFamily(); fam = null; })), { on: false })) : null;

    const price = sel ? (sel.plan === 'month' ? dvt('dv.perMonth', { price: sel.price }) : dvt('dv.perYear', { price: sel.price })) : '';
    const dk = (...k: (N | null)[]) => colN({ p: [10, 16, 12, 16], gap: 8, bg: SKY1 }, ...k);
    const dock = d.on ? (d.member ? undefined : dk(btnV(dvt('dv.manage'), tp.on(() => void manage()))))
      : !canBuy() ? dk(tx(dvt('dv.inApp'), 15, SOFT, { wt: 600, ta: 'c', lh: 21 }))
      : !signedIn ? dk(tx(dvt('dv.signInWhy'), 13, SOFT, { wt: 500, ta: 'c', lh: 18 }),
        btnV(dvt('dv.signIn'), tp.on(() => void signIn().then(load).catch(() => { /* cancelled */ }))))
      : !sel && offers !== null ? dk(tx(dvt(notYet ? 'dv.notYet' : 'dv.noStore'), 14, SOFT, { wt: 600, ta: 'c', lh: 19 }))
      : dk(btnV(sel?.trialDays ? dvt('dv.startTrial', { n: sel.trialDays }) : dvt('dv.continue'), sel && !busy ? tp.on(() => void purchase(sel)) : undefined),
        sel ? tx(sel.trialDays ? dvt('dv.trialNote', { n: sel.trialDays, price, store: store() }) : dvt('dv.payNote', { price, store: store() }), 12, SOFT, { wt: 500, ta: 'c', lh: 17 }) : null);

    const restoreRow = canBuy() && signedIn && !d.member ? row({ jc: 'c', p: [6, 0, 6, 0], tap: tp.on(() => act(async () => { toast(dvt(await restore() ? 'dv.restored' : 'dv.nothing')); })), label: dvt('dv.restore') },
      tx(dvt('dv.restore'), 14, GOLD, { wt: 800 })) : null;

    const sky: [number, string][] = [[0, SKY0], [0.5, SKY1], [1, NIGHT]];
    const freeNote = tx(dvt('dv.free'), 13, SOFT, { wt: 500, lh: 19, ta: 'c' });
    if (d.on) return { top, dock, bg: SKY1, sky, body: colN({ p: [8, 16, 28, 16], gap: 16 }, hero, claim, repair, famCard, cal, table, freeNote, restoreRow) };
    // The steps: each fills the screen between the bar and the button, and slides in from the side it was asked from.
    const room = Math.max(420, innerHeight - 64 - (step < STEPS - 1 ? 92 : 150));
    const next = colN({ p: [10, 16, 14, 16], bg: SKY1 }, btnV(dvt('dv.continue'), tp.on(() => go(step + 1))));
    const sl = slide || undefined; slide = 0;
    const page = (...k: (N | null)[]) => colN({ p: [8, 16, 20, 16], gap: 16, minH: room, jc: 'c' }, ...k);
    // Each step leads with one big line; the last puts the plans first and the free-week promise under them.
    const body = step === 0 ? page(hero)
      : step === 1 ? page(big(dvt('dv.s1Head')), table)
      : step === 2 ? page(big(dvt('dv.pCharacter')), personas)
      : step === 3 ? page(big(dvt('dv.calHead')), cal)
      // Two screens at the end, as Duolingo does: how the free week works, then the plan pick (Marwan 2026-12-14).
      : step === 4 ? page(big(dvt(timeline ? 'dv.s4Head' : 'dv.s4Pick')), timeline ?? img(crestK, 96, 96, { self: 'c', anim: 'sheen', k: 'dvpage:4' }), freeNote)
      : plans ? page(big(dvt('dv.s4Pick')), plans, restoreRow)
      : page(img(crestK, 96, 96, { self: 'c', anim: 'sheen', k: 'dvpage:5' }), freeNote);
    return { top, dock: step < STEPS - 1 ? next : dock, bg: SKY1, sky, body, slide: sl, depth: true };
  }, ['devoted-changed', 'theme-changed', 'journey-changed']);

  async function invite(code: string) {
    haptic(6);
    const url = shareableLink(`#/me/devoted/${code}`), text = `${dvt('dv.famInviteText')} ${url}`;
    try { const { Share } = await import('@capacitor/share'); await Share.share({ text }); }
    catch { try { await navigator.clipboard.writeText(text); toast(t('fam.linkCopied')); } catch { /* */ } }
  }
  if (at && /^[A-Z2-9]{8}$/i.test(at)) setTimeout(() => askJoin(at.toUpperCase(), () => void load()), 400);
  void load();
  // Left without joining while the store sold a plan: the one win-back may follow a few days later (data/offers.ts).
  return () => { if (!devoted().on && offers?.length && account()) noteClosedPlans(); scr.gone(); };
}

/** A family invite: join with one tap (after sign-in). */
function askJoin(code: string, done: () => void) {
  nativeSheet((tp, L, close) => colN({ p: [22, 20, 18, 20], gap: 12 },
    tx(dvt('dv.famJoinTitle'), 21, L.text, { wt: 900, ta: 'c' }),
    tx(dvt('dv.famJoinSub'), 15, L.muted, { wt: 500, ta: 'c', lh: 21 }),
    btnV(account() ? dvt('dv.famJoin') : dvt('dv.signIn'), tp.on(async () => {
      try {
        if (!account()) await signIn();
        await joinFamily(code);
        toast(dvt('dv.famJoined')); feel('confirm'); close(); done();
      } catch (e) { toast((e as Error).message || dvt('dv.failed')); }
    })),
    bigBtn(L, dvt('dv.notNow'), tp.on(close), { on: false })));
}

// --- the offer after a good moment (data/offers.ts says when) --------------------------------------------------------
// Right-moment offers (Marwan 2026-12-14): after the lanterns ran out (back on the path, never in a lesson), on a streak
// milestone, after any other good moment; the one win-back a few days after the plans were closed. "Try it free" starts
// the store's free week at once where this account may have it; the price and the reminder are always said under it.
let offering = false;
export function offerAfterMoment(why: OfferWhy = 'usual') {
  const due = offerDue();
  if (!due || offering) return;
  offering = true;
  // Never offered while this store sells no plan yet (products not set up): the offer would lead nowhere.
  void storeOffers().catch(() => [] as Offer[]).then((o) => {
  if (!o.length) { offering = false; return; }
  const wb = due !== 'ramadan' && winbackDue() ? o.find((x) => x.winback) : undefined;
  const k: OfferWhy = due === 'ramadan' ? 'ramadan' : wb ? 'winback' : why;
  offerShown(due);
  if (k === 'winback') winbackShown();
  const yr = pick(o, 'year'), trial = k !== 'ramadan' && k !== 'winback' && yr && yr.trialDays > 0 ? yr : undefined;
  const take = wb ?? trial;
  const n = streak().days;
  const head = k === 'winback' ? dvt('dv.wbHead') : k === 'lamps' ? dvt('dv.oLampsHead') : k === 'streak' ? dvt('dv.oStreakHead', { n }) : dvt('dv.offerHead');
  const sub = k === 'ramadan' ? dvt('dv.offerRamadan') : k === 'winback' ? dvt('dv.wbSub', { price: wb!.price })
    : k === 'lamps' ? dvt('dv.oLampsSub') : k === 'streak' ? dvt('dv.oStreakSub') : dvt(VOICE_CHECK ? 'dv.offerSub' : 'dv.offerSubNv', { n: yr?.trialDays || 7 });
  const note = wb ? dvt('dv.wbNote', { price: wb.price, full: yr?.price ?? '', store: store() })
    : trial ? dvt('dv.trialNote', { n: trial.trialDays, price: dvt('dv.perYear', { price: trial.price }), store: store() }) : '';
  const go = async (off: Offer) => {
    offerTaken(); haptic(10);
    const r = await buy(off);
    if (r === 'signin') { await signIn().catch(() => { /* cancelled */ }); location.hash = '#/me/devoted'; return; }
    if (r === 'done') { feel('confirm'); void welcome(); void scheduleTrialReminder(); }
    else if (r === 'pending') toast(dvt('dv.pending'));
    else if (r === 'failed') toast(dvt('dv.failed'));
  };
  if (k === 'winback' && wb) { winbackSheet(wb, yr, go); return; }
  void Promise.all([lightStarK(40), crestArt(56)]).then(([starK, crestK]) => {
    const sh = nativeSheet((tp, L, close) => colN({ p: [22, 20, 18, 20], gap: 12 },
      k === 'winback' ? img(crestK, 56, 56, { self: 'c' }) : img(starK, 40, 40, { self: 'c' }),
      tx(head, 22, L.text, { wt: 900, ta: 'c' }),
      tx(sub, 15, L.muted, { wt: 500, ta: 'c', lh: 21 }),
      colN({ gap: 10 },
        take ? btnV(k === 'winback' ? dvt('dv.wbTake') : dvt('dv.startTrial', { n: take.trialDays }), tp.on(() => { close(); void go(take); }))
          : btnV(dvt('dv.offerSee'), tp.on(() => { offerTaken(); haptic(8); close(); location.hash = '#/me/devoted'; })),
        note ? tx(note, 12, L.muted, { wt: 500, ta: 'c', lh: 17 }) : null,
        take ? row({ jc: 'c', p: [4, 0, 4, 0], tap: tp.on(() => { offerTaken(); haptic(6); close(); location.hash = '#/me/devoted'; }), label: dvt('dv.toPlans') },
          tx(dvt('dv.toPlans'), 15, L.text, { wt: 800 })) : null,
        bigBtn(L, dvt('dv.notNow'), tp.on(() => { offerDeclined(); close(); }), { on: false }))),
    () => { offering = false; });
    void sh;
  });
  });
}

/** The one win-back, as a gift (Marwan 2026-12-14, "does it show the weight of this offer as a gift?"): a wrapped
 *  present first, opened with a tap; then the user's own character holding it and what it is worth, every number from the
 *  store (the usual year struck through, the gift's first year, a month's worth, what is saved), "One time only" because
 *  it is. No countdown: it does not run out, it is simply never shown again. */
/** Opens the gift as a tap on it would (the QA rig records the real motion with this). */
export let openWinbackGift: (() => void) | null = null;
/** The win-back gift with these two store offers (the QA rig; offerAfterMoment otherwise). */
export const showWinback = (wb: Offer, yr: Offer | undefined) => winbackSheet(wb, yr, async () => { /* */ });
function winbackSheet(wb: Offer, yr: Offer | undefined, go: (o: Offer) => Promise<void>) {
  // Full screen, in Devoted's night violet (owner 2026-12-14: "the weight of this offer as a gift"): a big gift glowing
  // in a ring of light; a tap pops its lid off in a burst of light; then the user's own character cheers and the price
  // card rises: the usual year struck through, the gift price, per month, what is saved (the store's own prices), once.
  let st: 0 | 1 | 2 = 0, opened = 0;
  const month = hijriDate(new Date())?.month ?? 0, fig = devotedFig(month);
  const svgEl = (html: string) => { const t0 = document.createElement('template'); t0.innerHTML = html.trim(); return t0.content.firstElementChild as SVGSVGElement; };
  const G = 230, W0 = innerWidth;
  const gift = import('../../ui/giftArt').then((g) => {
    const p = g.pal(3, 262);
    return Promise.all([
      // first in the picture queue (QA run 201: behind Goals' pictures at 6x the gift came ~11 s after its sheet)
      drawn('dv-wb-gift2', () => svgEl(g.svg(g.front(3, p) + g.lid(3, p) + g.bow(3, p))), G, G, true),
      drawn('dv-wb-box', () => svgEl(g.svg(g.front(3, p))), G, G, true),
      drawn('dv-wb-lid', () => svgEl(g.svg(g.lid(3, p) + g.bow(3, p))), G, G, true),
      // the beam of light out of the opened box
      drawn('dv-wb-beam', () => svgEl(g.svg('<defs><linearGradient id="dwb" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff3c4" stop-opacity=".9"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></linearGradient></defs><polygon points="40,98 160,98 196,0 4,0" fill="url(#dwb)"/><polygon points="64,98 136,98 146,0 54,0" fill="url(#dwb)"/>')), G, G, true)]);
  });
  // The sheet waits (at most 2.5 s) for the wrapped gift to be on the phone, so it never opens on an empty ring of light.
  const giftIn = gift.then(([k]) => Promise.race([drawnDone(k), new Promise((r) => setTimeout(r, 2500))]));
  // the ring of light behind the gift, and slow rays
  const glowK = svgArt('dv-wb-glow', '<defs><radialGradient id="dwg"><stop offset="0" stop-color="#ffe7a3" stop-opacity=".75"/><stop offset=".45" stop-color="#b48cff" stop-opacity=".35"/><stop offset="1" stop-color="#7c4dff" stop-opacity="0"/></radialGradient></defs><circle cx="50" cy="50" r="50" fill="url(#dwg)"/>', 340, 340, '#ffffffff', '0 0 100 100');
  const raysK = svgArt('dv-wb-rays', Array.from({ length: 12 }, (_, i) => `<polygon points="50,50 ${50 + 60 * Math.cos((i * 30 - 4) * Math.PI / 180)},${50 + 60 * Math.sin((i * 30 - 4) * Math.PI / 180)} ${50 + 60 * Math.cos((i * 30 + 4) * Math.PI / 180)},${50 + 60 * Math.sin((i * 30 + 4) * Math.PI / 180)}" fill="#ffe7a3" opacity=".18"/>`).join(''), 420, 420, '#ffffffff', '0 0 100 100');
  const figK = drawn(`dv-wb-cheer:${encode(fig)}`, () => svgEl(figureSvg(fig, { cheer: true, plain: true })), 132, 165, true);
  const money = (micros: number) => { try { return new Intl.NumberFormat(locale(), { style: 'currency', currency: wb.currency, maximumFractionDigits: 2 }).format(micros / 1e6); } catch { return ''; } };
  const save = yr && yr.currency === wb.currency && yr.micros > wb.micros ? yr.micros - wb.micros : 0;
  const pct = save && yr ? Math.round((save / yr.micros) * 100) : 0;
  const H = innerHeight, sf = safe();
  const sky = (...kids: (N | null)[]) => colN({ h: H - sf.b, bg: NIGHT, g: { a: 180, s: [[0, SKY0], [0.55, SKY1], [1, NIGHT]] }, p: [sf.t + 18, 22, 18, 22], gap: 12, jc: 'c', clip: true }, ...kids);
  const back = async (h: number) => colN({ h, al: 'c', jc: 'c' },
    { t: 'i', img: await raysK, w: 420, h: 420, abs: [(h - 420) / 2, null, null, (W0 - 44 - 420) / 2], op: st === 1 ? 1 : 0.7, anim: 'pulse' } as N,
    { t: 'i', img: await glowK, w: 340, h: 340, abs: [(h - 340) / 2, null, null, (W0 - 44 - 340) / 2], anim: 'pulse' } as N);
  const sh = nativeSheet(async (tp, L, close) => {
    const [closedK, boxK, lidK, beamK] = await gift;
    await giftIn;
    const notNow = row({ jc: 'c', h: 44, al: 'c', tap: tp.on(() => { offerDeclined(); close(); }), label: dvt('dv.notNow') }, tx(dvt('dv.notNow'), 15, SOFT, { wt: 800 }));
    void L;
    if (st < 2) {
      const stage = await back(330);
      // closed: the whole gift floating; tapped: the lid is thrown off (`fling`) and light pours out of the box
      stage.kids!.push(st === 0 ? img(closedK, G, G, { anim: 'bob', tap: tp.on(openIt), label: dvt('dv.wbOpen') })!
        : colN({ w: G, h: G },
          img(beamK, G, G, { abs: [0, null, null, 0], anim: 'drop', k: `wb-beam:${opened}` }),
          img(boxK, G, G, { abs: [0, null, null, 0], anim: 'pop', k: `wb-box:${opened}` }),
          img(lidK, G, G, { abs: [0, null, null, 0], anim: 'fling', k: `wb-lid:${opened}` })));
      return sky(        tx(dvt('dv.wbHead'), 28, INK, { wt: 900, ta: 'c', lh: 34 }),
        tx(dvt('dv.wbTap'), 16, SOFT, { wt: 600, ta: 'c', lh: 22 }),
        stage,
                st === 0 ? btnV(dvt('dv.wbOpen'), tp.on(openIt)) : colN({ h: 52 }),
        st === 0 ? notNow : colN({ h: 48 }));
    }
    const old = yr ? colN({ fit: true, self: 'c' }, tx(dvt('dv.perYear', { price: yr.price }), 17, SOFT, { wt: 700 }),
      colN({ abs: [11, -2, null, -2], h: 2.5, r: 2, bg: '#ffff6b8a' })) : null;
    const pm = perMonth(wb);
    const stage = await back(190);
    stage.kids!.push(img(await figK, 132, 165, { anim: 'tryon', k: `wb-cheer:${opened}` })!);
    return sky(      stage,
      tx(dvt('dv.wbHead'), 26, INK, { wt: 900, ta: 'c', anim: 'drop', k: `wb-h2:${opened}` }),
      colN({ k: `wb-card2:${opened}`, anim: 'up', r: 24, p: [16, 18, 18, 18], gap: 6, al: 'c', bg: '#2effffff', bd: [2, GOLD], sh: [0, 24, '#66ffc83d'] },
        colN({ p: [4, 12, 4, 12], r: 99, bg: GOLD, fit: true }, tx(dvt('dv.wbOnce'), 12, NIGHT, { wt: 900 })),
        tx(dvt('dv.wbFor'), 15, INK, { wt: 700, ta: 'c' }),
        old,
        tx(wb.price, 44, GOLD, { wt: 900, ta: 'c', anim: 'pop', k: `wb-price2:${opened}` }),
        pm ? tx(pm, 15, SOFT, { wt: 700, ta: 'c' }) : null,
        save ? colN({ p: [6, 14, 6, 14], r: 99, bg: '#ff58cc02', fit: true, anim: 'pop', k: `wb-save:${opened}` }, tx(dvt('dv.wbSave', { amount: money(save), pct }), 14, WHITE, { wt: 900 })) : null),
            btnV(dvt('dv.wbTake'), tp.on(() => { close(); void go(wb); })),
      tx(dvt('dv.wbNote', { price: wb.price, full: yr?.price ?? '', store: store() }), 12, SOFT, { wt: 500, ta: 'c', lh: 17 }),
      row({ jc: 'c', p: [4, 0, 4, 0], tap: tp.on(() => { offerTaken(); haptic(6); close(); location.hash = '#/me/devoted'; }), label: dvt('dv.toPlans') },
        tx(dvt('dv.toPlans'), 15, INK, { wt: 800 })),
      notNow);
  }, () => { offering = false; openWinbackGift = null; }, false, true, { frac: 1 });
  openWinbackGift = openIt;
  let opening = false;
  function openIt() {
    if (st || opening) return;
    opening = true; feel('thud');
    // the open box and its lid on the phone first (at most 0.8 s), so the lid is never thrown off an empty box
    void gift.then(([, b, l, be]) => Promise.race([Promise.all([drawnDone(b), drawnDone(l), drawnDone(be)]), new Promise((r) => setTimeout(r, 800))])).then(() => {
      opened = Date.now();
      st = 1; void sh.update();
      setTimeout(() => { st = 2; feel('confirm'); void sh.update(); }, 900);
    });
  }
}

// --- the trial reminder, 2 days before the first charge ---------------------------------------------------------------
const REMIND_ID = 7700;
export async function scheduleTrialReminder(): Promise<void> {
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    await LocalNotifications.cancel({ notifications: [{ id: REMIND_ID }] });
    const d = devoted();
    if (!d.on || !d.trial || !d.renews || d.member) return;
    const at = new Date(d.until - 2 * 86400_000);
    if (at.getTime() < Date.now() + 60_000) return;
    await scheduleInexact(LocalNotifications, { notifications: [{ id: REMIND_ID, title: dvt('dv.remindTitle'), body: dvt('dv.remindBody', { date: day(d.until), store: store() }),
      schedule: { at, allowWhileIdle: true }, extra: { hash: '#/me/devoted' }, smallIcon: 'ic_stat_crescent' }] });
  } catch { /* web, or notifications refused */ }
}

