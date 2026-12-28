#!/bin/bash
# bash sheet.sh izlaz.jpg kolona širina t1 t2 ... → kontakt list iz frames/
cd "$(dirname "$0")"; o=$1;c=$2;w=$3;shift 3;a=();for t in "$@";do a+=(-i frames/s$(printf '%05.2f' $t).jpg);done;n=$#
f="";l="";for((i=0;i<n;i++));do f+="[$i]scale=$w:-2[v$i];";x=$((i%c));y=$((i/c));l+="$( ((i))&&echo '|')$((x*(w+6)))_$((y*(w*16/9+6)))";done
v="";for((i=0;i<n;i++));do v+="[v$i]";done;ffmpeg -y -loglevel error "${a[@]}" -filter_complex "$f${v}xstack=inputs=$n:layout=$l:fill=black" -frames:v 1 -q:v 3 $o
