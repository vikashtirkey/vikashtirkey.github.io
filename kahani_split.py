#!/usr/bin/env python3
"""Split the kahani corpus JSON files into per-episode text files plus the index.

Run from the repository root. Reads kahani-corpus-<id>.json (repo root, or the
_corpus/ folder on later runs) and writes:
  kahani/<id>/<NNN>.txt        plain UTF-8 episode text, 3-digit zero padded
  kahani/series.json           one index of every series and episode
  kahani/corpus-status.json    per-series count and the episode numbers still missing

Audio: _audio/<id>.json is a manifest of published audio per episode. Every
episode listed there gets its audio_url and duration_sec filled in; episodes not
listed keep audio_url null. version is bumped on every run so the app never
serves a stale cache.
"""
import datetime
import json
import os
import shutil

SERIES = [
    ("patthalgadi", "Patthalgadi"),
    ("saitan-ka-raja", "Saitan ka Raja"),
    ("anpadh-malkin", "Anpadh Malkin"),
    ("visitor-book", "The Visitor Book"),
    ("brides-door", "Bride's Door"),
]
BASE = "https://vikashtirkey.github.io/kahani"
OUT = "kahani"
TODAY = datetime.datetime.utcnow().strftime("%Y-%m-%d")

os.makedirs(OUT, exist_ok=True)


def load_audio(sid):
    path = os.path.join("_audio", f"{sid}.json")
    if not os.path.exists(path):
        return {}
    try:
        data = json.load(open(path, encoding="utf-8"))
        return data.get("episodes", {}) or {}
    except Exception as exc:
        print(f"audio manifest unreadable for {sid}: {exc}")
        return {}


old_version = 0
if os.path.exists(os.path.join(OUT, "series.json")):
    try:
        old_version = int(json.load(open(os.path.join(OUT, "series.json"), encoding="utf-8"))["version"])
    except Exception:
        old_version = 0
version = old_version + 1

index = {"version": version, "updated": TODAY, "series": []}
status = {"updated": TODAY, "version": version, "series": []}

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
    audio = load_audio(sid)
    os.makedirs(os.path.join(OUT, sid), exist_ok=True)
    episodes = []
    audio_count = 0
    for ep in data["episodes"]:
        n = int(ep["number"])
        text = ep["text"].strip()
        fname = f"{n:03d}.txt"
        with open(os.path.join(OUT, sid, fname), "w", encoding="utf-8") as fh:
            fh.write(text + "\n")
        a = audio.get(str(n))
        audio_url = None
        duration = 0
        if a and a.get("url"):
            audio_url = a["url"]
            duration = a.get("duration_sec", 0) or 0
            audio_count += 1
        episodes.append({
            "number": n,
            "title": (ep.get("title") or "").strip() or f"{name} - Episode {n}",
            "text_url": f"{BASE}/{sid}/{fname}",
            "audio_url": audio_url,
            "duration_sec": duration,
            "date": TODAY,
        })
    episodes.sort(key=lambda e: e["number"])
    index["series"].append({"id": sid, "name": name, "episodes": episodes})
    have = {e["number"] for e in episodes}
    top = max(have)
    status["series"].append({
        "id": sid,
        "count": len(episodes),
        "max": top,
        "audio": audio_count,
        "missing": [n for n in range(1, top + 1) if n not in have],
    })
    print(f"{sid}: {len(episodes)} episodes, max {top}, audio {audio_count}")
    if path.startswith("kahani-corpus-"):
        os.makedirs("_corpus", exist_ok=True)
        shutil.copyfile(path, os.path.join("_corpus", os.path.basename(path)))

with open(os.path.join(OUT, "series.json"), "w", encoding="utf-8") as fh:
    json.dump(index, fh, ensure_ascii=False, separators=(",", ":"))
with open(os.path.join(OUT, "corpus-status.json"), "w", encoding="utf-8") as fh:
    json.dump(status, fh, ensure_ascii=False, separators=(",", ":"))

print("version:", version)
print("total episodes:", sum(len(s["episodes"]) for s in index["series"]))
