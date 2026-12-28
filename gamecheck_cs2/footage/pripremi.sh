#!/bin/bash
# bash footage/pripremi.sh id snimak početak_u_snimku trajanje pozicija_u_videu [x 0–1] [OZNAKA] [podnaslov]
# npr. bash footage/pripremi.sh smoke footage/snimci/smoke.mp4 3.2 1.6 21.0 .5 "CS2 GAMEPLAY" "Mirage, decembar 2026."
# Snimak se samo izreže i umetne; ništa se ne mijenja u onome što se u njemu dešava. x bira koji dio 16:9 kadra ostaje u 9:16.
n(){ LC_ALL=C awk "BEGIN{printf \"%.3f\",$1}"; }
cd "$(dirname "$0")/.."; set -e; d=footage/frames/$1; rm -rf "$d"; mkdir -p $d
ffmpeg -y -loglevel error -ss $(n $3) -i "$2" -t $(n $4) -vf "fps=60,scale=-2:1920:flags=lanczos" -q:v 2 $d/%05d.jpg
python3 - "$@" <<'P'
import json,os,sys
id,_,_,d,a=sys.argv[1:6];x=float(sys.argv[6]) if len(sys.argv)>6 else .5;f='footage/frames/slots.json';L=[s for s in(json.load(open(f)) if os.path.exists(f) else []) if s['id']!=id]
L.append(dict(id=id,a=float(a),b=round(float(a)+float(d),3),fps=60,n=len(os.listdir('footage/frames/'+id)),x=x,tag=sys.argv[7] if len(sys.argv)>7 else '',sub=sys.argv[8] if len(sys.argv)>8 else ''));json.dump(sorted(L,key=lambda s:s['a']),open(f,'w'),indent=1,ensure_ascii=False)
s=float(a);print('sad pokreni: SEGS='+','.join(str(i) for i in range(int(s),int(s+float(d))+1) if i<58)+' node render.mjs && bash build.sh')
P
