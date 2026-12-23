// The wired chests (chest.ts) in every state: bench/chestwire.html?dark=1
import { chest } from '../src/ui/chest';
const dark = new URLSearchParams(location.search).get('dark') === '1';
document.documentElement.classList.toggle('dark', dark);
document.body.style.cssText = `margin:0;padding:16px;background:${dark ? '#131f24' : '#f7f7f2'};font:800 13px Nunito,system-ui;color:${dark ? '#fff' : '#333'}`;
for (const light of [10, 20, 45, 80, 120]) {
  const row = document.createElement('div');
  row.style.cssText = 'display:flex;gap:26px;align-items:flex-end;margin:0 0 22px';
  for (const st of ['locked', 'ready', 'open'] as const) {
    const c = chest(light, st, '', st === 'ready' ? () => {} : undefined);
    c.style.cssText = 'width:96px;height:96px';
    row.append(c);
  }
  document.body.append(row);
}
(window as unknown as { __done: boolean }).__done = true;
