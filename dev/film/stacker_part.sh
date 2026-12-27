#!/bin/sh
# one move of the Stacker up close: sh dev/film/stacker_part.sh out.jpg|mp4 WxH state seconds fps cols "cx,cy,cz" "tx,ty,tz" fov [phase 0-2] [plan] [hob: stay|under|run]   (camera in his own space, following)
sed -e "s/@ST/$3/g; s/@SEC/$4/g; s/@CAM/$7/g; s/@TO/$8/g; s/@FOV/$9/g; s/@PH/${10:-0}/g; s/@PLAN/${11:-box,parcel,broom}/g; s/@HOB/${12:-stay}/g" dev/film/stacker_part.js > /tmp/part_$$.js
P=hall AT=door Q=${Q:-low} timeout ${SEC:-115} node dev/moves.mjs $1 $2 /tmp/part_$$.js $5 $6 2>&1 | cut -c1-500
