#!/bin/bash
# film/dodaj_glas.sh glas.wav izlaz.mp4 [pomak_u_sekundama] : dodaje snimljenu naraciju; muzika se sama povlaci ispod glasa
set -e; G="$1"; O="$2"; P=$(python3 -c "print(int(float('${3:-0}')*1000))"); cd "$(dirname "$0")/.."
ffmpeg -y -i 02_CHILIFY_Case006_Clean.mp4 -i "$G" -i audio/muzika.wav -i audio/efekti.wav -filter_complex "[1:a]aresample=48000,aformat=channel_layouts=stereo,adelay=$P:all=1,apad,asplit[g][k];[2]volume=-6dB[mu];[mu][k]sidechaincompress=threshold=0.03:ratio=5:attack=25:release=420[md];[3]volume=-3dB[fx];[g][md][fx]amix=3:normalize=0,atrim=0:59,loudnorm=I=-14:TP=-1.5,aresample=48000[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 320k -t 59 "$O"
