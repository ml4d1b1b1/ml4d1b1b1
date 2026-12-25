#!/bin/bash
# tehnička kontrola finalnih fajlova
cd "$(dirname "$0")/../isporuka_lavender"; F=CHILIFY_LavenderTown_Final.mp4
for f in $F CHILIFY_LavenderTown_Clean.mp4; do echo "== $f $(du -h $f|cut -f1)"; ffprobe -v error -count_packets -show_entries stream=codec_name,profile,width,height,r_frame_rate,nb_read_packets,duration,sample_rate,channels,bit_rate,pix_fmt,color_space -of compact=p=0 $f; done
( ffmpeg -hide_banner -v error -i $F -f null - 2>&1 | sed 's/^/DEKODIRANJE: /'; echo "dekodiranje: kraj" ) &
( ffmpeg -hide_banner -i $F -an -vf "scale=360:-1,freezedetect=n=0.0003:d=0.15,blackdetect=d=0.05:pix_th=0.03" -f null - 2>&1 | grep -E 'freeze_|black_start' | sed 's/^.*\] //'; echo "zamrzavanje/crno: kraj" ) &
( ffmpeg -hide_banner -i $F -vn -af ebur128=peak=true -f null - 2>&1 | tail -14 | grep -E 'I:|Peak:' ) &
( python3 - $F <<'P'
import subprocess,sys,numpy as np
w,h=108,192;b=subprocess.run(['ffmpeg','-loglevel','error','-i',sys.argv[1],'-an','-vf',f'scale={w}:{h}','-pix_fmt','gray','-f','rawvideo','-'],stdout=-1).stdout
a=np.frombuffer(b,np.uint8).reshape(-1,h,w).astype(float);d=np.abs(np.diff(a,axis=0)).mean((1,2));m=a.mean((1,2))
print('kadrova',len(a),'| petlja (zadnji→prvi):',round(np.abs(a[-1]-a[0]).mean(),2))
print('najveći skokovi:',[(round((i+1)/60,2),round(d[i],1)) for i in np.argsort(d)[::-1][:10]])
# bljeskovi: suprotne promjene prosječne svjetline >10% unutar 1 s (WCAG: najviše 3)
s=[];last=m[0];dr=0
for i,x in enumerate(m):
    if abs(x-last)>25.5:
        n=np.sign(x-last)
        if n!=dr:s.append(i);dr=n
        last=x
    elif dr and (x-last)*dr>0:last=x
print('promjena svjetline >10%:',[round(i/60,2) for i in s])
P
) &
wait
