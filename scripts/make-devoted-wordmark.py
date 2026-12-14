#!/usr/bin/env python3
"""Devoted's wordmark (Marwan 2026-12-14, "premium like Duolingo Super"): the plan's name as outlines, so the phone draws it
the same everywhere with Devoted's gold, whatever fonts it has. Latin "DEVOTED" in Nunito Black (wght 1000), Arabic
"المُخلِص" in Noto Sans Arabic Bold, shaped by HarfBuzz. Writes src/ui/devotedWordmark.ts (path data in font units, y up
flipped to y down, each word's advance and the cap / ascent box). Needs: pip install fonttools brotli uharfbuzz."""
import io, json, sys
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
import uharfbuzz as hb

def font(path, wght=None):
    t = TTFont(path)
    if wght is not None: t = instantiateVariableFont(t, {'wght': wght})
    t.flavor = None
    buf = io.BytesIO(); t.save(buf)
    return t, buf.getvalue()

def word(path, text, wght=None, track=0, rtl=False):
    t, data = font(path, wght)
    face = hb.Face(data); f = hb.Font(face)
    b = hb.Buffer(); b.add_str(text); b.guess_segment_properties()
    hb.shape(f, b, {'kern': True, 'liga': True})
    gs = t.getGlyphSet(); order = t.getGlyphOrder()
    x = 0; d = []; bp = BoundsPen(gs)
    for info, pos in zip(b.glyph_infos, b.glyph_positions):
        g = order[info.codepoint]
        pen = SVGPathPen(gs, lambda v: f'{v:.0f}')
        # y flipped (font y up → SVG y down), placed at the pen position
        gs[g].draw(TransformPen(pen, (1, 0, 0, -1, x + pos.x_offset, -pos.y_offset)))
        gs[g].draw(TransformPen(bp, (1, 0, 0, -1, x + pos.x_offset, -pos.y_offset)))
        if pen.getCommands(): d.append(pen.getCommands())
        x += pos.x_advance + (track if not rtl else 0)
    if not rtl: x -= track
    x0, y0, x1, y1 = bp.bounds  # the ink's own box
    return {'d': ' '.join(d), 'x': round(x0), 'y': round(y0), 'w': round(x1 - x0), 'h': round(y1 - y0)}

out = {
    'latin': word('public/fonts/Nunito-latin.woff2', 'DEVOTED', wght=1000, track=40),
    'ar': word('public/fonts/NotoSansArabic-Bold.woff2', 'المُخلِص', rtl=True),
}
ts = ('// Made by scripts/make-devoted-wordmark.py: do not edit. Devoted\'s name as outlines (font units, y down; x, y, w, h = the ink box).\n'
      f'export const WORDMARK = {json.dumps(out)} as const;\n')
open('src/ui/devotedWordmark.ts', 'w').write(ts)
print({k: (v['x'], v['y'], v['w'], v['h'], len(v['d'])) for k, v in out.items()})
