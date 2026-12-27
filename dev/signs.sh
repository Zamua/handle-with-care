# pictures of the signs. sh dev/signs.sh <outdir> [place ...]
o=$1; shift; mkdir -p $o
for p in ${@:-quay wood hall snow cloud works}; do PLACE=$p node dev/vast.mjs $o 1280x720 dev/signs-$p.json > $o/$p.txt 2>&1 & done
P=snow Q=high COLS=4 node dev/cine.mjs ending $o/snow-ending.jpg 960x540 1 > $o/ending.txt 2>&1 &
wait
