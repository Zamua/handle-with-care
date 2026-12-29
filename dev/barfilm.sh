# the fights as on two touch screens, with the page's own signs: sh dev/barfilm.sh foreman ...
export CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"; mkdir -p out
for b in "$@"; do for z in 844x390 900x634; do P=$(sed -n "s/.*place: '\([a-z]*\)'.*/\1/p" dev/film/fight_$b.js); n=bar-$b-${z%x*}
  Q="?place=$P" TOUCH=1 PAGE=1 QUAL=mid node dev/film.mjs . out/$n.mp4 $z 30 dev/film/fight_$b.js dev/film/bossfight.js > out/$n.txt 2>&1; ffmpeg -nostdin -y -v error -i out/$n.mp4 -vf "fps=1/2,scale=480:-2,tile=5x7" -frames:v 1 -q:v 3 out/$n-sheet.jpg; done; done; tail -n 15 out/bar-*.txt
