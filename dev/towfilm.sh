# the Tow Truck gets up, and how he ends, as on a phone: sh dev/towfilm.sh
export CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"; mkdir -p out
Q="?place=city" TOUCH=1 PAGE=1 QUAL=high node dev/film.mjs . out/tow-change.mp4 844x390 30 dev/film/fight_tow.js dev/film/tow_change.js > out/tow-change.txt 2>&1 &
Q="?place=city" TOUCH=1 PAGE=1 QUAL=high node dev/film.mjs . out/tow-end.mp4 844x390 30 dev/film/fight_tow.js dev/film/tow_end.js dev/film/tow_change.js > out/tow-end.txt 2>&1 & wait
for n in change end; do ffmpeg -nostdin -y -v error -ss 0.6 -i out/tow-$n.mp4 -c:v libx264 -crf 20 -pix_fmt yuv420p -an out/tow-$n-cut.mp4 && mv out/tow-$n-cut.mp4 out/tow-$n.mp4; ffmpeg -nostdin -y -v error -i out/tow-$n.mp4 -vf "fps=2,scale=422:-2,tile=5x9" -q:v 4 out/tow-$n-%d.jpg; done; tail -n 30 out/tow-change.txt out/tow-end.txt
