#!/bin/bash
# spaja segmente + zvuk u finalne MP4 fajlove
cd "$(dirname "$0")"; O=../isporuka; mkdir -p $O
for p in "a video_cist_bez_titlova" "b video_sa_PRIVREMENIM_titlovima"; do set -- $p
ffmpeg -y -loglevel error -f concat -i frames/$1.txt -i audio/miks.wav -map 0:v -map 1:a -c:v libx264 -preset medium -crf 17 -maxrate 24M -bufsize 48M -profile:v high -pix_fmt yuv420p -r 60 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 320k -ar 48000 -t 38 -movflags +faststart $O/$2.mp4 & done; wait
cp audio/muzika.wav audio/efekti.wav $O/; [ -f frames/cover.png ] && cp frames/cover.png $O/cover_1080x1920.png
