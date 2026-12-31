# sh dev/encounter.sh: Big Tilly from the front of Pell Quay to the start of the fight, in one film with its sound
export CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"; D=out/raw; N=out/big-tilly; mkdir -p $D
DAY=1 BARE=1 SHEET=1 Q=high node dev/tilly-look.mjs $D 1920x1080 30 encounter > $N.txt 2>&1
UNDER=.16 node dev/sound.mjs $D/encounter.json $D/encounter.wav >> $N.txt 2>&1
ffmpeg -nostdin -y -v error -i $D/encounter.mp4 -i $D/encounter.wav -af loudnorm=I=-17:TP=-1.5 -c:v libx264 -preset slow -crf 21 -maxrate 6M -bufsize 12M -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart $N.mp4 >> $N.txt 2>&1
cp $D/encounter.jpg $N-sheet.jpg; cp $D/encounter.json $N.json; rm -rf $D; cat $N.txt; ls -la out
