// ":modal" is missing from older Android WebViews (Chromium < 105), where querySelector throws a SyntaxError
// (Sentry AYAH-STUDIO-F, shellBar). There an open <dialog> stands in for a modal one.
let ok: boolean | null = null;
const supported = () => {
  if (ok === null) { try { document.querySelector(':modal'); ok = true; } catch { ok = false; } }
  return ok;
};
/** The modal dialog on screen, if any (`sel` narrows it, e.g. 'dialog[open]'). */
export function modalDialog(sel = 'dialog'): HTMLDialogElement | null {
  return document.querySelector<HTMLDialogElement>(supported() ? `${sel}:modal` : sel === 'dialog' ? 'dialog[open]' : sel);
}
/** Whether this dialog was opened with showModal() (open, where :modal is not known). */
export function isModal(d: Element): boolean { return supported() ? d.matches(':modal') : d.hasAttribute('open'); }
