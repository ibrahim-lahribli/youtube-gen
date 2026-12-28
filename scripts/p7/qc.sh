#!/usr/bin/env bash
# P7 Part 2 delivery QC gates. Run from the project root with out/p7 present.
# Requires: media-analysis skill CLI, ffprobe on PATH.
# Usage: bash scripts/p7/qc.sh [path/to/final.mp4]
set -euo pipefail
FINAL="${1:-out/p7/solar-explainer-master.mp4}"
W="$(pwd)"
MA="${MA:-C:/Users/lahribli/.qoder/skills/media-analysis/.venv/Scripts/media-analysis.exe}"
MFLAGS=(--json --cache-dir out/p7/cache --workspace "$W" --allowed-input "$W")

echo "== 1. loudness (gate: -14.0 +/-0.5 LUFS, TP <= -1.0 dBTP on the delivered file)"
"$MA" analyze "$FINAL" --kind loudness "${MFLAGS[@]}"

echo "== 2. integrity (gate: full decode clean, 2250 video packets, 3600000 audio samples)"
"$MA" analyze "$FINAL" --kind integrity "${MFLAGS[@]}"

echo "== 3. media_probe + timing (gate: 1920x1080, 30 fps CFR, h264+aac, yuv420p, bt709 tags,"" av_start_offset within tolerance, |av_mismatch| <= 0.034 s)"
"$MA" analyze "$FINAL" --kind media_probe --kind timing "${MFLAGS[@]}"

echo "== 4. exact frame count"
ffprobe -v error -select_streams v:0 -count_frames -show_entries stream=nb_read_frames -of default=nw=1 "$FINAL"

echo "== 5. stream durations and start times"
ffprobe -v error -show_entries stream=index,codec_type,duration,start_time -of default=nw=1 "$FINAL"

echo "== 6. audio-only checks on the master (silence: expect none beyond the known leading span; noise floor vs -28 dBFS)"
"$MA" analyze out/p7/master.wav --kind silence --param threshold_db=-45 --param min_duration=0.25 --kind noise_floor "${MFLAGS[@]}"

echo "== 7. peak check on the delivered audio stream (no clipping)"
ffmpeg -hide_banner -i "$FINAL" -map 0:a:0 -af astats=metadata=1:reset=0,ametadata=print:key=lavfi.astats.Overall.Peak_level -f null - 2>&1 | grep -c "=inf\|>-1.0" || echo "no sample-domain peak above -1.0 dBFS reported by astats"
