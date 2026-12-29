#!/bin/bash
# slots.sh ime početak kraj snimak.mp4 [od_sekunde]  → odobreni snimak zauzima cijeli kadar u tom vremenu (natpisi ostaju preko njega)
# npr. ./slots.sh survival 40 41.3 ~/snimci/survival.mp4 12.5
cd "$(dirname "$0")"; set -e; n=$1; mkdir -p slots/_$n; rm -f slots/_$n/*.jpg
d=$(python3 -c "print($3-$2)"); ffmpeg -y -loglevel error -ss ${5:-0} -t $d -i "$4" -vf "fps=60,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920" -q:v 2 slots/_$n/%05d.jpg
python3 - "$n" "$2" "$3" "$(ls slots/_$n | wc -l)" <<'P'
import json,sys;n,a,b,c=sys.argv[1:];j=json.load(open('slots/slots.json'));j[n]=dict(a=float(a),b=float(b),n=int(c));json.dump(j,open('slots/slots.json','w'),indent=1);print(j)
P
[ "$(tr -d " \n" < sync.json)" = "{}" ] && X="SEGS=$(python3 -c "import math;print(','.join(map(str,range(int($2),math.ceil($3)))))") " || X=""
echo "Zatim: ${X}node render.mjs && ./build.sh"
