#!/bin/bash
# sheet.sh ime t1 t2 ... → kontaktni list
cd "$(dirname "$0")"; n=$1; shift; node render.mjs still "$@" | grep -v ms; f=""; for t in "$@"; do f="$f frames/s$(printf %.2f $t).jpg"; done; montage $f -tile 6x -geometry 330x587+4+4 frames/$n.jpg
