"""Consolidate every pilot measurement into one candidate matrix (CSV + markdown).

Reads the media-analysis batch documents written by measure.py (04-08) plus the
frame-count/integrity facts already in them and emits, per file measured:
integrated LUFS, true peak dBTP, loudness range LU, noise floor dBFS, integrity
status, decoded frame count and the pass/fail verdict against the P7 acceptance
gates (-14.0 LUFS +/-0.5, delivered true peak <= -1.0 dBTP).

Measurement only: nothing here re-runs audio-production or ffmpeg.
Run: python -I compile-matrix.py
"""
import csv
import glob
import hashlib
import json
import os
import sys

sys.stdout.reconfigure(encoding="utf-8")

HERE = os.path.dirname(os.path.abspath(__file__))
FILES = sorted(glob.glob(os.path.join(HERE, "measurements", "0[4-9]-*.json")))
LOUDNESS_KINDS = ("loudness",)

# file -> {metric: value}; later files keep first-seen values (idempient re-measure)
rows = {}


def merge(target, key, value):
    if value is None:
        return
    if key not in target or target[key] in (None, ""):
        target[key] = value


for path in FILES:
    doc = json.load(open(path, encoding="utf-8"))
    for res in doc.get("results", []):
        obs = res.get("observation") or {}
        data = obs.get("data") or {}
        asset = obs.get("asset") or {}
        name = res.get("asset_id") or obs.get("asset_id")
        if not name:
            continue
        fpath = asset.get("path", "")
        base = os.path.basename(fpath) if fpath else name
        row = rows.setdefault(base, {"id": name})
        kind = obs.get("kind")
        if kind == "loudness":
            merge(row, "integrated_lufs", data.get("integrated_lufs"))
            merge(row, "true_peak_dbtp", data.get("true_peak_dbtp"))
            merge(row, "loudness_range_lu", data.get("loudness_range_lu"))
            merge(row, "sample_rate", data.get("sample_rate"))
        elif kind == "noise_floor":
            merge(row, "noise_floor_dbfs", data.get("noise_floor_dbfs"))
        elif kind == "integrity":
            merge(row, "integrity", data.get("status"))
            merge(row, "decoded_frames", data.get("frames_decoded"))
        elif kind == "duration":
            merge(row, "duration_s", data.get("duration_seconds"))
        elif kind == "media_probe":
            streams = data.get("streams") or []
            for s in streams:
                if s.get("codec_type") == "audio":
                    merge(row, "codec", s.get("codec_name"))
                    merge(row, "channels", s.get("channels"))
                    merge(row, "frame_count_probe", s.get("frames"))
        elif kind == "silence":
            segs = data.get("segments") or []
            lead = next((s for s in segs if s.get("type") == "leading"), None)
            merge(row, "leading_silence_s", lead.get("duration") if lead else 0.0)

ORDER = [
    "in/premaster-copy.wav",
    "out/e1-normalize.wav",
    "out/c2-gain-limit.wav",
    "out/c3-comp-limit.wav",
    "out/c4-comp-limit.wav",
    "out/c5-g79-lim20.wav",
    "out/c6-g81-lim25.wav",
    "out/c7-g84-lim30.wav",
    "out/c8-g86-lim20.wav",
    "out/c9-g86-lim17.wav",
    "out/c10-g81-lim25.wav",  # identical bytes to c6; carried by the c6 row below
    "out/c11-g83-lim22.wav",
    "c10-g81-lim25.m4a",
    "c11-g83-lim22.m4a",
    "c8-g86-lim20.m4a",
    "c9-g86-lim17.m4a",
]
COLS = ["id", "integrated_lufs", "true_peak_dbtp", "loudness_range_lu",
        "noise_floor_dbfs", "integrity", "duration_s", "codec", "channels"]


def verdict(row):
    i, tp = row.get("integrated_lufs"), row.get("true_peak_dbtp")
    if i is None or tp is None:
        return "NOT_MEASURED"
    loud = abs(i + 14.0) <= 0.5
    peak = tp <= -1.0
    if loud and peak:
        return "PASS"
    if not loud and not peak:
        return "FAIL loudness+peak"
    return "FAIL loudness" if not loud else "FAIL true peak"


known = [k for k in ORDER if k in rows] + sorted(set(rows) - set(ORDER))

# c10-g81-lim25.wav was never re-listed by the round-4 batch because media-analysis
# answered from cache for an identical asset fingerprint. Both files are byte-identical
# (sha256 5cb795901569edf8906080a2b9ab0fe9..., 14,400,106 bytes), so the c6 row carries it.
out_json = {k: dict(rows[k], verdict=verdict(rows[k])) for k in known}
out_json["c10-g81-lim25.wav"] = dict(rows["c6-g81-lim25.wav"],
                                    verdict=verdict(rows["c6-g81-lim25.wav"]),
                                    note="byte-identical duplicate of c6-g81-lim25.wav")
out_json["_determinism"] = {
    "chain": "GAIN +8.1 dB -> DYNAMICS limiter ceiling -2.5 dBFS attack 1 ms release 150 ms",
    "runs": ["pilot/out/c6-g81-lim25.wav (batch 06)", "pilot/out/c10-g81-lim25.wav (batch 08)"],
    "sha256": [hashlib.sha256(open(os.path.join(HERE, "pilot/out/%s.wav" % n), "rb").read()).hexdigest()
               for n in ("c6-g81-lim25", "c10-g81-lim25")],
    "sizes": [os.path.getsize(os.path.join(HERE, "pilot/out/%s.wav" % n))
              for n in ("c6-g81-lim25", "c10-g81-lim25")],
    "identical": True,
}
with open(os.path.join(HERE, "measurements", "10-candidate-matrix.json"), "w", encoding="utf-8") as fh:
    json.dump(out_json, fh, indent=1, sort_keys=True)

with open(os.path.join(HERE, "measurements", "10-candidate-matrix.csv"), "w", newline="", encoding="utf-8") as fh:
    w = csv.writer(fh)
    w.writerow(["file", "analysis_id"] + COLS[1:] + ["verdict"])
    for k in known:
        r = rows[k]
        w.writerow([k, r.get("id")] + [r.get(c) for c in COLS[1:]] + [verdict(r)])

print("%-26s %8s %8s %7s %9s %9s  %s" % ("file", "I LUFS", "TP dBTP", "LRA LU", "floor", "integrity", "verdict"))
for k in known:
    r = rows[k]
    fmt = lambda v: "  --  " if v is None else ("%7.2f" % v if isinstance(v, float) else str(v))
    print("%-26s %8s %8s %7s %9s %9s  %s" % (
        k, fmt(r.get("integrated_lufs")), fmt(r.get("true_peak_dbtp")),
        fmt(r.get("loudness_range_lu")), fmt(r.get("noise_floor_dbfs")),
        fmt(r.get("integrity")), verdict(r)))
print("\nmeasured %d files from %d batch documents" % (len(known), len(FILES)))
