# everything the Twice Works needs from a Mac: bakes, faces, build, film. sh dev/twice-job.sh [all|world|look]
export PATH=$HOME/game-studio/planet-game/py/bin:$PATH; W=${1:-all}; mkdir -p out
if [ $W = all ]; then (python3 bake/twice_models.py > out/models.txt 2>&1) & (python3 bake/two_gun.py > out/gun.txt 2>&1) & fi
python3 bake/twice.py dry | tail -1
if [ $W != look ]; then python3 bake/twice.py > out/bake.txt 2>&1; tail -4 out/bake.txt; fi
wait; [ $W = all ] && tail -3 out/models.txt out/gun.txt && node dev/icons.mjs guns 2>&1 | tail -2 && node dev/face-home.mjs dev/twice-faces.json public/twice_face.webp 4 2>&1 | tail -3 && python3 dev/qc-face.py
cp public/twice*.bin public/two.bin public/twice_face.webp public/twice_sea.png public/icons.webp src/places/twice_own.json out/
node build.mjs 2>&1 | tail -4 | tee out/build.txt; du -sh dist
(node dev/level.mjs twice -v; echo; node dev/goals.mjs) > out/level.txt 2>&1 &
(node dev/twice-look.mjs out/v 951x585 views > out/views.txt 2>&1) & (sleep 5; node dev/twice-look.mjs out/b 951x585 boss > out/boss.txt 2>&1) & sleep 10; node dev/twice-look.mjs out/f 951x585 film > out/film.txt 2>&1; wait; tail -60 out/level.txt; tail -6 out/views.txt; tail -40 out/boss.txt; tail -70 out/film.txt
