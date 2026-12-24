// After a yes to reminders, one offer to put the streak on the home screen (Duolingo asks for its widget the same way,
// right after notifications). Our own words and picture: the user's real streak widget on a little home screen, their
// character pointing at it. Once ever, only where the launcher can place a widget and no streak widget is there yet,
// and never on top of the onboarding or the guided tour: a yes there only marks it due for the next quiet moment.
import { isNative, kitOn } from '../native';
import { t } from '../i18n';
import '../i18n/late';
import { h, haptic, toast } from './dom';

const DUE = 'widgetOfferDue', ASKED = 'widgetOfferAsked';
const get = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const set = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };
let busy = false;

/** The reminders yes: the offer is now due (shown when the time is right). */
export function widgetOfferDue() {
  if (!isNative() || get(ASKED)) return;
  set(DUE, '1');
  void tryWidgetOffer();
}

export async function tryWidgetOffer() {
  if (busy || !isNative() || get(ASKED) || !get(DUE)) return;
  const { guideSeen } = await import('./guide');
  if (!guideSeen()) return; // the tour is still to come: the next start asks
  busy = true;
  try {
    const q = await import('../quiet');
    if (!(await q.whenStill(2500, 600_000))) return;
    const { widgetStatus, pinWidget } = await import('./widgets');
    const st = await widgetStatus();
    if (!st.canPin || st.on.streak > 0) { set(ASKED, '1'); return; } // nothing to offer: never ask
    set(ASKED, '1');
    const add = async () => { if (!(await pinWidget('streak'))) toast(t('wg.cannot')); };
    const words = { title: t('nudge.wgTitle'), body: t('nudge.wgBody'), yes: t('nudge.wgAdd'), no: t('nudge.notNow') };
    if (kitOn()) {
      const { openWidgetOfferNative } = await import('../native/screens/dialogs');
      openWidgetOfferNative({ ...words, onYes: () => void add() });
    } else {
      const d = h('dialog', { class: 'sheet' },
        h('h3', {}, words.title), h('p', { class: 'muted' }, words.body),
        h('button', { class: 'primary brand-btn', type: 'button', onclick: () => { haptic(); d.close(); void add(); } }, words.yes),
        h('button', { class: 'ghost', type: 'button', onclick: () => d.close() }, words.no)) as HTMLDialogElement;
      d.addEventListener('close', () => d.remove());
      document.body.append(d); d.showModal();
    }
  } finally { busy = false; }
}
