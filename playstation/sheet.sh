#!/bin/bash
# sheet.sh izlaz.jpg kolone t1 t2 … : kontakt tabla
cd "$(dirname "$0")"; O=$1; C=$2; shift 2; rm -f frames/s*.jpg; node render.mjs still "$@" || exit 1
ls frames/s*.jpg >/dev/null; N=$#; ffmpeg -y -loglevel error -pattern_type glob -i 'frames/s*.jpg' -vf "scale=360:-1,tile=${C}x$(( (N+C-1)/C )):padding=8:color=0x303030" -frames:v 1 -update 1 "$O"
