# sh dev/kitfilm.sh: the wrench's levels one to five in a fight, filmed into out/kit
mkdir -p out/kit; f() { KIT="$1" Q=high node dev/moves.mjs "out/kit/$2.mp4" 1280x720 dev/film/kit.js 60; }
f "dash 1" l1 & f "dash" l2 & f "saw" l3 & f "storm" l4 & f "split" l5 & wait
