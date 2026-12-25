// Two small Learn sheets on the phone's own sheet (docs/native.md), from their state: the lamps (what they are, how
// many are lit, how they come back: learnLamps.ts lampSheet) and "Help improve the harakat check" (harakatClips.ts
// openHelpSheet). Their look is the web's (learn.css .lamps.big, .lamp-wait, .lamp-btn; the sheet's .menu).
import { colN, row, type N } from '../nativeUi';
import { nativeSheet } from '../kit';
import { SHEET, cssB, cssMenuItem, cssNote, cssSheetTitle, cssT, img, svgArt, tx } from './base';
import { cssBox, cssSize, cssText } from '../tokens';
import { dk, lampInner } from './courseViews';
import { LAMPS, LAMP_MINUTES, REFILL_PRICE, canRefill, lamps, refillLamps } from '../../data/learnLamps';
import { loadMeta } from '../../data/quran';
import { haptic, toast } from '../../ui/dom';
import { sfx } from '../../ui/sfx';
import { surahName } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { lt } from '../../i18n/learn';
import { dvt } from '../../i18n/devoted';

const WHITE = '#ffffffff';

export function lampSheetNative() {
  let tick = 0;
  const sh = nativeSheet(async (tp, L) => {
    const { n } = lamps();
    const [dvA, { devotedPerkRow }] = await Promise.all([import('./devotedTag').then((m) => m.devotedArt()), import('./devotedTag')]);
    const [on, off, meta, ll] = await Promise.all([svgArt('lantern-on', lampInner(true), 40, 50, '#ff000000', '0 0 24 30'),
      svgArt(`lantern-off:${dk()}`, lampInner(false), 40, 50, '#ff000000', '0 0 24 30'), loadMeta(), import('../../ui/learnLamps')]);
    const W = [...SHEET, 'lamp-ways'], E = [...W, 'lamp-earn'];
    const lb = (cls: string, label: string, within: string[], tap?: string): N => {
      const b = cssBox(`button:lamp-btn ${cls}`, within), t = cssText(`button:lamp-btn ${cls}`, within);
      return row({ ...b, jc: 'c', al: 'c', minH: cssSize(`button:lamp-btn ${cls}`, within).minH || 50, tap, label }, tx(label, t.z ?? 16, t.c ?? WHITE, { wt: t.wt ?? 900, ta: 'c' }));
    };
    const s = ll.earnTarget();
    const wT = cssText('p:lamp-wait', W);
    return colN({ gap: 10 },
      cssSheetTitle(lt('learn.lampsTitle')),
      row({ jc: 'c', gap: 6, p: [4, 0, 8, 0], label: lt('learn.lampsAria', { n, of: LAMPS }) }, ...Array.from({ length: LAMPS }, (_, k) => img(k < n ? on : off, 40, 50))),
      cssT(lt('learn.lampsBody'), '<p>', SHEET),
      cssNote(lt('learn.lampsDay', { m: LAMP_MINUTES })),
      tx(n >= LAMPS ? lt('learn.lampsFull') : lt('learn.lampsNext', { t: ll.untilNext() }), wT.z ?? 15, wT.c ?? '#ff6b6f76', { wt: wT.wt ?? 800 }),
      s ? lb('review', lt('learn.lampsEarn', { name: surahName(meta[s - 1]) }), E, tp.on(() => { haptic(6); sh.close(); location.hash = `#/learn/${s}/review`; })) : null,
      lb('ghost', lt('learn.lampsEarnPages'), E, tp.on(() => { haptic(6); sh.close(); location.hash = '#/learn/pages'; })),
      devotedPerkRow(dvA, (f) => tp.on(() => { sh.close(); f(); }), dvt('dv.pLamps'), dvt('dv.pLampsSub'), { card: L.card, text: L.text, muted: L.muted }),
      lb(n >= LAMPS || !canRefill() ? 'refill short' : 'refill', lt('learn.lampsRefill', { n: REFILL_PRICE }), W, n >= LAMPS ? undefined : tp.on(() => {
        if (!refillLamps()) { toast(lt('learn.lampsNoLight', { n: REFILL_PRICE })); return; }
        haptic(20); sfx.pop(4); toast(lt('learn.lampsRefilled')); sh.close();
      })));
  }, () => { clearInterval(tick); removeEventListener('lamps-changed', upd); });
  const upd = () => void sh.update();
  addEventListener('lamps-changed', upd);
  tick = window.setInterval(() => { if (!document.hidden && lamps().n < LAMPS) upd(); }, 5000);
  return sh;
}

export function harakatHelpNative() {
  const sh = nativeSheet(async (tp) => {
    const [hc, { kidsOn }, { account }] = await Promise.all([import('../../ui/harakatClips'), import('../../data/kids'), import('../../cloud/auth')]);
    const kids = kidsOn(), on = hc.helpOn();
    return colN({ gap: 0 },
      cssSheetTitle(lt('learn.helpTitle')),
      cssT(lt('learn.helpSheetBody'), '<p>', SHEET),
      kids ? cssNote(lt('learn.helpKids')) : null,
      account() ? null : cssNote(lt('learn.helpSignIn')),
      colN(cssB('menu', SHEET),
        cssMenuItem(lt(on ? 'learn.helpOn' : 'learn.helpOff'), kids ? '' : tp.on(() => { haptic(6); hc.setHelp(!on); void sh.update(); })),
        account() ? cssMenuItem(lt('learn.helpForget'), tp.on(() => { haptic(6); void hc.forgetMyClips().then((n) => toast(lt('learn.helpForgot', { n })), () => toast(lt('learn.followFailed'))); })) : null));
  });
  return sh;
}
