"""Run one audio-production request in the disposable P7 pilot sandbox.

Plans first (`plan`, writes nothing), then executes (`run`), saving both full
response documents under pilot/logs/ so every number in the mastering report is
traceable to a tool document rather than to my summary.

Run from the pilot directory:
  python -I ../run-request.py requests/e1-normalize.json
"""
import json
import os
import subprocess
import sys

AP = r"C:\Users\lahribli\.qoder\skills\audio-production\.venv\Scripts\audio-production.exe"
FS = r"C:\Users\lahribli\.qoder\skills\ffmpeg-skill"
LOGS = "logs"


def call(kind, request_path):
    cmd = [AP, kind, request_path, "--json", "--ffmpeg-skill", FS]
    if kind == "run":
        cmd.append("--cleanup")
        cmd.append("keep")
    proc = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    name = os.path.splitext(os.path.basename(request_path))[0]
    out_path = os.path.join(LOGS, "%s.%s.json" % (name, kind))
    with open(out_path, "w", encoding="utf-8") as fh:
        fh.write(proc.stdout)
    if proc.stderr.strip():
        with open(os.path.join(LOGS, "%s.%s.err" % (name, kind)), "w", encoding="utf-8") as fh:
            fh.write(proc.stderr)
    try:
        doc = json.loads(proc.stdout)
    except json.JSONDecodeError:
        return None, proc.returncode, proc.stdout[:400] + proc.stderr[:400]
    return doc, proc.returncode, None


def brief(doc):
    lines = []
    for r in doc.get("results", []):
        art = r.get("artifact") or {}
        meas = r.get("measurements") or {}
        loud = meas.get("loudness") or meas.get("normalise") or meas.get("normalize") or {}
        lines.append("  %-12s %-14s %-10s dur %s sr %s ch %s  I %s TP %s LRA %s  sha %s" % (
            r.get("type"), r.get("status"), r.get("node_id"), art.get("duration"),
            art.get("sample_rate"), art.get("channels"),
            loud.get("integrated_lufs"), loud.get("true_peak_dbtp"),
            loud.get("loudness_range_lu"), str(art.get("sha256"))[:12]))
        if r.get("error"):
            lines.append("    error: %s" % json.dumps(r["error"])[:400])
        for w in r.get("warnings", []) or []:
            lines.append("    warn: %s" % json.dumps(w)[:200])
    for o in doc.get("outputs", []):
        lines.append("  out %-14s %-10s %s  %s" % (o.get("output_id"), o.get("status"),
                                                   o.get("path"), str((o.get("artifact") or {}).get("sha256"))[:12]))
    return lines


if __name__ == "__main__":
    req = sys.argv[1]
    os.makedirs(LOGS, exist_ok=True)
    plan, code, err = call("plan", req)
    if err or code != 0:
        print("PLAN failed exit=%s" % code)
        print(json.dumps(plan.get("error"), indent=1)[:900] if plan else err)
        if "--plan-only" in sys.argv:
            sys.exit(0)
    else:
        print("plan ok: %s" % json.dumps((plan or {}).get("plan", {}).get("steps", []))[:400])
    if "--plan-only" in sys.argv:
        sys.exit(0)
    doc, code, err = call("run", req)
    if doc is None:
        print("RUN unparseable exit=%s: %s" % (code, err))
        sys.exit(1)
    print("run exit=%s ok=%s status=%s" % (code, doc.get("ok"), doc.get("status")))
    if doc.get("error"):
        print("ERROR %s" % json.dumps(doc["error"], indent=1)[:1200])
    print("\n".join(brief(doc)))
    for w in doc.get("warnings", []) or []:
        print("  doc warn: %s" % json.dumps(w)[:300])
    if doc.get("loudness_sets"):
        print("  loudness_sets: %s" % json.dumps(doc["loudness_sets"])[:600])
