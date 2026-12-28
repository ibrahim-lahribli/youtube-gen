"""Sample-accurate group-delay measurement between two 16-bit PCM WAVs.

Compares an input and a processed copy on two independent estimators: the peak
sample index, and the running-energy onset (first 64-sample block whose energy
reaches 10 % of the loudest block). stdlib only, so the numbers do not come from
the same toolchain that produced the files: this is the check on the limiter's
look-ahead delay that media-analysis cannot express as an Observation.

Run: python -I .review/p7/delay-measure.py IN.wav OUT.wav
"""
import math
import struct
import sys
import wave

RATE = 48000
BLOCK = 64


def samples(path):
    with wave.open(path) as w:
        if w.getsampwidth() != 2:
            raise SystemExit("expected 16-bit PCM, got %d bytes/sample" % w.getsampwidth())
        raw = w.readframes(w.getnframes())
        chans, n = w.getnchannels(), w.getnframes()
        vals = struct.unpack("<%dh" % (len(raw) // 2), raw)
    return (vals if chans == 1 else vals[0::2]), n


def peak_index(data):
    best, idx = -1, 0
    for i, v in enumerate(data):
        a = -v if v < 0 else v
        if a > best:
            best, idx = a, i
    return idx, best


def energy_onset(data):
    """First block index whose squared energy reaches 10 % of the loudest block."""
    blocks = [sum(v * v for v in data[i:i + BLOCK]) for i in range(0, len(data) - BLOCK, BLOCK)]
    top = max(blocks)
    for i, e in enumerate(blocks):
        if e >= 0.1 * top:
            return i * BLOCK, top, i
    return None, top, None


def report(tag, path):
    data, n = samples(path)
    p, pv = peak_index(data)
    o, top, blk = energy_onset(data)
    print("%-7s frames %d  peak |%d| @ %d (%.6f s)  energy onset @ %d (%.6f s)"
          % (tag, n, pv, p, p / RATE, o, o / RATE))
    return p, o, pv


if __name__ == "__main__":
    a = report("input", sys.argv[1])
    b = report("output", sys.argv[2])
    print("peak shift: %+d samples = %+.3f ms" % (b[0] - a[0], (b[0] - a[0]) / RATE * 1000))
    print("onset shift: %+d samples = %+.3f ms" % (b[1] - a[1], (b[1] - a[1]) / RATE * 1000))
    if a[2] and b[2]:
        print("peak amplitude change: %+.2f dB" % (20 * math.log10(b[2] / a[2])))
    print("frame equivalents at 30 fps: peak %+.4f frames, onset %+.4f frames"
          % ((b[0] - a[0]) / RATE * 30, (b[1] - a[1]) / RATE * 30))
