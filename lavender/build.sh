#!/bin/bash
# spaja segmente iz frames/ i zvuk u finalne fajlove (poslije: node render.mjs i python3 audio/synth.py)
set -e; cd "$(dirname "$0")"; O=../isporuka_lavender; mkdir -p $O
C="-color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart"
ffmpeg -y -loglevel error -f concat -safe 0 -i frames/a.txt -an -c:v libx264 -profile:v high -preset medium -crf 17 -maxrate 12M -bufsize 24M -pix_fmt yuv420p -g 60 -r 60 $C $O/CHILIFY_LavenderTown_Clean.mp4
ffmpeg -y -loglevel error -i $O/CHILIFY_LavenderTown_Clean.mp4 -i audio/Sound_Design.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -ar 48000 -ac 2 -t 58 -movflags +faststart $O/CHILIFY_LavenderTown_Final.mp4
cp audio/Sound_Design.wav $O/; cp frames/cover_tiktok.png $O/Thumbnail.png
