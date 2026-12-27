# the shared bake: sh dev/round.sh <place> ... Two bakes at a time, pictures before and after. RUN: before, bake, after (all three without it)
export CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"; mkdir -p out/before out/after out/bins
for f in lilita rubik; do [ -f /tmp/$f.ttf ] || python3 -c "import sys; sys.path.insert(0,'bake'); from town_night import fonts; fonts()"; done
look() { w=$1; shift; for p in "$@"; do for k in clip signs under; do [ -f dev/$k-$p.json ] && P=$p node dev/vast.mjs out/$w 1280x720 dev/$k-$p.json > out/$w-$k-$p.txt 2>&1; done & done; wait; }
look before "$@"; (python3 bake/surf.py signs swap; python3 bake/city_signs.py) > out/surf.txt 2>&1
n=0; for p in "$@"; do (time python3 bake/$p.py) > out/bake-$p.txt 2>&1 & n=$((n + 1)); [ $((n % 2)) = 0 ] && wait; done; wait
# the foam round the shore of level 8 is made from the new level
for p in "$@"; do [ $p = home ] && python3 bake/shore.py home > out/shore.txt 2>&1; done
for p in "$@"; do cp public/$p.bin public/${p}_sea.png out/bins/ 2>/dev/null; done; cp public/surf.bin out/bins/
look after "$@"; ls -l out/bins > out/size.txt
