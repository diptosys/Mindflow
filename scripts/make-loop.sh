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
IN_DUR="$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")"
if ! awk -v d="$IN_DUR" -v n="$((LEN + FADE))" 'BEGIN { exit !(d >= n) }'; then
  echo "Error: $IN is $IN_DUR seconds long, but it needs at least $((LEN + FADE))." >&2
  exit 1
fi
# Decode to plain WAV first, so the cuts below land on exact samples.
# Cutting a compressed file directly can make a piece a few samples short, and then the crossfade comes out empty.
TMP="${OUT%.wav}.decoded.tmp.wav"
RAW="${OUT%.wav}.raw.tmp.wav"
trap 'rm -f "$TMP" "$RAW"' EXIT
ffmpeg -loglevel error -y -i "$IN" -ar 22050 -ac 1 -c:a pcm_s16le "$TMP"
ffmpeg -loglevel error -y \
  -t "$FADE" -i "$TMP" \
  -ss "$FADE" -t "$((LEN - FADE))" -i "$TMP" \
  -ss "$LEN" -t "$FADE" -i "$TMP" \
  -filter_complex "[0:a]${FMT}[head];[1:a]${FMT}[body];[2:a]${FMT}[tail];\
[tail][head]acrossfade=d=${FADE}:c1=tri:c2=tri[join];\
[body][join]concat=n=2:v=0:a=1[out]" \
  -map "[out]" -ar 22050 -ac 1 -c:a pcm_s16le "$RAW"
# Level the loop with one fixed gain: aim for -23 LUFS, but keep the true peak at or under -2 dB.
# A changing gain (loudnorm's dynamic mode) would leave the end louder or quieter than the start, which clicks where the loop wraps.
STATS="$(ffmpeg -hide_banner -nostats -i "$RAW" -af loudnorm=I=-23:TP=-2:print_format=json -f null - 2>&1)"
IN_I="$(printf '%s\n' "$STATS" | sed -n 's/.*"input_i" : "\([^"]*\)".*/\1/p')"
IN_TP="$(printf '%s\n' "$STATS" | sed -n 's/.*"input_tp" : "\([^"]*\)".*/\1/p')"
case "$IN_I$IN_TP" in
  ''|*inf*) echo "Error: could not measure the loudness of $IN (is it silent?)" >&2; exit 1 ;;
esac
GAIN="$(awk -v i="$IN_I" -v tp="$IN_TP" 'BEGIN { g = -23 - i; p = -2 - tp; if (p < g) g = p; printf "%.2f", g }')"
ffmpeg -loglevel error -y -i "$RAW" -af "volume=${GAIN}dB" -ar 22050 -ac 1 -c:a pcm_s16le "$OUT"
DUR="$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT")"
if ! awk -v d="$DUR" -v l="$LEN" 'BEGIN { exit !(d > l - 0.01 && d < l + 0.01) }'; then
  echo "Error: $OUT came out $DUR seconds long, not $LEN." >&2
  exit 1
fi
echo "Made $OUT: $DUR seconds"
