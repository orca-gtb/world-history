cd /home/user/ww-template
for M in ${MODES:-b11}; do
  O=lab/v4/out/scenes/$M; mkdir -p $O; [ -f $O/${M}_silent.mp4 ] && mv $O/${M}_silent.mp4 $O/${M}_silent_v$(date +%s).mp4
  # audit skala otomatis tiap proses render (8 Des): FAIL dicatat, render tetap jalan supaya bisa dilihat
  BSC=$M node lab/v4/scenes/bagsc.mjs --audit 0.5,2,4,6,8 2>&1 | grep -E 'audit|FAIL'
  rm -rf $O/frames
  for k in 0 1 2 3 4 5; do BSC=$M node lab/v4/scenes/bagsc.mjs --demo --part $k/6 > /dev/null 2>&1 & done; wait
  BSC=$M node lab/v4/scenes/bagsc.mjs --encode
done
echo ALLDONE
