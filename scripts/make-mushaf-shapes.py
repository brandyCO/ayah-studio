#!/usr/bin/env python3
"""Outlines the native mushaf reader draws besides the page fonts (src/native/mushafLayout.ts; Android
MushafPage.java, iPhone MushafPage.swift): the Bismillah calligraphy (public/fonts/bismillah.svg) and the 114
calligraphed surah names of the header frames (the ligature glyphs of public/fonts/SuraNames.woff2, which the web
reader draws by typing "018" in that font). Copied unchanged as plain path commands so the phone needs no SVG or
font shaping for them: ops 0 move (x y), 1 line (x y), 2 quad (x1 y1 x y), 3 cubic (x1 y1 x2 y2 x y), 4 close.
Bismillah in its viewBox units (y down), names in font units (y up). Needs: pip install fonttools brotli

    python3 scripts/make-mushaf-shapes.py   # writes public/data/shapes/: bismillah.json, s001.json … s114.json
"""
import json, os, re
from fontTools.pens.boundsPen import BoundsPen
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
from fontTools.svgLib.path import parse_path

ROOT = os.path.join(os.path.dirname(__file__), '..')
NAMES = 'zero one two three four five six seven eight nine'.split()


class Rec(BasePen):
    """Explicit segments only (implied on-curve points of TrueType quads resolved by BasePen)."""
    def __init__(self, gs=None, k=1):
        super().__init__(gs); self.d = []; self.k = k
    def r(self, *pts):
        for x, y in pts: self.d += [round(x * self.k) / self.k, round(y * self.k) / self.k]
    def _moveTo(self, p): self.d.append(0); self.r(p)
    def _lineTo(self, p): self.d.append(1); self.r(p)
    def _qCurveToOne(self, a, b): self.d.append(2); self.r(a, b)
    def _curveToOne(self, a, b, c): self.d.append(3); self.r(a, b, c)
    def _closePath(self): self.d.append(4)
    def _endPath(self): pass


def clean(v):
    return int(v) if v == int(v) else v


svg = open(os.path.join(ROOT, 'public/fonts/bismillah.svg'), encoding='utf-8').read()
vb = [float(v) for v in re.search(r'viewBox="([^"]+)"', svg).group(1).split()]
pen = Rec(k=1000)
for d in re.findall(r'\sd="([^"]+)"', svg):
    parse_path(d, pen)
bis = {'w': vb[2], 'h': vb[3], 'd': [clean(v) for v in pen.d]}

font = TTFont(os.path.join(ROOT, 'public/fonts/SuraNames.woff2'))
liga = {}
for lookup in font['GSUB'].table.LookupList.Lookup:
    for st in lookup.SubTable:
        if hasattr(st, 'ligatures'):
            for first, ligs in st.ligatures.items():
                for x in ligs:
                    liga[(first, *x.Component)] = x.LigGlyph
gs = font.getGlyphSet()
names = {}
for n in range(1, 115):
    g = liga[tuple(NAMES[int(c)] for c in f'{n:03d}')]
    p = Rec(gs)
    gs[g].draw(p)
    b = BoundsPen(gs); gs[g].draw(b); x0, y0, x1, y1 = b.bounds
    # mx / my: the ink's middle, so the reader centres the name by its ink (the glyphs' side bearings are uneven);
    # src/data/suraNudge.ts and index.html carry the same as em offsets for the web reader.
    names[n] = {'adv': font['hmtx'][g][0], 'd': [clean(v) for v in p.d], 'mx': round((x0 + x1) / 2, 1), 'my': round((y0 + y1) / 2, 1)}
hh = font['hhea']
dirp = os.path.join(ROOT, 'public/data/shapes')
os.makedirs(dirp, exist_ok=True)
total = 0
def put(name, obj):
    global total
    with open(os.path.join(dirp, name), 'w') as f:
        json.dump(obj, f, separators=(',', ':'))
    total += os.path.getsize(os.path.join(dirp, name))
put('bismillah.json', bis)
for n, v in names.items():
    put(f's{n:03d}.json', {'upm': font['head'].unitsPerEm, 'asc': hh.ascent, 'desc': -hh.descent, **v})
print(dirp, total, 'bytes')
