# sh dev/looks.sh: the suit and the wrench sculpted anew, and pictures of them in out/looks
mkdir -p out/looks /tmp/view /tmp/wrench; python3 bake/suit.py & python3 bake/wrench.py & wait
ROW='(()=>{const K=["boots","gloves","vest","pads","helmet"];[1,2,3,4,5,5].forEach((n,i)=>{const p=new Body(R,"hob");p.root.makeRotationY(i>4?Math.PI-.45:.35);p.root.setPosition(-66.1+i*.98+(i>4?.12:0),11.05,-49.5);p.flush();O.push(p);const s=new Suit(R,p);s.set(K.slice(0,n));s.step();});})();shot([-63.60,12.35,-44.0],[-63.60,11.80,-49.5],23)'
BIG='(()=>{[.35,Math.PI-.5,-Math.PI/2].forEach((r,i)=>{const p=new Body(R,"hob");p.root.makeRotationY(r);p.root.setPosition(-64.9+i*1.35,11.05,-49.5);p.flush();O.push(p);const s=new Suit(R,p);s.set(["boots","gloves","vest","pads","helmet"]);s.step();});})();shot([-63.55,12.2,-44.8],[-63.55,11.80,-49.5],25)'
W='(()=>{const N=["crank","crank2","crank3","crank4","crank5"];for(let k=1;k<=5;k++)for(let i=0;i<k;i++){const p=new Prop(R,N[i]);p.mesh.rotation.y=-.95;p.mesh.scale.setScalar(1.15);p.mesh.position.set(-65.6+(k-1)*.95,11.55,-49.5);O.push(p)}})();shot([-63.70,12.2,-45.6],[-63.70,12.08,-49.5],24)'
WB=$(printf %s "$W" | sed 's/=-.95;/=-2.35;/')
X=people.bin,suit.bin node dev/view.mjs out/looks/row.jpg 3000x1000 "$ROW"; X=people.bin,suit.bin node dev/view.mjs out/looks/big.jpg 2400x1100 "$BIG"
X=people.bin,arms.bin,wrench.bin node dev/view.mjs out/looks/wrench.jpg 3000x1000 "$W"; X=people.bin,arms.bin,wrench.bin node dev/view.mjs out/looks/wrench_back.jpg 3000x1000 "$WB"
cp public/suit.bin public/wrench.bin out/looks/
