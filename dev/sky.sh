# bash dev/sky.sh: the page test and a film of every rooftop race with clock and buttons, as on a phone (out/)
mkdir -p out; node dev/sky-page.mjs out/sky > out/sky-page.txt 2>&1; TOUCH=1 node dev/sky-page.mjs out/sky-touch > out/sky-touch.txt 2>&1
for t in ${TRACKS:-market:40 rush:35 clock:32 express:30}; do PAGE=1 P=city AT=street ID=${t%:*} LEN=${t#*:} Q=high node dev/moves.mjs out/sky-${t%:*}.mp4 844x390 dev/film/sky.js 30 > out/sky-${t%:*}.txt 2>&1; done; ls -la out; tail -n 40 out/*.txt
