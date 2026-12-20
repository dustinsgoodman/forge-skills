#!/usr/bin/env bash
# Renders slides into one silent mp4 with crossfades, then measures each slide's hold
# by matching every frame of the video's lossless master against the slide image.
#
# Usage: render-slides.sh <slides.tsv> <out.mp4>
# Each TSV line: <slide image or .html file><TAB><hold seconds>
# An .html slide is screenshotted at 1280x720 with headless Chrome first.
# Exit codes: 0 rendered and every hold matched, 1 bad input or missing tool,
# 2 rendered but a hold did not match its slide.
set -euo pipefail

FADE=0.5
FPS=30
W=1280
H=720
MARGIN_DB=0.5

[ $# -eq 2 ] || { echo "usage: $0 <slides.tsv> <out.mp4>" >&2; exit 1; }
list="$1"
out="$2"
for tool in ffmpeg ffprobe awk timeout; do
  command -v "$tool" >/dev/null || { echo "missing tool: $tool" >&2; exit 1; }
done

# Wrapper scripts named google-chrome can pin a shared profile and hang, so prefer the real binaries.
chrome=""
for c in "${CHROME:-}" $(ls "$HOME"/.cache/ms-playwright/chromium_headless_shell-*/*/chrome-headless-shell 2>/dev/null) \
  google-chrome-stable chromium chromium-browser google-chrome; do
  [ -n "$c" ] && command -v "$c" >/dev/null && { chrome="$c"; break; }
done

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

images=()
holds=()
while IFS=$'\t' read -r src hold; do
  [ -n "${src:-}" ] || continue
  [ -f "$src" ] || { echo "missing slide: $src" >&2; exit 1; }
  awk -v h="$hold" 'BEGIN { exit !(h + 0 > 0) }' || { echo "bad hold for $src: $hold" >&2; exit 1; }
  n=${#images[@]}
  png="$work/slide-$n.png"
  case "$src" in
    *.html)
      [ -n "$chrome" ] || { echo "an .html slide needs Chrome or Chromium" >&2; exit 1; }
      timeout 60 "$chrome" --headless --disable-gpu --no-sandbox --hide-scrollbars --user-data-dir="$work/profile" \
        --window-size="$W,$H" --screenshot="$png" "file://$(cd "$(dirname "$src")" && pwd)/$(basename "$src")" >/dev/null 2>&1
      ;;
    *)
      ffmpeg -v error -y -i "$src" -vf "scale=$W:$H:force_original_aspect_ratio=decrease,pad=$W:$H:(ow-iw)/2:(oh-ih)/2:white" "$png"
      ;;
  esac
  [ -s "$png" ] || { echo "could not render $src" >&2; exit 1; }
  images+=("$png")
  holds+=("$hold")
done < "$list"

count=${#images[@]}
[ "$count" -ge 1 ] || { echo "no slides in $list" >&2; exit 1; }

inputs=()
for i in "${!images[@]}"; do
  pad_in=$([ "$i" -gt 0 ] && echo "$FADE" || echo 0)
  pad_out=$([ "$i" -lt $((count - 1)) ] && echo "$FADE" || echo 0)
  len=$(awk -v h="${holds[$i]}" -v a="$pad_in" -v b="$pad_out" 'BEGIN { printf "%.3f", h + a + b }')
  inputs+=(-loop 1 -framerate "$FPS" -t "$len" -i "${images[$i]}")
done

filter=""
prev="[0:v]"
offset=0
for ((i = 1; i < count; i++)); do
  offset=$(awk -v o="$offset" -v h="${holds[$((i - 1))]}" -v f="$FADE" -v i="$i" 'BEGIN { printf "%.3f", o + h + (i > 1 ? f : 0) }')
  filter+="${prev}[$i:v]xfade=transition=fade:duration=$FADE:offset=$offset[v$i];"
  prev="[v$i]"
done
filter+="${prev}format=yuv420p,scale=$W:$H[out]"

# Holds are measured on a lossless master: x264 drifts on the last frames, which reads as a fade.
master="$work/master.mkv"
ffmpeg -v error -y "${inputs[@]}" -filter_complex "$filter" -map "[out]" -r "$FPS" -c:v ffv1 "$master"
ffmpeg -v error -y -i "$master" -c:v libx264 -crf 18 -pix_fmt yuv420p -movflags +faststart "$out"
count_frames() { ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 "$1"; }
if [ "$(count_frames "$master")" != "$(count_frames "$out")" ]; then
  echo "the mp4 and its master have different frame counts" >&2
  exit 2
fi

# A frame shows the slide fully when it scores within MARGIN_DB of the slide's best frame.
# Fade frames fall below that even on near-white slides. The measured hold is the run of such
# frames around the middle of the slide's planned hold, so a repeated slide elsewhere is not counted.
printf 'slide\twanted_s\tmeasured_s\tresult\n'
status=0
start=0
for i in "${!images[@]}"; do
  [ "$i" -gt 0 ] && start=$(awk -v s="$start" -v h="${holds[$((i - 1))]}" -v f="$FADE" 'BEGIN { printf "%.3f", s + h + f }')
  mid=$(awk -v s="$start" -v h="${holds[$i]}" -v f="$FPS" 'BEGIN { printf "%d", (s + h / 2) * f + 1 }')
  frames=$(ffmpeg -v error -i "$master" -loop 1 -i "${images[$i]}" \
    -lavfi "[0:v]scale=$W:$H,format=yuv420p[a];[1:v]scale=$W:$H,format=yuv420p[b];[a][b]psnr=stats_file=-:shortest=1" -f null - 2>/dev/null |
    awk -F'psnr_avg:' -v m="$MARGIN_DB" -v mid="$mid" 'NF > 1 { split($2, p, " "); n++; s[n] = (p[1] == "inf") ? 99 : p[1] + 0; if (s[n] > best) best = s[n] }
      END { if (!(mid in s) || s[mid] < best - m) { print 0; exit }
        a = mid; while (a > 1 && s[a - 1] >= best - m) a--
        b = mid; while (b < n && s[b + 1] >= best - m) b++
        print b - a + 1 }')
  measured=$(awk -v c="$frames" -v f="$FPS" 'BEGIN { printf "%.2f", c / f }')
  ok=$(awk -v w="${holds[$i]}" -v g="$measured" -v f="$FPS" 'BEGIN { d = g - w; if (d < 0) d = -d; print (d <= 2 / f) ? "match" : "MISMATCH" }')
  [ "$ok" = match ] || status=2
  printf '%s\t%s\t%s\t%s\n' "$((i + 1))" "${holds[$i]}" "$measured" "$ok"
done
exit "$status"
