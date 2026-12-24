#!/bin/bash
# spaja segmente + zvuk → ../isporuka_minecraft
cd "$(dirname "$0")"; O=../isporuka_minecraft; mkdir -p $O/audio; set -e
C="-colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -pix_fmt yuv420p -r 60"
I="-y -loglevel error -f concat -i frames/a.txt"
ffmpeg $I -i audio/miks.wav -map 0:v -map 1:a -c:v libx264 -preset medium -crf 18 -maxrate 24M -bufsize 48M -profile:v high $C -c:a aac -b:a 320k -ar 48000 -t 57 -movflags +faststart $O/01_FINAL_bez_naratora.mp4 &
ffmpeg $I -i audio/miks.wav -map 0:v -map 1:a -c:v libx264 -preset fast -crf 11 -profile:v high $C -c:a pcm_s24le -ar 48000 -t 57 $O/02_MASTER_visoki_kvalitet.mov & wait
ffmpeg -y -loglevel error -i $O/01_FINAL_bez_naratora.mp4 -map 0:v -c copy -movflags +faststart $O/03_CIST_bez_zvuka.mp4
cp audio/0*.wav audio/miks.wav $O/audio/; cp frames/animatik.mp4 $O/08_animatik.mp4; cp frames/cover_tiktok.png $O/17_cover_tiktok.png; cp frames/cover_reels.png $O/18_cover_instagram_reels.png
