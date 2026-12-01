// Chest sheet (owner review, self-audit): bench/chests.html?dark=1&size=160 shows every tier locked, ready and open.
import { chest } from '../src/ui/chest';
import { initI18n } from '../src/i18n';

const q = new URLSearchParams(location.search);
const size = Number(q.get('size') ?? 160);
if (q.get('dark') === '1') document.documentElement.dataset.theme = 'dark';
await initI18n();
const LIGHT = [10, 20, 45, 99, 150];
document.body.style.cssText = 'margin:0;padding:24px;background:var(--bg);color:var(--text);font:600 14px system-ui';
const st = document.createElement('style');
st.textContent = `.row{display:flex;gap:28px;align-items:end;margin:18px 0}.row .chest{width:${size}px;height:${size}px}.row .ck-amt{font-size:${Math.max(10, size / 10)}px;line-height:1.5}
.row.small .chest{width:50px;height:50px}.row.small .ck-amt{font-size:10px;line-height:15px}
${q.get('still') === '1' ? '*{animation-play-state:paused!important;animation-delay:-1.4s!important}' : ''}`;
document.head.append(st);
for (const state of ['locked', 'ready', 'open'] as const) {
  const row = document.createElement('div');
  row.className = 'row';
  for (const l of LIGHT) row.append(chest(l, state, `${l}`, () => {}));
  document.body.append(Object.assign(document.createElement('h3'), { textContent: state }), row);
}
const small = document.createElement('div');
small.className = 'row small';
for (const state of ['locked', 'ready', 'open'] as const) for (const l of LIGHT) small.append(chest(l, state, `${l}`, () => {}));
document.body.append(small);
