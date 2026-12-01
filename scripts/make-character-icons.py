"""The character app icons. Icon A (owner pick 2026-12-01, cute redesign phase 1): the v5 character's face in the gold
end-of-ayah marker on violet, and ten unlockable tiers (Crystal … Pure light, src/data/iconTiers.ts), each with its own
feeling, won with levels and Diamond badges. Every Theme colour has the main icon on its own gradient.

The approved art is resources/icon-a/{id}.svg (main + the ten tiers), drawn by the round-2 design pages: each file is
`back` (the sky and what floats in it: full bleed) then `<!--FRONT-->` then `front` (marker, character, what he holds).
Android adaptive layers: background = back on the 108 dp canvas (its 512 units = the 72 dp visible area, the base fill
carried on under the parallax margin); foreground = front at 0.92 so the face stays inside the 66 dp safe circle (the body
runs on past it, as the tile cuts it in the full icon); one monochrome (the marker's rim, the character's light parts
with his eyes and smile cut out, the star) for Android 13 themed icons. Legacy 192 px square + round icons for Android 7,
web previews in public/icons/, public/icon.svg + icon-a-{180,192,512}.png, and the manifest's activity-aliases between
the `theme icons` markers (AppIcons.java turns one on).

Run: python3 scripts/make-character-icons.py [--splash | --ios | --extra]   (Pillow, Chromium like make-icons.py)
  --extra   only the secret and season icons (EXTRA) and the manifest
  --splash  Android 8 and older's still launch picture: the opening's last frame (res/raw/opening.webp)
  --ios     the iPhone icon sets + its launch picture (plain splash colour: the opening starts on it)
"""
import math
import re
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw

import importlib.util
_spec = importlib.util.spec_from_file_location('make_icons', Path(__file__).resolve().parent / 'make-icons.py')
mi = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(mi)

ROOT, RES = mi.ROOT, mi.RES
SRC = ROOT / 'resources' / 'icon-a'
K = 0.92           # foreground scale inside the 72 dp visible area (keeps the face in the 66 dp circle)
FRONT = '<!--FRONT-->'
CHAR = '<g transform="translate(256,278) scale(2.2)">'   # where the main icon's character starts (after the marker)
STAR = '<path d="M256,10'                              # the sparkle over the marker, the last thing drawn

# Theme gradients (top, bottom), in theme.ts order, deep enough for the gold marker and the white star to stand out.
# Emerald = the default theme = the flat violet A itself.
THEMES = {
    'emerald':     None,
    'aurora':      ('#2fe0c0', '#4b3bb8'),
    'ultraviolet': ('#b06bff', '#5b0fc4'),
    'synthwave':   ('#ff4fa8', '#5a1fc2'),
    'sunset':      ('#ff3d77', '#ffb02e'),
    'ocean':       ('#3ec8ff', '#0b4dd6'),
    'gold':        ('#c98a0c', '#7a4e00'),
    'rose':        ('#ff8fd0', '#a63bc8'),
    'cyber':       ('#4cb82a', '#00745c'),
    'nebula':      ('#3a1fb8', '#ff8a3d'),
    'ice':         ('#3f8fe0', '#4a46b8'),
    'ember':       ('#ff6a3d', '#b80f2e'),
}
TIERS = ['crystal', 'molten', 'garden', 'pearl', 'borealis', 'galaxy', 'starlight', 'prism', 'gate', 'light']
# Cute redesign phase 4 (owner go 2026-12-01; src/data/iconTiers.ts): three secret icons (the Falconer for a year's
# streak, the Khatm for every page read, the hijab look free for everyone) and eleven season icons offered while
# their day or season lasts (Jumu'ah … White days, src/data/seasonIcons.ts).
SECRET = ['falconer', 'khatm', 'hijab']
SEASONS = ['jumuah', 'ramadan', 'qadr', 'fitr', 'shawwal', 'hijjah', 'arafah', 'adha', 'newyear', 'ashura', 'white']
EXTRA = SECRET + SEASONS


# ---------------------------------------------------------------- the art
def parts(id_):
    """(back, front) of an approved drawing."""
    s = (SRC / f'{id_}.svg').read_text()
    body = s[s.index('>') + 1:s.rindex('</svg>')]
    back, front = body.split(FRONT)
    return back, front

def theme_art(tid):
    if THEMES[tid] is None:
        return parts('main')
    top, bot = THEMES[tid]
    back = (f'<defs><linearGradient id="bg-{tid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{top}"/>'
            f'<stop offset="1" stop-color="{bot}"/></linearGradient></defs><rect width="512" height="512" fill="url(#bg-{tid})"/>')
    return back, parts('main')[1]

def whole(art):
    return mi.svg(512, 512, art[0] + art[1])

def wide(body):
    """An SVG on the 108 dp adaptive canvas: the 512-unit drawing is the 72 dp visible middle."""
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-128 -128 768 768" width="768" height="768">{body}</svg>'

def fg(body):
    return wide(f'<g transform="translate(256 256) scale({K}) translate(-256 -256)">{body}</g>')

def layers(art):
    back, front = art
    base = re.search(r'<rect[^>]*width="512" height="512"[^>]*fill="([^"]+)"', back)[1]
    defs = ''.join(re.findall(r'<defs>.*?</defs>', back, flags=re.S))
    bgl = wide(defs + f'<rect x="-128" y="-128" width="768" height="768" fill="{base}"/>' + back)
    return bgl, fg(front)


# ---------------------------------------------------------------- output
def save(img, out, size, rx=None, circle=False, fmt='WEBP'):
    out.parent.mkdir(parents=True, exist_ok=True)
    im = img.resize((size, size), Image.LANCZOS).convert('RGBA')
    if rx is not None or circle:
        m = Image.new('L', (size * 4, size * 4), 0)
        dr = ImageDraw.Draw(m)
        (dr.ellipse if circle else lambda b, fill: dr.rounded_rectangle(b, rx * 4, fill=fill))([0, 0, size * 4 - 1, size * 4 - 1], fill=255)
        im.putalpha(m.resize((size, size), Image.LANCZOS))
    if fmt == 'WEBP':
        im.save(out, 'WEBP', quality=90, method=6)
    else:
        im.save(out, optimize=True)

def full_png(art, tmp, name):
    out = tmp / f'{name}.png'
    mi.render(whole(art), 1024, 1024, out)
    return Image.open(out)

def make(id_, art, tmp, dens, prefix='ic_launcher'):
    """Renders one icon: launcher layers (+ legacy square/round) and returns the full 1024 px picture."""
    big = full_png(art, tmp, id_)
    bgl, fgl = layers(art)
    bgp, fgp = tmp / f'{id_}-bg.png', tmp / f'{id_}-fg.png'
    mi.render(bgl, 864, 864, bgp)
    mi.render(fgl, 864, 864, fgp, transparent=True)
    b, f = Image.open(bgp), Image.open(fgp)
    name = prefix if id_ == 'main' else f'{prefix}_{id_}'
    for d, k in dens.items():
        folder = RES / f'mipmap-{d}'
        save(b, folder / f'{name}_background.webp' if id_ == 'main' else folder / f'{prefix}_bg_{id_}.webp', round(108 * k))
        save(f, folder / f'{name}_foreground.webp' if id_ == 'main' else folder / f'{prefix}_foreground_{id_}.webp', round(108 * k))
        save(big, folder / f'{name}.webp', round(48 * k), rx=round(48 * k * 0.18))
        save(big, folder / f'{name}_round.webp', round(48 * k), circle=True)
    if id_ != 'main':
        for suffix in ('', '_round'):
            (RES / 'mipmap-anydpi-v26' / f'{name}{suffix}.xml').write_text(ADAPTIVE.format(id=id_))
    return big

ADAPTIVE = '''<?xml version="1.0" encoding="utf-8"?>
<!-- Generated by scripts/make-character-icons.py -->
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@mipmap/ic_launcher_bg_{id}"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground_{id}"/>
    <monochrome android:drawable="@mipmap/ic_launcher_monochrome"/>
</adaptive-icon>
'''

def mono(tmp):
    """Android 13 themed icon (one colour): the marker's cream rim, the character's light parts (face, kufi, thobe) with
    the dark ones (eyes, brows, beard) and the kufi's band and studs left out, and the star."""
    front = parts('main')[1]
    i, j = front.index(CHAR), front.rindex(STAR)
    rim = front[:i].replace('#FFF4E0', '#FFFFFF').replace('#FFC800', '#000000')
    pics = {}
    for key, body in (('rim', rim), ('char', front[i:j].replace('#DCE6F3', '#000000')), ('star', front[j:])):
        p = tmp / f'mono-{key}.png'
        mi.render(fg(body), 864, 864, p, transparent=True)
        pics[key] = Image.open(p).convert('RGBA')
    def lum(im):
        return im.convert('RGB').convert('L')
    rim_a = ImageChops.multiply(lum(pics['rim']), pics['rim'].split()[3])   # the cream rim (white), not the gold (black)
    ca = pics['char'].split()[3]
    cl = lum(pics['char']).point(lambda v: 0 if v < 70 else 255 if v > 110 else (v - 70) * 255 // 40)
    char_a = ImageChops.multiply(cl, ca)
    a = ImageChops.lighter(ImageChops.lighter(rim_a, char_a), pics['star'].split()[3])
    out = Image.new('RGBA', a.size, (255, 255, 255, 0))
    out.putalpha(a)
    return out

DENS_ALL = {'mdpi': 1, 'hdpi': 1.5, 'xhdpi': 2, 'xxhdpi': 3, 'xxxhdpi': 4}
DENS_TOP = {'xxxhdpi': 4}   # other icons: one size, scaled by the system (keeps the APK small)

def clean():
    """Removes the launcher pictures this script owns (old PNGs and vector backgrounds included)."""
    for p in RES.glob('mipmap-*/ic_launcher*'):
        if p.suffix in ('.png', '.webp'):
            p.unlink()
    for p in RES.glob('mipmap-anydpi-v26/ic_launcher_*.xml'):
        if not p.name.startswith('ic_launcher_round'):
            p.unlink()
    for p in RES.glob('drawable/ic_bg_*.xml'):
        p.unlink()
    for old in ('sapphire', 'legend', 'celestial'):
        (ROOT / 'public' / 'icons' / f'app-{old}.webp').unlink(missing_ok=True)
    for n in (180, 192, 512):
        (ROOT / 'public' / f'icon-b-{n}.png').unlink(missing_ok=True)   # the B icon's web pictures (before 2026-12-01)

def manifest():
    aliases = mi.ALIAS.format(name='MainActivity', icon='ic_launcher', enabled='true')
    for tid in list(THEMES)[1:]:
        aliases += mi.ALIAS.format(name='Icon' + tid.capitalize(), icon=f'ic_launcher_{tid}', enabled='false')
    aliases += '        <!-- Unlockable tiers (levels, badges, Ranks weeks; src/data/iconTiers.ts) -->\n'
    for tid in TIERS:
        aliases += mi.ALIAS.format(name='Icon' + tid.capitalize(), icon=f'ic_launcher_{tid}', enabled='false')
    # The 2026-11-11 unlockables keep their alias names, now showing the tier won the same way: a phone that wore one
    # keeps a launcher entry after the update (Android remembers MainActivity as turned off) until the app moves it on.
    aliases += '        <!-- Secret and season icons (src/data/iconTiers.ts, seasonIcons.ts) -->\n'
    for tid in EXTRA:
        aliases += mi.ALIAS.format(name='Icon' + tid.capitalize(), icon=f'ic_launcher_{tid}', enabled='false')
    aliases += '        <!-- Old unlockable icons (Sapphire, Gold, Celestial), kept so their home-screen entries survive -->\n'
    for old, tid in (('Sapphire', 'garden'), ('Legend', 'borealis'), ('Celestial', 'prism')):
        aliases += mi.ALIAS.format(name='Icon' + old, icon=f'ic_launcher_{tid}', enabled='false')
    man = ROOT / 'android' / 'app' / 'src' / 'main' / 'AndroidManifest.xml'
    text = man.read_text()
    start, end = '        <!-- theme icons (scripts/make-character-icons.py) -->\n', '        <!-- /theme icons -->\n'
    assert start in text and end in text, 'AndroidManifest.xml: theme icon markers missing'
    text = re.sub(re.escape(start) + '.*?' + re.escape(end), lambda _: start + aliases + end, text, flags=re.S)
    man.write_text(text)

def main():
    themes = [t[0] for t in mi.themes()]
    assert themes == list(THEMES), f'THEMES must list the themes of theme.ts in order: {themes}'
    clean()
    pub = ROOT / 'public' / 'icons'
    with tempfile.TemporaryDirectory() as d:
        tmp = Path(d)
        # main = icon A at every density (shortcuts use it too)
        big = make('main', parts('main'), tmp, DENS_ALL)
        big.save(ROOT / 'resources' / 'icon-1024.png', optimize=True)
        for n in (180, 192, 512):  # web app icons (iPhone home screen, manifest); a new name makes phones fetch them again
            save(big, ROOT / 'public' / f'icon-a-{n}.png', n, fmt='PNG')
        save(big, pub / 'theme-emerald.webp', 128, rx=28)
        back, front = parts('main')
        (ROOT / 'public' / 'icon.svg').write_text(
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><clipPath id="tile"><rect width="512" height="512" rx="115"/></clipPath>'
            f'<g clip-path="url(#tile)">{back}{front}</g></svg>\n')
        m = mono(tmp)
        for dn, k in DENS_ALL.items():
            save(m, RES / f'mipmap-{dn}' / 'ic_launcher_monochrome.webp', round(108 * k))
        for tid in list(THEMES)[1:]:
            big = make(tid, theme_art(tid), tmp, DENS_TOP)
            save(big, pub / f'theme-{tid}.webp', 128, rx=28)
            print('theme', tid)
        for tid in TIERS:
            big = make(tid, parts(tid), tmp, DENS_TOP)
            save(big, pub / f'app-{tid}.webp', 256, rx=46)
            print('tier', tid)
        extra(tmp)
    manifest()
    print('done')

def extra(tmp):
    """The secret and season icons: launcher layers at one size and the web pictures."""
    for tid in EXTRA:
        big = make(tid, parts(tid), tmp, DENS_TOP)
        save(big, ROOT / 'public' / 'icons' / f'app-{tid}.webp', 256, rx=46)
        print('extra', tid)

def extra_only():
    """--extra: only the secret and season icons (and the manifest), leaving the others as they are."""
    with tempfile.TemporaryDirectory() as d:
        extra(Path(d))
    manifest()
    print('done')


SPLASH_BG = (0x5b, 0x3f, 0xbf)   # values/ic_launcher_background.xml splash_background, the opening's sky

def splash():
    """Android 8 and older show a still launch picture until the first screen (9+ play res/raw/opening.webp): the opening's
    last frame — the character after his salam, "ayah studio" under him — with its violet made clear, fitted inside the
    2/3 circle of the 288 dp splash icon. Writes drawable-{density}/splash_icon.webp and the two splash_anim drawables."""
    src = Image.open(RES / 'raw' / 'opening.webp')
    src.seek(src.n_frames - 1)
    im = src.convert('RGBA')
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, _ = px[x, y]
            dist = math.sqrt((r - SPLASH_BG[0]) ** 2 + (g - SPLASH_BG[1]) ** 2 + (b - SPLASH_BG[2]) ** 2)
            px[x, y] = (r, g, b, max(0, min(255, round((dist - 10) * 255 / 40))))
    box = im.getbbox()
    cx, cy = (box[0] + box[2]) / 2, (box[1] + box[3]) / 2
    a = im.split()[3].load()
    r = max(math.hypot(x - cx, y - cy) for y in range(box[1], box[3], 2) for x in range(box[0], box[2], 2) if a[x, y] > 16)
    side = round(3 * r * 1.04)            # the farthest pixel sits just inside the 2/3 circle
    can = Image.new('RGBA', (side, side), (0, 0, 0, 0))
    can.alpha_composite(im, (round(side / 2 - cx), round(side / 2 - cy)))
    for dn, k in DENS_ALL.items():
        out = RES / f'drawable-{dn}' / 'splash_icon.webp'
        out.parent.mkdir(parents=True, exist_ok=True)
        can.resize((round(288 * k), round(288 * k)), Image.LANCZOS).save(out, 'WEBP', quality=92, method=6)
    (RES / 'drawable' / 'splash_anim.xml').write_text(
        '<?xml version="1.0" encoding="utf-8"?>\n<!-- Android 8 and older: the still splash picture '
        '(Android 9+ uses drawable-v28/splash_anim.xml, a clear icon, then res/raw/opening.webp) -->\n'
        '<bitmap xmlns:android="http://schemas.android.com/apk/res/android" android:src="@drawable/splash_icon"/>\n')
    out = RES / 'drawable-v28' / 'splash_anim.xml'
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text('<?xml version="1.0" encoding="utf-8"?>\n<!-- Generated by scripts/make-character-icons.py: a clear '
                   'splash icon, the opening animation follows (AppActivity) -->\n'
                   '<shape xmlns:android="http://schemas.android.com/apk/res/android"><solid '
                   'android:color="@android:color/transparent"/><size android:width="288dp" android:height="288dp"/>'
                   '</shape>\n')
    print('splash done')


IOS = ROOT / 'ios' / 'App' / 'App' / 'Assets.xcassets'

def ios_set(name, img):
    """One iPhone app icon set: a single opaque 1024 px picture (Xcode makes every size from it)."""
    d = IOS / f'{name}.appiconset'
    for old in d.glob('*.png'):
        old.unlink()
    d.mkdir(parents=True, exist_ok=True)
    img.convert('RGB').save(d / 'AppIcon-1024.png', optimize=True)
    (d / 'Contents.json').write_text('{\n  "images" : [\n    {\n      "filename" : "AppIcon-1024.png",\n      "idiom" : "universal",\n'
                                     '      "platform" : "ios",\n      "size" : "1024x1024"\n    }\n  ],\n'
                                     '  "info" : {\n    "author" : "xcode",\n    "version" : 1\n  }\n}\n')

def ios():
    """iPhone (ios/App): icon A as AppIcon, every other theme and the ten tiers as alternate icons AppIcon-{id}
    (UIApplication.setAlternateIconName, ios/App/App/AppIconPlugin.swift; the names are listed in the target's
    ASSETCATALOG_COMPILER_ALTERNATE_APPICON_NAMES), and the launch picture: the plain splash colour, which the opening
    (ios/App/App/opening.webp, AyahBridgeViewController) starts on."""
    with tempfile.TemporaryDirectory() as d:
        tmp = Path(d)
        ios_set('AppIcon', full_png(parts('main'), tmp, 'main'))
        for tid in list(THEMES)[1:]:
            ios_set(f'AppIcon-{tid}', full_png(theme_art(tid), tmp, tid))
            print('ios theme', tid)
        for tid in TIERS:
            ios_set(f'AppIcon-{tid}', full_png(parts(tid), tmp, tid))
            print('ios tier', tid)
        for tid in EXTRA:
            ios_set(f'AppIcon-{tid}', full_png(parts(tid), tmp, tid))
            print('ios extra', tid)
    sd = IOS / 'Splash.imageset'
    for old in sd.glob('*.png'):
        old.unlink()
    Image.new('RGB', (2732, 2732), SPLASH_BG).save(sd / 'splash-2732x2732.png', optimize=True)
    (sd / 'Contents.json').write_text('{\n  "images" : [\n    {\n      "filename" : "splash-2732x2732.png",\n'
                                      '      "idiom" : "universal"\n    }\n  ],\n  "info" : {\n    "author" : "xcode",\n'
                                      '    "version" : 1\n  }\n}\n')
    print('ios done')

def ios_extra():
    """--ios --extra: only the secret and season icon sets."""
    with tempfile.TemporaryDirectory() as d:
        for tid in EXTRA:
            ios_set(f'AppIcon-{tid}', full_png(parts(tid), Path(d), tid))
    print('ios extra done')


if __name__ == '__main__':
    if '--splash' in sys.argv: splash()
    elif '--ios' in sys.argv and '--extra' in sys.argv: ios_extra()
    elif '--ios' in sys.argv: ios()
    elif '--extra' in sys.argv: extra_only()
    else: main()
