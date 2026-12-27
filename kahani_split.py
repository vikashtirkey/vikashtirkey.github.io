#!/usr/bin/env python3
"""Split the kahani corpus JSON files into per-episode text files plus series.json.

Run from the repository root. Reads kahani-corpus-<id>.json (repo root, or the
_corpus/ folder on later runs) and writes:
  kahani/<id>/<NNN>.txt   plain UTF-8 episode text, 3-digit zero padded
  kahani/series.json      one index of every series and episode
"""
import json
import os

SERIES = [
    ("patthalgadi", "Patthalgadi"),
    ("saitan-ka-raja", "Saitan ka Raja"),
    ("anpadh-malkin", "Anpadh Malkin"),
    ("visitor-book", "The Visitor Book"),
    ("brides-door", "Bride's Door"),
]
DATE = "2026-12-27"
BASE = "https://vikashtirkey.github.io/kahani"
OUT = "kahani"

os.makedirs(OUT, exist_ok=True)
index = {"version": 1, "updated": DATE, "series": []}

for sid, name in SERIES:
    path = None
    for cand in (f"kahani-corpus-{sid}.json", os.path.join("_corpus", f"kahani-corpus-{sid}.json")):
        if os.path.exists(cand):
            path = cand
            break
    if path is None:
        print(f"skip {sid}: corpus file not found")
        continue
    data = json.load(open(path, encoding="utf-8"))
    os.makedirs(os.path.join(OUT, sid), exist_ok=True)
    episodes = []
    for ep in data["episodes"]:
        n = int(ep["number"])
        text = ep["text"].strip()
        fname = f"{n:03d}.txt"
        with open(os.path.join(OUT, sid, fname), "w", encoding="utf-8") as fh:
            fh.write(text + "\n")
        episodes.append({
            "number": n,
            "title": f"{name} - Episode {n}",
            "text_url": f"{BASE}/{sid}/{fname}",
            "audio_url": None,
            "duration_sec": 0,
            "date": DATE,
        })
    episodes.sort(key=lambda e: e["number"])
    index["series"].append({"id": sid, "name": name, "episodes": episodes})
    print(f"{sid}: {len(episodes)} episodes")

with open(os.path.join(OUT, "series.json"), "w", encoding="utf-8") as fh:
    json.dump(index, fh, ensure_ascii=False, separators=(",", ":"))
print("total episodes:", sum(len(s["episodes"]) for s in index["series"]))
