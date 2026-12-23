# Harakat check server (Google Cloud Run). POST /check with a signed-in user's Supabase token:
#   {"audio": base64 16 kHz mono int16 PCM (<= 30 s), "words": [the Uthmani words from where the reciter is, <= 120]}
# -> {"heard", "said", "skipped", "wrong", "flags" (said with another haraka), "scores", "seconds", "ms"}
# Audio is checked in memory and never written anywhere. Limits per user: MAX_SECONDS_DAY a day.
import base64, hashlib, json, os, struct, threading, time, urllib.request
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


def charge(uid: str, secs: float) -> bool:
    """Counts `secs` of audio against the user's day; False past MAX_SECONDS_DAY."""
    day = time.strftime('%Y-%m-%d')
    d, s = used.get(uid, (day, 0.0))
    if d != day:
        s = 0.0
    if s + secs > MAX_SECONDS_DAY:
        return False
    used[uid] = (day, s + secs)
    return True


def ayah_check(pcm: bytes, q: dict) -> dict:
    """One check (a live part, or with s/a/of an ayah's check: our model + Muaalem and the mistakes)."""
    words = [str(w)[:40] for w in q['words']][:120]
    lvl = 'beginner' if q.get('kids') else str(q.get('level', 'standard'))[:10]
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
        out = check(model, pcm, words, lvl, hold, keep_lp=bool(of))
        try:
            errs = f2.result() if f2 else None
        except Exception as e:
            print('muaalem failed:', type(e).__name__, flush=True); errs = None
    if of:
        out.update(mistakes(out, errs, words, bool(q.get('cut')), bool(q.get('final')), frm + len(words) >= of,
                            lp=out.get('_lp'), pe=num(q.get('pe')), ns=num(q.get('ns'))))
        out['main'] = 'muaalem' if errs is not None else 'ours'
        out.pop('_lp', None)
    out['ms'] = round((time.time() - t) * 1000)
    out['mushaf'] = [model_form(w) for w in words]
    return out


def num(x):
    try:
        x = float(x)
        return x if np.isfinite(x) else None
    except (TypeError, ValueError):
        return None


def louder(a: np.ndarray) -> np.ndarray:
    """A quiet recording brought up (the same as louder() in src/ui/follow.ts, which the app does before a POST)."""
    if not len(a):
        return a
    x = a.astype(np.float64)
    ab = np.abs(x)
    peak = max(1.0, float(ab.max()))
    g = ab > peak / 8
    rms = float(np.sqrt(np.mean(x[g] ** 2))) if g.any() else peak / 4
    gain = max(1.0, min(8.0, 3277 / max(rms, 1.0), 29164 / peak))
    return a if gain == 1 else np.clip(np.round(x * gain), -32768, 32767).astype('<i2')


# —— /live: one WebSocket per reciter (owner 23 Dec, "near instant"). The app streams each new piece of its recording once
# (never a held word again) and the server hears all that has come in each time it is free, so the words come back as
# fast as the model can read them; the ayah checks go over the same connection. Messages from the app: one text
# {"t": "hello", "token"} first, then binary [u32 LE header length][header JSON][16 kHz int16 PCM]:
#   {"t": "a", "seq", "t0", "t1" (the app's ms), "pause" (cut at a pause), "new" (not right after the last piece), "base", "words"}
#   {"t": "c", "id", "words", "s", "a", "from", "of", "cut", "final"}: an ayah's check
# Answers (text): {"t": "ready"} | {"t": "p", "seq" (the last piece read), "t0", "t1" (the audio read), "p0" (where its new
# audio began), "pause", "base", + check()} | {"t": "c", "id", + the check} | {"t": "limit"} | {"t": "auth"}.
GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11'
HOLD_MAX_MS = 6000


class WS:
    def __init__(self, rfile, wfile):
        self.r, self.w, self.wl = rfile, wfile, threading.Lock()

    def _read(self, n: int) -> bytes:
        b = self.r.read(n)
        if len(b) < n:
            raise EOFError
        return b

    def recv(self):
        """The next message as (opcode, bytes); None once the connection closed."""
        msg, kind = bytearray(), 0
        try:
            while True:
                h = self._read(2)
                fin, op, n = h[0] & 0x80, h[0] & 0x0F, h[1] & 0x7F
                if n == 126:
                    n = struct.unpack('>H', self._read(2))[0]
                elif n == 127:
                    n = struct.unpack('>Q', self._read(8))[0]
                if n > 2_000_000:
                    return None
                key = self._read(4) if h[1] & 0x80 else None
                data = self._read(n)
                if key:
                    data = (np.frombuffer(data, np.uint8) ^ np.resize(np.frombuffer(key, np.uint8), n)).tobytes()
                if op == 8:
                    self.send(8, b'')
                    return None
                if op == 9:
                    self.send(10, data); continue
                if op == 10:
                    continue
                if op:
                    kind = op
                msg += data
                if fin:
                    return kind, bytes(msg)
        except (OSError, EOFError, ValueError):
            return None

    def send(self, op: int, data: bytes):
        n = len(data)
        h = bytes([0x80 | op]) + (bytes([n]) if n < 126 else b'\x7e' + struct.pack('>H', n) if n < 65536 else b'\x7f' + struct.pack('>Q', n))
        with self.wl:
            try:
                self.w.write(h + data); self.w.flush()
            except OSError:
                pass


class Live:
    def __init__(self, ws: WS):
        self.ws, self.cv, self.alive = ws, threading.Condition(), True
        self.segs: list[dict] = []  # contiguous stretches of audio not yet given back (held + new)
        self.words, self.base, self.level = [], 0, 'standard'

    def say(self, d: dict):
        self.ws.send(1, json.dumps(d, ensure_ascii=False).encode())

    def run(self):
        m = self.ws.recv()
        try:
            hello = json.loads(m[1]) if m and m[0] == 1 else {}
        except ValueError:
            hello = {}
        tok = str(hello.get('token', ''))
        uid = user_of(tok) if tok else None
        if not uid:
            return self.say({'t': 'auth'})
        self.say({'t': 'ready'})
        threading.Thread(target=self.worker, daemon=True).start()
        try:
            while True:
                m = self.ws.recv()
                if m is None:
                    break
                if m[0] != 2 or len(m[1]) < 4:
                    continue
                hl = struct.unpack('<I', m[1][:4])[0]
                h = json.loads(m[1][4:4 + hl])
                pcm = m[1][4 + hl:]
                pcm = pcm[:len(pcm) // 2 * 2]
                if not charge(uid, len(pcm) / 32000):
                    self.say({'t': 'limit'}); break
                if h.get('t') == 'a':
                    self.add(h, np.frombuffer(pcm, dtype='<i2'))
                elif h.get('t') == 'c':
                    threading.Thread(target=self.check, args=(h, pcm), daemon=True).start()
        except (ValueError, KeyError, TypeError):
            pass
        finally:
            with self.cv:
                self.alive = False; self.cv.notify_all()

    def add(self, h: dict, a: np.ndarray):
        with self.cv:
            self.words = [str(w)[:40] for w in h.get('words', [])][:120]
            self.base = int(h.get('base', 0))
            self.level = 'beginner' if h.get('kids') else str(h.get('level', 'standard'))[:10]
            t0, last = float(h['t0']), self.segs[-1] if self.segs else None
            # a pause ends a stretch: what follows is read on its own, so the app hears of every pause (it checks the
            # ayah so far at each one), not only of one that happened to end a read
            if last is None or h.get('new') or last['pause'] or abs(last['t0'] + len(last['a']) / 16 - t0) > 40:
                self.segs.append({'t0': t0, 'a': a, 'done': 0, 'p0': t0, 'pause': bool(h.get('pause')), 'seq': int(h['seq'])})
            else:
                last['a'] = np.concatenate([last['a'], a]); last['pause'] = bool(h.get('pause')); last['seq'] = int(h['seq'])
                if last['p0'] is None:
                    last['p0'] = t0
            self.cv.notify()

    def ready(self) -> bool:
        while len(self.segs) > 1 and not len(self.segs[0]['a']):  # a stretch read to its end, with another after it
            self.segs.pop(0)
        if not self.segs:
            return False
        s = self.segs[0]
        return len(s['a']) > s['done'] or (len(self.segs) > 1 and len(s['a']) > 0)

    def worker(self):
        while True:
            with self.cv:
                while self.alive and not self.ready():
                    self.cv.wait()
                if not self.alive:
                    return
                seg, more = self.segs[0], len(self.segs) > 1
                a, t0, pause, p0, seq = seg['a'], seg['t0'], seg['pause'], seg['p0'], seg['seq']
                words, base, lvl = self.words, self.base, self.level
                seg['done'], seg['p0'] = len(a), None
            n = len(a)
            # a word not closed yet is held back and read whole with what follows, unless the breath ended (a pause, or
            # the next stretch began) or the voice went on HOLD_MAX_MS without a word ending
            hold = not pause and not more and n / 16 < HOLD_MAX_MS
            try:
                out = ayah_check(louder(a).tobytes(), {'words': words, 'level': lvl, 'hold': hold})
            except Exception as e:
                print('live check failed:', type(e).__name__, flush=True)
                out = {'heard': '', 'at': {}, 'upto': None, 'open': None}
            upto = out.get('upto')
            rel = n if upto is None else max(0, min(n, int(round(upto * 16000))))
            with self.cv:
                seg['a'] = seg['a'][rel:]; seg['t0'] = t0 + rel / 16; seg['done'] = max(0, seg['done'] - rel)
                if not len(seg['a']) and len(self.segs) > 1 and self.segs[0] is seg:
                    self.segs.pop(0)
            out.pop('mushaf', None)
            out.update({'t': 'p', 'seq': seq, 't0': t0, 't1': t0 + n / 16, 'p0': t0 if p0 is None else p0, 'pause': pause, 'base': base})
            self.say(out)

    def check(self, h: dict, pcm: bytes):
        try:
            out = ayah_check(louder(np.frombuffer(pcm, dtype='<i2')).tobytes(), h)
        except Exception as e:
            print('live ayah check failed:', type(e).__name__, flush=True)
            out = {'error': 'bad request'}
        out.update({'t': 'c', 'id': h.get('id')})
        self.say(out)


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
        if self.path == '/live' and self.headers.get('Upgrade', '').lower() == 'websocket':
            return self.live()
        self.reply(200, {'ok': True, 'live': True}) if self.path == '/health' else self.reply(404, {'error': 'not found'})

    def live(self):
        if not AUTH_OFF and self.headers.get('Origin', '') not in ORIGINS:
            return self.reply(403, {'error': 'origin'})
        key = self.headers.get('Sec-WebSocket-Key', '')
        self.protocol_version = 'HTTP/1.1'  # browsers take a 101 only from HTTP/1.1
        self.send_response(101)
        self.send_header('Upgrade', 'websocket'); self.send_header('Connection', 'Upgrade')
        self.send_header('Sec-WebSocket-Accept', base64.b64encode(hashlib.sha1((key + GUID).encode()).digest()).decode())
        self.end_headers(); self.wfile.flush()
        self.close_connection = True
        self.connection.settimeout(45)  # nothing from the app for 45 s (gone without closing): the connection ends
        Live(WS(self.rfile, self.wfile)).run()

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
            if not isinstance(q['words'], list):
                raise ValueError
        except Exception:
            return self.reply(400, {'error': 'bad request'})
        secs = len(pcm) / 32000
        if secs > 30:
            return self.reply(413, {'error': 'too long'})
        if not charge(uid, secs):
            return self.reply(429, {'error': 'daily limit'})
        try:
            out = ayah_check(pcm, q)
        except Exception:
            return self.reply(400, {'error': 'bad request'})
        self.reply(200, out)

    def log_message(self, *a):  # no request logs (no audio or text is ever logged)
        pass


if __name__ == '__main__':
    ThreadingHTTPServer(('0.0.0.0', int(os.environ.get('PORT', '8080'))), H).serve_forever()
