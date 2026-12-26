#!/usr/bin/env python3
"""Pictures of a costume as small WebP files: python3 scripts/suit-webp.py DIR   (DIR/*.png -> DIR/*.webp, for scripts/suit.mjs)

A drawing in flat colours keeps its clean edges and is a third smaller with a palette of its own and no loss than as a lossy
picture. Each gets as few colours as still look the same (the mean error in 255ths, colours weighted by how much of them shows);
one that is all soft glow is kept lossy. `x-…` pictures are seen a tenth of a second each (him turning) and may be a little rougher."""
import glob, io, os, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image


def few(im, n):
    """The picture in `n` colours, and how far off they are."""
    a = np.asarray(im).reshape(-1, 4).astype(np.uint32)
    key = a[:, 0] << 24 | a[:, 1] << 16 | a[:, 2] << 8 | a[:, 3]
    key[a[:, 3] == 0] = 0
    u, back, many = np.unique(key, return_inverse=True, return_counts=True)
    if len(u) <= n:
        return im, 0.0
    shown = np.stack([u >> 24 & 255, u >> 16 & 255, u >> 8 & 255, u & 255], 1).astype(np.float32)
    shown[:, :3] *= shown[:, 3:] / 255
    m = np.unique(np.asarray(im.quantize(n, method=Image.Quantize.FASTOCTREE, dither=0).convert('RGBA')).reshape(-1, 4), axis=0).astype(np.float32)
    m[:, :3] *= m[:, 3:] / 255
    weight = many.astype(np.float32) ** 0.7
    near = lambda: np.concatenate([((shown[i:i + 4096, None] - m[None]) ** 2).sum(2).argmin(1) for i in range(0, len(shown), 4096)])
    for _ in range(10):
        k = near()
        s = np.bincount(k, weight, len(m))
        m = np.stack([np.bincount(k, weight * shown[:, j], len(m)) / np.maximum(s, 1e-9) for j in range(4)], 1).astype(np.float32)
        spare = n - int((s > 0).sum())  # (a colour nobody uses goes to where the picture is furthest off)
        off = ((shown - m[k]) ** 2).sum(1) * weight
        m = m[s > 0]
        if spare > 0:
            m = np.concatenate([m, shown[np.argsort(-off)[:spare]]])
    m[m[:, 3] < 1] = 0
    k = near()
    r = m.copy()
    r[:, :3] = np.where(m[:, 3:] > 0, m[:, :3] * 255 / np.maximum(m[:, 3:], 1e-3), 0)
    r = np.clip(np.round(r), 0, 255).astype(np.uint8)
    r[r[:, 3] == 0] = 0
    return Image.fromarray(r[k][back].reshape(im.size[1], im.size[0], 4), 'RGBA'), float(np.sqrt((((shown - m[k]) ** 2).sum(1) * many).sum() / many.sum()))


def small(path):
    im, most, b = Image.open(path).convert('RGBA'), 5.0 if os.path.basename(path).startswith('x-') else 1.9, io.BytesIO()
    for n in (40, 72, 120, 180, 256):
        p, off = few(im, n)
        if off <= most:
            break
    if off > most * 1.7:
        im.save(b, 'WEBP', quality=90, method=6)
    else:
        p.save(b, 'WEBP', lossless=True, quality=90, method=6)
    with open(path[:-4] + '.webp', 'wb') as f:
        f.write(b.getvalue())


if __name__ == '__main__':
    with ProcessPoolExecutor() as pool:
        list(pool.map(small, sorted(glob.glob(os.path.join(sys.argv[1], '*.png')))))
