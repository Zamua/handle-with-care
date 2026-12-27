# both new weapons in motion and from near by, as films in out/: sh dev/newguns.sh (on the Mac)
mkdir -p out/gun; for a in cuckoo lamp; do for q in "1 reveal" "1 hold" "1 play" "1 side" "5 hold" "5 play"; do set -- $q; echo "window.GUN=['$a',$1,'$2'];window.FPS=30" > out/gun/$a-$2$1.js; done; done
one() { a=$1; k=$2; case $a in lamp) p='?place=hall';; *) p='';; esac; QUAL=high Q="$p" LOG=out/gun/$a-$k.json node dev/film.mjs . out/gun/$a-$k.mp4 1280x720 30 out/gun/$a-$k.js dev/film/guns.js > out/gun/$a-$k.txt 2>&1; }
for a in cuckoo lamp; do for k in reveal1 hold1 play1; do one $a $k & done; wait; for k in side1 hold5 play5; do one $a $k & done; wait; done; cat out/gun/*.txt
for a in cuckoo lamp; do for k in reveal1 play1 side1 play5; do node dev/sound.mjs out/gun/$a-$k.json out/gun/$a-$k.wav >> out/gun/sound.txt 2>&1; done; done
