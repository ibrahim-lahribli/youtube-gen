"""Frame-exact loudness contrast across the film's authored landmarks.

Measures RMS and peak dBFS inside fixed frame windows of 48 kHz / 16-bit PCM, so
the *differences between windows* -- the mix's dynamic story -- can be compared
between the pre-master and every pilot candidate. Same estimator for every file,
stdlib only, independent of the toolchain that wrote the files.

RMS dBFS is not LUFS: it is K-weighting-free and gate-free, which is exactly why
short windows (0.6 s) stay comparable where R128 integrated would be unstable.

Run: python -I .review/p7/window-rms.py A.wav B.wav ...
"""
import math
import os
import struct
import sys
import wave

RATE = 48000
SPF = RATE // 30            # 1600 samples per frame at 30 fps
WINDOWS = (                 # (label, from_frame, to_frame, what it proves)
    ("open S1", 0, 210, "sparse opening ambience"),
    ("pre-cut", 1320, 1350, "fullest music before the hinge"),
    ("post-cut", 1350, 1410, "the 45.0 s drop-out must stay down"),
    ("DC peak", 1050, 1350, "hum + pulse at their fullest"),
    ("beat", 2031, 2076, "protected narration-free beat"),
    ("closing", 2232, 2250, "fade to ink must reach the floor"),
)


def dbfs(value):
    return 20 * math.log10(value)


def windows(path):
    with wave.open(path) as w:
        if w.getframerate() != RATE or w.getsampwidth() != 2:
            raise SystemExit("%s: expected 48 kHz 16-bit, got %d Hz / %d bytes"
                             % (path, w.getframerate(), w.getsampwidth()))
        chans, n = w.getnchannels(), w.getnframes()
        raw = w.readframes(n)
    vals = struct.unpack("<%dh" % (len(raw) // 2), raw)
    pairs = list(zip(vals[0::chans], vals[1::chans])) if chans == 2 else [(v, v) for v in vals]
    out = []
    for label, a, b, why in WINDOWS:
        lo, hi = a * SPF, min(b * SPF, len(pairs))
        ssum = 0
        peak = 0
        for l, r in pairs[lo:hi]:
            ssum += l * l + r * r
            peak = max(peak, abs(l), abs(r))
        count = (hi - lo) * 2
        rms = (ssum / count) ** 0.5 if count else 0.0
        out.append((label, hi - lo,
                    dbfs(rms / 32768.0) if rms else -120.0,
                    dbfs(peak / 32768.0) if peak else -120.0,
                    why))
    return out


if __name__ == "__main__":
    files = sys.argv[1:]
    rows = {os.path.basename(f): windows(f) for f in files}
    labels = [w[0] for w in WINDOWS]
    print("%-14s %s" % ("file", "".join("%18s" % l for l in labels)))
    for name, data in rows.items():
        print("%-14s %s" % (name, "".join("%9.2f/%6.2f" % (r[2], r[3]) for r in data)))
    print("window sample counts @48 kHz: " + ", ".join(
        "%s=%d" % (l, r[1]) for l, r in zip(labels, rows[os.path.basename(files[0])])))
    base = rows[os.path.basename(files[0])]
    print("\ncontrast vs %s (RMS dB difference, + = louder after processing):" % os.path.basename(files[0]))
    for name, data in list(rows.items())[1:]:
        print("  %-22s %s" % (name, "".join("%9.2f" % (r[2] - b[2]) for r, b in zip(data, base))))
    print("\ndynamic span (RMS of 'pre-cut' minus RMS of 'post-cut'; bigger = the hinge hits harder):")
    for name, data in rows.items():
        pre = next(r for r in data if r[0] == "pre-cut")[2]
        post = next(r for r in data if r[0] == "post-cut")[2]
        open_ = next(r for r in data if r[0] == "open S1")[2]
        close = next(r for r in data if r[0] == "closing")[2]
        print("  %-22s hinge %5.2f dB   open->close %5.2f dB" % (name, pre - post, open_ - close))
