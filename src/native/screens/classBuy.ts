// Monaya Class, the teacher's plan (docs/class.md): how many students they can have now, and the two monthly plans of the
// phone's own store (cloud/billing.ts). Opened from the class's settings, only while the server says the plans are sold
// (class_selling); until then nothing here can be reached. Every price is the store's own text, never one written by us;
// students never pay and never see this page.
import { colN, row, type N } from '../nativeUi';
import { foot } from './classLook';
import { bar, card, iconArt, img, mix, tx, type Look, type Taps } from './base';
import { GO, btn, cap, dayWord, green, head, link, orange, shapes } from './classParts';
import { overlay } from './overlay';
import { cl, type ClassKey } from '../../i18n/classroom';
import { t } from '../../i18n';
import { haptic, toast } from '../../ui/dom';
import { isIOS, isNative } from '../../native';
import { PUBLIC_URL } from '../../cloud/config';
import { FREE_SEATS, dayNum, localKey, planNow } from '../../data/classPlan';
import { classErrorKey, classKept, curClass, planBought, refreshClass, refreshRoster, roster } from '../../together/cls';
import { CLASS, buyClass, classOffers, classSeats, manage, restore, type Offer } from '../../cloud/billing';

const dayOf = (iso: string) => dayNum(localKey(Date.parse(iso)));
const store = () => cl(isIOS() ? 'cl.pl.apple' : 'cl.pl.play');

export function openPlan() {
  let offers: Offer[] | null = null, pick = 0, busy = false;
  const plan = () => (curClass() && roster(curClass()!.id)?.plan) ?? classKept()?.plan ?? null;
  const load = () => { void classOffers().catch(() => []).then((l) => { offers = [...l].sort((a, b) => classSeats(a) - classSeats(b)); pg.paint(); }); };
  // One thing at a time: a second tap while the store's sheet is on its way does nothing.
  const once = (f: () => Promise<void>) => () => {
    if (busy) return;
    busy = true; haptic(10); pg.paint();
    void f().catch((e) => toast(cl(classErrorKey(e) as ClassKey))).finally(() => { busy = false; pg.paint(); });
  };
  const fresh = async () => { await refreshClass(); const c = curClass(); if (c) await refreshRoster(c.id); };
  const take = (o: Offer, change: boolean) => once(async () => {
    const r = await buyClass(o, change);
    if (r.result === 'cancelled') return;
    if (r.result !== 'done') { toast(cl(r.result === 'pending' ? 'cl.pl.pending' : r.result === 'signin' ? 'cl.e.signIn' : 'cl.pl.failed', { store: store() })); return; }
    planBought(r.state);
    haptic(20); toast(cl('cl.pl.done', { n: classSeats(o) }));
    await fresh().catch(() => {}); // the paused students go on
  });

  const pg = overlay('class-plan', async (tp: Taps, L: Look, close) => {
    const p = plan();
    const top = await head(tp, L, cl('cl.pl.title'), '', () => close());
    if (!p) return { top, body: shapes(L, 3) };
    const now = planNow(p), G = green(L), O = orange(L), over = Math.max(0, p.used - p.seats);
    const [ck, on] = await Promise.all([iconArt('check', 20, G), iconArt('check', 16, '#ffffffff')]);
    const until = now.trial ? cl('cl.pl.trial', { day: dayWord(dayOf(p.trial_until!)) }) : now.paid ? cl(p.paid!.renews ? 'cl.pl.renews' : 'cl.pl.ends', { day: dayWord(dayOf(p.paid!.until)) }) : cl('cl.pl.free', { n: FREE_SEATS });
    const status = card(L, { k: 'st', gap: 10, p: [16, 16, 16, 16] },
      cap(L, now.paid ? cl('cl.pl.on') : now.trial ? cl('cl.pl.month1') : cl('cl.pl.now')),
      tx(cl(over ? 'cl.pl.overT' : 'cl.pl.used', { a: p.used, b: p.seats }), 25, L.text, { wt: 900 }), bar(L, Math.min(1, p.used / Math.max(1, p.seats)), over ? O : G, 12),
      tx(until, 15, L.muted, { wt: 700 }), now.trial && !now.paid ? tx(cl('cl.pl.trialSub', { n: FREE_SEATS }), 15, L.muted, { wt: 600 }) : null,
      now.unpaid ? tx(cl('cl.pl.pay', { store: store() }), 15, O, { wt: 800 }) : null,
      over ? tx(cl('cl.pl.paused', { n: over }), 15, O, { wt: 800 }) : null);

    const have = now.paid ? p.paid!.seats : 0, up = (offers ?? []).filter((o) => classSeats(o) > have);
    // The smallest plan that holds everyone is the one marked first.
    if (up.length && !up.some((o) => classSeats(o) === pick)) pick = classSeats(up.find((o) => classSeats(o) >= p.used) ?? up[up.length - 1]);
    const chosen = up.find((o) => classSeats(o) === pick);
    const offer = (o: Offer): N => {
      const n = classSeats(o), mine = n === have, sel = !mine && n === pick, less = n < have, c = sel ? GO[0] : L.outline;
      return row({ k: `p${n}`, gap: 12, p: [14, 16, 14, 16], r: 20, al: 'c', bg: sel ? mix(GO[0], L.card, L.dark ? 0.14 : 0.08) : L.card, bd: [2, c], edge: [4, c], op: less ? 0.55 : 1,
        label: [cl('cl.pl.upTo', { n }), cl('cl.pl.price', { price: o.price }), mine ? cl('cl.pl.yours') : ''].filter(Boolean).join(', '),
        ...(mine || less ? {} : { tap: tp.on(() => { pick = n; haptic(6); pg.paint(); }) }) },
        colN({ grow: 1, gap: 2 }, tx(cl('cl.pl.upTo', { n }), 18, L.text, { wt: 900 }), tx(cl('cl.pl.price', { price: o.price }), 16, L.muted, { wt: 700 })),
        mine ? tx(cl('cl.pl.yours'), 14, G, { wt: 900, fit: true }) : less ? null
          : colN({ w: 26, h: 26, r: 13, fit: true, al: 'c', jc: 'c', bg: sel ? GO[0] : L.card, bd: [2, c] }, sel ? img(on, 16) : null));
    };
    const plans = offers === null ? colN({ k: 'wait', gap: 12 }, ...[0, 1].map((i) => colN({ k: `w${i}`, h: 78, r: 20, bg: mix(L.text, L.card, 0.05) })))
      : offers.length ? colN({ k: 'plans', gap: 12 }, ...offers.map(offer), have && offers.some((o) => classSeats(o) < have) ? tx(cl('cl.pl.smaller', { store: store() }), 14, L.muted, { wt: 600 }) : null)
        : card(L, { k: 'no', gap: 12, p: [16, 16, 16, 16] }, tx(cl('cl.pl.none'), 16, L.text, { wt: 700 }), btn(L, cl('cl.pl.retry'), tp.on(() => { haptic(8); offers = null; pg.paint(); load(); }), 'grey'));
    const good = card(L, { k: 'good', gap: 14, p: [16, 16, 16, 16] }, ...(['cl.pl.b1', 'cl.pl.b2', 'cl.pl.b3'] as const).map((k) => row({ gap: 12, al: 's' }, img(ck, 20), tx(cl(k), 16, L.text, { wt: 600, grow: 1 }))));
    const small = colN({ k: 'small', gap: 0, al: 'c' },
      now.paid || now.unpaid ? link(L, cl('cl.pl.manage', { store: store() }), tp.on(() => { haptic(6); void manage(isIOS() ? CLASS.apple[0] : CLASS.play); }), L.text) : null,
      link(L, cl('cl.pl.restore'), tp.on(once(async () => { const any = await restore(); await fresh(); toast(cl(any ? 'cl.pl.restored' : 'cl.pl.nothing')); }))),
      // The terms of use join it with the page of theirs (src/legal.ts), before anything is sold (docs/class.md).
      link(L, t('acc.privacy'), tp.on(() => { haptic(6); window.open(`${isNative() ? PUBLIC_URL : import.meta.env.BASE_URL}privacy.html`, '_blank', 'noopener'); })));
    return { top, body: colN({ p: [16, 16, 24, 16], gap: 16 }, status, plans, good, small),
      dock: chosen ? foot({ p: [10, 16, 14, 16], gap: 8, bg: L.bg },
        btn(L, have ? cl('cl.pl.change', { n: pick }) : cl('cl.pl.take'), tp.on(take(chosen, !!have)), 'go', { op: busy ? 0.6 : 1 }),
        tx(`${cl('cl.pl.note', { price: chosen.price, store: store() })}${have ? ` ${cl('cl.pl.noteChange', { store: store() })}` : ''}`, 13, L.muted, { wt: 600, ta: 'c' })) : undefined };
  }, { events: ['class-changed'] });
  load();
  void fresh().catch(() => { /* offline: what the phone knows stays */ });
}
