"""Builds the typing snapshot: src/data/typing/typing.json for /typing, and typing-lite.json
(summary, years, best race) for the terminal, which must not pull in the race array.

Usage: python3 -I scripts/typing/build_typing.py <csv_dir> [out_dir]
Reads the TypeRacer race-history CSV export. Keystroke logs are reduced to small
aggregates here; the raw logs never leave this script.
"""
import csv, glob, json, math, re, sys, statistics as st
from collections import Counter, defaultdict
from datetime import datetime, timedelta

SRC = sys.argv[1]
OUT = sys.argv[2] if len(sys.argv) > 2 else "src/data/typing"
TZ = timedelta(hours=6)  # races are stored in UTC; the page talks in Dhaka time
GHOST = (358, 7451)      # the same quote in 2018 and 2023; the page copy names both races
PAIR = re.compile(r"(\D)(\d+)")
OP = re.compile(r"(\d+)([+\-$])(.)|(\d+)", re.S)
ERAS = [("2017–18", 2017, 2018), ("2019–20", 2019, 2020), ("2021", 2021, 2021), ("2022–26", 2022, 2026)]


def parse(log):
    """TLv1 keylog -> (final text, per-char ms, edit events [(t_ms, pos, op, ch)]).

    The edit log interleaves ops with integers: after an op, one int is the delay
    before the next op, three ints are the next word's start, length and delay.
    """
    head, edits = log.split("|", 1)
    pairs = [(c, int(ms)) for c, ms in PAIR.findall(head.split(",", 3)[3])]
    text = "".join(c for c, _ in pairs)
    events, ints, t, base = [], [], 0, 0
    for m in OP.finditer(edits):
        if m.group(4) is not None:
            ints.append(int(m.group(4)))
            continue
        if len(ints) >= 3:
            base = ints[-3]
        if ints:
            t += ints[-1]
        ints = []
        events.append((t, base + int(m.group(1)), m.group(2), m.group(3)))
    return text, pairs, events


rows = []
for f in sorted(glob.glob(f"{SRC}/*.csv")):
    rows += csv.DictReader(open(f, newline="", encoding="utf-8"))
rows.sort(key=lambda r: int(r["Race #"]))

R = []
for r in rows:
    t = datetime.strptime(r["Date/Time (UTC)"][:19], "%Y-%m-%d %H:%M:%S") + TZ
    tid = r["Text ID"]
    # Every race-level number is computed from these rounded values, the same ones
    # the browser sees, so stats.ts reproduces them exactly.
    R.append(dict(n=int(r["Race #"]), t=t, d=t.strftime("%Y-%m-%d"), wpm=round(float(r["WPM"]), 1),
                  acc=round(100 * float(r["Accuracy"]), 1), rank=int(r["Rank"]), of=int(r["# Racers"]),
                  tid=int(tid) if tid.isdigit() else tid, log=r["Keylog"]))

# ── keystroke pass ──────────────────────────────────────────────────────────
key_ms, bigram_ms, seg_ms = defaultdict(list), defaultdict(list), defaultdict(list)
key_err, key_seen = Counter(), Counter()
total_ms = total_chars = total_press = total_back = 0
for r in R:
    r["back"] = None
    if not r["log"].startswith("TLv1"):
        continue
    text, pairs, ev = parse(r["log"])
    r["text"], r["ms"], r["chars"] = text, [ms for _, ms in pairs], len(text)
    nback = sum(e[2] == "-" for e in ev)
    r["back"] = 100 * nback / max(1, len(text))
    total_ms += sum(r["ms"]); total_chars += len(text); total_back += nback; total_press += len(ev) - nback
    recent = r["t"].year >= 2021  # per-key stats describe current skill
    n = len(pairs)
    # skip the first key: its time includes reaction time
    for i, (c, ms) in enumerate(pairs[1:], 1):
        if ms > 0:
            seg_ms[min(9, i * 10 // n)].append(ms)
        if recent and ms < 2000:
            key_ms[c.lower()].append(ms)
            prev = pairs[i - 1][0].lower()
            if prev.isalpha() and c.isalpha():
                bigram_ms[prev + c.lower()].append(ms)
    if recent:
        for _, pos, op, ch in ev:
            if op != "-" and pos < len(text):
                key_seen[text[pos].lower()] += 1
                if ch != text[pos]:
                    key_err[text[pos].lower()] += 1

med = lambda x: round(st.median(x)) if x else None
keys = [dict(k=c, ms=med(key_ms[c]), err=round(100 * key_err[c] / key_seen[c], 2) if key_seen[c] else None,
             n=len(key_ms[c])) for c in "abcdefghijklmnopqrstuvwxyz"]
bigrams = sorted(((b, med(v)) for b, v in bigram_ms.items() if len(v) >= 150), key=lambda x: x[1])

# ── race-level summary (mirrors src/features/typing/lib/stats.ts) ───────────
wpm = [r["wpm"] for r in R]
best = max(R, key=lambda r: r["wpm"])
wins = sum(r["rank"] == 1 and r["of"] > 1 for r in R)
since21 = [r for r in R if r["t"].year >= 2021]
summary = dict(races=len(R), first=R[0]["d"], last=R[-1]["d"], best=best["wpm"], bestRace=best["n"], bestDate=best["d"],
               avgFirst100=round(st.mean(wpm[:100]), 1), avgLast100=round(st.mean(wpm[-100:]), 1),
               acc=round(st.mean(r["acc"] for r in R), 1), wins=wins, hours=round(total_ms / 3.6e6, 1),
               chars=total_chars, keypresses=total_press, backspaces=total_back,
               accWpmCorr2021=round(st.correlation([r["acc"] for r in since21], [r["wpm"] for r in since21]), 2))

# power law of practice on the 50-race average: log(wpm) = log(a) + b log(n)
avg50, s = [], 0.0
for i, v in enumerate(wpm):
    s += v - (wpm[i - 50] if i >= 50 else 0)
    avg50.append(s / min(i + 1, 50))
xs = [math.log(r["n"]) for r in R[49:]]; ys = [math.log(a) for a in avg50[49:]]
mx, my = st.mean(xs), st.mean(ys)
b = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)
a = math.exp(my - b * mx)
r2 = 1 - sum((y - (math.log(a) + b * x)) ** 2 for x, y in zip(xs, ys)) / sum((y - my) ** 2 for y in ys)

by_year = defaultdict(list)
for r in R: by_year[r["t"].year].append(r)
years = []
for y, rs in sorted(by_year.items()):
    w = sorted(x["wpm"] for x in rs)
    q = lambda p: w[min(len(w) - 1, int(p * len(w)))]
    bs = [x["back"] for x in rs if x["back"] is not None]
    years.append(dict(y=y, races=len(rs), p10=q(.1), p25=q(.25), med=q(.5), p75=q(.75), p90=q(.9), best=w[-1],
                      back=round(st.mean(bs), 2) if bs else None))

hours = defaultdict(list)
for r in since21: hours[r["t"].hour].append(r["wpm"])
by_hour = [dict(h=h, races=len(hours[h]), wpm=round(st.mean(hours[h]), 1) if hours[h] else None) for h in range(24)]

# ── sessions (races < 30 min apart) and warm-up ─────────────────────────────
sessions, cur = [], [R[0]]
for x, y in zip(R, R[1:]):
    if y["t"] - x["t"] <= timedelta(minutes=30): cur.append(y)
    else: sessions.append(cur); cur = [y]
sessions.append(cur)
warm = defaultdict(list)
for s_ in sessions:
    if len(s_) >= 8 and s_[0]["t"].year >= 2019:
        m = st.mean(x["wpm"] for x in s_)
        for i, x in enumerate(s_[:10]): warm[i + 1].append(x["wpm"] - m)
warmup = [dict(pos=i, delta=round(st.mean(v), 2), n=len(v)) for i, v in sorted(warm.items())]

# ── breaks of 60+ days: last 20 races before vs first 5 after ───────────────
breaks = []
for i in range(20, len(R) - 10):
    gap = (R[i]["t"] - R[i - 1]["t"]).days
    if gap >= 60:
        before = st.mean(x["wpm"] for x in R[i - 20:i]); after = st.mean(x["wpm"] for x in R[i:i + 5])
        breaks.append(dict(n=R[i]["n"], d=R[i]["d"], gapDays=gap, before=round(before, 1), after=round(after, 1),
                           kept=round(100 * after / before, 1)))

# ── rhythm: inter-key interval histogram per era, 20 ms bins up to 600 ms ───
rhythm = []
for name, lo, hi in ERAS:
    ms = [m for r in R if lo <= r["t"].year <= hi and "ms" in r for m in r["ms"][1:] if 0 < m < 600]
    bins = [0] * 30
    for m in ms: bins[m // 20] += 1
    rhythm.append(dict(era=name, median=st.median(ms), under100=round(100 * sum(m < 100 for m in ms) / len(ms), 1),
                       bins=[round(100 * c / len(ms), 2) for c in bins]))

# ── same quote typed again a year or more later: first vs latest attempt ────
by_text = defaultdict(list)
for r in R:
    if "text" in r: by_text[r["tid"]].append(r)
pairs = []
for rs in by_text.values():
    f, l = rs[0], rs[-1]
    if len(rs) >= 2 and (l["t"] - f["t"]).days > 365:
        pairs.append([f["wpm"], l["wpm"], f["t"].year, l["t"].year])
pairs.sort(key=lambda p: p[1] - p[0], reverse=True)


def replay(n):
    r = next(x for x in R if x["n"] == n)
    _, _, ev = parse(r["log"])
    return dict(n=n, d=r["d"], wpm=r["wpm"], acc=r["acc"], text=r["text"], ev=[list(e) for e in ev])


assert R[GHOST[0] - 1]["tid"] == R[GHOST[1] - 1]["tid"], "ghost races must share a quote"

data = dict(
    summary=summary, powerLaw=dict(a=round(a, 2), b=round(b, 3), r2=round(r2, 3)),
    years=years, keys=keys, bigrams=dict(fast=[dict(b=b_, ms=m) for b_, m in bigrams[:10]],
                                         slow=[dict(b=b_, ms=m) for b_, m in bigrams[-10:][::-1]]),
    rhythm=rhythm, breaks=breaks, warmup=warmup, byHour=by_hour,
    withinRace=[dict(seg=s_, cps=round(1000 / st.median(seg_ms[s_]), 2)) for s_ in range(10)],
    pairs=pairs, ghost=dict(early=replay(GHOST[0]), late=replay(GHOST[1])),
    races=[[r["n"], r["d"], r["wpm"], r["acc"], r["rank"], r["of"], r["tid"]] for r in R],
)
lite = dict(summary=summary, years=years, bestReplay=replay(best["n"]))
for name, payload in (("typing.json", data), ("typing-lite.json", lite)):
    with open(f"{OUT}/{name}", "w", encoding="utf-8") as fh:
        json.dump(payload, fh, separators=(",", ":"), ensure_ascii=False)
        fh.write("\n")

# Numbers the page copy quotes, printed so a refresh can be checked against it.
print(json.dumps(summary, indent=1))
print("years", [(y["y"], y["races"], y["med"], y["back"]) for y in years])
print("breaks kept", [b_["kept"] for b_ in breaks], "rhythm", [(x["era"], x["median"], x["under100"]) for x in rhythm])
gains = sorted(p[1] - p[0] for p in pairs)
print("pairs", len(pairs), "faster", round(100 * sum(g > 0 for g in gains) / len(gains)), "median gain", gains[len(gains) // 2])
hw = [h["wpm"] for h in by_hour if h["wpm"] is not None]
print("warmup first", warmup[0]["delta"], "hours", min(hw), max(hw), "cps", [w["cps"] for w in data["withinRace"]])
print("power law b", round(b, 3), "per doubling", round(2 ** b - 1, 3))
