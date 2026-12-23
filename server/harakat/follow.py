# Which words of the text a recited part said: a port of src/engine/follow.ts (keep the two the same), so the
# server finds the same words as the app before checking their harakat. Bare letters only; the Quran text is
# only read, never changed.
import re, unicodedata


def _base(w: str, d: str) -> str:
    w = w.replace('ٰ', d)
    w = re.sub('[ٱأإآٲٳ]', 'ا', w)
    w = re.sub('[ىیۍ]', 'ي', w)
    w = w.replace('ة', 'ه').replace('ؤ', 'و').replace('ئ', 'ي').replace('ک', 'ك')
    w = unicodedata.normalize('NFD', w)
    w = re.sub('[^ء-ي]', '', w)
    return w.replace('ء', '')


def letter_forms(w: str) -> list[str]:
    a, b = _base(w, ''), _base(w, 'ا')
    return [a] if a == b else [a, b]


def _lev(a: str, b: str) -> int:
    if a == b:
        return 0
    row = list(range(len(b) + 1))
    for i in range(1, len(a) + 1):
        prev = row[0]; row[0] = i
        for j in range(1, len(b) + 1):
            cur = row[j]
            row[j] = min(row[j] + 1, row[j - 1] + 1, prev + (0 if a[i - 1] == b[j - 1] else 1))
            prev = cur
    return row[len(b)]


def likeness(forms: list[str], heard: str) -> float:
    best = 0.0
    for f in forms:
        if not f or not heard:
            continue
        best = max(best, 1 - _lev(f, heard) / max(len(f), len(heard)))
    return best


LOOK = 5
BACK = 12
CLEAR = 0.75


def _need(off: int, n: int) -> float:
    return (0.5 if n <= 2 else 0.6) if off == 0 else (2 if n < 3 else 0.8)


def _fits(w: list[str], h: str) -> bool:
    return likeness(w, h) >= _need(0, len(w[0]))


def _again(w: list[str], h: str) -> bool:
    return likeness(w, h) >= (1 if len(w[0]) <= 2 else CLEAR)


def follow(forms: list[list[str]], start: int, heard_text: str) -> dict:
    """forms: each word's letter forms (words without letters left out, as followWords does)."""
    toks = heard_text.split()
    hj = [k for k, t in enumerate(toks) if letter_forms(t)[0]]  # each heard word's place in heard_text
    heard = [letter_forms(toks[k])[0] for k in hj]
    said, skipped, wrong, unclear, again, extra = [], [], [], [], [], []
    c, j, junk, jj, near = start, 0, [], [], False
    while j < len(heard) and c < len(forms):
        best = None
        for off in range(LOOK):
            if c + off >= len(forms):
                break
            w = forms[c + off]
            n = len(w[0])
            for take in (1, 2):
                if j + take > len(heard):
                    continue
                sim = likeness(w, ''.join(heard[j:j + take]))
                if off == 0 and sim >= _need(0, n):
                    near = True
                if sim >= _need(off, n) and (take == 1 or off == 0 or sim >= 0.9):
                    score = sim - off * 0.08 - (take - 1) * 0.03
                    if not best or score > best[3]:
                        best = (off, take, 1, score, sim)
            if c + off + 1 < len(forms):
                two = [a + b for a in forms[c + off] for b in forms[c + off + 1]]
                sim = likeness(two, heard[j])
                if sim >= _need(off, 6) and sim > 0.75:
                    score = sim - off * 0.08 - 0.03
                    if not best or score > best[3]:
                        best = (off, 1, 2, score, sim)
        back = None
        for k in range(1, min(BACK, c) + 1):
            m = 0
            while m < k and j + m < len(heard) and _again(forms[c - k + m], heard[j + m]):
                m += 1
            cont = m == k and j + m < len(heard) and _again(forms[c], heard[j + m])
            ok = m >= 2 or (m == 1 and (cont or (len(forms[c - k][0]) >= 3 and (k == 1 or j + 1 == len(heard)))))
            if ok and (back is None or (100 if cont else 0) + m > (100 if back[2] else 0) + back[1]):
                back = (k, m, cont)
        if back:
            mf = 0
            if best:
                mf = 1
                while (j + best[1] + mf - 1 < len(heard) and c + best[0] + best[2] + mf - 1 < len(forms)
                       and mf < BACK and _fits(forms[c + best[0] + best[2] + mf - 1], heard[j + best[1] + mf - 1])):
                    mf += 1
            if best is None:
                wins = True
            elif back[2]:
                wins = not (best[0] == 0 and best[1] == 1 and mf > back[1] + 1)
            else:
                wins = back[1] > mf if best[0] == 0 else back[1] >= mf
            if wins:
                again.extend(c - back[0] + i for i in range(back[1]))
                j += back[1]; junk = []; jj = []; near = False
                continue
        if not best:
            junk.append(heard[j]); jj.append(hj[j]); j += 1
            continue
        off, take, span, _, sim = best
        left, pool, pj = [], list(junk), list(jj)
        for k in range(off):
            i = next((i for i, x in enumerate(pool) if _fits(forms[c + k], x)), -1)
            if i >= 0:
                said.append(c + k); pool.pop(i); pj.pop(i)
            else:
                left.append(k)
        # heard words left over in front of the words passed over (and of the word matched): said in addition to the text
        at = c + (left[0] if left else off)
        for x, xk in zip(pool[:max(0, len(pool) - len(left))], pj):
            echo = any(at - b >= 0 and likeness(forms[at - b], x) >= CLEAR for b in (1, 2))
            if len(x) >= 3 and not echo and likeness(forms[c + off], x) < 0.5:
                extra.append((at, xk))
        for n_, k in enumerate(left):
            in_place = pool[len(pool) - min(len(pool), len(left)) + n_] if n_ < len(pool) else None
            if in_place is not None:
                (wrong if len(in_place) >= 3 and likeness(forms[c + k], in_place) < 0.5 else unclear).append(c + k)
            elif (k == 0 and near) or (len(left) == 1 and not pool):
                unclear.append(c + k)
            else:
                skipped.append(c + k)
        part = len(forms[c + off][0]) > 2 and sim < CLEAR
        for k in range(span):
            (unclear if part else said).append(c + off + k)
        junk, jj, near = [], [], False
        c += off + span
        j += take
    # extra: (the word it came before, its place in heard_text)
    return {'cursor': c, 'said': said, 'skipped': skipped, 'wrong': wrong, 'unclear': unclear, 'again': again, 'extra': extra}
