"""Real people's motion as bone angles for our own skeleton (src/ui/costumes/bones.ts).

  python3 -I scripts/mocap/to-bones.py CLIP.glb OUT.json [from s] [to s]

CLIP: a bones-only .glb of the CMU motion capture database (31 joints). What is kept, 60 times a second, in the person's own
frame (x to his left, y up, z the way he faces; the middle of his feet at 0): where the hips are (in leg lengths), how the
hips, waist, chest, neck and head are turned against standing straight, how far each shoulder is moved on the chest, which way
the upper arm, forearm and hand point, each ankle's place and its foot's direction.
"""
import json, struct, sys
import numpy as np

def q2m(q):
    x, y, z, w = [q[..., i] for i in range(4)]
    return np.stack([1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)], -1).reshape(q.shape[:-1] + (3, 3))

def read(path, fps=60):
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); raw = b[28 + n:]
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; c = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[a['type']]
        t = {5126: '<f4', 5122: '<i2', 5120: 'i1', 5123: '<u2', 5121: 'u1'}[a['componentType']]
        r = np.frombuffer(raw, t, a['count'] * c, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(a['count'], c).astype(float)
        return r / {5122: 32767, 5120: 127, 5123: 65535, 5121: 255}[a['componentType']] if a.get('normalized') else r
    N = j['nodes']; par = [-1] * len(N)
    for i, nd in enumerate(N):
        for c in nd.get('children', []): par[c] = i
    S = j['animations'][0]['samplers']; F = int(max(acc(s['input'])[-1, 0] for s in S) * fps) + 1; tt = np.arange(F) / fps
    rest = [(np.array(nd.get('rotation', [0, 0, 0, 1.])), np.array(nd.get('translation', [0, 0, 0.]))) for nd in N]
    rot = [np.tile(r[0], (F, 1)) for r in rest]; tr = [np.tile(r[1], (F, 1)) for r in rest]
    for ch in j['animations'][0]['channels']:
        s = S[ch['sampler']]; k = acc(s['input'])[:, 0]; v = acc(s['output']); i = ch['target']['node']; P = ch['target']['path']
        if len(k) == 1: o = np.tile(v[0], (F, 1))
        else:
            hi = np.clip(np.searchsorted(k, tt, 'right'), 1, len(k) - 1); u = np.clip((tt - k[hi - 1]) / (k[hi] - k[hi - 1]), 0, 1)[:, None]; A, B = v[hi - 1], v[hi]
            if P == 'rotation': B = np.where((A * B).sum(-1, keepdims=True) < 0, -B, B)
            o = A + (B - A) * u
            if P == 'rotation': o /= np.linalg.norm(o, axis=-1, keepdims=True)
        if P == 'rotation': rot[i] = o
        elif P == 'translation': tr[i] = o
    X, R, R0 = {}, {}, {}
    def go(i):
        if i in X: return
        m, m0 = q2m(rot[i]), q2m(rest[i][0])
        if par[i] < 0: R[i], X[i], R0[i] = m, tr[i], m0
        else:
            p = par[i]; go(p); R[i] = R[p] @ m; X[i] = X[p] + (R[p] @ tr[i][..., None])[..., 0]; R0[i] = R0[p] @ m0
    name = {nd.get('name'): i for i, nd in enumerate(N)}
    for i in range(len(N)): go(i)
    return F, (lambda a: X[name[a]]), (lambda a: R[name[a]] @ R0[name[a]].T)

def smooth(a, s=2.0):
    k = np.exp(-0.5 * (np.arange(-6, 7) / s) ** 2); k /= k.sum()
    p = np.concatenate([a[:1].repeat(6, 0), a, a[-1:].repeat(6, 0)]); return sum(w * p[i:i + len(a)] for i, w in enumerate(k))

def main():
    src, out = sys.argv[1:3]; F, X, D = read(src); a = int(float(sys.argv[3]) * 60) if len(sys.argv) > 3 else 0; b = min(F, int(float(sys.argv[4]) * 60) + 1) if len(sys.argv) > 4 else F
    q = slice(a, b); ax = (X('lfemur') - X('rfemur'))[q].mean(0); ax[1] = 0; ax /= np.linalg.norm(ax); M = np.stack([ax, [0, 1, 0], np.cross(ax, [0, 1, 0])])
    o = np.median((X('lfoot')[q] + X('rfoot')[q]) / 2, 0); o[1] = np.percentile(np.minimum(X('ltoes')[q][:, 1], X('rtoes')[q][:, 1]), 5)
    leg = np.linalg.norm(X('lfemur')[0] - X('ltibia')[0]) + np.linalg.norm(X('ltibia')[0] - X('lfoot')[0])
    P = lambda n: smooth(((X(n)[q] - o) @ M.T) / leg); T = lambda n: smooth(M @ D(n)[q]); unit = lambda v: v / np.linalg.norm(v, axis=-1, keepdims=True)
    chest = T('thorax'); up = P('lowerneck'); d = {'fps': 60, 'n': b - a, 'hip': (P('lfemur') + P('rfemur')) / 2, 'pelvis': T('root'), 'waist': T('upperback'), 'chest': chest, 'neck': T('upperneck'), 'head': T('head')}
    for s in 'rl':
        sh = P(s + 'humerus'); d[s + 'Sh'] = (np.swapaxes(chest, -1, -2) @ (sh - up)[..., None])[..., 0]
        el, wr, fi = P(s + 'radius'), P(s + 'wrist'), P(s + 'fingers_end'); d[s + 'Up'] = unit(el - sh); d[s + 'Fo'] = unit(wr - el); d[s + 'Ha'] = unit(fi - wr)
        d[s + 'An'] = P(s + 'foot'); d[s + 'Ft'] = unit(P(s + 'toes_end') - P(s + 'foot'))
    json.dump({k: (np.round(v.reshape(len(v), -1), 4).tolist() if isinstance(v, np.ndarray) else v) for k, v in d.items()}, open(out, 'w'), separators=(',', ':'))
    print(out, b - a, 'frames, leg', round(leg, 3))
main()
