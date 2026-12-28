#!/bin/bash
# spaja segmente + zvuk + titlove → ../isporuka_gamecheck_cs2
#   bash build.sh                       pregled bez glasa
#   VO=audio/naracija.wav bash build.sh finalna verzija sa tvojim snimkom (glas se ne ubrzava i ne mijenja mu se boja; samo nivo)
cd "$(dirname "$0")"; O=../isporuka_gamecheck_cs2; mkdir -p $O; set -e
for i in $(seq -f %03g 0 57); do echo "file 'a$i.mp4'"; done > frames/a.txt
lufs(){ ffmpeg -hide_banner -nostats -i "$1" -af ebur128=framelog=quiet -f null - 2>&1 | grep -oP '^\s+I:\s+\K-?[0-9.]+'; }
norm(){ # $1 ulaz $2 izlaz: pojačanje do -14 LUFS + limiter ispod -1 dBTP
  g=$(python3 -c "print(round(-14-($(lufs $1)),2))"); for k in 1 2 3; do ffmpeg -y -loglevel error -i $1 -af "volume=${g}dB,aresample=192000,alimiter=limit=0.76:attack=4:release=90:level=disabled,aresample=48000" -c:a pcm_s24le $2; g=$(python3 -c "print(round($g+(-14-($(lufs $2))),2))"); done; echo "$2 $(lufs $2) LUFS"; }
norm audio/miks_bez_glasa.wav frames/bez_glasa.wav
if [ -n "$VO" ]; then
  VG=$(python3 -c "print(round(-17-($(lufs $VO)),2))")
  ffmpeg -y -loglevel error -i $VO -i audio/01_muzika.wav -i audio/02_efekti.wav -i audio/03_ambijent.wav -filter_complex "[0:a]aresample=48000,highpass=f=75,volume=${VG}dB,aformat=channel_layouts=stereo,apad=whole_dur=58,asplit=3[v][k1][k2];[1:a][k1]sidechaincompress=threshold=0.02:ratio=6:attack=25:release=320[m];[2:a][k2]sidechaincompress=threshold=0.03:ratio=2.5:attack=10:release=220[s];[v][m][s][3:a]amix=inputs=4:normalize=0:duration=longest,atrim=0:58" -c:a pcm_s24le frames/glas_miks.wav
  norm frames/glas_miks.wav frames/sa_glasom.wav; A=frames/sa_glasom.wav; F=01_CHILIFY_GameCheck_CS2_Final.mp4
else A=frames/bez_glasa.wav; F=01_CHILIFY_GameCheck_CS2_PREGLED_bez_glasa.mp4; fi
C="-c:v libx264 -preset medium -crf 18 -maxrate 24M -bufsize 48M -profile:v high -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -pix_fmt yuv420p -r 60 -c:a aac -b:a 320k -ar 48000 -t 58 -movflags +faststart"
ffmpeg -y -loglevel error -f concat -i frames/a.txt -i frames/caps.mov -i $A -filter_complex "[0:v][1:v]overlay=0:1355:format=auto,format=yuv420p[v]" -map "[v]" -map 2:a $C $O/${T:-$F} &
[ -n "$T" ] || ffmpeg -y -loglevel error -f concat -i frames/a.txt -i $A -map 0:v -map 1:a $C $O/02_CHILIFY_GameCheck_CS2_Clean.mp4 & wait; ls -la $O/*.mp4
