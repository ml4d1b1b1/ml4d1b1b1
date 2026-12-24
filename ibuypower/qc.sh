#!/bin/bash
# tehnička kontrola finalnih fajlova (paralelno)
cd "$(dirname "$0")/../isporuka_ibuypower"
for f in 01_FINAL_bez_naratora.mp4 02_MASTER_visoki_kvalitet.mov 03_CIST_bez_zvuka.mp4; do echo "== $f $(du -h $f|cut -f1)"; ffprobe -v error -count_packets -show_entries stream=codec_name,profile,width,height,field_order,r_frame_rate,avg_frame_rate,nb_read_packets,duration,sample_rate,channels,bit_rate,color_space -of compact=nk=0:p=0 $f; done
( ffmpeg -hide_banner -v error -i 01_FINAL_bez_naratora.mp4 -f null - 2>&1 | sed 's/^/DEKODIRANJE: /' ) &
( ffmpeg -hide_banner -i 01_FINAL_bez_naratora.mp4 -an -vf "scale=360:-1,freezedetect=n=0.0003:d=0.15,blackdetect=d=0.05:pix_th=0.03" -f null - 2>&1 | grep -E 'freeze_|black_start' | sed 's/^.*\] //' ; echo "zamrzavanje/crno: kraj" ) &
( ffmpeg -hide_banner -i 01_FINAL_bez_naratora.mp4 -vn -af ebur128=peak=true -f null - 2>&1 | tail -14 | grep -E 'I:|Peak:' ) &
( ffmpeg -hide_banner -i 01_FINAL_bez_naratora.mp4 -an -vf "scale=360:-1,mpdecimate=hi=64*2:lo=64*1:frac=0.02" -f null - 2>&1 | grep -oE 'frame= *[0-9]+' | tail -1 | sed 's/^/jedinstvenih kadrova: /' ) &
wait
