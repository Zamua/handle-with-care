# before (the folder before/, if it is there) and after of a boss, as on a phone: sh dev/bossfilm.sh plough ...
export CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"; mkdir -p out
for b in "$@"; do for d in before .; do [ -d $d/src ] || continue; P=$(sed -n "s/.*place: '\([a-z]*\)'.*/\1/p" dev/film/fight_$b.js); n=$b-$([ $d = . ] && echo after || echo before)
  (LOG=out/$n.json Q="?place=$P" TOUCH=1 PAGE=1 QUAL=high node dev/film.mjs $d out/$n.mp4 844x390 30 dev/film/fight_$b.js dev/film/bossfight.js dev/film/bosslog.js > out/$n.txt 2>&1; ffmpeg -y -v error -i out/$n.mp4 -vf "fps=1,scale=422:-2,tile=5x7" -q:v 4 out/$n-%d.jpg) & sleep 4; done; done; wait; tail -n 25 out/*.txt
