# the Thunderclam: at work on land and at the shore, its reveal on land and out on the board, its last level, laptop and phone, with their sound; pictures of wheel, shop and pause page; page tests: sh dev/clamfilm.sh (on the Mac). In the end out/clam/show.mp4: on land, over the water, the reveal
# sh dev/clamfilm.sh short: without its last level
mkdir -p out/clam; O=out/clam
one() { k=$1; l=$2; n=$3; z=$4; echo "window.CLAM=[$l,'$k']" > $O/$n.js; case $k in shore|wide|board) q='?place=dawn';; *) q='';; esac; PAGE=1 QUAL=high Q="$q" LOG=$O/$n.json node dev/film.mjs . $O/$n.mp4 $z 30 $O/$n.js dev/film/clam.js > $O/$n.txt 2>&1; node dev/sound.mjs $O/$n.json $O/$n.wav >> $O/$n.txt 2>&1; }
one land 1 land1 1280x720 & sleep 4; one far 1 far1 1280x720 & sleep 4; one reveal 1 reveal 1280x720 & sleep 4; one shore 1 shore1 1280x720 & wait
one wide 1 wide1 1280x720 & sleep 4; one board 1 board 1280x720 & sleep 4; (export TOUCH=1; one shore 5 phone5 844x390) & sleep 4
[ "$1" = short ] || { echo "window.ARM='clam';window.SEC=11" > $O/last.js; (QUAL=high LOG=$O/last.json node dev/film.mjs . $O/last.mp4 1280x720 30 $O/last.js dev/film/last.js > $O/last.txt 2>&1; node dev/sound.mjs $O/last.json $O/last.wav >> $O/last.txt 2>&1) & }; wait
for s in 844x390 900x634; do for c in 1 ''; do (CLAM=$c FULL=1 DPR=2 FLAT=1 node dev/ui.mjs $O/ui${s%x*}$c ${s}t wheel shop pause pause2 > $O/ui${s%x*}$c.txt 2>&1) & sleep 4; done; done; (CLAM=1 FULL=1 FLAT=1 node dev/ui.mjs $O/ui1280 1280x720 shop pause > $O/ui1280.txt 2>&1) & wait
node dev/award.mjs 'quay dawn' > $O/award.txt 2>&1 & sleep 4; node dev/shopstill.mjs > $O/shopstill.txt 2>&1 & sleep 4; [ "$1" = short ] || node dev/last.mjs clam > $O/lasttest.txt 2>&1 & wait
for f in $O/*.wav; do echo $f; ffmpeg -i $f -af volumedetect -f null - 2>&1 | grep max_volume; ffmpeg -y -v error -i ${f%.wav}.mp4 -i $f -c:v copy -c:a aac -shortest ${f%.wav}-sound.mp4; done > $O/loud.txt
ffmpeg -y -v error -ss 0.4 -t 3.4 -i $O/land1-sound.mp4 -ss 0.7 -t 2.6 -i $O/far1-sound.mp4 -ss 0.6 -t 3.2 -i $O/wide1-sound.mp4 -ss 0.8 -t 5.2 -i $O/board-sound.mp4 -filter_complex '[0:v][0:a][1:v][1:a][2:v][2:a][3:v][3:a]concat=n=4:v=1:a=1[v][a]' -map '[v]' -map '[a]' -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -movflags +faststart $O/show.mp4
tail -n 12 $O/*.txt
