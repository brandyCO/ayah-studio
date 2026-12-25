// #/class and #/cj/{token} in the browser: Monaya Class is drawn by the phone's kit only, so the web says where to find it.
import { cl } from '../i18n/classroom';
import { t } from '../i18n';
import { h } from './dom';
import { icon } from './icons';
import { tabBar } from './tabs';

export function showClassWeb(root: HTMLElement): () => void {
  root.append(h('header', { class: 'topbar' }, h('button', { class: 'icon-btn back-btn', 'aria-label': t('common.close'), onclick: () => (history.length > 1 ? history.back() : (location.hash = '#/goals')) }, icon('back', 22)),
    h('div', { class: 'brand' }, h('h1', {}, cl('cl.title')))), h('main', {}, h('p', { class: 'me-card' }, cl('cl.web'))), tabBar('me'));
  return () => {};
}
