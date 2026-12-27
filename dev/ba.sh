# before (src_old) and after (src), side by side: the slowest pictures in WebKit and Chrome, Auto in real time
mkdir -p out
for s in src_old src; do
  SRC=$s WEBKIT=1 LIVE=8 MOST=5 node dev/drops.mjs quay,wood,hall,snow,cloud 1.5 > out/webkit-$s.txt 2>&1
  SRC=$s WEBKIT=1 AUTO=1 Q=auto LIVE=24 MOST=3 node dev/drops.mjs quay,cloud .3 > out/webkit-auto-$s.txt 2>&1
  SRC=$s MOST=5 node dev/drops.mjs quay,hall,cloud 1.5 > out/chrome-$s.txt 2>&1
done
for p in quay snow; do SIZE=1280x720 node dev/switch.mjs $p > out/switch-$p.txt 2>&1; done
SRC=src_old node dev/pair.mjs quay,wood,hall,snow,cloud out/old > out/pair-old.txt 2>&1; node dev/pair.mjs quay,wood,hall,snow,cloud out/new > out/pair-new.txt 2>&1
(node dev/scenes.mjs > out/scenes.txt 2>&1; echo "exit $?" >> out/scenes.txt) & (node dev/award.mjs > out/award.txt 2>&1; echo "exit $?" >> out/award.txt) & wait
node build.mjs > out/build.txt 2>&1 && node dev/row.mjs > out/row.txt 2>&1; echo "exit $?" >> out/row.txt
