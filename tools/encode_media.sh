#!/usr/bin/env bash
# Encode showcase media into web-sized files under docs/assets/media/.
#
#   tools/encode_media.sh <input> <output-base>
#
#   GIF / MP4 / MOV  ->  <output-base>.mp4  (H.264, silent, <=960 px wide, faststart)
#                        <output-base>.jpg  (poster: the final frame, <=960 px)
#   PNG / JPG / WEBP ->  <output-base>.jpg  (<=1200 px, quality 82)
#
# Every output is stripped of metadata (EXIF, GPS, colour-profile junk).
# Requires ffmpeg and ImageMagick 7 (`magick`).
# Example:
#   tools/encode_media.sh content/research/inbox/fsi/1.gif docs/assets/media/research/fsi-1
set -euo pipefail

if [ $# -ne 2 ]; then
  sed -n '2,13p' "$0" | sed 's/^# \{0,1\}//'
  exit 1
fi

in="$1"
out="$2"
mkdir -p "$(dirname "$out")"
ext="$(printf '%s' "${in##*.}" | tr '[:upper:]' '[:lower:]')"

case "$ext" in
  gif|mp4|mov|webm)
    # Transparent GIF pixels are flattened onto white, then scaled to an even size.
    ffmpeg -loglevel error -y -i "$in" \
      -filter_complex "[0:v]format=rgba,split[a][b];[a]drawbox=c=white:t=fill[bg];[bg][b]overlay=format=auto,scale='trunc(min(960,iw)/2)*2':-2:flags=lanczos,format=yuv420p[v]" \
      -map "[v]" -an -c:v libx264 -preset slow -crf 26 -movflags +faststart \
      -map_metadata -1 "$out.mp4"
    # Poster = last frame of the coalesced animation (the converged design).
    if [ "$ext" = "gif" ]; then
      magick "$in" -coalesce -delete 0--2 -background white -flatten \
        -resize '960x960>' -strip -quality 82 "$out.jpg"
    else
      ffmpeg -loglevel error -y -sseof -0.1 -i "$in" -frames:v 1 \
        -vf "scale='min(960,iw)':-2" "$out.tmp.png"
      magick "$out.tmp.png" -strip -quality 82 "$out.jpg"
      rm -f "$out.tmp.png"
    fi
    printf '%s  ->  %s.mp4 (%s), %s.jpg (%s)\n' "$in" "$out" \
      "$(du -h "$out.mp4" | cut -f1)" "$out" "$(du -h "$out.jpg" | cut -f1)"
    ;;
  png|jpg|jpeg|webp|heic)
    magick "$in" -auto-orient -background white -flatten \
      -resize '1200x1200>' -strip -quality 82 "$out.jpg"
    printf '%s  ->  %s.jpg (%s)\n' "$in" "$out" "$(du -h "$out.jpg" | cut -f1)"
    ;;
  *)
    echo "!! unsupported file type: $in" >&2
    exit 1
    ;;
esac
