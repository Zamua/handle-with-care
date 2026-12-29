# what a picture costs at the size of the unfolded phone, at Best. Alone on the machine
export PHONE=1 SIZE=900x634 MEAN=1
for id in quay snow city home; do
  echo "#### $id"
  COST=4 ONLY="nothing but the page+points 72%+points 50%+smooth edges 2+smooth edges 0+see-through at half size+see-through at 70%+nothing see-through+no light shafts in the air+no soft shade+shade as in good+no near shadow+no wide shadow+no mirror+no tone and joining+no glow+no main picture+half the screen passes,one look into the sun maps+no lamps,surface read plainly+soft shade read once,plain mirror+no air,town without light,town without any shader,surface without sharpening at a slant+nothing scattered about+no people and things+leaves and stains left out" node dev/drops.mjs $id
  Q=mid COST=4 ONLY="nothing but the page" node dev/drops.mjs $id
done
MOST=6 node dev/drops.mjs quay,snow,city,home,dawn 3
Q=mid MOST=2 node dev/drops.mjs quay,snow,city,home,dawn 3
