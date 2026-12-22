# Harakat check server (Google Cloud Run). POST /check with a signed-in user's Supabase token:
#   {"audio": base64 16 kHz mono int16 PCM (<= 30 s), "words": [the Uthmani words from where the reciter is, <= 120]}
# -> {"heard", "said", "skipped", "wrong", "flags" (said with another haraka), "scores", "seconds", "ms"}
# Audio is checked in memory and never written anywhere. Limits per user: MAX_SECONDS_DAY a day.
import base64, json, os, threading, time, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from harakat import Model, check, model_form
import mu as MU
from verdict import mistakes

SUPABASE_URL = os.environ.get('SUPABASE_URL', 'https://jposubjybzstfmnngews.supabase.co')
SUPABASE_KEY = os.environ.get('SUPABASE_KEY', 'sb_publishable_Su6KSbkC7LHqqLwoKbrj6w_aevj2aY9')
ORIGINS = set(filter(None, os.environ.get('ORIGINS', 'https://ayah-studio.brandlift-888.workers.dev,https://brandyco.github.io,https://localhost,capacitor://localhost,http://localhost:5173,http://localhost:4173').split(',')))
MAX_SECONDS_DAY = float(os.environ.get('MAX_SECONDS_DAY', '3600'))
AUTH_OFF = os.environ.get('AUTH_OFF') == '1'  # local tests only

_t0 = time.time()
model = Model(threads=int(os.environ.get('THREADS', '2')))
MU_ON = os.environ.get('MU', '1') == '1'
if MU_ON:
    try:
        MU.load()
    except Exception as e:  # our model alone, as before
        print('muaalem not loaded:', e, flush=True); MU_ON = False
print(f'models loaded in {time.time() - _t0:.1f} s (muaalem {MU_ON})', flush=True)
pool = ThreadPoolExecutor(2)
ayahs: dict[tuple, list] = {}


def mu_words(s: int, a: int, frm: int, n: int, of: int):
    """Muaalem's own Uthmani words for words frm..frm+n of ayah s:a, when its word count matches the app's (all ayat
    but 15:7, 27:20, 36:22)."""
    k = (s, a)
    if k not in ayahs:
        if len(ayahs) > 2000:
            ayahs.clear()
        try:
            ayahs[k] = MU.ayah_words(s, a)
        except Exception:
            ayahs[k] = []
    w = ayahs[k]
    return w[frm:frm + n] if len(w) == of and frm + n <= of else None
# One live part and one ayah check at a time per instance, side by side (Cloud Run --concurrency 4): the live parts that
# move the highlight never wait behind an ayah's check (owner 22 Dec: "it takes a long time to process"). An ayah check
# runs our model and Muaalem in parallel.
lock = threading.Semaphore(int(os.environ.get('PARALLEL', '1')))  # live parts
ayah_lock = threading.Semaphore(int(os.environ.get('PARALLEL', '1')))  # ayah checks
users: dict[str, tuple[str, float]] = {}  # token -> (user id, checked at)
used: dict[str, tuple[str, float]] = {}   # user id -> (day, seconds)


def tagger_of(code: str) -> str | None:
    """The tagging site's owner (an admin invite code, checked by tag_hello): the "Try it" page."""
    hit = users.get('tag:' + code)
    if hit and time.time() - hit[1] < 600:
        return hit[0]
    req = urllib.request.Request(f'{SUPABASE_URL}/rest/v1/rpc/tag_hello', data=json.dumps({'p_code': code}).encode(),
                                 headers={'apikey': SUPABASE_KEY, 'Authorization': f'Bearer {SUPABASE_KEY}', 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req, timeout=8) as r:
            w = json.load(r)
    except Exception:
        return None
    if not w.get('admin'):
        return None
    uid = 'tag:' + str(w.get('name', 'owner'))
    users['tag:' + code] = (uid, time.time())
    return uid


def user_of(token: str) -> str | None:
    if AUTH_OFF:
        return 'test'
    hit = users.get(token)
    if hit and time.time() - hit[1] < 600:
        return hit[0]
    req = urllib.request.Request(f'{SUPABASE_URL}/auth/v1/user', headers={'Authorization': f'Bearer {token}', 'apikey': SUPABASE_KEY})
    try:
        with urllib.request.urlopen(req, timeout=8) as r:
            uid = json.load(r).get('id')
    except Exception:
        return None
    if uid:
        if len(users) > 5000:
            users.clear()
        users[token] = (uid, time.time())
    return uid


class H(BaseHTTPRequestHandler):
    def cors(self):
        o = self.headers.get('Origin', '')
        if o in ORIGINS:
            self.send_header('Access-Control-Allow-Origin', o)
            self.send_header('Vary', 'Origin')
            self.send_header('Access-Control-Allow-Headers', 'Authorization, Content-Type')
            self.send_header('Access-Control-Allow-Methods', 'POST, OPTIONS')
            self.send_header('Access-Control-Max-Age', '86400')

    def reply(self, code: int, body: dict):
        b = json.dumps(body, ensure_ascii=False).encode()
        self.send_response(code)
        self.cors()
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(b)))
        self.end_headers()
        self.wfile.write(b)

    def do_OPTIONS(self):
        self.send_response(204); self.cors(); self.end_headers()

    def do_GET(self):
        self.reply(200, {'ok': True}) if self.path == '/health' else self.reply(404, {'error': 'not found'})

    def do_POST(self):
        if self.path != '/check':
            return self.reply(404, {'error': 'not found'})
        auth = self.headers.get('Authorization', '')
        uid = user_of(auth[7:]) if auth.startswith('Bearer ') else tagger_of(auth[4:].strip()[:64]) if auth.startswith('Tag ') else None
        if not uid:
            return self.reply(401, {'error': 'sign in'})
        n = int(self.headers.get('Content-Length', '0'))
        if n <= 0 or n > 1_400_000:
            return self.reply(413, {'error': 'too long'})
        try:
            q = json.loads(self.rfile.read(n))
            pcm = base64.b64decode(q['audio'])
            words = [str(w)[:40] for w in q['words']][:120]
            lvl = 'beginner' if q.get('kids') else str(q.get('level', 'standard'))[:10]
        except Exception:
            return self.reply(400, {'error': 'bad request'})
        secs = len(pcm) / 32000
        if secs > 30:
            return self.reply(413, {'error': 'too long'})
        day = time.strftime('%Y-%m-%d')
        d, s = used.get(uid, (day, 0.0))
        if d != day:
            s = 0.0
        if s + secs > MAX_SECONDS_DAY:
            return self.reply(429, {'error': 'daily limit'})
        used[uid] = (day, s + secs)
        s_, frm, of, mw = 0, 0, 0, None
        try:  # the ayah, for the main check (older apps send none: our model alone, as before)
            s_, a_, frm, of = int(q['s']), int(q['a']), int(q.get('from', 0)), int(q['of'])
            mw = mu_words(s_, a_, frm, len(words), of) if MU_ON else None
        except Exception:
            of = 0
        hold = bool(q.get('hold')) and not of
        with (ayah_lock if of else lock):
            t = time.time()
            f2 = pool.submit(MU.run, np.frombuffer(pcm, dtype='<i2').astype(np.float32) / 32768.0, s_, mw) if mw else None
            out = check(model, pcm, words, lvl, hold)
            try:
                errs = f2.result() if f2 else None
            except Exception as e:
                print('muaalem failed:', type(e).__name__, flush=True); errs = None
        if of:
            out.update(mistakes(out, errs, words, bool(q.get('cut')), bool(q.get('final')), frm + len(words) >= of))
            out['main'] = 'muaalem' if errs is not None else 'ours'
        out['ms'] = round((time.time() - t) * 1000)
        out['mushaf'] = [model_form(w) for w in words]
        self.reply(200, out)

    def log_message(self, *a):  # no request logs (no audio or text is ever logged)
        pass


if __name__ == '__main__':
    ThreadingHTTPServer(('0.0.0.0', int(os.environ.get('PORT', '8080'))), H).serve_forever()
