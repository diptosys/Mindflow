#!/bin/sh
# Usage: sh scripts/make-loop.sh <input audio file> <output .wav> [loop length in seconds, default 60]
# Makes a mono 22,050 Hz WAV that loops without a click: the last 3 seconds fade into the first 3.
# The input must be at least the loop length plus 3 seconds long.
set -e
IN="$1"
OUT="$2"
LEN="${3:-60}"
FADE=3
FMT="aformat=sample_rates=22050:channel_layouts=mono"
ffmpeg -loglevel error -y \
  -t "$FADE" -i "$IN" \
  -ss "$FADE" -t "$((LEN - FADE))" -i "$IN" \
  -ss "$LEN" -t "$FADE" -i "$IN" \
  -filter_complex "[0:a]${FMT}[head];[1:a]${FMT}[body];[2:a]${FMT}[tail];\
[tail][head]acrossfade=d=${FADE}:c1=tri:c2=tri[join];\
[body][join]concat=n=2:v=0:a=1,loudnorm=I=-23:TP=-2[out]" \
  -map "[out]" -ar 22050 -ac 1 -c:a pcm_s16le "$OUT"
echo "Made $OUT: $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT") seconds"
