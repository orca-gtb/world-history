#!/bin/bash
# render semua segmen EDL (lab/v4/film/jobs.txt). Lanjut-otomatis: lewati output yang sudah ada.
cd /home/user/ww-template
while read M A B; do
  if [ "$A" = "ts" ]; then SUF=_ts$B; ENVX="BSC_TS=$B"; else SUF=_r$A; ENVX="BSC_RANGE=$A,$B"; fi
  O=lab/v4/out/scenes/$M; OUT=$O/${M}${SUF}_silent.mp4
  [ -f $OUT ] && { echo "skip $OUT"; continue; }
  rm -rf $O/frames; T0=$(date +%s)
  for k in 0 1 2 3; do env BSC=$M BSC_SUF=$SUF $ENVX node lab/v4/scenes/bagsc.mjs --demo --part $k/4 </dev/null >/dev/null 2>>/tmp/claude-0/render_err.txt & done; wait
  env BSC=$M BSC_SUF=$SUF $ENVX node lab/v4/scenes/bagsc.mjs --encode </dev/null 2>&1 | grep -v "^ok"
  echo "done $OUT $(( $(date +%s) - T0 ))s"
done < lab/v4/film/jobs.txt
echo ALLDONE
