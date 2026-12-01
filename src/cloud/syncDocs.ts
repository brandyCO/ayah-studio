// What a sync round sends and how it merges what arrives (cloud/sync.ts runs the rounds). Loaded with the
// first round, like kv.ts, so none of it is in the first load.
import { bookmarkRecords, mergeBookmarks } from '../data/bookmarks';
import { deleteDraft, deletedDrafts, getDraft, listDrafts, saveDraft } from '../data/drafts';
import { loadReflections, mergeReflection, reflectionRecords } from '../data/reflections';
import { batchOthers, journeyRecord, otherJourney, keptFrom } from '../data/journey';
import { mergeJourney, mergeOwnJourney } from '../data/journeyMerge';
import { dayKey } from '../data/readLog';
import { goalsRecord, mergeGoals } from '../data/goals';
import type { Project } from '../engine/project';
import { mergePrefs, prefRecords, prefsBehind } from '../ui/prefs';
import { installId as deviceId } from '../net';
import * as kv from './kv';
import type { Kind, Meta, Row } from './sync';
export { kv };

// --- merging what other devices wrote ---
export function applyRemote(rows: Row[], meta: Meta): Promise<boolean> {
  return batchOthers(() => applyRows(rows, meta));
}
// A pull can hold hundreds of rows: the page gets the main thread back every ~12 ms, so a tap or the back button
// is never held up for the whole merge.
const breather = () => new Promise<void>((r) => setTimeout(r, 0));
async function applyRows(rows: Row[], meta: Meta): Promise<boolean> {
  await loadReflections();
  let prefsChanged = false, kvChanged = false;
  let slice = performance.now();
  for (const r of rows) {
    if (performance.now() - slice > 12) { await breather(); slice = performance.now(); }
    const key = `${r.kind}/${r.id}`;
    // One row that cannot be merged (an older or newer app's shape) must never stop the rest syncing.
    try {
    if (r.kind === 'state' && r.id.startsWith('kv:')) {
      const res = kv.mergeKv(r.id.slice(3), r.data, r.deleted);
      if (res.print) meta.pushed[key] = res.print; // already on the server: don't send it back
      if (res.changed) kvChanged = true;
    } else if (r.kind === 'state' && r.id === 'bookmarks') {
      mergeBookmarks(Array.isArray(r.data.items) ? r.data.items : []);
    } else if (r.kind === 'setting' && r.id === 'prefs') {
      // The older all-in-one document (still written, for older app versions).
      if (mergePrefs(r.data.prefs)) prefsChanged = true;
      if (prefsBehind(r.data.prefs)) delete meta.pushed[key]; // it lacks a newer choice made here: send it again
    } else if (r.kind === 'setting' && r.id.startsWith('pref:')) {
      // One document per preference, so a device writing its reading place cannot put back an old theme.
      const k = r.id.slice(5);
      if (mergePrefs({ [k]: r.data })) prefsChanged = true;
      if (prefsBehind({ [k]: r.data }, [k])) delete meta.pushed[key];
      else meta.pushed[key] = String(r.data.at); // already on the server: don't send it back
    } else if (r.kind === 'state' && r.id.startsWith('jm:')) {
      // A part of a device's journey: a month's days or its page times ('jm:{device}:{part}').
      const rest = r.id.slice(3), i = rest.lastIndexOf(':');
      const dev = rest.slice(0, i), part = rest.slice(i + 1);
      if (dev === deviceId()) { if (!r.deleted) mergeOwnJourney(partAsJourney(part, r.data)); }
      else if (mergeJourneyPart(dev, part, r.data, r.deleted)) heal(meta, dev);
    } else if (r.kind === 'state' && r.id.startsWith('journey:')) {
      // Every device's journey is kept per device and read combined; this device's own comes back only
      // when its storage here came back older or empty, or another device sent back what it kept of it.
      const dev = r.id.slice(8);
      if (dev === deviceId()) mergeOwnJourney(r.data);
      else if (mergeJourney(r.data, dev).behind) heal(meta, dev);
    } else if (r.kind === 'state' && r.id === 'garden') {
      (await import('../data/garden')).mergeGarden(r.data); // per tree / decoration, newest wins; purchases add up (pushed back merged)
    } else if (r.kind === 'setting' && r.id === 'goals') {
      mergeGoals(r.data.goals);
    } else if (r.kind === 'reflection') {
      mergeReflection(r.data); // merged per paragraph; the result is pushed back on this round
    } else if (r.kind === 'draft') {
      const updated = typeof r.data.updated === 'number' ? r.data.updated : 0;
      const local = await getDraft(r.id);
      if (r.deleted) {
        if (local && local.updated <= updated) await deleteDraft(r.id);
        meta.pushed[key] = `deleted:${updated}`;
      } else if (!local || local.updated < updated) {
        const project = r.data.project as Project | undefined;
        if (!project || typeof project !== 'object') continue;
        meta.pushed[key] = String(updated); // already on the server: don't send it back
        await saveDraft({ id: r.id, project, created: Number(r.data.created) || updated, updated });
      }
    }
    } catch (e) {
      console.warn('Sync: could not merge', key, e);
    }
  }
  if (prefsChanged) {
    window.dispatchEvent(new Event('prefs-synced')); // the theme, the translation, …
    window.dispatchEvent(new Event('journey-changed')); // a journey plan or the page reading time
  }
  return kvChanged;
}

// --- this device's documents ---
const hasGarden = () => { try { return !!localStorage.getItem('garden'); } catch { return false; } };
export async function localRows(user: string, meta: Meta): Promise<{ key: string; print: string; row: Row }[]> {
  const dev = deviceId();
  const out: { key: string; print: string; row: Row }[] = [];
  const add = (kind: Kind, id: string, data: Record<string, unknown>, print: string, deleted = false) =>
    out.push({ key: `${kind}/${id}`, print, row: { user_id: user, kind, id, data, deleted, device_id: dev } });

  const items = bookmarkRecords();
  add('state', 'bookmarks', { items }, JSON.stringify(items));
  const prefs = prefRecords();
  add('setting', 'prefs', { prefs }, JSON.stringify(prefs));
  for (const [k, r] of Object.entries(prefs)) if (r.at > 0) add('setting', `pref:${k}`, r, String(r.at));
  // The journey in parts: a tap sends this month's head (a few KB), not a year of days.
  const { head, parts } = journeyParts();
  add('state', `journey:${dev}`, head, JSON.stringify(head));
  for (const [p, data] of Object.entries(parts)) add('state', `jm:${dev}:${p}`, data, JSON.stringify(data));
  const mine = `state/jm:${dev}:`, oldest = keptFrom().slice(0, 7);
  for (const key of Object.keys(meta.pushed)) { // a month dropped here because it is older than the days kept — never one still kept
    const p = key.slice(mine.length);
    if (key.startsWith(mine) && meta.pushed[key] !== 'deleted' && !(p in parts) && /^\d{4}-\d{2}$/.test(p) && p < oldest) add('state', key.slice(6), {}, 'deleted', true);
  }
  // Another device's journey that came back emptier than the copy kept here: sent back joined, so that
  // device gets its days, Light and claims back (it joins its own journey with what arrives).
  for (const other of meta.heal ?? []) {
    const o = otherJourney(other);
    if (!o) continue;
    const { log, ...j } = o;
    const split = partsOf(j as unknown as Record<string, unknown> & { days: Days; pageLast?: unknown }, log);
    add('state', `journey:${other}`, split.head, JSON.stringify(split.head));
    for (const [p, data] of Object.entries(split.parts)) add('state', `jm:${other}:${p}`, data, JSON.stringify(data));
  }
  delete meta.heal;
  const garden = hasGarden() ? (await import('../data/garden')).gardenRecord() : null;
  if (garden) add('state', 'garden', garden as unknown as Record<string, unknown>, JSON.stringify(garden));
  const g = goalsRecord();
  if (g) add('setting', 'goals', { goals: g }, String(g.at));
  await loadReflections();
  for (const r of reflectionRecords()) {
    const data = { s: r.s, a: r.a, entries: r.entries };
    add('reflection', r.id, data, JSON.stringify(r.entries), r.entries.every((e) => e.deleted));
  }
  for (const r of kv.kvRecords()) add('state', `kv:${r.key}`, r.data, r.print, r.deleted);
  for (const d of await listDrafts()) add('draft', d.id, { project: d.project, created: d.created, updated: d.updated }, String(d.updated));
  for (const [id, at] of Object.entries(deletedDrafts())) add('draft', id, { updated: at }, `deleted:${at}`, true);
  return out;
}

// --- the Me tab's journey in parts ---
// A year of days was one ~40–100 KB document sent again at every tasbih tap; now the head (this month's
// days and everything else but the page times) changes often and stays small, while each earlier month
// (`YYYY-MM`) and the page times (`pages`) change rarely and are sent only when they do.
type Days = Record<string, unknown>;
type Log = Record<string, number[]>;

/** head = 'state/journey:{device}' (`from` = the first day it holds); parts = 'state/jm:{device}:{part}'. */
export function journeyParts(): { head: Record<string, unknown>; parts: Record<string, Record<string, unknown>> } {
  const { j, log } = journeyRecord();
  return partsOf(j as unknown as Record<string, unknown> & { days: Days }, log);
}
function partsOf(j: Record<string, unknown> & { days: Days; pageLast?: unknown }, log: Log): { head: Record<string, unknown>; parts: Record<string, Record<string, unknown>> } {
  const from = `${dayKey().slice(0, 7)}-01`;
  const { days: allDays, pageLast, ...rest } = j;
  const days: Days = {}, recent: Log = {};
  const parts: Record<string, { days: Days; log: Log }> = {};
  const month = (k: string) => (parts[k.slice(0, 7)] ??= { days: {}, log: {} });
  for (const [k, d] of Object.entries(allDays)) if (k >= from) days[k] = d; else month(k).days[k] = d;
  for (const [k, p] of Object.entries(log)) if (k >= from) recent[k] = p; else month(k).log[k] = p;
  return { head: { j: { ...rest, days }, log: recent, from }, parts: { ...parts, pages: { pageLast } } };
}

/** A part ('YYYY-MM' or 'pages') as a journey holding only that part. */
function partAsJourney(part: string, data: unknown): { j: Record<string, unknown>; log: Log } {
  const d = (data && typeof data === 'object' ? data : {}) as { days?: Days; log?: Log; pageLast?: unknown };
  if (part === 'pages') return { j: { days: {}, pageLast: d.pageLast ?? {} }, log: {} };
  const inMonth = <T,>(o: Record<string, T> = {}) => Object.fromEntries(Object.entries(o).filter(([k]) => k.startsWith(part)));
  return { j: { days: inMonth(d.days), pageLast: {} }, log: inMonth(d.log) };
}

/** Marks another device's journey to be sent back joined (what arrived was emptier than the copy here). */
function heal(meta: Meta, dev: string) {
  meta.heal = [...new Set([...(meta.heal ?? []), dev])];
  for (const k of Object.keys(meta.pushed)) if (k === `state/journey:${dev}` || k.startsWith(`state/jm:${dev}:`)) delete meta.pushed[k];
}

/** One part of another device's journey arrived: joined into that device's journey kept here (days only
 *  ever added; a month is dropped only when it is older than the days kept). True when the copy here holds
 *  more of that part than what arrived. */
export function mergeJourneyPart(device: string, part: string, data: unknown, deleted: boolean): boolean {
  if (!device) return false;
  if (part !== 'pages' && !/^\d{4}-\d{2}$/.test(part)) return false;
  if (deleted) {
    if (part === 'pages' || part >= keptFrom().slice(0, 7)) return !!otherJourney(device); // still kept: never dropped
    return false;
  }
  const m = /^\d{4}-\d{2}$/.test(part) ? part : '';
  return mergeJourney(partAsJourney(part, data), device, m ? { from: `${m}-01`, to: `${m}-31` } : { from: '9999', to: '9999' }).behind;
}

/** Days in this device's own journey (a sudden drop means its storage came back older or empty). */
export const ownDays = () => Object.keys(journeyRecord().j.days).length;
