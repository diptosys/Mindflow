#!/bin/sh
# Usage: sh scripts/make-brown-noise.sh <output .wav>
# Makes the Brown noise loop: 63 seconds of brown noise from FFmpeg's noise generator (a fixed seed, so it comes out
# the same every time), gently low-passed so it stays soft, then looped and levelled like the recorded sounds.
set -e
OUT="$1"
SRC="${OUT%.wav}.source.tmp.wav"
trap 'rm -f "$SRC"' EXIT
ffmpeg -loglevel error -y -f lavfi -i "anoisesrc=color=brown:seed=4242:duration=63:sample_rate=22050:amplitude=0.5" \
  -af "lowpass=f=1200" -ac 1 -c:a pcm_s16le "$SRC"
sh "$(dirname "$0")/make-loop.sh" "$SRC" "$OUT"
