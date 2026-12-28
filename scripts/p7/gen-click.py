"""Diagnostic test signal for measuring processing-group delay.

Writes a 1.0 s / 48 kHz / 16-bit stereo WAV holding a single sample-accurate
impulse at a known index, so a downstream filter's group delay can be read off
the peak position. stdlib only; not project content and not a film asset.
"""
import math
import os
import struct
import sys
import wave

RATE = 48000
SECONDS = 1.0
IMPULSE = 4800          # 100.000 ms exactly
BURST_START = 9600      # 200.000 ms: abrupt onset edge for the look-ahead test
BURST_LEN = 960         # 20.000 ms of tone
AMPLITUDE = 30000       # -6.5 dBFS, well below 0 dBFS but loud enough to limit


def write(path, kind):
    n = int(RATE * SECONDS)
    frames = bytearray()
    for i in range(n):
        if kind == "impulse":
            val = AMPLITUDE if i == IMPULSE else 0
        elif kind == "burst":
            # 20 ms of 1 kHz at -6.5 dBFS with an abrupt (zero-crossing) onset:
            # a rising edge a look-ahead limiter would have to see coming
            t = (i - BURST_START) / RATE
            val = int(AMPLITUDE * math.sin(2 * math.pi * 1000 * t)) if BURST_START <= i < BURST_START + BURST_LEN else 0
        else:
            raise ValueError(kind)
        frames += struct.pack("<hh", val, val)
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(bytes(frames))
    return len(frames)


if __name__ == "__main__":
    out = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else ".")
    os.makedirs(out, exist_ok=True)
    for kind in ("impulse", "burst"):
        path = os.path.join(out, "click-%s.wav" % kind)
        size = write(path, kind)
        print("%s: %d bytes, impulse index %d (%.6f s), %d Hz stereo s16le"
              % (path, size + 44, IMPULSE, IMPULSE / RATE, RATE))
    with wave.open(os.path.join(out, "click-impulse.wav")) as w:
        raw = w.readframes(RATE)
        vals = struct.unpack("<%dh" % (len(raw) // 2), raw)
        left = vals[0::2]
        peak = max(range(len(left)), key=lambda i: abs(left[i]))
        print("verify click-impulse.wav: peak |%d| at index %d, %d frames, rate %d"
              % (left[peak], peak, len(left), w.getframerate()))
