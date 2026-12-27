# every film of the last way and the last fight, small, and a sheet of each: sh dev/finale.sh [scene ...]
export CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"; W=${W:-854x480}; L="${*:-ride fight boss ending taken}"
J="const D=['lit:harbour','lit:market','lit:front','lit:hill','net'];"
sheet() { ffmpeg -y -v error -i out/$1.mp4 -vf "fps=${2:-1},scale=640:-2,tile=4x5" -q:v 4 out/$1-%d.jpg; }
for s in $L; do case $s in
  ride|fight) Q='?place=home' PAGE=1 LOG=out/$s.json node dev/film.mjs . out/$s.mp4 $W 30 dev/film/home_$s.js > out/$s.txt 2>&1; sheet $s 1 ;;
  boss) P=home Q=mid LOG=out/$s.json JS="$J game.newGame({...game.place.guest,place:'home',check:'lane',done:D});game.G.zones.yard.on=true" node dev/cine.mjs boss out/$s.mp4 $W 30 > out/$s.txt 2>&1; sheet $s 1.5 ;;
  *) P=home Q=mid LOG=out/$s.json JS="$J game.newGame({...game.place.guest,place:'home',check:'lane',done:[...D,'z:yard','beat']})" node dev/cine.mjs $s out/$s.mp4 $W 30 > out/$s.txt 2>&1; sheet $s 1.5 ;;
esac; done
