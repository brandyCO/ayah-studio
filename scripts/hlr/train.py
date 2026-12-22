#!/usr/bin/env python3
"""Half-life regression for the hadith courses' memory model.

A port of Duolingo's experiment.py (https://github.com/duolingo/halflife-regression), trimmed to the features Monaya
sends (course_memory_rows). The original notice:

    Copyright (c) 2016 Duolingo, Inc. MIT Licence.

    Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
    documentation files (the "Software"), to deal in the Software without restriction, including without limitation
    the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to
    permit persons to whom the Software is furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all copies or substantial portions of
    the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO
    THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
    TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE.

Differences from the original: one answer per row (p is 0 or 1, so p is smoothed like the original's session
proportion would be over a few answers), the features below (keep them in step with hlrFeatures() in
src/data/courseModel.ts), and a held-out comparison with the app's current rule (double the half-life on a right answer,
halve it on a miss). Reads CSV rows (fmt,ln,r,dt,n,nr,lg) on stdin, prints {"w": …, "holdout": …, "beats": …}.
"""
import csv
import json
import math
import random
import sys

MIN_HALF_LIFE = 15.0 / (24 * 60)  # 15 minutes, in days (as the original)
MAX_HALF_LIFE = 274.0             # 9 months
LN2 = math.log(2.0)


def hclip(h):
    return min(max(h, MIN_HALF_LIFE), MAX_HALF_LIFE)


def pclip(p):
    return min(max(p, 0.0001), 0.9999)


def features(fmt, n, nr, lg):
    return {'bias': 1.0, 'right': math.sqrt(1 + nr), 'wrong': math.sqrt(1 + n - nr),
            'f:' + fmt: 1.0, 'lg:' + ('ar' if lg == 'ar' else 'other'): 1.0}


class HLR:
    """Settles & Meeder (2016), equation 5: loss = (p - p̂)² + α (h - ĥ)² + λ ‖θ‖², AdaGrad-like learning rate."""

    def __init__(self, alpha=0.01, l2=0.1, rate=0.001, sigma=1.0):
        self.w = {}
        self.fcounts = {}
        self.alpha, self.l2, self.rate, self.sigma = alpha, l2, rate, sigma

    def halflife(self, x):
        dp = sum(self.w.get(k, 0.0) * v for k, v in x.items())
        return hclip(2 ** max(-20.0, min(20.0, dp)))

    def predict(self, x, dt):
        h = self.halflife(x)
        return pclip(2 ** (-dt / h)), h

    def train_one(self, row):
        x, p, dt, h = row['x'], row['p'], row['dt'], row['h']
        p_hat, h_hat = self.predict(x, dt)
        dlp_dw = 2.0 * (p_hat - p) * (LN2 ** 2) * p_hat * (dt / h_hat)
        dlh_dw = 2.0 * (h_hat - h) * LN2 * h_hat
        for k, v in x.items():
            rate = (1.0 / (1 + p)) * self.rate / math.sqrt(1 + self.fcounts.get(k, 0))
            self.w[k] = self.w.get(k, 0.0) - rate * dlp_dw * v
            self.w[k] -= rate * self.alpha * dlh_dw * v
            self.w[k] -= rate * self.l2 * self.w[k] / self.sigma ** 2
            self.fcounts[k] = self.fcounts.get(k, 0) + 1


def rule_halflife(n, nr):
    # the app's rule from a start of 1 day: ×2 per right answer, ÷2 per miss (order unknown here, so the net count)
    return hclip(2.0 ** (nr - (n - nr)))


def main():
    rows = []
    for fmt, ln, r, dt, n, nr, lg in csv.reader(sys.stdin):
        r, dt, n, nr = int(r), float(dt), int(n), int(nr)
        if dt <= 0:
            continue
        p = pclip(0.1 + 0.8 * r)  # smoothed: one answer is weak evidence of the true recall
        rows.append({'x': features(fmt, n, nr, lg), 'p': p, 'r': r, 'dt': dt, 'h': hclip(-dt / math.log2(p)), 'n': n, 'nr': nr})
    random.seed(7)
    random.shuffle(rows)
    cut = int(len(rows) * 0.9)
    train, test = rows[:cut], rows[cut:]
    model = HLR()
    for _ in range(3):
        for row in train:
            model.train_one(row)
    hlr_mae = sum(abs(r['r'] - model.predict(r['x'], r['dt'])[0]) for r in test) / max(1, len(test))
    rule_mae = sum(abs(r['r'] - pclip(2 ** (-r['dt'] / rule_halflife(r['n'], r['nr'])))) for r in test) / max(1, len(test))
    out = {
        'w': {k: round(v, 4) for k, v in sorted(model.w.items())},
        'holdout': {'n': len(test), 'train': len(train), 'hlr_mae': round(hlr_mae, 4), 'rule_mae': round(rule_mae, 4)},
        # only with enough held-out answers, and a real improvement
        'beats': len(test) >= 2000 and hlr_mae < rule_mae - 0.005,
    }
    json.dump(out, sys.stdout)


if __name__ == '__main__':
    main()
