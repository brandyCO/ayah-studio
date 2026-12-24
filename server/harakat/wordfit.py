# Words left out or said twice, from how well the audio fits the text (24 Dec, tested offline on 120 deliberate mistakes by one
# reader, 65 of his correct readings incl. 15 with a breath and a step back, 450 ordinary people's correct readings and 926
# reciter readings: 20/20 skipped and 20/20 doubled words caught, no correct short-ayah reading marked). For each word only the
# words around it (R either side) and their stretch of audio are used, so a long ayah costs the same per word (2-4 s for 2-4 min).
#   skip:  the stretch fits the words better without this word than with it (SKIP_FIT a letter), and Muaalem also hears
#          something missing or changed in it (Muaalem deletes / replaces on the word, cover >= 0.2; without Muaalem: alone)
#   twice: the stretch fits better with this one word said twice (TWICE_FIT a letter), not after a breath (a pause >= PAUSE s
#          between the two) and not as a restart (going back 2..BACK words over it fits at least as well, in whole log-prob)
import os
from harakat import fit as _fit, model_form, harakat_scores

SKIP_FIT = float(os.environ.get('SKIP_FIT', '6'))
TWICE_FIT = float(os.environ.get('TWICE_FIT', '-1'))
PAUSE = float(os.environ.get('TWICE_PAUSE', '1.2'))
R, BACK = 3, 8


def fit(lp, ws):
    r = _fit(lp, ws)
    return -1e9 if r is None else r


def stretch(lp, at, n, a0, a1):
    """The audio of words a0..a1-1 (0.4 s either side; the window's edge where they are its first / last words)."""
    s = next((at[j][0] for j in range(a0, a1) if at[j]), None)
    e = next((at[j][1] for j in reversed(range(a0, a1)) if at[j]), None)
    if s is None:
        return None
    T = len(lp)
    f0 = max(0, int((s - 0.4) / 0.02)) if a0 > 0 else 0
    f1 = min(T, int((e + 0.4) / 0.02)) if a1 < n else T
    return lp[f0:f1]


def word_fit(lp, words: list[str], mu: list | None, ok) -> tuple[set, set]:
    """(skipped, said twice) among the words i with ok(i)."""
    n = len(words)
    if lp is None or not len(lp) or n < 2:
        return set(), set()
    forms = [model_form(w) for w in words]
    at = [x['at'] for x in harakat_scores(lp, words)]
    skip, twice = set(), set()
    for i in range(n):
        if not ok(i) or not forms[i]:  # ۞ and other marks are not words
            continue
        a0, a1 = max(0, i - R), min(n, i + R + 1)
        seg = stretch(lp, at, n, a0, a1)
        if seg is None:
            continue
        ctx, k, L = words[a0:a1], i - a0, len(forms[i])
        base = fit(seg, ctx)
        if (base - fit(seg, ctx[:k] + ctx[k + 1:])) / L < -SKIP_FIT:
            if mu is None or sum(e['cover'] for e in mu if e['w'] == i and e['kind'] == 'normal' and e['op'] in ('delete', 'replace')) >= 0.2:
                skip.add(i)
        dbl = ctx[:k + 1] + [ctx[k]] + ctx[k + 1:]
        if (fit(seg, dbl) - base) / L > TWICE_FIT and not breath(seg, dbl, k) and not restart(lp, at, words, i):
            twice.add(i)
    return skip, twice


def breath(seg, dbl, k) -> bool:
    """A pause of PAUSE s or more between the word and its second time: a breath, which readers take and then go on."""
    at = [x['at'] for x in harakat_scores(seg, dbl)]
    return bool(at[k] and at[k + 1] and at[k + 1][0] - at[k][1] >= PAUSE)


def restart(lp, at, words, i) -> bool:
    """Going back over this word (2..BACK words, said again after it or one or two words later) fits at least as well as the one
    word said twice: a reader restarting a phrase, which is allowed."""
    n = len(words)
    a0, a1 = max(0, i - BACK), min(n, i + R + 1)
    seg = stretch(lp, at, n, a0, a1)
    if seg is None:
        return False
    ctx, k = words[a0:a1], i - a0
    base = fit(seg, ctx)
    one = fit(seg, ctx[:k + 1] + [ctx[k]] + ctx[k + 1:]) - base
    for e in range(k, min(len(ctx), k + 3)):
        for m in range(max(2, e - k + 1), BACK + 1):
            if e - m + 1 < 0:
                break
            if fit(seg, ctx[:e + 1] + ctx[e - m + 1:e + 1] + ctx[e + 1:]) - base >= one:
                return True
    return False
