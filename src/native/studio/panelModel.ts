// What each Studio panel control shows and does, as plain data (studioPanel.ts draws it on the phone). No imports: the
// editor tags its controls with this on the web too, at no cost.
export type PM =
  | { k: 'chips'; items: { label: string; on: boolean; off: boolean }[]; pick(i: number): void }
  | { k: 'row'; label: string; kids: PM[] }
  | { k: 'note'; text: string }
  | { k: 'sec'; text: string }
  | { k: 'slider'; label: string; v: number; show: string; set(v: number): void }
  | { k: 'tabs'; items: { label: string; on: boolean; dot?: string }[]; pick(i: number): void }
  | { k: 'tile'; label: string; on: boolean; art: Element | null; pick(): void }
  | { k: 'tiles'; compact: boolean; items: Extract<PM, { k: 'tile' }>[] }
  | { k: 'btn'; label: string; icon?: string; on(): void }
  | { k: 'val'; text: string }
  | { k: 'swatches'; items: { c?: string; icon?: string; label: string; on: boolean }[]; pick(i: number): void }
  | { k: 'legend'; items: { c: string; label: string }[] }
  | { k: 'skip' };

const MODELS = new WeakMap<Node, PM>();
/** The page's control `n` shows `m` (the native panel draws `m`). */
export function tag<T extends Node>(n: T, m: PM): T { MODELS.set(n, m); return n; }

/** The models of a panel's nodes, or null when any part has none yet (that panel stays the page's). */
export function panelModels(nodes: Node[]): PM[] | null {
  const out: PM[] = [];
  for (const n of nodes) {
    const m = modelOf(n);
    if (!m) return null;
    if (m.k !== 'skip') out.push(m);
  }
  return out;
}
function modelOf(n: Node): PM | null {
  const m = MODELS.get(n);
  if (m) return m;
  // A grid of tiles: each tile carries its own model.
  if (n instanceof HTMLElement && n.classList.contains('tiles')) {
    const items = [...n.children].map((c) => MODELS.get(c)).filter((x): x is Extract<PM, { k: 'tile' }> => x?.k === 'tile');
    if (items.length && items.length === n.children.length) return { k: 'tiles', compact: n.classList.contains('compact'), items };
  }
  return null;
}


/** Benches: which part of a panel has no model yet (its tag and classes, and the row it sits in). */
export function whyNot(nodes: Node[], under = ''): string {
  for (const n of nodes) {
    const m = modelOf(n);
    if (m) continue;
    const el = n as HTMLElement;
    const me = `${under}${el.tagName?.toLowerCase() ?? '#text'}.${el.className ?? ''}`;
    return el.classList?.contains('sub-row') ? whyNot([...el.childNodes].slice(1), `${me} > `) : me;
  }
  return '';
}
