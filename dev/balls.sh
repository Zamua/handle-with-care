# the Big Plough's snowballs, on the page as on a phone lying down: sh dev/balls.sh
export CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"; mkdir -p out
Q="?place=snow" TOUCH=1 PAGE=1 QUAL=mid node dev/film.mjs . out/balls.mp4 844x390 30 dev/film/fight_plough.js dev/film/bossfight.js dev/film/balls.js > out/balls.txt 2>&1; tail -n 40 out/balls.txt
