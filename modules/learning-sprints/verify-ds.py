"""Independent checks for the bundled numerical examples. No student code is run."""
import json
from pathlib import Path
import numpy as np
import pandas as pd


def dot(a, b):
    if len(a) != len(b):
        return "shape"
    return sum(x * y for x, y in zip(a, b))


def cos(a, b):
    return float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b)))


def metric(a, b):
    tp = dot(a, b)
    return [round(tp / d, 6) if d else 0 for d in (sum(b), sum(a))]


def segments(rows):
    df = pd.DataFrame(rows, columns=["segment", "value"]).dropna()
    return [[k, float(v)] for k, v in df.groupby("segment").value.median().items()]


def fit(x, y):
    X = np.column_stack([x, np.ones(len(x))])
    return np.linalg.lstsq(X, y, rcond=None)[0].round(6).tolist()


def slice_error(rows):
    groups = sorted(set(r[0] for r in rows))
    def score(g):
        return np.mean([abs(y-p) for name,y,p in rows if name == g])
    return max(groups,key=score) if groups else None


def abstain(scores, correct, threshold):
    chosen = [ok for score,ok in zip(scores,correct) if score >= threshold]
    return [round(len(chosen)/(len(scores) or 1),6), round(sum(chosen)/(len(chosen) or 1),6)]


checks = {
    "step": lambda x,y,w,rate: round(float(w-2*rate*np.mean((w*np.array(x)-y)*x)),6),
    "slice": slice_error,
    "hit": lambda ranks,answers,k: round(sum(a in r[:k] for r,a in zip(ranks,answers))/(len(ranks) or 1),6),
    "abstain": abstain,
    "dot": dot,
    "cos": lambda a, b: round(cos(a, b), 6),
    "rank": lambda q, xs: max(range(len(xs)), key=lambda i: cos(q, xs[i])),
    "predict": lambda X, w, b: [dot(row, w) + b for row in X],
    "mse": lambda a, b: round(float(np.mean((np.array(a) - b) ** 2)), 6),
    "metric": metric,
    "threshold": lambda a, s, ts: max(
        (t for t in ts if all(not y or p >= t for y, p in zip(a, s))), default=None
    ),
    "fit": fit,
    "segments": segments,
    "validate": lambda rows: min(rows, key=lambda row: (row[2], -row[0]))[0] if rows else None,
}
bank = json.loads(Path(__file__).with_name("ds-bank.json").read_text(encoding="utf-8"))
count = 0
for task in bank["tasks"]:
    check = checks[task["id"].removeprefix("dojo-ds-")]
    for case in task["tests"]:
        result = check(*case["args"])
        if result != case["expected"]:
            raise ValueError((task["id"], case, result))
        count += 1
print(f"{count} examples verified across {len(bank['tasks'])} tasks")
