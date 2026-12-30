# the three last fights of the second game, filmed, three pages side by side: sh dev/sheen-duels.sh [heap rust twice]
export CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"; cp dev/col/*.json /tmp/; mkdir -p out
node build.mjs > out/build.txt 2>&1
for b in ${*:-heap rust twice}; do (node dev/$b-look.mjs out/$b 951x585 boss > out/$b.txt 2>&1
  ffmpeg -nostdin -y -v error -i out/$b/play.mp4 -vf "fps=2,scale=400:-2,tile=6x8" -q:v 5 out/$b-sheet-%d.jpg; ffmpeg -nostdin -y -v error -i out/$b/play.mp4 -vf scale=720:-2 -c:v libx264 -crf 29 -preset slow -an -movflags +faststart out/$b.mp4; mkdir -p out/$b-e; mv out/$b/e-* out/$b/end.jpg out/$b-e/ 2>/dev/null; rm -rf out/$b) & sleep 4; done; wait; tail -n 25 out/heap.txt out/rust.txt out/twice.txt; du -sh out
