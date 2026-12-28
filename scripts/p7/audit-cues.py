"""P7-A structural audio audit. Read-only: parses the P5 cue table, the asset
manifest and the design doc, then re-derives validateAudioCues' rules
independently and joins them with measured asset facts.

Evidence tool, not branch content: lives under gitignored .review/p7/.
Run: python -I .review/p7/audit-cues.py
"""
import json
import math
import re
import os
import sys
import glob
import hashlib

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, "src")
PUB = os.path.join(ROOT, "public", "audio", "p5")
MEAS = os.path.join(ROOT, ".review", "p7", "measurements")


def read(path):
    with open(path, encoding="utf-8") as fh:
        return fh.read()


def strip_comments(text):
    text = re.sub(r"/\*.*?\*/", "", text, flags=re.S)
    return re.sub(r"//[^\n]*", "", text)


def parse_scalars(ts, ctx):
    for name, val in re.findall(r"export const (\w+) = (-?\d+(?:\.\d+)?);", ts):
        ctx[name] = float(val) if "." in val else int(val)


def parse_objects(ts, ctx):
    for name, body in re.findall(r"export const (\w+) = \{(.*?)\} as const;", ts, re.S):
        obj = {}
        for key, val in re.findall(r"(\w+): (-?\d+(?:\.\d+)?)", body):
            obj[key] = float(val) if "." in val else int(val)
        ctx[name] = obj


def parse_scenes(ts, ctx):
    body = re.search(r"export const SCENES[^=]*= \[(.*?)\n\] as const;", ts, re.S).group(1)
    scenes = []
    for row in re.findall(r"\{(.*?)\}", body, re.S):
        obj = {}
        for key, val in re.findall(r'(\w+): "?([\w ]+)"?,', row):
            obj[key] = int(val) if val.strip().isdigit() else val.strip()
        scenes.append(obj)
    ctx["SCENES"] = scenes


def block(text, start_marker, end_marker):
    i = text.index(start_marker) + len(start_marker)
    j = text.index(end_marker, i)
    return text[i:j]


def parse_cues(audio_ts):
    body = block(audio_ts, "export const AUDIO_CUES: readonly AudioCue[] = [", "\n];")
    cues = []
    for cid, chunk in re.findall(r'\{\s*\n\s*id: "([^"]+)",(.*?)\n  \},', body, re.S):
        chunk = strip_comments(chunk)
        cue = {"id": cid}
        for key in ("file", "layer"):
            m = re.search(r'%s: "([^"]+)"' % key, chunk)
            cue[key] = m.group(1) if m else None
        for key in ("from", "durationInFrames"):
            m = re.search(r"%s: (.*?)(?:,\n|\s*$)" % key, chunk, re.S)
            cue[key] = m.group(1).strip() if m else None
        m = re.search(r"breaks: (.*?),\n\s*note:", chunk, re.S)
        raw = m.group(1).strip() if m else ""
        cue["breaks_raw"] = raw
        pairs = re.findall(r"\[\s*([^\],\[]+?)\s*,\s*([\d.]+)\s*\]", raw)
        cue["breaks"] = [(a.strip(), float(b)) for a, b in pairs]
        cue["const_vol"] = bool(re.match(r"constVol\(([\d.]+)\)", raw))
        cues.append(cue)
    return cues


class NS(dict):
    """Dict with attribute access so TS `OBJ.prop` expressions resolve."""

    def __getattr__(self, key):
        try:
            return self[key]
        except KeyError:
            raise AttributeError(key)


def as_ns(value):
    if isinstance(value, dict):
        return NS((k, as_ns(v)) for k, v in value.items())
    if isinstance(value, list):
        return [as_ns(v) for v in value]
    return value


def resolve(expr, ctx):
    # `from` is a Python keyword but a plain TS property name (SCENES[5].from).
    expr = re.sub(r"\.from\b", '["from"]', expr)
    return eval(expr, {"__builtins__": {}}, ctx)  # noqa: S307 - repo constants only


def main():
    timeline = read(os.path.join(SRC, "timeline.ts"))
    audio_ts = read(os.path.join(SRC, "audio.ts"))
    doc = read(os.path.join(ROOT, "production", "06-audio-design.md"))
    selected = json.load(open(os.path.join(PUB, "SELECTED.json"), encoding="utf-8"))

    ctx = {}
    parse_scalars(timeline, ctx)
    parse_objects(timeline, ctx)
    parse_scenes(timeline, ctx)
    ms_body = block(audio_ts, "export const MUSIC_STATES = {", "} as const;")
    ctx["MUSIC_STATES"] = {k: (int(v) if v.isdigit() else float(v))
                           for k, v in re.findall(r"(\w+): (-?\d+(?:\.\d+)?)", ms_body)}
    ctx["f"] = lambda ms: int(ms / 1000 * ctx["FPS"] + 0.5)  # JS Math.round semantics
    ctx["Math"] = NS({"round": lambda x: int(x + 0.5), "floor": lambda x: int(x // 1),
                      "ceil": lambda x: int(-(-x // 1)), "sin": math.sin, "cos": math.cos,
                      "PI": math.pi, "sqrt": math.sqrt, "min": min, "max": max, "abs": abs})
    for key in list(ctx):
        ctx[key] = as_ns(ctx[key])
    audio_consts = re.findall(r"^const (\w+) = ([^;]+);", strip_comments(audio_ts), re.M)
    unresolved = []
    for _ in range(4):  # dependency-ordered passes over the local const block
        pending = []
        for name, expr in audio_consts:
            expr = expr.strip()
            if name in ctx:
                continue
            if not re.fullmatch(r"[A-Za-z_0-9.\[\] +-]+", expr):
                continue  # arrow-function helpers (f, constVol) are not frame expressions
            try:
                ctx[name] = resolve(expr, ctx)
            except Exception:
                pending.append((name, expr))
        if not pending:
            break
        audio_consts = pending

    cues = []
    for c in parse_cues(audio_ts):
        try:
            frm = resolve(c["from"], ctx)
            dur = resolve(c["durationInFrames"], ctx)
        except Exception as exc:
            cues.append({**c, "error": str(exc)})
            continue
        if c["const_vol"]:
            breaks = [(0, float(re.match(r"constVol\(([\d.]+)\)", c["breaks_raw"]).group(1)))]
        else:
            breaks = [(resolve(a, ctx), b) for a, b in c["breaks"]]
        cues.append({**c, "from": frm, "durationInFrames": dur, "to": frm + dur,
                     "breaks_resolved": breaks, "error": None})

    sustain = re.findall(r'"(\w+)"',
                         block(audio_ts, "const SUSTAIN_LAYERS: readonly AudioLayer[] = [", "];"))

    errors = []
    for c in cues:
        if c.get("error"):
            errors.append("unresolved %s: %s" % (c["id"], c["error"]))
            continue
        if c["from"] < 0 or c["to"] > ctx["TOTAL_FRAMES"]:
            errors.append("out of bounds: %s" % c["id"])
        if c["durationInFrames"] <= 0:
            errors.append("no length: %s" % c["id"])
        xs = [x for x, _ in c["breaks_resolved"]]
        if any(x < 0 or x > c["durationInFrames"] for x in xs):
            errors.append("break out of range: %s" % c["id"])
        if any(xs[i] <= xs[i - 1] for i in range(1, len(xs))):
            errors.append("breaks not strictly increasing: %s" % c["id"])
        if c["layer"] in sustain:
            for o in cues:
                if o["id"] > c["id"] and o["layer"] == c["layer"] and not o.get("error"):
                    if c["from"] < o["to"] and o["from"] < c["to"]:
                        errors.append("sustain collision: %s / %s" % (c["id"], o["id"]))
        if c["layer"] == "pulse" and not c.get("error"):
            beat = ctx["BEAT"]
            if c["from"] < beat["from"] + beat["durationInFrames"] and c["to"] > beat["from"]:
                errors.append("pulse in protected beat: %s" % c["id"])

    hits = sorted(c["from"] for c in cues if not c.get("error") and c["id"].startswith("hit-"))
    want = [ctx.get("FLARE"), ctx.get("HARD_CUT"), ctx.get("SWITCH_ON")]
    if any(w is None for w in want):
        errors.append("could not resolve hit anchors: %s" % (want,))
    elif hits != want:
        errors.append("sub hits %s != %s" % (hits, want))
    pad = next((c for c in cues if c.get("layer") == "pad" and not c.get("error")), None)
    beat = ctx["BEAT"]
    if not pad or pad["from"] > beat["from"] or pad["to"] < beat["from"] + beat["durationInFrames"]:
        errors.append("pad does not carry the beat")
    sweep = next((c for c in cues if c.get("id") == "s4-band-sweep"), None)
    if not sweep or sweep["file"] != "audio/p5/airy-sweep-pan.wav":
        errors.append("s4-band-sweep not pinned to the panned asset")

    used = {}
    for c in cues:
        if c.get("file"):
            used.setdefault(c["file"].split("/")[-1], []).append(c["id"])
    on_disk = {os.path.basename(p) for p in glob.glob(os.path.join(PUB, "*"))}
    manifest = {a["file"] for a in selected["assets"]}

    hash_mismatch = []
    for a in selected["assets"]:
        path = os.path.join(PUB, a["file"])
        if os.path.exists(path):
            got = hashlib.sha256(open(path, "rb").read()).hexdigest()
            if got != a["sha256"]:
                hash_mismatch.append(a["file"])

    fmt_rows, tail_flags = [], []
    assets_json = json.load(open(os.path.join(MEAS, "02-assets.json"), encoding="utf-8"))
    by_asset = {}
    for r in assets_json["results"]:
        by_asset.setdefault(r["asset_id"], {})[r["kind"]] = (r.get("observation") or {}).get("data", {})
    dur_ms = {a["file"]: a["measuredDurationMs"] for a in selected["assets"]}
    loop_flag = {a["file"]: a.get("loop") for a in selected["assets"]}
    # Independently measured durations (media-analysis probe), not the manifest numbers.
    probed_ms = {}
    for fname in sorted(on_disk - {"SELECTED.json", "LICENSE-AUDIO"}):
        probe = ((by_asset.get("asset-" + fname.rsplit(".", 1)[0], {})
                  .get("media_probe") or {}).get("container") or {})
        if probe.get("duration"):
            probed_ms[fname] = round(probe["duration"] * 1000)

    overflow, tail_flags = [], []
    for c in cues:
        if c.get("error"):
            continue
        fname = c["file"].split("/")[-1]
        window_ms = c["durationInFrames"] / ctx["FPS"] * 1000
        src_ms = probed_ms.get(fname, dur_ms.get(fname, 0))
        if src_ms < window_ms - 1:
            overflow.append({"cue": c["id"], "file": fname, "cue_window_ms": round(window_ms),
                             "asset_ms": src_ms, "silent_remainder_ms": round(window_ms - src_ms),
                             "loop_declared": loop_flag.get(fname)})
        elif src_ms > window_ms + 1:
            tail_flags.append({"cue": c["id"], "file": fname, "cue_window_ms": round(window_ms),
                               "asset_ms": src_ms, "unused_tail_ms": round(src_ms - window_ms)})

    for fname in sorted(on_disk - {"SELECTED.json", "LICENSE-AUDIO"}):
        aid = "asset-" + fname.rsplit(".", 1)[0]
        m = by_asset.get(aid, {})
        probe = (m.get("media_probe") or {}).get("audio") or {}
        loud = m.get("loudness") or {}
        fmt_rows.append({
            "file": fname, "cue_count": len(used.get(fname, [])),
            "used_by": used.get(fname, []),
            "codec": probe.get("codec"), "sample_rate": probe.get("sample_rate"),
            "channels": probe.get("channels"), "sample_format": probe.get("sample_format"),
            "bitrate": probe.get("bitrate"),
            "integrated_lufs": loud.get("integrated_lufs"),
            "true_peak_dbtp": loud.get("true_peak_dbtp"),
            "loudness_range_lu": loud.get("loudness_range_lu"),
            "integrity": (m.get("integrity") or {}).get("status"),
            "in_manifest": fname in manifest,
            "asset_ms": dur_ms.get(fname),
        })

    doc_rows = []
    sheet = block(doc, "## 4. Cue sheet", "\n## 5")
    for line in sheet.splitlines():
        if not line.startswith("|"):
            continue
        cells = [c.strip() for c in line.strip("|").split("|")]
        if len(cells) < 3 or cells[0] in ("Cue", "") or set(cells[0]) <= {"-"}:
            continue
        doc_rows.append({"label": cells[0], "file": cells[1],
                         "frames": [int(x) for x in re.findall(r"\d+", cells[2])]})

    doc_match = {}
    for c in cues:
        if c.get("error"):
            continue
        base = c["file"].split("/")[-1]
        stem = base.rsplit(".", 1)[0]
        best, seen = "none", False
        for row in doc_rows:
            if stem not in row["file"] and base not in row["file"]:
                continue
            seen = True
            if c["from"] in row["frames"] and c["to"] in row["frames"]:
                best = "full"
                break
            if c["from"] in row["frames"] and best != "start":
                best = "start"
        doc_match[c["id"]] = best if seen else "file-not-in-doc"

    out = {
        "cue_count": len(cues),
        "distinct_assets_referenced": len(used),
        "assets_on_disk": len(on_disk - {"SELECTED.json", "LICENSE-AUDIO"}),
        "manifest_count_field": selected["count"],
        "manifest_assets": len(selected["assets"]),
        "sustain_layers": sustain,
        "resolved_constants": {k: ctx.get(k) for k in
                               ("FPS", "TOTAL_FRAMES", "FLARE", "HARD_CUT", "SWITCH_ON", "RESOLVE")},
        "unresolved_consts": unresolved,
        "validation_errors": errors,
        "orphans_committed_not_referenced": sorted(on_disk - set(used) - {"SELECTED.json",
                                                                          "LICENSE-AUDIO"}),
        "referenced_but_missing": sorted(set(used) - on_disk),
        "sha256_mismatches": hash_mismatch,
        "assets_multi_referenced": {f: ids for f, ids in sorted(used.items()) if len(ids) > 1},
        "cue_ids_absent_from_doc": [c["id"] for c in cues if c["id"] not in doc],
        "doc_sheet_rows": len(doc_rows),
        "doc_frame_match": doc_match,
        "doc_match_summary": {k: sum(1 for v in doc_match.values() if v == k)
                              for k in ("full", "start", "none", "file-not-in-doc")},
        "cue_window_overruns_asset": overflow,
        "tail_padding": tail_flags,
        "asset_table": fmt_rows,
        "cues": [{k: c.get(k) for k in ("id", "file", "layer", "from", "durationInFrames", "to",
                                        "breaks_resolved")} for c in cues],
    }
    with open(os.path.join(MEAS, "03-cue-audit.json"), "w", encoding="utf-8") as fh:
        json.dump(out, fh, indent=1)

    print("cues parsed: %d | distinct assets: %d | disk: %d | manifest: %d/%d" % (
        out["cue_count"], out["distinct_assets_referenced"], out["assets_on_disk"],
        out["manifest_count_field"], out["manifest_assets"]))
    print("validation errors: %d %s" % (len(errors), errors if errors else ""))
    print("sha256 mismatches: %d %s" % (len(hash_mismatch), hash_mismatch))
    print("orphans: %s | missing: %s" % (out["orphans_committed_not_referenced"],
                                         out["referenced_but_missing"]))
    print("doc sheet rows: %d | frame match: %s" % (out["doc_sheet_rows"],
                                                    out["doc_match_summary"]))
    print("  cues with no matching doc frames: %s" %
          [k for k, v in doc_match.items() if v in ("none", "file-not-in-doc")])
    print("unresolved consts: %s" % unresolved)
    print("cue window past asset end: %d" % len(overflow))
    for t in sorted(overflow, key=lambda x: -x["silent_remainder_ms"])[:8]:
        print("   ", t)
    print("multi-referenced assets: %s" % out["assets_multi_referenced"])
    print("unused-tail flags: %d" % len(tail_flags))
    for t in sorted(tail_flags, key=lambda x: -x["unused_tail_ms"])[:8]:
        print("   ", t)
    print("rate/codec combos: %s" % sorted({(r["sample_rate"], r["codec"]) for r in fmt_rows}))
    print("formats: %s" % sorted({r["sample_format"] for r in fmt_rows}))
    print("channel layouts: %s" % sorted({(r["channels"],) for r in fmt_rows}))
    print("integrity non-PASS: %s" % [r["file"] for r in fmt_rows if r["integrity"] != "PASS"])
    print("not in manifest: %s" % [r["file"] for r in fmt_rows if not r["in_manifest"]])
    print("highest true peaks:")
    for w in sorted(fmt_rows, key=lambda r: -(r["true_peak_dbtp"] if r["true_peak_dbtp"] is not None else -99))[:6]:
        print("    %-32s TP %6.2f  I %6.2f  %s@%s ch%s" % (
            w["file"], w["true_peak_dbtp"], w["integrated_lufs"], w["codec"],
            w["sample_rate"], w["channels"]))
    print("assets at TP >= -0.1 dBTP: %s" % [r["file"] for r in fmt_rows
                                             if (r["true_peak_dbtp"] or -99) >= -0.1])


if __name__ == "__main__":
    main()
