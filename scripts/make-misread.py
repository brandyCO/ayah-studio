# PAUSED 24 Dec (Marwan asked whether deliberate misreading is allowed; fatwas found say no). Do not run or ship.
# Misreading prompts for the recitation checker's exam (Marwan 24 Dec: "I'll do that from monaya app. Just set this up
# critically"). People read an ayah with ONE deliberate mistake, or correctly, so the checker can be measured on real
# voices. The app never shows altered Quran text: a prompt names the word and the letter and says what to do.
# Safety: no edit touches a divine name or a negation / exception word; a letter swap or drop must give a form that is
# not a word anywhere in the Quran (no new meaning); a word is "added" only by saying the same word twice.
# python scripts/make-misread.py -> public/data/misread.json
import json, re, random
Q = json.load(open('public/data/quran-uthmani.json'))['surahs']
MARK = re.compile('[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]')
def bare(w):
    w = MARK.sub('', w.replace('\u0671', 'ا'))
    return re.sub('[أإآ]', 'ا', w)
def words(s, a):
    t = Q[s - 1][a - 1].replace('\xa0', ' ').split(' ')
    return t[:-1] if re.fullmatch('[\u0660-\u0669]+', t[-1]) else t
ALL = {bare(w) for s, su in enumerate(Q, 1) for a in range(1, len(su) + 1) for w in words(s, a)}
DIVINE = ('الله', 'لله', 'اله', 'رب', 'رحمن', 'رحيم', 'ملك', 'عليم', 'حكيم', 'غفور', 'قدير', 'سميع', 'بصير', 'عزيز', 'خبير')
NEG = {'لا', 'ما', 'لم', 'لن', 'ليس', 'الا', 'الا', 'ولا', 'فلا', 'وما', 'لما', 'كلا', 'بل', 'ان', 'لكن'}
CONF = {'ح': 'ه', 'ه': 'ح', 'ق': 'ك', 'ك': 'ق', 'ذ': 'ز', 'ز': 'ذ', 'ث': 'س', 'ص': 'س', 'س': 'ص', 'ض': 'د', 'د': 'ض',
        'ط': 'ت', 'ت': 'ط', 'ظ': 'ز', 'ع': 'ا', 'غ': 'خ', 'خ': 'غ'}
shadda = lambda w, k: '\u0651' in w[k + 1:k + 3]  # a doubled letter: leaving out or swapping half of it is unclear
al = lambda w: 2 if w[:1] in 'ٱا' and w[1:2] == 'ل' else 0  # never the article
safe = lambda w: not any(d in bare(w) for d in DIVINE) and bare(w) not in NEG
POOL = [(1, a) for a in range(2, 8)] + [(s, a) for s in range(78, 115) for a in range(1, len(Q[s - 1]) + 1)] + [(67, a) for a in range(1, 31)]
rnd = random.Random(24); out = []; seen = set()
for s, a in POOL:
    ws = words(s, a)
    if not 3 <= len(ws) <= 12: continue
    for kind in ('letter_drop', 'letter_swap', 'word_drop', 'word_twice', 'correct'):
        cands = []
        for i, w in enumerate(ws):
            if not safe(w): continue
            b = bare(w); letters = [k for k, c in enumerate(w) if c in 'ابتثجحخدذرزسشصضطظعغفقكلمنهويءأإؤئة' and not MARK.match(c)]
            if kind == 'letter_drop' and len(b) >= 4:
                for k in letters[1:-1]:
                    if w[k] in 'اوي' or shadda(w, k) or k < al(w): continue  # a long vowel left out is a madd mistake, not a letter one
                    if bare(w[:k] + w[k + 1:]) not in ALL: cands.append({'w': i, 'letter': w[k], 'at': len(MARK.sub('', w[:k]))})
            if kind == 'letter_swap':
                for k in letters:
                    t = CONF.get(w[k])
                    if shadda(w, k) or k < al(w): continue
                    if t and bare(w[:k] + t + w[k + 1:]) not in ALL: cands.append({'w': i, 'letter': w[k], 'say': t, 'at': len(MARK.sub('', w[:k]))})
            if kind == 'word_drop' and 0 < i < len(ws) - 1 and len(b) >= 3: cands.append({'w': i})
            if kind == 'word_twice' and len(b) >= 3: cands.append({'w': i})
        if kind == 'correct': cands = [{}]
        if cands:
            c = rnd.choice(cands); out.append(dict({'id': len(out), 's': s, 'a': a, 'kind': kind}, **c))
# sessions: 4 mistakes for every 2 correct readings, mixed; each person gets a different order (seeded by their code)
by = {}
for p in out: by.setdefault(p['kind'], []).append(p['id'])
json.dump({'v': 1, 'prompts': out, 'by_kind': {k: len(v) for k, v in by.items()}}, open('public/data/misread.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print({k: len(v) for k, v in by.items()}, len(out))
