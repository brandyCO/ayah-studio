// #/me/devoted on the phone (docs/native.md, docs/devoted.md): the Devoted plan laid out by the kit from the app's own
// state: what is always free, what Devoted adds, the plans with the store's own prices (yearly, monthly, family, and the
// Ramadan year in its window), the trial line, Restore; when on: the plan's state, Manage, the streak repair and the
// family with its hifz board. #/me/devoted/{CODE} is a family invite: a sheet asks to join.
// Also here: the short offer sheet shown after a good moment (offerAfterMoment) and the trial reminder.
import { colN, row, type N } from '../nativeUi';
import { Taps, alpha, iconArt, img, lightStarK, meCard, surface, tx, type Built, type Look } from './base';
import { nativeSheet } from '../kit';
import { bigBtn } from './dialogs';
import { dvt, type DevotedKey } from '../../i18n/devoted';
import { locale, t } from '../../i18n';
import { haptic, toast } from '../../ui/dom';
import { account, signIn } from '../../cloud/auth';
import { buy, canBuy, manage, myFamily, joinFamily, leaveFamily, removeFromFamily, refreshDevoted, restore, storeOffers, type Family, type Offer } from '../../cloud/billing';
import { devoted, FREE_VOICE_CHECKS, repairLeft, type Plan } from '../../data/devoted';
import { offerDeclined, offerDue, offerShown, offerTaken, ramadanWindow, type OfferKind } from '../../data/offers';
import { repairStreak } from '../../data/shop';
import { streak } from '../../data/journey';
import { isIOS, shareableLink } from '../../native';
import { feel } from '../../haptics';
import { crestArt } from './devotedTag';
import { drawn } from './base';
import { hijriDate } from '../../data/hijri';
import { DEVOTED_SETS, encode } from '../../ui/figure';
import { devotedFig, devotedLookEl } from '../../ui/devotedLook';
import { rt, type RankKey } from '../../i18n/ranks';

// Devoted's colour role: a deep violet with the Light's gold (flat, a darker edge; no gradient on buttons).
const VIOLET = '#ff7c4dff', VIOLET_E = '#ff5b34d6', GOLD = '#ffffc83d', WHITE = '#ffffffff';
const store = () => dvt(isIOS() ? 'dv.appStore' : 'dv.play');
const day = (ms: number) => new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(ms));
const btnV = (label: string, tap: string | undefined, o: Partial<N> = {}): N =>
  row({ bg: tap ? VIOLET : alpha(VIOLET, 0.45), edge: [4, VIOLET_E], r: 16, minH: 54, jc: 'c', al: 'c', p: [12, 16, 12, 16], tap, label, ...o },
    tx(label, 17, WHITE, { wt: 900, ta: 'c' }));

const PERKS: [string, DevotedKey, DevotedKey, boolean?][] = [
  ['voice', 'dv.pVoice', 'dv.pVoiceSub'], ['lamp', 'dv.pLamps', 'dv.pLampsSub'], ['beads', 'dv.pPicture', 'dv.pPictureSub'],
  ['flame', 'dv.pStreak', 'dv.pStreakSub'], ['shirt', 'dv.pLook', 'dv.pLookSub', true], ['mood', 'dv.pCharacter', 'dv.pCharacterSub', true],
  ['book', 'dv.pHifz', 'dv.pHifzSub', true], ['film', 'dv.pStudio', 'dv.pStudioSub', true],
];

const wornCode = (m: number) => encode(devotedFig(m));

/** The offer to show for a plan: the free-trial one when this account may have it, else the base plan. */
function pick(offers: Offer[], plan: Plan): Offer | undefined {
  const all = offers.filter((o) => o.plan === plan && !o.ramadan);
  return all.find((o) => o.trialDays > 0) ?? all.find((o) => o.basePlan === plan || o.plan === 'family') ?? all[0];
}

export function mount(root: HTMLElement, at?: string): () => void {
  let offers: Offer[] | null = null, storeDown = false, fam: Family | null = null, busy = false;
  let chosen: Plan | 'ramadan' = ramadanWindow() ? 'ramadan' : 'year';
  const load = async () => {
    const [o] = await Promise.all([
      storeOffers().catch(() => { storeDown = true; return []; }),
      refreshDevoted().catch(() => { /* offline: the phone's last answer */ }),
    ]);
    offers = o;
    if (!o.length && canBuy()) storeDown = true;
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

  /** The joining moment (the phone's own scene); a toast where the phone cannot play it. */
  const welcome = async () => {
    const m = await import('../moment');
    if (!m.momentsNative()) { toast(dvt('dv.thanks')); return; }
    const month = hijriDate(new Date())?.month ?? 0;
    const ok = await (await import('../moments/devotedScene')).playDevotedWelcome({ figure: wornCode(month),
      words: { kicker: dvt('dv.wKick'), title: dvt('dv.wTitle'), line: dvt('dv.wLine', { month: dvt(`dv.month.${month}` as DevotedKey) }), go: dvt('dv.wGo') } });
    if (!ok) toast(dvt('dv.thanks'));
  };

  const scr = surface('devoted', root, async (tp: Taps, L: Look): Promise<Built> => {
    const d = devoted(), signedIn = !!account();
    const [backK, starK, ...icons] = await Promise.all([iconArt('back', 24, L.text), lightStarK(44), ...PERKS.map(([ic]) => iconArt(ic, 22, VIOLET))]);
    const top = row({ p: [10, 12, 8, 12], gap: 6, al: 'c', bg: L.bg },
      colN({ w: 42, h: 42, al: 'c', jc: 'c', r: 21, tap: tp.on(() => { haptic(6); history.back(); }), label: t('common.close') }, img(backK, 24)),
      tx(dvt('dv.title'), 20, L.text, { wt: 900, grow: 1, ln: 1 }));

    // The hero (owner 2026-12-13, "premium like Duolingo's Super"): Devoted's night violet, its crest in gold with the
    // sheen, the user's own character wearing this month's set, and what that set is. Art only; the buttons stay flat.
    const month = hijriDate(new Date())?.month ?? 0, set = DEVOTED_SETS[month];
    const worn = devotedFig(month), wornCode = encode(worn);
    const [crestK, meK] = await Promise.all([crestArt(84), drawn(`dv-hero:${wornCode}`, () => devotedLookEl(worn, 160, 176), 160, 176)]);
    const setLine = set ? set.map((x) => rt(`fb.${x.replace(':', '.')}` as RankKey)).join(' · ') : '';
    const hero = colN({ r: 26, p: [18, 18, 20, 18], gap: 6, al: 'c', bg: '#ff22154f', g: { a: 160, s: [[0, '#ff4a2a9c'], [0.6, '#ff2a1a5c'], [1, '#ff160e33']] }, bd: [2, alpha(GOLD, 0.55)], edge: [4, '#ff120b2c'] },
      row({ gap: 4, al: 'c', jc: 'c' },
        colN({ w: 96, h: 96, al: 'c', jc: 'c', r: 48, bg: alpha(GOLD, 0.16) }, img(crestK, 84, 84)),
        meK ? img(meK, 160, 176) : null),
      tx(d.on ? dvt('dv.on') : dvt('dv.head'), 24, WHITE, { wt: 900, ta: 'c' }),
      d.on ? tx(d.member ? dvt('dv.through') : d.trial ? dvt('dv.trialEnds', { date: day(d.until) }) : d.renews ? dvt('dv.renews', { date: day(d.until) }) : dvt('dv.ends', { date: day(d.until) }), 15, '#ddffffff', { wt: 600, ta: 'c', lh: 21 })
        : tx(dvt('dv.sub'), 15, '#ddffffff', { wt: 500, ta: 'c', lh: 21 }),
      set ? colN({ p: [8, 12, 8, 12], r: 14, gap: 2, al: 'c', bg: '#26ffffff', bd: [1, alpha(GOLD, 0.45)] },
        tx(`${dvt('dv.monthNow')} · ${dvt(`dv.month.${month}` as DevotedKey)}`, 12, GOLD, { wt: 900, ta: 'c' }),
        tx(setLine, 13, WHITE, { wt: 700, ta: 'c', lh: 18 })) : null);
    void starK;

    const perks = meCard(L, {}, tx(dvt('dv.perks'), 18, L.text, { wt: 900 }),
      ...PERKS.map(([, h, s, soon], i) => row({ gap: 12, al: 'c', p: [4, 0, 4, 0] },
        colN({ w: 40, h: 40, r: 12, al: 'c', jc: 'c', bg: alpha(VIOLET, L.dark ? 0.22 : 0.12) }, img(icons[i], 22)),
        colN({ grow: 1, gap: 1 }, tx(dvt(h), 15, L.text, { wt: 800, lh: 20 }), tx(soon && !d.on ? `${dvt(s)} · ${dvt('dv.soon')}` : dvt(s, { n: FREE_VOICE_CHECKS }), 13, L.muted, { wt: 500, lh: 18 })))));

    // Signed in and Devoted: the streak repair and the family.
    const lost = streak().lost;
    const repair = d.on && lost?.days.length && repairLeft() ? meCard(L, { gap: 8 },
      tx(dvt('dv.repairSub', { n: lost.n }), 15, L.text, { wt: 600, lh: 21 }),
      bigBtn(L, dvt('dv.repair'), tp.on(() => { if (repairStreak()) { feel('confirm'); toast(dvt('dv.repaired')); scr.paint(); } }))) : null;
    const famCard = fam ? meCard(L, { gap: 10 },
      tx(dvt('dv.famBoard'), 18, L.text, { wt: 900 }),
      ...fam.members.map((m) => row({ gap: 10, al: 'c', p: [2, 0, 2, 0] },
        colN({ w: 36, h: 36, r: 18, al: 'c', jc: 'c', bg: alpha(VIOLET, 0.18) }, tx((m.name || '?').slice(0, 1).toUpperCase(), 16, VIOLET, { wt: 900 })),
        colN({ grow: 1 }, tx(m.name || dvt('dv.family'), 15, L.text, { wt: 800, ln: 1 }), tx(`${dvt('dv.famPages', { n: m.pages })} · 🔥 ${m.streak}`, 13, L.muted, { wt: 600 })),
        fam!.owner && !m.owner ? colN({ p: [6, 10, 6, 10], r: 12, bd: [1.5, L.line], tap: tp.on(() => act(async () => { await removeFromFamily(m.id); fam = await myFamily(); })), label: dvt('dv.famRemove') }, tx(dvt('dv.famRemove'), 13, L.muted, { wt: 700 })) : null)),
      fam.owner ? (fam.members.length < fam.max ? bigBtn(L, dvt('dv.famInvite'), tp.on(() => void invite(fam!.code))) : tx(dvt('dv.famFull'), 14, L.muted, { wt: 600 }))
        : bigBtn(L, dvt('dv.famLeave'), tp.on(() => act(async () => { await leaveFamily(); fam = null; })), { on: false })) : null;

    // The plans, with the store's own prices.
    const o = offers ?? [];
    const ram = o.find((x) => x.ramadan), yr = pick(o, 'year'), mo = pick(o, 'month'), fa = pick(o, 'family');
    const tile = (k: Plan | 'ramadan', off: Offer | undefined, title: string, line: string, badge?: string): N | null => {
      if (!off) return null;
      const on = chosen === k;
      return colN({ r: 18, p: [14, 14, 14, 14], gap: 3, bg: on ? alpha(VIOLET, L.dark ? 0.2 : 0.1) : L.card, bd: [2, on ? VIOLET : L.line], edge: [4, on ? VIOLET_E : L.line],
        tap: tp.on(() => { haptic(6); chosen = k; scr.paint(); }), label: title },
      row({ gap: 8, al: 'c' }, tx(title, 16, L.text, { wt: 900, grow: 1 }), badge ? colN({ p: [3, 8, 3, 8], r: 99, bg: GOLD, fit: true }, tx(badge, 11, '#ff3a2a00', { wt: 900 })) : null),
      tx(line, 14, L.muted, { wt: 600, lh: 19 }));
    };
    const plans = d.on || !canBuy() ? null : colN({ gap: 10 },
      tile('ramadan', ram, dvt('dv.ramadan'), `${dvt('dv.perYear', { price: ram?.price ?? '' })} · ${dvt('dv.ramadanSub')}`, '🌙'),
      tile('year', yr, dvt('dv.year'), dvt('dv.perYear', { price: yr?.price ?? '' }), ram ? undefined : dvt('dv.best')),
      tile('month', mo, dvt('dv.month'), dvt('dv.perMonth', { price: mo?.price ?? '' })),
      tile('family', fa, dvt('dv.family'), `${dvt('dv.perYear', { price: fa?.price ?? '' })} · ${dvt('dv.familySub')}`),
      offers === null ? tx('…', 16, L.muted, { ta: 'c' }) : null,
      storeDown ? tx(dvt('dv.noStore'), 14, L.muted, { wt: 600, ta: 'c' }) : null);

    const sel = chosen === 'ramadan' ? ram : chosen === 'year' ? yr : chosen === 'month' ? mo : fa;
    const price = sel ? (sel.plan === 'month' ? dvt('dv.perMonth', { price: sel.price }) : dvt('dv.perYear', { price: sel.price })) : '';
    const dock = d.on ? colN({ p: [10, 16, 12, 16], gap: 8, bg: L.bg },
      d.member ? null : btnV(dvt('dv.manage'), tp.on(() => void manage())))
      : !canBuy() ? colN({ p: [10, 16, 12, 16], bg: L.bg }, tx(dvt('dv.inApp'), 15, L.muted, { wt: 600, ta: 'c', lh: 21 }))
      : !signedIn ? colN({ p: [10, 16, 12, 16], gap: 8, bg: L.bg },
        tx(dvt('dv.signInWhy'), 13, L.muted, { wt: 500, ta: 'c', lh: 18 }),
        btnV(dvt('dv.signIn'), tp.on(() => void signIn().then(load).catch(() => { /* cancelled */ }))))
      : colN({ p: [10, 16, 12, 16], gap: 8, bg: L.bg },
        btnV(sel?.trialDays ? dvt('dv.startTrial', { n: sel.trialDays }) : dvt('dv.continue'), sel && !busy ? tp.on(() => void purchase(sel)) : undefined),
        sel ? tx(sel.trialDays ? dvt('dv.trialNote', { n: sel.trialDays, price, store: store() }) : dvt('dv.payNote', { price, store: store() }), 12, L.muted, { wt: 500, ta: 'c', lh: 17 }) : null);

    const restoreRow = canBuy() && signedIn && !d.member ? row({ jc: 'c', p: [6, 0, 6, 0], tap: tp.on(() => act(async () => { toast(dvt(await restore() ? 'dv.restored' : 'dv.nothing')); })), label: dvt('dv.restore') },
      tx(dvt('dv.restore'), 14, L.accent, { wt: 800 })) : null;

    return { top, dock, body: colN({ p: [8, 16, 24, 16], gap: 14 },
      hero, repair, famCard, plans, perks,
      tx(dvt('dv.free'), 13, L.muted, { wt: 500, lh: 19, ta: 'c' }), restoreRow) };
  }, ['devoted-changed', 'theme-changed', 'journey-changed']);

  async function invite(code: string) {
    haptic(6);
    const url = shareableLink(`#/me/devoted/${code}`), text = `${dvt('dv.famInviteText')} ${url}`;
    try { const { Share } = await import('@capacitor/share'); await Share.share({ text }); }
    catch { try { await navigator.clipboard.writeText(text); toast(t('fam.linkCopied')); } catch { /* */ } }
  }
  if (at && /^[A-Z2-9]{8}$/i.test(at)) setTimeout(() => askJoin(at.toUpperCase(), () => void load()), 400);
  void load();
  return () => scr.gone();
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
let offering = false;
export function offerAfterMoment() {
  const k: OfferKind | null = offerDue();
  if (!k || offering) return;
  offering = true;
  offerShown(k);
  void lightStarK(40).then((starK) => {
    const sh = nativeSheet((tp, L, close) => colN({ p: [22, 20, 18, 20], gap: 12, al: 'c' },
      img(starK, 40),
      tx(dvt('dv.offerHead'), 22, L.text, { wt: 900, ta: 'c' }),
      tx(k === 'ramadan' ? dvt('dv.offerRamadan') : dvt('dv.offerSub', { n: 7 }), 15, L.muted, { wt: 500, ta: 'c', lh: 21 }),
      colN({ gap: 10, pw: 1 },
        btnV(dvt('dv.offerSee'), tp.on(() => { offerTaken(); haptic(8); close(); location.hash = '#/me/devoted'; })),
        bigBtn(L, dvt('dv.notNow'), tp.on(() => { offerDeclined(); close(); }), { on: false }))),
    () => { offering = false; });
    void sh;
  });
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
    await LocalNotifications.schedule({ notifications: [{ id: REMIND_ID, title: dvt('dv.remindTitle'), body: dvt('dv.remindBody', { date: day(d.until), store: store() }),
      schedule: { at, allowWhileIdle: true }, extra: { hash: '#/me/devoted' }, smallIcon: 'ic_stat_crescent' }] });
  } catch { /* web, or notifications refused */ }
}

