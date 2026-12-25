#!/bin/bash
# ./sheet.sh izlaz.jpg kolone t1 t2 ...  → kontakt-tabla
o=$1;c=$2;shift 2;node render.mjs still "$@" | grep -v "greške: 0";a=();for t in "$@";do a+=(-i frames/s$(printf %.2f $t).jpg);done;n=$#;f="";for((i=0;i<n;i++));do f+="[$i]scale=${SW:-480}:-2[v$i];";done;l="";for((i=0;i<n;i++));do x=$((i%c));y=$((i/c));l+="$([ $i -gt 0 ]&&echo '|')$((x*${SW:-480}))_$((y*${SW:-480}*16/9))";done;for((i=0;i<n;i++));do f+="[v$i]";done
ffmpeg -y -loglevel error "${a[@]}" -filter_complex "${f}xstack=inputs=$n:layout=$l:fill=black" -q:v 3 -frames:v 1 $o
