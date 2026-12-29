#!/bin/bash
# Spaja kadrove, zvuk i titlove → ../isporuka_herobrine. Ako postoji glas.wav, pravi i verziju sa glasom (muzika se sama stišava).
cd "$(dirname "$0")"; O=../isporuka_herobrine; mkdir -p $O/audio $O/docs; set -e
C="-c:v libx264 -preset medium -crf 18 -maxrate 24M -bufsize 48M -profile:v high -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -pix_fmt yuv420p -r 60"
A="-c:a aac -b:a 320k -ar 48000 -movflags +faststart"
NG="volume=${GAIN:-6.2}dB,aresample=192000,alimiter=limit=0.80:attack=4:release=90:level=disabled,aresample=48000"
ffmpeg -y -loglevel error -i audio/miks_sirovo.wav -af "$NG" -c:a pcm_s24le frames/miks.wav
[ -f frames/cap/blank.png ] || python3 -c "from PIL import Image;Image.new('RGBA',(1080,1920)).save('frames/cap/blank.png')"
node titlovi.mjs frames/cap/caps.json frames/cap/list.txt; node titlovi.mjs
I="-y -loglevel error -f concat -i frames/a.txt"; ST="-f concat -safe 0 -i frames/cap/list.txt"
FC="[1:v]format=rgba,fps=60[c];[0:v][c]overlay=0:0:format=auto:eof_action=pass,format=yuv420p[v]"
ffmpeg $I -i frames/miks.wav -map 0:v -map 1:a $C $A -shortest $O/02_bez_naracije_BEZ_TITLOVA.mp4 &
ffmpeg $I $ST -i frames/miks.wav -filter_complex "$FC" -map "[v]" -map 2:a $C $A -shortest $O/01_FINAL_sa_titlovima_bez_naracije.mp4 & wait
if [ -f glas.wav ]; then
  ffmpeg -y -loglevel error -i audio/miks_sirovo.wav -i glas.wav -filter_complex "[1:a]aresample=48000,pan=stereo|c0=c0|c1=c0,highpass=f=75,loudnorm=I=-16:TP=-2,aresample=48000,apad,asplit[g][k];[0:a][k]sidechaincompress=threshold=0.03:ratio=5:attack=15:release=260[m];[m][g]amix=inputs=2:normalize=0,alimiter=limit=0.84:level=disabled[o]" -map "[o]" -ar 48000 -c:a pcm_s24le -t $(ffprobe -v error -show_entries format=duration -of csv=p=0 audio/miks_sirovo.wav) frames/miks_glas.wav
  ffmpeg -y -loglevel error -i $O/01_FINAL_sa_titlovima_bez_naracije.mp4 -i frames/miks_glas.wav -map 0:v -map 1:a -c:v copy $A $O/00_FINAL_SA_GLASOM.mp4
fi
cp audio/0*.wav $O/audio/; cp frames/miks.wav $O/audio/05_miks_za_objavu.wav; convert frames/cover.png -font /usr/share/fonts/opentype/inter/Inter-Medium.otf -pointsize 22 -fill "#C9D0D6" -gravity southwest -annotate +80+235 "NOT AN OFFICIAL MINECRAFT SERVICE. NOT APPROVED BY\nOR ASSOCIATED WITH MOJANG OR MICROSOFT." $O/04_naslovna.png
