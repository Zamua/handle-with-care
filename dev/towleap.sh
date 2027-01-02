# the jump from the clock tower to the Tow Truck: a film with a sheet of pictures, and the scene skipped, paused, tapped and played out: sh dev/towleap.sh
export CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"; mkdir -p out
Q="?place=city" PAGE=1 QUAL=high node dev/film.mjs . out/leap.mp4 1280x720 30 dev/film/fight_tow.js dev/film/tow_leap.js > out/leap.txt 2>&1 & sleep 4
node dev/scenes.mjs city:strike city:boss > out/scenes.txt 2>&1 & wait
tail -n 30 out/*.txt
