# Recite mode phase 2 (spec "Recite mode", 14 Dec 2026): what KIND of haraka-level mistake a said word has.
# Each said word's sound (from the alignment) is scored against its written form and every form with ONE mark
# changed: a haraka swapped or dropped (`haraka`), a shadda missing (`shadda`) or added (`shadda+`), a madd cut
# short (`madd`) or a long vowel where there is none (`madd+`). The word is a mistake of that kind only when the
# best changed form beats the written one by more than FLAG (log-likelihood, nats); between AGAIN and FLAG it is
# `again` (listen again: never shown as a mistake). Same method as the accuracy tests in the automater repo
# (harakat-model/acc.py: 92 % of planted one-mark mistakes caught, ~0.5 % of correct words flagged at margin 6-8);
# the thresholds are refitted on unseen speakers (kinds.json) after each training run.
import json, os
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
HAR, TAN, SH, DAG = 'َُِْ', 'ًٌٍ', 'ّ', 'ٰ'
MARKS = HAR + TAN + SH + DAG
KIND = {'swap': 'haraka', 'drop': 'haraka', 'shadda': 'shadda', 'shadda+': 'shadda+', 'madd': 'madd', 'madd+': 'madd+'}
try:
    _k = json.load(open(os.path.join(HERE, 'kinds.json'), encoding='utf-8'))
except OSError:
    _k = {}
FLAG = {k: float(_k.get(k, {}).get('flag', _k.get('flag', 8.0))) for k in set(KIND.values())}
AGAIN = float(_k.get('again', 4.0))


def groups(w: str) -> list[list[str]]:
    g = []
    for c in w:
        if c in MARKS and g:
            g[-1][1] += c
        else:
            g.append([c, ''])
    return g


def build(g) -> str:
    return ''.join(l + m for l, m in g)


def variants(w: str, last: bool) -> dict[str, str]:
    """Every form of `w` with one mark changed -> its label. At the end of an ayah the last two letters are not
    judged (waqf)."""
    g, vs = groups(w), {}

    def add(i, m, lab, delete=False):
        h = [list(x) for x in g]
        if delete:
            del h[i]
        else:
            h[i][1] = m
        v = build(h)
        if v != w and v and v not in vs:
            vs[v] = lab
    n = len(g)
    for i, (l, m) in enumerate(g):
        if last and i >= n - 2:
            continue
        for h in HAR:
            if h in m:
                for h2 in HAR:
                    if h2 != h:
                        add(i, m.replace(h, h2), 'swap')
                add(i, m.replace(h, ''), 'drop')
        for t in TAN:
            if t in m:
                for t2 in TAN:
                    if t2 != t:
                        add(i, m.replace(t, t2), 'swap')
        if SH in m:
            add(i, m.replace(SH, ''), 'shadda')
        elif any(h in m for h in 'َُِ'):
            add(i, SH + m, 'shadda+')
        if DAG in m:
            add(i, m.replace(DAG, ''), 'madd')
        for h, ml in (('َ', 'ا'), ('ُ', 'و'), ('ِ', 'ي')):
            if h in m and SH not in m and not (i + 1 < n and g[i + 1][0] == ml):
                hh = [list(x) for x in g]
                hh.insert(i + 1, [ml, ''])
                v = build(hh)
                if v not in vs:
                    vs[v] = 'madd+'
        if i > 0 and m in ('', 'ْ') and ((l == 'ا' and 'َ' in g[i - 1][1]) or (l == 'و' and 'ُ' in g[i - 1][1]) or (l == 'ي' and 'ِ' in g[i - 1][1])):
            add(i, '', 'madd', delete=True)
    return vs


def ll(lp: np.ndarray, toks: list[int], blank: int) -> float:
    """CTC log-likelihood of `toks` over the frames `lp`."""
    ext = [blank]
    for t in toks:
        ext += [t, blank]
    L, T = len(ext), len(lp)
    if T < len(toks) or not toks:
        return -1e9
    E = lp[:, ext].astype(np.float64)
    skip = np.array([s >= 2 and ext[s] != blank and ext[s] != ext[s - 2] for s in range(L)])
    a = np.full(L, -np.inf)
    a[0], a[1] = E[0, 0], E[0, 1]
    NI = np.array([-np.inf])
    for t in range(1, T):
        a1 = np.r_[NI, a[:-1]]
        a2 = np.where(skip, np.r_[NI, NI, a[:-2]], -np.inf)
        a = np.logaddexp(np.logaddexp(a, a1), a2) + E[t]
    return float(np.logaddexp(a[-1], a[-2]))


def word_kind(lp: np.ndarray, span, w: str, last: bool, V: dict, blank: int):
    """`w` in the model's own form, `span` = (first, last frame) from the alignment. Returns None when there is
    nothing to judge, else {type: 'ok' | 'again' | one of KIND's values, heard: the preferred form or None,
    margin, conf (0..1)}."""
    if span is None:
        return None
    a, b = span
    seg = lp[max(0, a - 3): b + 4]
    vs = {v: lab for v, lab in variants(w, last).items() if all(c in V for c in v)}
    if not vs or not all(c in V for c in w):
        return None
    e = ll(seg, [V[c] for c in w], blank)
    best, bv = max((ll(seg, [V[c] for c in v], blank), v) for v in vs)
    m = best - e
    kind = KIND[vs[bv]]
    if m > FLAG[kind]:
        t = kind
    elif m > AGAIN:
        t = 'again'
    else:
        t = 'ok'
    return {'type': t, 'heard': bv if t != 'ok' else None, 'margin': round(m, 2),
            'conf': round(float(min(1.0, max(0.0, m / (2 * FLAG[kind])))), 2)}
