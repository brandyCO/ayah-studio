// Where every class address comes in (docs/class.md): #/class (the teacher's class), #/class/{who} (one student),
// #/class/join and #/cj/{token} (joining), #/class/study (the student's own page). Loaded on its own, so the first load
// stays small. The phone's kit draws them; the web page says where to find the class; switched off, Goals opens.
import { hasPlugin } from '../../native';

export async function door(): Promise<{ mount(root: HTMLElement, at?: string): () => void }> {
  if (!(await import('../../together/cls')).classOn()) return { mount: () => { location.replace('#/goals'); return () => {}; } };
  if (!hasPlugin('NativeUi') && !(globalThis as { __nui?: unknown }).__nui) { const { showClassWeb } = await import('../../ui/classWeb'); return { mount: showClassWeb }; }
  return /^#\/(cj|class\/(join|study))\b/.test(location.hash) ? import('./classStudy') : import('./classTeach');
}
/** What a teacher or a student should be told, and marks waiting to go out (together/clsNotes.ts). */
export const notes = () => import('../../together/clsNotes').then((m) => m.startClass());
