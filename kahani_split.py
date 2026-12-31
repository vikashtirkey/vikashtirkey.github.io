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
    # Original series written in-house (not Pocket FM). Add new ones here as the
    # writer announces them; a series missing from this list drops out of
    # series.json, so every new series must be listed before it is published.
    ("aadha-kilo", "Aadha Kilo"),
    ("guest-who-never-left", "The Guest Who Never Left"),
    ("syahi", "स्याही"),
    ("terahvin", "तेरहवीं"),
    ("do-nambar", "दो नंबर"),
    ("chauhddi", "चौहद्दी"),
    ("dak-bungalow", "डाक बंगला"),
    ("bargad", "बरगद"),
    ("hajjam-ji", "हज्जाम जी"),
    ("darzi", "दर्ज़ी"),
    ("nine-days-of-rain", "Nine Days of Rain"),
    ("the-bone-setter", "The Bone Setter"),
    ("the-third-bell", "The Third Bell"),
    ("the-house-on-stilts", "The House on Stilts"),
    ("the-last-post", "The Last Post"),
    ("the-boy-who-said-nothing", "The Boy Who Said Nothing"),
    ("wedding-season", "Wedding Season"),
    ("the-other-house", "The Other House"),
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


def load_titles(sid):
    """Optional per-series title map: _titles/<sid>.json = {"1": "title", ...}.

    Publisher-supplied titles win over whatever the corpus or the text file
    says, so a series can be retitled without rewriting its text.
    """
    path = os.path.join("_titles", f"{sid}.json")
    if not os.path.exists(path):
        return {}
    try:
        data = json.load(open(path, encoding="utf-8"))
    except Exception as exc:
        print(f"titles unreadable for {sid}: {exc}")
        return {}
    return {str(k): (v or "").strip() for k, v in data.items()}


def apply_titles(sid, episodes):
    titles = load_titles(sid)
    if not titles:
        return 0
    applied = 0
    for e in episodes:
        t = titles.get(str(e["number"]))
        if t:
            e["title"] = t
            applied += 1
    return applied


old_version = 0
if os.path.exists(os.path.join(OUT, "series.json")):
    try:
        old_version = int(json.load(open(os.path.join(OUT, "series.json"), encoding="utf-8"))["version"])
    except Exception:
        old_version = 0
version = old_version + 1

prev_series = {}
if os.path.exists(os.path.join(OUT, "series.json")):
    try:
        _prev = json.load(open(os.path.join(OUT, "series.json"), encoding="utf-8"))
        prev_series = {s["id"]: s for s in _prev.get("series", [])}
    except Exception as exc:
        print(f"previous series.json unreadable: {exc}")

index = {"version": version, "updated": TODAY, "series": []}
status = {"updated": TODAY, "version": version, "series": []}

for sid, name in SERIES:
    path = None
    for cand in (f"kahani-corpus-{sid}.json", os.path.join("_corpus", f"kahani-corpus-{sid}.json")):
        if os.path.exists(cand):
            path = cand
            break
    if path is None:
        # No corpus file yet: never drop a series from the index. Prefer the
        # episodes the writer committed straight into kahani/<id>/, else keep
        # the previous index entry untouched.
        files = []
        sdir = os.path.join(OUT, sid)
        if os.path.isdir(sdir):
            files = sorted(f for f in os.listdir(sdir) if f.endswith(".txt") and f[:-4].isdigit())
        if files:
            audio = load_audio(sid)
            prev_titles = {e["number"]: e.get("title") for e in prev_series.get(sid, {}).get("episodes", [])}
            episodes = []
            audio_count = 0
            for f in files:
                n = int(f[:-4])
                a = audio.get(str(n))
                audio_url = None
                duration = 0
                if a and a.get("url"):
                    audio_url = a["url"]
                    duration = a.get("duration_sec", 0) or 0
                    audio_count += 1
                # Writer's files start with the episode title on line 1 and a
                # blank line 2; use it so TalkBack announces the real name. The
                # file wins over the previous index entry, so a retitled episode
                # actually changes in the app.
                try:
                    head = open(os.path.join(sdir, f), encoding="utf-8").read().split("\n")[:2]
                except Exception:
                    head = []
                file_title = None
                if len(head) == 2 and head[0].strip() and head[1].strip() == "" and len(head[0].split()) <= 12:
                    file_title = head[0].strip()
                title = file_title or prev_titles.get(n)
                episodes.append({
                    "number": n,
                    "title": title or f"{name} - Episode {n}",
                    "text_url": f"{BASE}/{sid}/{f}",
                    "audio_url": audio_url,
                    "duration_sec": duration,
                    "date": TODAY,
                })
            episodes.sort(key=lambda e: e["number"])
            titled = apply_titles(sid, episodes)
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
            print(f"{sid}: {len(episodes)} episodes from text files, max {top}, audio {audio_count}")
        elif sid in prev_series:
            index["series"].append(prev_series[sid])
            status["series"].append({"id": sid, "count": len(prev_series[sid].get("episodes", [])),
                                     "max": max([e["number"] for e in prev_series[sid].get("episodes", [])] or [0]),
                                     "audio": 0, "missing": []})
            print(f"{sid}: corpus missing, kept previous index entry ({len(prev_series[sid].get('episodes', []))} episodes)")
        else:
            print(f"skip {sid}: corpus file not found and nothing to carry over")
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
    # Episodes the writer published straight as text files (no corpus entry)
    # still belong in the index: merge any numbered text file the corpus does
    # not cover, so a later corpus push cannot silently drop them again.
    have = {e["number"] for e in episodes}
    sdir = os.path.join(OUT, sid)
    extra = 0
    if os.path.isdir(sdir):
        prev_titles = {e["number"]: e.get("title") for e in prev_series.get(sid, {}).get("episodes", [])}
        for f in sorted(os.listdir(sdir)):
            if not (f.endswith(".txt") and f[:-4].isdigit()):
                continue
            n = int(f[:-4])
            if n in have:
                continue
            a = audio.get(str(n))
            audio_url = a["url"] if a and a.get("url") else None
            duration = (a.get("duration_sec", 0) or 0) if audio_url else 0
            if audio_url:
                audio_count += 1
            try:
                head = open(os.path.join(sdir, f), encoding="utf-8").read().split("\n")[:2]
            except Exception:
                head = []
            file_title = None
            if (len(head) == 2 and head[0].strip() and head[1].strip() == ""
                    and len(head[0].split()) <= 12 and not head[0].strip().endswith(("\u0964", ".", "!", "?"))):
                file_title = head[0].strip()
            title = file_title or prev_titles.get(n)
            episodes.append({
                "number": n,
                "title": title or f"{name} - Episode {n}",
                "text_url": f"{BASE}/{sid}/{f}",
                "audio_url": audio_url,
                "duration_sec": duration,
                "date": TODAY,
            })
            extra += 1
    if extra:
        print(f"{sid}: merged {extra} text-file episodes not in the corpus")
    episodes.sort(key=lambda e: e["number"])
    titled = apply_titles(sid, episodes)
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
    print(f"{sid}: {len(episodes)} episodes, max {top}, audio {audio_count}, titles {titled}")
    if path.startswith("kahani-corpus-"):
        os.makedirs("_corpus", exist_ok=True)
        shutil.copyfile(path, os.path.join("_corpus", os.path.basename(path)))

with open(os.path.join(OUT, "series.json"), "w", encoding="utf-8") as fh:
    json.dump(index, fh, ensure_ascii=False, separators=(",", ":"))
with open(os.path.join(OUT, "corpus-status.json"), "w", encoding="utf-8") as fh:
    json.dump(status, fh, ensure_ascii=False, separators=(",", ":"))

print("version:", version)
print("total episodes:", sum(len(s["episodes"]) for s in index["series"]))
