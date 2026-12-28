# every boss at his last blow, as films in out/bounty: sh dev/bounty.sh [places] (on the Mac)
mkdir -p out/bounty; echo 'window.FPS=30' > out/bounty/fps.js; one() { PAGE=1 QUAL=high Q="?place=$1" node dev/film.mjs . out/bounty/$1.mp4 960x540 30 out/bounty/fps.js dev/film/bounty.js > out/bounty/$1.txt 2>&1; }
n=0; for i in ${*:-quay wood hall snow cloud city works home ship dawn}; do one $i & n=$((n+1)); [ $((n%3)) = 0 ] && wait; sleep 3; done; wait; cat out/bounty/*.txt
