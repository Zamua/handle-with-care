#!/bin/sh
# sh dev/hop.sh: films the two hops on a Mac -> public/van_east.mp4, van_west.mp4, and a sheet of each in out/
set -e; mkdir -p out; cp src/places/snow_film.js /tmp/snow_film.keep; trap 'cp /tmp/snow_film.keep src/places/snow_film.js' EXIT
perl -pi -e "s/return \{ arrive, summit, boss, ending \};/return { arrive, summit, boss, ending, ...hops(K) };/; s/^(import \{ introduce \})/import { hops } from '..\/..\/dev\/hop.js'; \$1/" src/places/snow_film.js
for s in east west; do P=snow Q=high JS="game.newGame({done:['end'],at:{city:{done:['met:dot','end']}}})" node dev/cine.mjs $s out/$s.mp4 1600x900 30; ffmpeg -y -v error -i out/$s.mp4 -an -c:v libx264 -profile:v high -preset slow -crf 26 -g 15 -pix_fmt yuv420p -movflags +faststart public/van_$s.mp4; ffmpeg -y -v error -i out/$s.mp4 -vf "fps=2,scale=480:-1,tile=6x7" -frames:v 1 -q:v 3 out/$s.jpg; rm out/$s.mp4; done
