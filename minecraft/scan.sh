#!/bin/bash
# nagli skokovi između kadrova, paralelno po sekundama (frames/aNNN.mp4 + sljedeći)
cd "$(dirname "$0")/frames"; seq 0 56 | xargs -P4 -I{} bash -c 'a=$(printf a%03d {});n=$(printf a%03d $(( {}+1 )));printf "file %s.mp4\n" $a $([ {} -lt 56 ]&&echo $n)>sc{}.txt;ffmpeg -hide_banner -f concat -i sc{}.txt -t 1.05 -an -vf "scale=180:-1,select=gt(scene\,0.05),metadata=print:file=-" -f null - 2>/dev/null|grep -E "pts_time|scene_score"|paste - -|sed "s/.*pts_time:\([0-9.]*\).*=\(.*\)/{} +\1 \2/";rm sc{}.txt'|sort -n|uniq
