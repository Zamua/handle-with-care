# everything the Rust Sea needs from a Mac: bakes, faces, build, film. sh dev/rust-job.sh [all|world|look]
export PATH=$HOME/game-studio/planet-game/py/bin:$PATH; W=${1:-all}; mkdir -p out
if [ $W = all ]; then (python3 bake/rust_models.py > out/models.txt 2>&1) & (python3 bake/bottle_gun.py > out/gun.txt 2>&1) & fi
python3 bake/rust.py dry | tail -1
if [ $W != look ]; then python3 bake/rust.py > out/bake.txt 2>&1; tail -4 out/bake.txt; fi
wait; [ $W = all ] && tail -3 out/models.txt out/gun.txt && node dev/face-home.mjs dev/rust-faces.json public/rust_face.webp 4 2>&1 | tail -3
cp public/rust*.bin public/bottle.bin public/rust_face.webp public/rust_sea.png src/places/rust_own.json out/
node build.mjs 2>&1 | tail -4 | tee out/build.txt; du -sh dist
python3 bake/rust.py dry | tail -1; (node dev/rust-look.mjs out/v 951x585 views > out/views.txt 2>&1) & sleep 6; node dev/rust-look.mjs out/f 951x585 film > out/film.txt 2>&1; wait; tail -5 out/views.txt; tail -70 out/film.txt
