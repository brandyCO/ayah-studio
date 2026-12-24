# Joins the two opinions on one recited part into the mistakes the app shows (17 Dec 2026, Marwan: the phone only
# follows; the cloud decides every mistake). Indices are into the request's `words`. A word at the edge of the part
# (cut mid-word, or the last word before the reciter stopped or carried on) is not judged until a later part, or the
# ayah's final part, holds it whole: `checked` lists the words this part judged, so the app can clear older marks.
import difflib, os
from harakat import fit, model_form
from wordfit import word_fit

CONF = 0.9
TAJ_DIFF = 2
HARAKA_KINDS = {'haraka', 'shadda', 'shadda+', 'madd', 'madd+'}


def our_flags(words: list[str], heard: str) -> set:
    """Words whose letters/harakat differ in our model's own free reading (the parts it heard at both ends only)."""
    mf = [model_form(w) for w in words]
    ref = ' '.join(mf)
    owner = []
    for k, w in enumerate(mf):
        owner.extend([k] * len(w) + [-1])
    ops = difflib.SequenceMatcher(None, ref, heard, autojunk=False).get_opcodes()
    eq = [o for o in ops if o[0] == 'equal']
    if not eq:
        return set()
    lo, hi = eq[0][1], eq[-1][2]
    fl = set()
    for op, i1, i2, j1, j2 in ops:
        if op == 'equal' or i2 <= lo or i1 >= hi:
            continue
        for i in range(max(i1, lo), min(max(i2, i1 + 1), hi)):
            if i < len(owner) and owner[i] >= 0:
                fl.add(owner[i])
    return fl


# log-prob a letter: below this the word fits the audio worse than leaving it out (23 Dec, Al-Fatiha by 3 reciters and
# Al-Mulk by 2: words left out -5.8 .. -19, words said but not made out -0.8 .. +11)
GAP_FIT = float(os.environ.get('GAP_FIT', '-4.5'))


def left_out(ours: dict, words: list[str], cand: list[int], lp, pe, ns, end_ok: bool):
    """Words not made out (cand, in order; up to 3 in a row) that were left out: the audio from the recited word before
    them to the recited word after them (the ayah before ended at `pe`, the next began at `ns`, s) fits all these words
    better without the word than with it (by GAP_FIT a letter); the worst one goes first and the rest are weighed again
    without it. A word said but not made out still fits its own audio; a word left out has none, and forced in it takes
    letters' worth of audio that is not its own. Returns (set, details)."""
    if lp is None or not cand:
        return set(), []
    at = {int(k): v for k, v in (ours.get('at') or {}).items()}
    heard = set(ours['said']) | set(ours['wrong'])
    runs = []
    for i in cand:
        if runs and i == runs[-1][-1] + 1:
            runs[-1].append(i)
        else:
            runs.append([i])
    T, n, hit, info = len(lp), len(words), set(), []
    for r in runs:
        a, b = r[0], r[-1]
        L = [a - 1] if a - 1 in heard and a - 1 in at else []
        R = [b + 1] if b + 1 in heard and b + 1 in at else []
        f0 = at[a - 1][0] if L else (pe if a == 0 and pe is not None else None)
        f1 = at[b + 1][1] if R else (ns if b == n - 1 and end_ok and ns is not None else None)
        if len(r) > 3 or f0 is None or f1 is None or not (L or R):
            continue
        # a word around the run comes again inside it (عليهم … عليهم): the word heard may be its second time, not its first
        forms = [model_form(words[i]) for i in r]
        if any(model_form(words[j]) in forms for j in L + R):
            continue
        f0, f1 = max(0, int(f0 / 0.02)), min(T, int(round(f1 / 0.02)))
        if f1 - f0 < 3:
            continue
        seg, cur = lp[f0:f1], list(r)
        while cur:
            s_in, ds = fit(seg, [words[i] for i in L + cur + R]), {}
            for i in cur:  # each word on its own: the others stay in on both sides
                s_out = fit(seg, [words[j] for j in L + cur + R if j != i])
                if s_in is None:  # too little audio for all these words: this one is the one too many if the rest fit
                    ds[i] = -99.0 if s_out is not None else 0.0
                else:
                    ds[i] = (s_in - s_out) / max(1, len(model_form(words[i]))) if s_out is not None else 0.0
            i = min(ds, key=ds.get)
            info.append([i, round((f1 - f0) * 0.02, 2), round(ds[i], 2)])
            if ds[i] >= GAP_FIT:
                break
            hit.add(i); cur.remove(i)
    return hit, info


def mistakes(ours: dict, mu: list | None, words: list[str], cut: bool, final: bool, last: bool, lp=None, pe=None, ns=None) -> dict:
    """ours = harakat.check() output; mu = mu.run() errors (None when Muaalem could not run on this ayah);
    cut = the audio may start mid-word; final = the reciter has finished the ayah; last = words ends at the ayah's end;
    lp = our model's output on the audio; pe / ns = where the ayah before ended / the next began (s, when the app knows)."""
    said = set(ours['said']); wrong = set(ours['wrong']); unclear = set(ours['unclear']); skipped = set(ours['skipped'])
    run = sorted(said | wrong)
    if not run:
        # our follower made out nothing (it can lose its place right after a skip): the whole ayah's fit still can
        if cut or not (final and last) or lp is None:
            return {'mistakes': [], 'checked': []}
        fs, ft = word_fit(lp, words, mu, lambda i: True)
        out = [{'i': i, 'type': 'skip'} for i in sorted(fs)]
        out += [{'i': min(i + 1, len(words) - 1), 'type': 'extra', 'heard': words[i], 'at': None} for i in sorted(ft)]
        return {'mistakes': one_word(out, mu is not None), 'checked': list(range(len(words)))}
    lo, hi = run[0], run[-1]
    judged = [i for i in range(lo, hi + 1) if (lo < i < hi) or (i == lo and not cut) or (i == hi and final and last)]
    if not cut and lo > 0:  # the window holds the ayah's start: words before the first one heard were left out (or not made out)
        judged = list(range(lo)) + judged
    if final and last and hi < len(words) - 1:  # finished the ayah: words after the last one heard were left out
        judged += list(range(hi + 1, len(words)))
    jset = set(judged)
    ofl = our_flags([words[i] for i in range(lo, hi + 1)], ours.get('heard', ''))
    ofl = {lo + k for k in ofl}
    by = {}
    for e in mu or []:
        by.setdefault(e['w'], []).append(e)
    gap, ginfo = left_out(ours, words, [i for i in judged if i not in said], lp, pe, ns, final and last)
    out = []
    for i in judged:
        es = by.get(i, [])
        # Muaalem splits one missing word into several partial deletes (live test 17 Dec: لله as 0.29 + 0.43 + 0.14 + 0.29):
        # add them up; a smaller sum counts when our own free reading also lacks the word
        delsum = sum(e['cover'] for e in es if e['op'] == 'delete')
        # a single word missing between two heard ones (or at the ayah's finished end); a run of missing words needs more
        framed = (i - 1 in said or i == 0) and (i + 1 in said or (i == len(words) - 1 and final and last))
        dele = delsum >= (0.5 if framed else 0.8) or (framed and delsum > 0 and i in ofl)
        normal = [e for e in es if e['kind'] == 'normal']
        repl = sum(e['cover'] for e in normal if e['op'] == 'replace')
        if i in skipped or i in unclear or i > hi or i < lo:
            if (mu is None and i in skipped) or dele or i in gap:
                out.append({'i': i, 'type': 'skip', '_by': 'mu' if dele or (mu is None and i in skipped) else 'gap'})
            elif lo <= i <= hi and i in unclear | wrong and repl >= 0.5:
                # a word our follower could not make out that Muaalem hears as other sounds over half its letters: another
                # word was said in its place (24 Dec: swapped words were left unmarked in ~40 % of cases)
                out.append({'i': i, 'type': 'wrong'})
            continue
        if i in wrong:
            if mu is None or repl >= 0.5 or any(e['cover'] >= 0.5 for e in normal):
                out.append({'i': i, 'type': 'wrong'})
                continue
            if i in gap:  # what our model took for another word there was no word at all
                out.append({'i': i, 'type': 'skip'})
                continue
        let = [e for e in normal if e['op'] == 'replace' and e['conf'] >= CONF and i in ofl]
        if let:
            e = max(let, key=lambda x: x['conf'])
            out.append({'i': i, 'type': 'letter', 'letter': e['letter'], 'conf': e['conf']})
            continue
        tash = [e for e in es if e['kind'] == 'tashkeel']
        k = ours.get('kinds', {}).get(str(i))
        ok_kind = k and k.get('type') in HARAKA_KINDS and k.get('conf', 0) >= 0.8
        hit = [e for e in tash if e['conf'] >= CONF and (i in ofl or ok_kind)] or ([e for e in tash] if ok_kind else [])
        if hit:
            e = max(hit, key=lambda x: x['conf'])
            out.append({'i': i, 'type': 'haraka', 'letter': e['letter'], 'conf': e['conf'], 'heard': e['tashkeel'][1], 'expect': e['tashkeel'][0]})
            continue
        taj = [e for e in es if e['kind'] == 'tajweed' and e['op'] == 'replace' and e['exp'] >= 0 and e['got'] >= 0 and abs(e['exp'] - e['got']) >= TAJ_DIFF]
        if taj:
            e = max(taj, key=lambda x: abs(x['exp'] - x['got']))
            out.append({'i': i, 'type': 'tajweed', 'letter': e['letter'], 'rule': e['rule'], 'exp': e['exp'], 'got': e['got'], 'conf': e['conf']})
    # words left out or said twice by how well the audio fits (wordfit.py): words with the words around them inside this window
    n = len(words)
    fs, ft = word_fit(lp, words, mu, lambda i: i in jset and (i >= 3 or not cut) and (i < n - 3 or (final and last)))
    marked = {m['i'] for m in out if m['type'] in ('skip', 'wrong')}
    for m in out:  # both models agree on this word: it goes first when neighbours compete (one_word)
        if m['type'] == 'skip' and m['i'] in fs:
            m['_by'] = 'both'
    for i in sorted(fs - marked):
        out.append({'i': i, 'type': 'skip', '_by': 'fit'})
    for i in sorted(ft):
        j = min(i + 1, n - 1)  # the second time comes before the next word
        if not any(m['type'] == 'extra' and m['i'] == j for m in out):
            out.append({'i': j, 'type': 'extra', 'heard': words[i], 'at': None})
    # a word said in addition (before word i), between two words heard: Muaalem must also hear sounds inserted there
    for x in ours.get('extra', []):
        i = x['i']
        if not (lo < i <= hi and i in jset and i - 1 in said | wrong):
            continue
        if mu is not None and not any(e['op'] == 'insert' and e['w'] in (i - 1, i) for e in mu):
            continue
        out.append({'i': i, 'type': 'extra', 'heard': x['heard'], 'at': x['at']})
    return {'mistakes': one_word(out, mu is not None), 'checked': sorted(jset), 'gaps': ginfo}


def one_word(out: list, mu_ran: bool) -> list:
    """Only the word that is off is marked, not the words beside it (24 Dec: a word left out or swapped also drew marks on
    its neighbours in ~6-11 % of cases). Where a word is left out or wrong, the next word's sounds run straight on from the
    word before, so Muaalem hears a haraka / letter / madd change at the join, and a run of two unclear words both fit
    'better without': a neighbour of a skipped or wrong word keeps a mark only when it is a skip Muaalem also heard."""
    main = [m for m in out if m['type'] in ('skip', 'wrong')]
    if not main:
        return [{k: v for k, v in m.items() if k != '_by'} for m in out]
    # the surest word of each run is the one that is off: both models agreeing first, then Muaalem's deletes, then our fit test
    first = {}
    for m in sorted(main, key=lambda m: (m['type'] != 'wrong', ['both', 'mu', 'fit'].index(m['_by']) if m.get('_by') in ('both', 'mu', 'fit') else 3, m['i'])):
        if not any(abs(m['i'] - j) == 1 for j in first):
            first[m['i']] = m
    keep = []
    for m in out:
        i, t = m['i'], m['type']
        nb = any(abs(i - j) == 1 for j in first)
        if t in ('haraka', 'letter', 'tajweed') and nb:
            continue
        if t == 'skip' and i not in first and nb and (m.get('_by') not in ('mu', 'both') or not mu_ran):
            continue
        keep.append({k: v for k, v in m.items() if k != '_by'})
    return keep
