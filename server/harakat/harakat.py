# The harakat check (pure: numpy + onnxruntime, no web code). A recited part (16 kHz mono) is run through a
# Quran-trained CTC model (rabah2026/wav2vec2-large-xlsr-53-arabic-quran-v_final, Apache-2.0, as the 4-bit ONNX
# export mostafanewir70/quran-recitation-ctc-onnx). Its own reading gives the heard text (letters only are
# used by the app to follow the words). For the words that were said, the audio is then lined up with their
# exact harakat (CTC Viterbi), and each haraka is checked against the other harakat at the same moment: a word
# is flagged when, for one of its harakat, the model is far more sure of another one (FLAG). Tested on 8 long
# ayat x 2 professional reciters with one haraka changed in the text: 97% caught, 1% of correct words flagged.
# The Quran text is only read, never changed.
import json, os, re, unicodedata
import numpy as np
from follow import follow, letter_forms
import kinds as K

HERE = os.path.dirname(os.path.abspath(__file__))
FLAG = float(os.environ.get('HARAKAT_FLAG', '-6'))
WINDOW = 16000 * 20  # the model runs on at most 20 s at a time

V = json.load(open(os.path.join(HERE, 'vocab.json'), encoding='utf-8'))
VOC = {v: k for k, v in V.items()}
BLANK = V['<pad>']
SEP = V['|']
HK = [V[c] for c in 'َُِْ' + 'ًٌٍ']  # the harakat compared with each other (fatha, damma, kasra, sukun, tanween)
TANWEEN_OPEN = {'ٞ': 'ٌ', 'ٖ': 'ٍ', 'ٗ': 'ً'}  # the mushaf's open tanween = tanween


def model_form(w: str) -> str:
    """An Uthmani word in the model's own writing (its letters and harakat, in its order)."""
    for a, b in TANWEEN_OPEN.items():
        w = w.replace(a, b)
    w = w.replace('ۡ', 'ْ').replace('ٱ', 'ا')
    w = re.sub('[ۖ-ۭ۟۠ۢۥۦ٠-٩ـٓ]', '', w)
    w = unicodedata.normalize('NFC', w)
    w = re.sub('([ًٌٍَُِ])ّ', 'ّ\\1', w)  # the model writes the shadda before the haraka
    return ''.join(c for c in w if c in V)


class Model:
    def __init__(self, path=os.path.join(HERE, 'model.onnx'), threads=None):
        import onnxruntime as ort
        so = ort.SessionOptions()
        so.intra_op_num_threads = threads or int(os.environ.get('THREADS', '0')) or os.cpu_count() or 2
        so.inter_op_num_threads = 1
        self.s = ort.InferenceSession(path, so, providers=['CPUExecutionProvider'])
        self.name = self.s.get_inputs()[0].name

    def logp(self, a: np.ndarray) -> np.ndarray:
        """Frame-wise log-probabilities (T x V), 20 ms a frame."""
        out = []
        for i in range(0, len(a), WINDOW):
            c = a[i:i + WINDOW]
            if len(c) < 1600:
                continue
            c = ((c - c.mean()) / (c.std() + 1e-7)).astype(np.float32)
            lg = self.s.run(None, {self.name: c[None, :]})[0][0]
            lg = lg - lg.max(-1, keepdims=True)
            out.append(lg - np.log(np.exp(lg).sum(-1, keepdims=True)))
        return np.concatenate(out) if out else np.zeros((0, len(V)), dtype=np.float32)


def greedy(lp: np.ndarray) -> str:
    ids = lp.argmax(-1)
    out, prev = [], -1
    for i in ids:
        if i != prev and i != BLANK:
            out.append(VOC[int(i)])
        prev = i
    return ''.join(out).replace('|', ' ').strip()


def greedy_words(lp: np.ndarray) -> list:
    """The model's own reading as words with their first and last frame (20 ms each) and the frame of the word space
    the model wrote after it (None: no space yet, the word may still be going on)."""
    ids = lp.argmax(-1)
    out, cur, s0, last, prev = [], [], 0, 0, -1
    for f, i in enumerate(ids):
        i = int(i)
        if i != BLANK and VOC[i] != '|':
            if i != prev:
                if not cur:
                    s0 = f
                cur.append(VOC[i])
            last = f
        elif i != BLANK and i != prev and cur:  # a word space
            out.append((''.join(cur), s0, last, f)); cur = []
        prev = i
    if cur:
        out.append((''.join(cur), s0, last, None))
    return out


FREE = float(os.environ.get('HARAKAT_FREE', '-1'))  # cost a frame of audio outside the words (log-prob)


def align(lp: np.ndarray, toks: list[int], score: bool = False):
    """CTC Viterbi path over the blank-interleaved tokens, with free audio allowed before and after them (a
    breath, a repeated word, the start of the next ayah). Returns (tokens with blanks, ext index per frame,
    -1 for free audio). score: (best path's log-prob, None) instead, without tracing the path."""
    ext = [BLANK]
    for t in toks:
        ext += [t, BLANK]
    ext = np.array(ext)
    L, T, NEG = len(ext), len(lp), -1e9
    if T < (L - 1) // 2:
        return (None, None) if score else (ext, None)
    S = L + 2  # 0: free before, 1..L: ext, L+1: free after
    em = np.empty((T, S), dtype=np.float64)
    em[:, 0] = FREE; em[:, S - 1] = FREE; em[:, 1:S - 1] = lp[:, ext]
    two = np.zeros(S, dtype=bool)  # may skip one state (s - 2 -> s)
    for st in range(2, S):
        if st == 2 or st == S - 1:
            two[st] = True
        elif st <= L:
            e = ext[st - 1]
            two[st] = e != BLANK and e != ext[st - 3]
    d = np.full(S, NEG); d[0] = em[0, 0]; d[1] = em[0, 1]; d[2] = em[0, 2]
    bp = np.zeros((T, S), dtype=np.int8)
    for t in range(1, T):
        c1 = np.r_[NEG, d[:-1]]
        c2 = np.where(two, np.r_[NEG, NEG, d[:-2]], NEG)
        stk = np.stack([d, c1, c2])
        k = stk.argmax(0)
        bp[t] = k
        d = stk.max(0) + em[t]
    if score:
        return float(max(d[S - 1], d[S - 2], d[S - 3])), None
    s = int(np.argmax([d[S - 1], d[S - 2], d[S - 3]]))
    s = [S - 1, S - 2, S - 3][s]
    path = np.zeros(T, dtype=np.int64)
    for t in range(T - 1, -1, -1):
        path[t] = s - 1 if 1 <= s <= L else -1
        s -= int(bp[t, s])
    return ext, path


# Per haraka thresholds (thresholds.json, written by scripts/harakat-tune.py from the teachers' labels);
# FLAG for any haraka it does not name.
NAMES = {V['َ']: 'fatha', V['ُ']: 'damma', V['ِ']: 'kasra', V['ْ']: 'sukun', V['ً']: 'fathatan', V['ٌ']: 'dammatan', V['ٍ']: 'kasratan'}
try:
    _thr = json.load(open(os.path.join(HERE, 'thresholds.json'), encoding='utf-8'))
except OSError:
    _thr = {}
THR = {tk: float(_thr.get(name, FLAG)) for tk, name in NAMES.items()}


def harakat_scores(lp: np.ndarray, words: list[str]) -> list[dict]:
    """Per word: `score`, the weakest of its harakat (expected haraka minus the strongest other haraka, at
    its best moment; None when there is nothing to check), `flag` (a haraka below its threshold = said with
    another haraka) and `at` (start, end in seconds, from the alignment; None when not found)."""
    forms = [model_form(w) for w in words]
    toks, owner = [], []
    for wi, f in enumerate(forms):
        for c in f:
            toks.append(V[c]); owner.append(wi)
        if wi < len(forms) - 1:
            toks.append(SEP); owner.append(-1)
    out = [{'score': None, 'flag': False, 'at': None} for _ in words]
    if not toks or not len(lp):
        return out
    ext, path = align(lp, toks)
    if path is None:
        return out
    best = np.full(len(toks), -99.0)
    first, last = {}, {}
    for t, st in enumerate(path):
        if st >= 0 and st % 2 == 1:
            j = (st - 1) // 2
            wi = owner[j]
            if wi >= 0:
                first.setdefault(wi, t); last[wi] = t
            tk = int(ext[st])
            if tk not in HK:
                continue
            other = max(lp[t, o] for o in HK if o != tk)
            best[j] = max(best[j], lp[t, tk] - other)
    for j, wi in enumerate(owner):
        if wi >= 0 and toks[j] in HK and best[j] > -99:
            o = out[wi]
            o['score'] = float(best[j]) if o['score'] is None else min(o['score'], float(best[j]))
            if best[j] < THR.get(toks[j], FLAG):
                o['flag'] = True
    for wi in first:
        out[wi]['at'] = [round(first[wi] * 0.02, 2), round((last[wi] + 1) * 0.02, 2)]
    return out


def tokens(words: list[str]) -> list[int]:
    toks = []
    for wi, w in enumerate(words):
        toks += [V[c] for c in model_form(w)]
        if wi < len(words) - 1:
            toks.append(SEP)
    return toks


def fit(lp: np.ndarray, words: list[str]) -> float | None:
    """How well these words, in order, fit this audio (the best alignment's log-prob; free audio before / after them)."""
    return align(lp, tokens(words), True)[0] if words else float(FREE) * len(lp)


def check(model: Model, pcm16: bytes, words: list[str], level: str = 'standard', hold: bool = False, keep_lp: bool = False) -> dict:
    """One recited part, `words` = the text from where the reciter is (as the app has it). Returns the heard
    text, the words said / skipped / said differently (as the app's own matching finds them), of the words
    said those said with another haraka (`flags`), and where each recited word is in the part (`at`, s).
    Indices are into `words`. `hold` (a live part cut while the voice goes on): a last word the model has not closed
    with a word space is left out and `upto` says where the words returned end (s), so the next part starts there and
    holds that word whole (a word cut in two at a part's end was heard as two broken words; a word whose last letter
    came early, as before a long vowel, is still open: owner 22 Dec, one-second parts). keep_lp: the model's output is
    returned too (`_lp`, for the ayah's verdict; never sent)."""
    a = np.frombuffer(pcm16, dtype='<i2').astype(np.float32) / 32768.0
    lp = model.logp(a)
    gw = greedy_words(lp)
    heard, upto, held = ' '.join(w[0] for w in gw), None, None
    if hold:
        if gw and gw[-1][3] is None:
            held = gw[-1][0]
            gw = gw[:-1]
            heard = ' '.join(w[0] for w in gw)
        # what comes after the last closed word is kept for the next part, also when no letter came out of it yet (23 Dec:
        # a word begun in a part's last tenths was thrown away, and the next part heard it clipped: "م" for بسم)
        upto = round(max(gw[-1][2] + 1, gw[-1][3] - 1) * 0.02, 2) if gw else 0.0
    keep = [i for i, w in enumerate(words) if letter_forms(w)[0]]
    r = follow([letter_forms(words[i]) for i in keep], 0, heard)
    said = [keep[i] for i in r['said']]
    # the audio is lined up with the words actually recited (said, or said differently), in order; words not made out
    # before the first or after the last of those are left out, and so is the word held back (23 Dec: they took audio
    # that was not theirs, and the words beside them were placed up to a second late: an ayah's check then started
    # after its first word)
    sw = said + [keep[i] for i in r['wrong']]
    run = sorted(i for i in said + [keep[i] for i in r['wrong'] + r['unclear']] if not sw or min(sw) <= i <= max(sw))
    lr = lp[:max(1, int(round(upto / 0.02)))] if hold and upto else lp
    res = dict(zip(run, harakat_scores(lr, [words[i] for i in run]))) if run else {}
    # words heard that are not in the text (said in addition), each before word i: the model's own reading of it and when
    extra = [{'i': keep[at], 'heard': gw[k][0], 'at': [round(gw[k][1] * 0.02, 2), round((gw[k][2] + 1) * 0.02, 2)]}
             for at, k in r['extra'] if at < len(keep) and k < len(gw)]
    return {
        'heard': heard,
        'said': said, 'skipped': [keep[i] for i in r['skipped']], 'wrong': [keep[i] for i in r['wrong']], 'unclear': [keep[i] for i in r['unclear']],
        'flags': [i for i in said if res[i]['flag']],
        'scores': {str(i): round(res[i]['score'], 2) for i in said if res[i]['score'] is not None},
        'at': {str(i): res[i]['at'] for i in run if res[i]['at']},
        'extra': extra,
        'kinds': word_kinds(lp, words, said, res, K.level(level)),
        'seconds': round(len(a) / 16000, 2),
        'upto': upto,
        'open': held,  # the word held back, as heard so far: the app lights it at once and the next part confirms it
        **({'_lp': lp} if keep_lp else {}),
    }


def word_kinds(lp, words, said, res, lv=None) -> dict:
    """Recite mode phase 2: for each said word that is not plainly right, its kind (kinds.py): a haraka-level
    mistake type or 'again', with the form heard, the margin and a 0..1 confidence. Indices into `words`."""
    out = {}
    for i in said:
        at = res.get(i, {}).get('at')
        if not at:
            continue
        span = (int(round(at[0] / 0.02)), int(round(at[1] / 0.02)) - 1)
        k = K.word_kind(lp, span, model_form(words[i]), i == len(words) - 1, V, BLANK, lv)
        if k and k['type'] != 'ok':
            out[str(i)] = k
    return out
