#!/bin/bash
# Kullanım: birlestir.sh <bölümlerin klasörü> <ses.wav klasörü> <çıktı klasörü>
set -e; B=$1; S=$2; C=$3; mkdir -p "$C"; ls "$B"/p_*.mp4 | sort | sed "s/.*/file '&'/" > "$C/liste.txt"
ffmpeg -v error -y -i "$S/ses.wav" -af "volume=${KAZANC:-4}dB,aresample=192000,alimiter=limit=0.63:attack=2:release=60:level=false,aresample=48000" -c:a aac -b:a 224k "$C/ses.m4a"
V="-c:v libx264 -preset medium -profile:v high -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -g 120"
[ -f "$C/goruntu.mp4" ] || ffmpeg -v error -y -f concat -safe 0 -i "$C/liste.txt" $V -crf 21 -maxrate 14M -bufsize 20M -an "$C/goruntu.mp4"
ffmpeg -v error -y -i "$C/goruntu.mp4" -i "$C/ses.m4a" -c copy -shortest -movflags +faststart "$C/kulliye-tanitim.mp4"
