#!/bin/bash
# film/sklopi.sh : spaja kadrove, miks i titlove u finalne fajlove
set -e; cd "$(dirname "$0")/.."; DUR=59
for i in $(seq 0 $((DUR-1))); do printf "file 'a%03d.mkv'\n" $i; done > film/frames/lista.txt
node film/titlovi.mjs
# bez glasa: muzika i efekti na nivou za samostalno gledanje
ffmpeg -y -loglevel error -i audio/muzika.wav -i audio/efekti.wav -filter_complex "[0]volume=-1dB[a];[1]volume=2dB[b];[a][b]amix=2:normalize=0,alimiter=limit=0.8:level=0,loudnorm=I=-17:TP=-1.5:LRA=14,aresample=48000[m]" -map "[m]" -c:a pcm_s24le audio/miks.wav
B="-colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv"; V="-c:v libx264 -profile:v high -preset medium -crf 16 -maxrate 30M -bufsize 60M -g 60 -pix_fmt yuv420p $B -movflags +faststart"; A="-c:a aac -b:a 320k -ar 48000 -ac 2"
IN=""; for f in film/titl/[0-9]*.png; do IN="$IN -i $f"; done
ffmpeg -y -loglevel error -f concat -safe 0 -i film/frames/lista.txt -i audio/miks.wav -map 0:v -map 1:a -t $DUR $V $A 02_CHILIFY_Case006_Clean.mp4
N=$(ls film/titl/[0-9]*.png | wc -l)
ffmpeg -y -loglevel error -f concat -safe 0 -i film/frames/lista.txt $IN -i audio/miks.wav -filter_complex_script film/titl/filter.txt -map "[v]" -map $((N+1)):a -t $DUR $V $A 01_CHILIFY_Case006_Final.mp4
ls -la 0[12]*.mp4
