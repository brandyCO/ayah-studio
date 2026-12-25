// ☰ → Account: sign in with Google to sync bookmarks, settings and reel drafts between devices; see
// the sync state; export or delete the account's data. Everything works without signing in.
import { errMsg, locale, t } from '../i18n';
import '../i18n/late'; // the English strings outside the first page
import { icon } from './icons';
import { appleLogo } from './appleLogo';
import { account, appleSignInAvailable, deleteAccount, googleSignInAvailable, onAccount, signIn, signInAvailable, signOut, type SignInWith } from '../cloud/auth';
import { onSyncStatus, syncNow, syncStatus, type SyncStatus } from '../cloud/sync';
import { supabase } from '../cloud/supabase';
import { TERMS_LIVE } from '../cloud/config';
import { bookmarkRecords } from '../data/bookmarks';
import { listDrafts } from '../data/drafts';
import { loadReflections, reflections } from '../data/reflections';
import { isNative, kitOn, shareTextFile } from '../native';
import { h, toast } from './dom';
import { prefRecords } from './prefs';

/** The menu line for the account ("Sign in to sync" or the user's name). */
export const accountLabel = () => {
  const a = account();
  return [icon('user', 18), a ? t('acc.synced', { name: a.name }) : t('acc.signInToSync')] as const;
};

const ago = (at: number) => {
  const s = Math.round((Date.now() - at) / 1000);
  if (s < 60) return t('acc.justNow');
  if (s < 3600) return t('acc.minAgo', { n: Math.round(s / 60) });
  if (s < 86400) return t('acc.hAgo', { n: Math.round(s / 3600) });
  return new Date(at).toLocaleDateString(locale());
};
export const statusText = (s: SyncStatus) =>
  s.state === 'syncing' ? t('acc.syncing')
    : s.state === 'ok' && s.at ? t('acc.syncedAgo', { ago: ago(s.at) })
      : s.state === 'offline' ? t('acc.offline')
        : s.state === 'error' ? t('acc.syncFailed', { error: s.error ?? '?' })
          : '';

export function openAccount() {
  if (kitOn()) { void import('../native/screens/dialogs').then((m) => m.openAccountNative()); return; }
  const body = h('div', { class: 'account' });
  const close = () => d.close();
  const d = h('dialog', { class: 'sheet bottom' },
    h('div', { class: 'sheet-head' }, h('h2', {}, t('acc.title')), h('button', { class: 'icon-btn', 'aria-label': t('common.close'), onclick: close }, '✕')),
    body);
  d.addEventListener('click', (e) => { if (e.target === d) close(); });
  let statusLine: HTMLElement | null = null;

  /** Apple's button (iPhone app, first) or Google's. On the web the page goes to Google and comes back. */
  function signInButton(how: SignInWith): HTMLElement {
    return h('button', { class: how === 'apple' ? 'apple-btn' : 'primary google-btn', type: 'button', onclick: async (e: Event) => {
      const btn = e.currentTarget as HTMLButtonElement;
      btn.disabled = true;
      try {
        await signIn(how);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        // 1001: the person closed Apple's sheet
        if (!/cancel|1001/i.test(msg)) toast(t('acc.signInFailed', { msg: errMsg(err) }));
      } finally {
        btn.disabled = false;
      }
    } }, how === 'apple' ? appleLogo() : '', t(how === 'apple' ? 'acc.apple' : 'acc.google'));
  }

  function draw() {
    const a = account();
    if (!a) {
      statusLine = null;
      body.replaceChildren(
        h('p', {}, t('acc.why')),
        h('p', { class: 'muted small' }, t('acc.without')),
        signInAvailable()
          ? h('div', { class: 'signin-btns' },
            appleSignInAvailable() ? signInButton('apple') : '',
            googleSignInAvailable() ? signInButton('google') : '')
          : h('p', { class: 'muted small' }, t('acc.soon')),
        legalLinks());
      return;
    }
    statusLine = h('p', { class: 'muted small sync-status' });
    body.replaceChildren(
      h('div', { class: 'acc-who' },
        a.avatar ? h('img', { class: 'acc-avatar', src: a.avatar, alt: '', referrerpolicy: 'no-referrer' }) : h('span', { class: 'acc-avatar' }, a.name.slice(0, 1)),
        h('div', {}, h('b', {}, a.name), h('div', { class: 'muted small' }, a.email))),
      statusLine,
      h('div', { class: 'menu' },
        h('button', { class: 'menu-item', onclick: () => void syncNow() }, icon('sync', 18), t('acc.syncNow')),
        h('button', { class: 'menu-item', onclick: () => void exportData().catch((e) => toast(t('acc.exportFailed', { msg: e instanceof Error ? e.message : String(e) }))) }, icon('download', 18), t('acc.export')),
        h('button', { class: 'menu-item', onclick: () => void signOut().then(() => toast(t('acc.signedOut'))) }, icon('reply', 18), t('acc.signOut')),
        h('button', { class: 'menu-item danger', onclick: () => confirmDelete() }, `✕  ${t('acc.deleteMenu')}`)),
      legalLinks());
    statusLine.textContent = statusText(syncStatus());
  }

  function confirmDelete() {
    body.replaceChildren(
      h('p', {}, t('acc.deleteAsk')),
      h('div', { class: 'row' },
        h('button', { class: 'chip', onclick: () => draw() }, t('common.cancel')),
        h('button', { class: 'primary danger', onclick: async () => {
          try {
            await deleteAccount();
            toast(t('acc.deleted'));
          } catch (e) {
            toast(t('acc.deleteFailed', { msg: e instanceof Error ? e.message : String(e) }));
            draw();
          }
        } }, t('acc.delete'))));
  }

  // Redrawn when the account changes (e.g. signed in or out while the sheet is open).
  const offAccount = onAccount(() => draw());
  const offStatus = onSyncStatus((st) => { if (statusLine) statusLine.textContent = statusText(st); });
  d.addEventListener('close', () => { offAccount(); offStatus(); d.remove(); });
  document.body.append(d);
  d.showModal();
}

/** A value this device stored as JSON (fallback when missing or unreadable). */
function stored(key: string, fallback: unknown): unknown {
  try { return JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback; } catch { return fallback; }
}

/** "Export my data": everything synced to the account, as a JSON file. */
export async function exportData() {
  const a = account();
  if (!a) return;
  const sb = await supabase();
  const { data: docs, error } = await sb.from('user_docs').select('kind,id,data,deleted,updated_at');
  if (error) throw error;
  const { data: profile } = await sb.from('profiles').select('name,created_at').maybeSingle();
  await loadReflections();
  // Circles you are in (family circles).
  const { data: circles } = await sb.from('circle_members').select('name,joined_at,circles(name)');
  // Family circles (docs/kids.md K6): the children you added (with their surahs) and the notes you wrote.
  const { data: children } = await sb.from('circle_children').select('name,created_at,circles(name),family_parts(surah,status,at)').eq('added_by', a.id);
  const { data: notes } = await sb.from('family_notes').select('child_id,surah,from_name,body,created_at,seen_at').eq('from_id', a.id);
  // Monaya Class: a teacher's classes, students and marks; a student's membership, marks and recordings' details.
  const { data: monayaClass } = await sb.rpc('class_my_data');
  // Harakat clips you shared to improve the check (their words and labels; the sound stays with the teachers).
  const { data: harakatClips } = await sb.rpc('harakat_my_clips');
  // Family (13 and up): your membership, the cheers, du'a and goals you sent and got, your recitations' details, your week notes.
  const { data: myFamily } = await sb.rpc('fam_my_data');
  const file = {
    exported: new Date().toISOString(),
    account: { name: a.name, email: a.email, created: profile?.created_at ?? null },
    synced: docs,
    monayaClass: monayaClass ?? null,
    circles: { memberships: circles ?? [] },
    family: { childrenYouAdded: children ?? [], notesYouWrote: notes ?? [] },
    harakatClips: harakatClips ?? [],
    myFamily: myFamily ?? null,
    thisDevice: {
      bookmarks: bookmarkRecords(),
      reflections: reflections().map((r) => ({ ayah: `${r.s}:${r.a}`, paragraphs: r.entries.filter((e) => !e.deleted).map((e) => ({ date: new Date(e.at).toISOString(), text: e.text })) })),
      settings: prefRecords(),
      learnGarden: stored('garden', {}),
      // Left from the removed Gifts and revision lamps features, kept so nothing is lost.
      giftsReceived: stored('giftsReceived', []),
      revisionLamps: stored('lamps', {}),
      drafts: (await listDrafts()).map((x) => ({ id: x.id, project: x.project, updated: x.updated })),
    },
  };
  const text = JSON.stringify(file, null, 2);
  const name = `ayah-studio-data-${new Date().toISOString().slice(0, 10)}.json`;
  if (isNative()) return shareTextFile(name, text);
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  h('a', { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Privacy and Terms of use (no dot between them: in Arabic it reads as a zero), under the sign-in buttons and the account menu. */
function legalLinks(): HTMLElement {
  const a = (page: 'privacy' | 'terms', k: 'acc.privacy' | 'acc.terms') => h('a', { href: `${import.meta.env.BASE_URL}${page}.html`, target: '_blank', rel: 'noopener' }, t(k));
  return h('p', { class: 'muted small', style: 'display:flex;flex-wrap:wrap;gap:6px 20px' }, a('privacy', 'acc.privacy'), TERMS_LIVE ? a('terms', 'acc.terms') : null);
}
