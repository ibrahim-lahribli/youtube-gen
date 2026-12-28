#!/usr/bin/env bash
# P7 Part 2 final mux: video stream copied untouched from the pinned full render,
# audio replaced by the mastered WAV encoded to AAC 192k (the encode where the
# -2.0 dBTP PCM -> ~-1.2 dBTP delivered calibration applies).
# Run from the project root.
set -euo pipefail
IN_VIDEO="${1:-out/p7/render-with-scratch-audio.mp4}"
IN_AUDIO="${2:-out/p7/master.wav}"
OUT="${3:-out/p7/solar-explainer-master.mp4}"
ffmpeg -hide_banner -y -i "$IN_VIDEO" -i "$IN_AUDIO" \
  -map 0:v:0 -map 1:a:0 \
  -c:v copy -c:a aac -b:a 192k \
  -movflags +faststart \
  -metadata title="Solar Explainer - How Solar Power Works (P7 master)" \
  -metadata comment="1920x1080 30fps, H.264 High / AAC, -14 LUFS master, narration-free" \
  "$OUT"
ffprobe -v error -show_entries format=duration,size,bit_rate -of default=nw=1 "$OUT"
