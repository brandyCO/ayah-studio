# Joins the two opinions on one recited part into the mistakes the app shows (17 Dec 2026, Marwan: the phone only
# follows; the cloud decides every mistake). Indices are into the request's `words`. A word at the edge of the part
# (cut mid-word, or the last word before the reciter stopped or carried on) is not judged until a later part, or the
# ayah's final part, holds it whole: `checked` lists the words this part judged, so the app can clear older marks.
import difflib
from harakat import model_form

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


def mistakes(ours: dict, mu: list | None, words: list[str], cut: bool, final: bool, last: bool) -> dict:
    """ours = harakat.check() output; mu = mu.run() errors (None when Muaalem could not run on this ayah);
    cut = the audio may start mid-word; final = the reciter has finished the ayah; last = words ends at the ayah's end."""
    said = set(ours['said']); wrong = set(ours['wrong']); unclear = set(ours['unclear']); skipped = set(ours['skipped'])
    run = sorted(said | wrong)
    if not run:
        return {'mistakes': [], 'checked': []}
    lo, hi = run[0], run[-1]
    judged = [i for i in range(lo, hi + 1) if (lo < i < hi) or (i == lo and not cut) or (i == hi and final and last)]
    if final and last and hi < len(words) - 1:  # finished the ayah: words after the last one heard were left out
        judged += list(range(hi + 1, len(words)))
    jset = set(judged)
    ofl = our_flags([words[i] for i in range(lo, hi + 1)], ours.get('heard', ''))
    ofl = {lo + k for k in ofl}
    by = {}
    for e in mu or []:
        by.setdefault(e['w'], []).append(e)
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
        if i in skipped or i in unclear or i > hi:
            if (mu is None and i in skipped) or dele:
                out.append({'i': i, 'type': 'skip'})
            continue
        if i in wrong:
            if mu is None or any(e['cover'] >= 0.5 for e in normal):
                out.append({'i': i, 'type': 'wrong'})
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
    # a word said in addition (before word i), between two words heard: Muaalem must also hear sounds inserted there
    for x in ours.get('extra', []):
        i = x['i']
        if not (lo < i <= hi and i in jset and i - 1 in said | wrong):
            continue
        if mu is not None and not any(e['op'] == 'insert' and e['w'] in (i - 1, i) for e in mu):
            continue
        out.append({'i': i, 'type': 'extra', 'heard': x['heard'], 'at': x['at']})
    return {'mistakes': out, 'checked': sorted(jset)}
