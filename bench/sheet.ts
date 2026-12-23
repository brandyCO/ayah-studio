// A sheet of still characters for judging the drawing: ?cells=[{fig, xp, pose, turn, label}]&size=300
import { bSvg, type BCell } from "./animeB";
import { DEFAULT, figureSvg, normalize, setAnime, type Fig, type PoseName, type Xp } from "../src/ui/figure";

const q = new URLSearchParams(location.search);
const size = Number(q.get('size') || 300);
const cells: { fig?: Partial<Fig>; xp?: Xp; pose?: PoseName; turn?: number; label?: string }[] = JSON.parse(q.get('cells') || '[{}]');
document.documentElement.style.setProperty('--w', `${size}px`);
setAnime(q.get("anime") === "1");
const g = document.getElementById('g')!;
for (const c of cells) {
  const d = document.createElement('div');
  d.className = 'c';
  const b = (c as { b?: BCell }).b;
  d.innerHTML = (b ? bSvg(b, size) : figureSvg(normalize({ ...DEFAULT, ...c.fig } as Fig), { size, still: true, plain: true, xp: c.xp, pose: c.pose, turn: c.turn })) + (c.label ? `<div>${c.label}</div>` : '');
  g.append(d);
}
(window as unknown as { __ready: boolean }).__ready = true;
