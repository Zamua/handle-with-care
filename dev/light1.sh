# the last clips of the Sergeant. Six of the level files must be the newest ones (bins/), or the floor is another one
(cd public && shasum -c ../dev/bins.sha) || { echo "WRONG BINS: take these six from handle-with-care/bins/"; exit 1; }
sh dev/bossclip.sh sergeant
