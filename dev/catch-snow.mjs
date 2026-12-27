// node dev/catch-snow.mjs: jumps off the rail beside the train at every metre, with the stick in five ways. # = on the wagon, c = caught its edge, - = missed; the window in seconds, and how long a miss costs
import fs from 'fs'; import esbuild from 'esbuild'; const OUT='/tmp/view/catch'+process.pid+'.mjs'; fs.mkdirSync('/tmp/view',{recursive:true});
await esbuild.build({stdin:{contents:"export { Game } from './src/sim/game.js'; import './src/places/index.js'; export { default as P } from './src/places/snow.js';",resolveDir:'.'},bundle:true,format:'esm',platform:'node',outfile:OUT,logLevel:'error',define:{window:'globalThis'}});
const {Game,P}=await import(OUT); const B=fs.readFileSync('public/snow.bin'),buf=B.buffer.slice(B.byteOffset,B.byteOffset+B.length),n=new DataView(buf).getUint32(0,true),J=JSON.parse(Buffer.from(buf,4,n)); const V=(await import('three')).Vector3;
let ev=[];const G=new Game({J,more:P.more,less:P.less,arr:(T,[a,l])=>new T(buf,4+n+a,l)},(k,d)=>ev.push(k),{arms:{tacker:{lvl:3}},cur:'tacker'},P),H=G.hero,dt=1/60;
const tick=I=>{G.step(dt,{x:0,z:0,face:Math.PI,...I},{f:null,p:new V()},new V().copy(H.pos))};
H.put(95,30.3,-124,1.57); tick({});
for(const [nm,st] of [['none',{}],['toward',{x:.7,z:-.7}],['fwd',{z:-1}],['right',{x:1}],['left',{x:-1}]]){ let out='',ok=[]; 
 for(let z=120;z>50;z-=1){ G.snow.past=0;G.check=null;G.snow.hop=null;H.put(0,310,120,0);H.ride(G.rails.find(r=>r.id==='cable'),10);H.rail.s=H.rail.r.len-1;ev=[]; let t=0;while(!G.snow.hop&&t++<100)tick({}); {const r=H.rail.r;let k=0;while(r.at(k).z>z+4)k+=.5;H.rail.s=k;} let jumped=false,res='?',t2=0; while(t2++<900){ const j=!jumped&&H.pos.z<=z; if(j)jumped=true; tick({...(jumped?st:{}),jump:j,held:jumped}); if(ev.includes('missed')){res='-';break} if(ev.includes('caughtit')){res=H.cling?'c':'#';ok.push([z,...H.pos.toArray().map(v=>+v.toFixed(1))]);break} } out+=res; }
 console.log(nm.padEnd(7),out,'window s',(ok.length/17).toFixed(2)); if(ok[0])console.log('  first',ok[0].join(' '),' last',ok.at(-1).join(' ')); }
// a miss, then the way back
G.snow.hop=null; H.ride(G.rails.find(r=>r.id==='cable'),10);H.rail.s=H.rail.r.len-1; ev=[]; let T=0,m=0,b=0; for(let i=0;i<1500&&!b;i++){tick({});T+=dt; if(ev.includes('missed')&&!m)m=T; if(ev.includes('again'))b=T;} console.log('no jump: missed at',m.toFixed(2),'back at',b.toFixed(2),H.pos.toArray().map(v=>v.toFixed(1)).join(' '),H.st);
process.exit(0)
