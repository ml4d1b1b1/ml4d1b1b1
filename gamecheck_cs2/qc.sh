#!/bin/bash
# tehnička kontrola svih MP4 fajlova u isporuci
cd "$(dirname "$0")/../isporuka_gamecheck_cs2"
for f in ${@:-*.mp4}; do ( r=$(
 ffprobe -v error -count_packets -show_entries stream=codec_name,profile,width,height,r_frame_rate,nb_read_packets,duration,sample_rate,channels,pix_fmt,color_space,color_primaries,color_transfer -of compact=p=0 $f
 ffmpeg -hide_banner -nostats -i $f -vf "scale=360:-1,freezedetect=n=0.0003:d=0.15,blackdetect=d=0.03:pix_th=0.05" -af ebur128=peak=true:framelog=quiet -f null - 2>&1 | grep -E 'freeze_(start|dur)|black_start|^\s+(I|Peak|LRA):|rror' | sed 's/^.*\] //'
 echo "jedinstvenih kadrova: $(ffmpeg -hide_banner -i $f -an -vf 'scale=360:-1,mpdecimate=hi=64*2:lo=64:frac=0.02' -f null - 2>&1 | grep -oE 'frame= *[0-9]+' | tail -1)"); echo "== $f $(du -h $f | cut -f1)"; echo "$r" ) & done; wait
