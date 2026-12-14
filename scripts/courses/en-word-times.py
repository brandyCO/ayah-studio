#!/usr/bin/env python3
"""English Voice A lines get word times (Arabic has them from the aligner): each word ending in punctuation is put on
the pause the voice makes there (ffmpeg silencedetect), the words between share the time by their letters. Enough to
play one chat bubble of a sentence (bubbles split at punctuation) without the words around it.
Usage: scripts/courses/en-word-times.py public/data/courses/arbain/voice"""
import json, os, re, subprocess, sys

def silences(path):
    out = subprocess.run(['ffmpeg', '-hide_banner', '-i', path, '-af', 'silencedetect=noise=-36dB:d=0.11', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', out)]
    en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', out)]
    dur = float(re.search(r'Duration: (\d+):(\d+):([\d.]+)', out).groups()[2]) + 60 * int(re.search(r'Duration: (\d+):(\d+)', out).group(2))
    return list(zip(st, en + [dur] * (len(st) - len(en)))), dur

def times(text, sil, dur):
    ws = text.split()
    lead = sil[0][1] if sil and sil[0][0] < 0.05 else 0.0
    tail = sil[-1][0] if sil and sil[-1][1] >= dur - 0.05 else dur
    inner = [s for s in sil if s[0] > lead + 0.05 and s[1] < tail - 0.05]
    w = [len(re.sub(r'\W', '', x)) + 1 for x in ws]
    tot = sum(w); cum = [sum(w[:k + 1]) for k in range(len(ws))]
    anchors = {}  # word index -> (end of word, start of next)
    used = -1
    for k, x in enumerate(ws[:-1]):
        if not re.search(r'[,.:;?!)\]]["”’]?$', x): continue
        exp = lead + (tail - lead) * cum[k] / tot
        best = None
        for j, (a, b) in enumerate(inner):
            if j <= used: continue
            if abs(a - exp) < 0.7 and (best is None or abs(a - exp) < abs(inner[best][0] - exp)): best = j
        if best is not None: anchors[k] = inner[best]; used = best
    # piecewise: between anchors the words share time by letters
    out = [None] * len(ws)
    pts = [(-1, lead)] + [(k, None) for k in sorted(anchors)] + [(len(ws) - 1, None)]
    start = lead; prev = -1
    for k in sorted(anchors) + [len(ws) - 1]:
        end = anchors[k][0] if k in anchors else tail
        seg = list(range(prev + 1, k + 1)); n = sum(w[i] for i in seg); t = start
        for i in seg:
            d = (end - start) * w[i] / n; out[i] = [round(t, 3), round(t + d, 3)]; t += d
        start = anchors[k][1] if k in anchors else end; prev = k
    return out

root = sys.argv[1]
for f in sorted(os.listdir(root)):
    if not f.endswith('.json') or f == 'chat.json': continue
    p = os.path.join(root, f); d = json.load(open(p)); hid = f[:-5]; n = 0
    for l in d.get('en') or []:
        if not l: continue
        sil, dur = silences(os.path.join(root, hid, l['f']))
        l['w'] = times(l['t'], sil, dur); n += 1
    json.dump(d, open(p, 'w'), ensure_ascii=False)
    print(f, n, 'lines')
