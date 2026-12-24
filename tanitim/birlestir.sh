#!/bin/bash
# Kullanım: birlestir.sh <bölümlerin klasörü> <seslerin klasörü> <çıktı klasörü>
set -e; B=$1; S=$2; C=$3; mkdir -p "$C"; ls "$B"/p_*.mp4 | sort | sed "s/.*/file '&'/" > "$C/liste.txt"
for a in muzikli muziksiz; do ffmpeg -v error -y -i "$S/ses_$a.wav" -af "volume=$([ $a = muzikli ] && echo -1.5 || echo 4)dB,aresample=192000,alimiter=limit=0.63:attack=2:release=60:level=false,aresample=48000" -c:a aac -b:a 224k "$C/$a.m4a"; done
V="-c:v libx264 -preset medium -profile:v high -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -g 120"
[ -f "$C/goruntu.mp4" ] || ffmpeg -v error -y -f concat -safe 0 -i "$C/liste.txt" $V -crf 21 -maxrate 14M -bufsize 20M -an "$C/goruntu.mp4"
for a in muzikli muziksiz; do ffmpeg -v error -y -i "$C/goruntu.mp4" -i "$C/$a.m4a" -c copy -shortest -movflags +faststart "$C/kulliye-tanitim-$a.mp4"; done
