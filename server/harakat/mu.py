# The main mistake check (17 Dec 2026): Quran Muaalem (obadx/muaalem-model-v3_2, QML-1.0 = Apache-2.0 with an AI
# notice: the app tells users the AI can be wrong and is no replacement for a teacher), compressed to int8 when the
# image is built (build_mu.py), with our own model (harakat.py) as a second opinion. Muaalem hears letters, harakat
# and lengths (madd, ghunnah, shadda); a clear mistake is shown only when both models agree, except long-madd
# tajweed, which Muaalem hears alone. Tuned on Marwan's tagged clips: ~2-4 % of clean words flagged.
# The Quran text is only read, never changed.
import difflib, os, unicodedata
import torch

MU_PATH = os.environ.get('MU_PATH', '/app/mu')
CONF = float(os.environ.get('MU_CONF', '0.9'))      # a letter / haraka mistake needs this confidence
TAJ_DIFF = float(os.environ.get('MU_TAJ', '2'))       # a length off by this many counts = a tajweed slip
ALLOWED = {'Aared Madd', 'Monfasel Madd'}             # lengths the reciter may choose (2-6 / 4-5)

_mu = None
MOSHAF = None


def load():
    """Muaalem as built by build_mu.py: the int8 model saved whole, tokenizer and feature extractor beside it."""
    global _mu, MOSHAF
    from quran_muaalem import Muaalem
    from quran_muaalem.modeling.multi_level_tokenizer import MultiLevelTokenizer
    from quran_transcript import MoshafAttributes
    from transformers import AutoFeatureExtractor
    m = object.__new__(Muaalem)
    m.device, m.dtype = 'cpu', torch.float32
    m.model = torch.load(os.path.join(MU_PATH, 'model_int8.pt'), weights_only=False).eval()
    m.multi_level_tokenizer = MultiLevelTokenizer(MU_PATH)
    m.processor = AutoFeatureExtractor.from_pretrained(MU_PATH)
    MOSHAF = MoshafAttributes(rewaya='hafs', madd_monfasel_len=4, madd_mottasel_len=4, madd_mottasel_waqf=4, madd_aared_len=4)
    _mu = m
    return m


def ayah_words(s: int, a: int) -> list[str]:
    from quran_transcript import Aya
    return Aya(s, a).get().uthmani.split(' ')


def _js(o):
    import dataclasses, json
    if dataclasses.is_dataclass(o):
        o = dataclasses.asdict(o)
    elif hasattr(o, 'model_dump'):
        o = o.model_dump()
    return json.loads(json.dumps(o, ensure_ascii=False, default=str))


def _rules(e):
    return [r for k in ('ref_tajweed_rules', 'replaced_tajweed_rules', 'missing_tajweed_rules') for r in (e.get(k) or []) if isinstance(r, dict)]


def _letter(word: str, pos: int) -> int:
    """How many letters come before char `pos` of the word (harakat and tatweel not counted)."""
    return sum(1 for c in word[:max(0, pos)] if unicodedata.category(c) == 'Lo' and c != 'ـ')


def run(pcm: 'np.ndarray', s: int, words: list[str], threads: int = 2) -> list[dict]:
    """Muaalem on one recited part against `words` (Muaalem's own Uthmani words, a slice of the ayah). Returns its
    errors as {w (index into words), kind tashkeel|normal|tajweed, op insert|delete|replace, letter, cover (share of
    the word's characters the error spans), conf, rule, exp, got}."""
    from quran_transcript import quran_phonetizer, explain_error
    m = _mu or load()
    torch.set_num_threads(threads)
    uth = ' '.join(words)
    ref = quran_phonetizer(uth, MOSHAF, remove_spaces=True, sura_idx=s)
    o = m([pcm], [ref], sampling_rate=16000)[0]
    pred = o.phonemes.text
    pr = o.phonemes.probs
    pr = [float(p) for p in (pr.tolist() if hasattr(pr, 'tolist') else pr)]
    # predicted positions for each reference position (to read a confidence for an error)
    ops = difflib.SequenceMatcher(None, ref.phonemes, pred, autojunk=False).get_opcodes()

    def conf(i1, i2):
        js = []
        for op, a1, a2, b1, b2 in ops:
            if a2 <= i1 or a1 >= max(i2, i1 + 1):
                continue
            js += list(range(b1, b2)) if b2 > b1 else [max(0, b1 - 1), min(len(pr) - 1, b1)]
        js = [j for j in js if 0 <= j < len(pr)]
        return min(pr[j] for j in js) if js else 0.0

    starts, k = [], 0
    for w in words:
        starts.append(k); k += len(w) + 1
    out = []
    for e in (_js(x) for x in explain_error(uthmani_text=uth, ref_ph_text=ref.phonemes, predicted_ph_text=pred, mappings=ref.mappings)):
        u0, u1 = e['uthmani_pos']
        wi = max(0, max(i for i, st in enumerate(starts) if st <= u0))
        w = words[wi]
        rules = _rules(e)
        names = {r.get('name', {}).get('en') for r in rules}
        exp, got = e.get('expected_len') or -1, e.get('predicted_len') or -1
        if e['error_type'] == 'tajweed' and got >= 2 and names & ALLOWED:
            continue
        piv = next((r.get('uth_pivot') for r in rules if r.get('uth_pivot')), None)
        lpos = (piv[0] if piv else u0) - starts[wi]
        span = max(0, min(u1, starts[wi] + len(w)) - max(u0, starts[wi]))
        out.append({'w': wi, 'kind': e['error_type'], 'op': e['speech_error_type'], 'letter': _letter(w, lpos),
                    'cover': round(span / max(1, len(w)), 2), 'conf': round(conf(*e['ph_pos']), 3),
                    'rule': next(iter(n for n in names if n), None), 'exp': exp, 'got': got,
                    'tashkeel': [e.get('expected_tashkeel'), e.get('predicted_tashkeel')]})
    return out
