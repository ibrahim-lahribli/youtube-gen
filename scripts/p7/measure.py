"""Batch media-analysis measurements for P7 pilot artifacts.

Writes one request document, runs `media-analysis run`, saves the full response,
and prints the numbers per (asset, kind). Reads are confined to the worktree by
--allowed-input; the cache makes re-measurement free.

Run from .review/p7/pilot:
  python -I ../measure.py e1=out/e1-normalize.wav --kinds loudness,integrity
"""
import json
import os
import subprocess
import sys

MA = r"C:\Users\lahribli\.qoder\skills\media-analysis\.venv\Scripts\media-analysis.exe"
HERE = os.path.abspath(os.path.join(os.path.dirname(__file__)))     # .review/p7
CACHE = os.path.join(HERE, "cache")
COLS = (("integrated_lufs", 14), ("true_peak_dbtp", 14), ("loudness_range_lu", 14),
        ("momentary_max_lufs", 16), ("short_term_max_lufs", 16), ("sample_peak_dbfs", 16),
        ("clipped_samples", 15), ("status", 10), ("duration", 10), ("entirely_silent", 15))


def build(ids, kinds):
    reqs = []
    for aid, path in ids:
        for kind in kinds:
            reqs.append({"asset_id": aid, "input": os.path.abspath(path), "kind": kind})
    return {"requests": reqs, "budget": {"max_total_seconds": 900}}


def main():
    args = sys.argv[1:]
    out = "measurements-live.json"
    kinds = ["loudness", "integrity"]
    if "--out" in args:
        i = args.index("--out")
        out = args[i + 1]
        del args[i:i + 2]
    if "--kinds" in args:
        i = args.index("--kinds")
        kinds = args[i + 1].split(",")
        del args[i:i + 2]
    ids = [(a, p) for a, p in (x.split("=", 1) for x in args)]
    req_path = out.replace(".json", "-request.json")
    doc_path = out if os.path.isabs(out) else os.path.join(HERE, out)
    req_path = req_path if os.path.isabs(req_path) else os.path.join(HERE, req_path)
    os.makedirs(os.path.dirname(doc_path), exist_ok=True)
    with open(req_path, "w", encoding="utf-8") as fh:
        json.dump(build(ids, kinds), fh, indent=1)
    proc = subprocess.run([MA, "run", req_path, "--json", "--cache-dir", CACHE,
                           "--workspace", HERE, "--allowed-input", HERE],
                          capture_output=True, text=True, encoding="utf-8", errors="replace")
    with open(doc_path, "w", encoding="utf-8") as fh:
        fh.write(proc.stdout)
    if proc.stderr.strip():
        with open(doc_path.replace(".json", ".err"), "w", encoding="utf-8") as fh:
            fh.write(proc.stderr)
    doc = json.loads(proc.stdout)
    print("exit=%s status=%s calls=%s seconds=%s" % (
        proc.returncode, doc.get("status"), (doc.get("usage") or {}).get("analyzer_calls"),
        (doc.get("usage") or {}).get("seconds")))
    for r in doc.get("results", []):
        data = (r.get("observation") or {}).get("data") or {}
        if r.get("status") != "ok":
            print("%-22s %-12s ERROR %s" % (r.get("asset_id"), r.get("kind"),
                                            json.dumps(r.get("error"))[:200]))
            continue
        picks = ", ".join("%s=%s" % (k, data[k]) for k, w in COLS if k in data)
        extra = ""
        if r["kind"] == "silence":
            extra = "segments=%s" % json.dumps(data.get("segments"))[:160]
        if r["kind"] == "noise_floor":
            extra = "noise_floor_dbfs=%s" % data.get("noise_floor_dbfs")
        if r["kind"] == "timing":
            extra = "av=%s tol=%s" % (data.get("audio_video_duration_difference"),
                                      data.get("within_tolerance"))
        print("%-22s %-12s %s %s" % (r.get("asset_id"), r.get("kind"), picks, extra))


if __name__ == "__main__":
    main()
