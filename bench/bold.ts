// The bold look's stills: __bold(bones of the three moments, moment, plain, box, k) puts one on the page (scripts/costume.mjs gives the bones of a film's moment).
import { pearldiverBold, type Moment } from '../src/ui/costumes/kit/pearldiverBold';
import type { Bones } from '../src/ui/costumes/kit/bold';
(window as unknown as Record<string, unknown>).__bold = (film: Record<Moment, Bones>, when: Moment, plain: boolean, [x, y, w, h]: number[], k: number, bg = '#86CFC6') => { document.body.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w * k}" height="${h * k}" style="display:block;background:${bg}">${pearldiverBold(film, when, plain)}</svg>`; };
