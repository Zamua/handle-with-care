# every weapon's reveal (the tacker is his from the start and has none), and all round him with it in his hand, as films in out/gs/: sh dev/gunscenes.sh (on the Mac)
mkdir -p out/gs; one() { a=$1; k=$2; case $a in lamp) p='?place=hall';; *) p='';; esac; echo "window.GUN=['$a',${3:-1},'$k'];window.FPS=30" > out/gs/$a-$k.js; QUAL=high Q="$p" node dev/film.mjs . out/gs/$a-$k.mp4 960x540 30 out/gs/$a-$k.js dev/film/guns.js > out/gs/$a-$k.txt 2>&1; }
for a in paint horn toast phone cables flat piano cuckoo lamp; do one $a reveal & one $a hold & wait; done; one tacker hold; cat out/gs/*.txt
