# trial of the rise: both scenes as films, sheets and stills
mkdir -p out/t && node dev/tilly-look.mjs out/t 1280x720 30 intro > out/log.txt 2>&1; node dev/tilly-look.mjs out/e 1280x720 30 end >> out/log.txt 2>&1
ffmpeg -y -v error -i out/t/intro.mp4 -vf "fps=1,scale=480:-2,tile=6x13" -frames:v 1 -q:v 3 out/intro-sheet.jpg; ffmpeg -y -v error -i out/e/end.mp4 -vf "fps=1,scale=480:-2,tile=6x10" -frames:v 1 -q:v 3 out/end-sheet.jpg
ffmpeg -y -v error -ss 53.8 -t 2.4 -i out/t/intro.mp4 -vf "fps=10,scale=480:-2,tile=6x4" -frames:v 1 -q:v 3 out/breath-sheet.jpg
mkdir -p out/s; for t in 15 18 20 22 24 26 28 30 32 34 36 38 40 42 44 46 48 50 53 57 60 62 63 64; do ffmpeg -y -v error -ss $t -i out/t/intro.mp4 -frames:v 1 -q:v 2 out/s/$t.jpg; done; mv out/t/intro.mp4 out/intro.mp4; mv out/e/end.mp4 out/end.mp4; rm -rf out/t out/e
# and the opening as a phone shows it
TOUCH=1 node dev/tilly-look.mjs out/p 844x390 30 intro >> out/log.txt 2>&1; ffmpeg -y -v error -i out/p/intro.mp4 -vf "fps=1,scale=480:-2,tile=6x13" -frames:v 1 -q:v 3 out/phone-sheet.jpg; mv out/p/intro.mp4 out/phone-intro.mp4; rm -rf out/p; tail -5 out/log.txt
