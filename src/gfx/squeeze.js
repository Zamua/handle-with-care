// Pictures packed on the graphics card itself: a quarter of the memory, and the files stay as small as they are. What the card can read is asked first; without it everything stays unpacked.
// Every 4 x 4 points become one block. four, three, colour, 16 bytes: channels that go together (colour, cut-out). two, 16 bytes: two that do not (the slopes of a relief). one, 8 bytes: a single one
const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; uniform sampler2D S; uniform int lv; uniform ivec2 ch; uniform int bw,sr; out uvec4 O; vec4 T[16];
void load(ivec2 q){ivec2 b=q*4,m=textureSize(S,lv)-1;for(int i=0;i<16;i++)T[i]=texelFetch(S,min(b+ivec2(i&3,i>>2),m),lv);if(sr>0)for(int i=0;i<16;i++)T[i].rgb=mix(T[i].rgb*12.92,1.055*pow(max(T[i].rgb,vec3(1e-6)),vec3(1./2.4))-.055,step(vec3(.0031308),T[i].rgb));}
uint B[4]; int at; void bits(uint v,int n){int w=at>>5,s=at&31;B[w]|=v<<s;if(s+n>32)B[w+1]|=v>>(32-s);at+=n;}`;
// bc7, its sixth way: one line through the four channels, 16 steps on it, ends of 7 bits and one more for all four together
const BC7 = HEAD + `
const int W[16]=int[](0,4,9,13,17,21,26,30,34,38,43,47,51,55,60,64);
ivec4 E0,E1; uint I[16];
ivec4 snap(vec4 e){vec4 c=clamp(e,0.,1.)*255.;ivec4 a=clamp(ivec4(floor(c*.5+.5)),0,127)*2,b=clamp(ivec4(floor((c-1.)*.5+.5)),0,127)*2+1;vec4 da=vec4(a)-c,db=vec4(b)-c;return dot(da,da)<=dot(db,db)?a:b;}
float fit(ivec4 a,ivec4 b,out uint J[16]){vec4 A=vec4(a),D=vec4(b-a);float q=dot(D,D),e=0.;for(int i=0;i<16;i++){vec4 t=T[i]*255.;int k=q>0.?clamp(int(dot(t-A,D)/q*15.+.5),0,15):0;float be=1e9;int bk=0;for(int j=max(k-1,0);j<=min(k+1,15);j++){vec4 c=vec4((a*(64-W[j])+b*W[j]+32)>>6)-t;float x=dot(c,c);if(x<be){be=x;bk=j;}}J[i]=uint(bk);e+=be;}return e;}
void main(){load(ivec2(gl_FragCoord.xy));vec4 m=vec4(0.),lo=vec4(1.),hi=vec4(0.);for(int i=0;i<16;i++){m+=T[i];lo=min(lo,T[i]);hi=max(hi,T[i]);}m/=16.;
mat4 C=mat4(0.);for(int i=0;i<16;i++){vec4 d=T[i]-m;C+=outerProduct(d,d);}
vec4 v=hi-lo;{int k=0;float b=-1.;for(int i=0;i<4;i++)if(C[i][i]>b){b=C[i][i];k=i;}if(b>0.)v=C[k];}for(int i=0;i<6;i++){vec4 n=C*v;float l=length(n);if(l<1e-9)break;v=n/l;}float vl=length(v);v=vl>0.?v/vl:vec4(.5);
float a=1e9,b=-1e9;for(int i=0;i<16;i++){float t=dot(T[i]-m,v);a=min(a,t);b=max(b,t);}
E0=snap(m+v*a);E1=snap(m+v*b);float e=fit(E0,E1,I);
for(int r=0;r<3&&e>0.;r++){float aa=0.,ab=0.,bb=0.;vec4 x=vec4(0.),y=vec4(0.);for(int i=0;i<16;i++){float w=float(W[I[i]])/64.,u=1.-w;aa+=u*u;ab+=u*w;bb+=w*w;x+=u*T[i];y+=w*T[i];}float d=aa*bb-ab*ab;if(abs(d)<1e-5)break;ivec4 p=snap((x*bb-y*ab)/d),q=snap((y*aa-x*ab)/d);uint J[16];float f=fit(p,q,J);if(f>=e)break;e=f;E0=p;E1=q;I=J;}
if(I[0]>7u){ivec4 t=E0;E0=E1;E1=t;for(int i=0;i<16;i++)I[i]=15u-I[i];}
B=uint[](0u,0u,0u,0u);at=0;bits(64u,7);for(int c=0;c<4;c++){bits(uint(E0[c]>>1),7);bits(uint(E1[c]>>1),7);}bits(uint(E0.x&1),1);bits(uint(E1.x&1),1);bits(I[0],3);for(int i=1;i<16;i++)bits(I[i],4);O=uvec4(B[0],B[1],B[2],B[3]);}`;
// each channel by itself, 8 steps between its own ends
const ONE = HEAD + `
void one(int c){float lo=1.,hi=0.;for(int i=0;i<16;i++){lo=min(lo,T[i][c]);hi=max(hi,T[i][c]);}int h=int(hi*255.+.5),l=int(lo*255.+.5),bh=h,bl=l;float be=1e9;uint I[16],J[16];
for(int k=0;k<4;k++){int hh=h-(k&1)*((h-l)/16),ll=l+(k>>1)*((h-l)/16);float e=0.;for(int i=0;i<16;i++){float t=T[i][c]*255.;int s=hh>ll?clamp(int((float(hh)-t)/float(hh-ll)*7.+.5),0,7):0;float d=float(hh)+float(ll-hh)*float(s)/7.-t;e+=d*d;J[i]=s==0?0u:s==7?1u:uint(s+1);}if(e<be){be=e;I=J;bh=hh;bl=ll;}if(h-l<16)break;}
bits(uint(bh),8);bits(uint(bl),8);for(int i=0;i<16;i++)bits(I[i],3);}`, OUT = `O=uvec4(B[0],B[1],B[2],B[3]);}`;
const BC5 = ONE + `
void main(){load(ivec2(gl_FragCoord.xy));B=uint[](0u,0u,0u,0u);at=0;one(ch.x);one(ch.y);` + OUT;
// two blocks lie in one point of what is drawn, so they are counted through line by line
const BC4 = ONE + `
void main(){ivec2 q=ivec2(gl_FragCoord.xy);int n=2*(q.y*bw+q.x);B=uint[](0u,0u,0u,0u);at=0;load(ivec2(n%bw,n/bw));one(ch.x);n++;load(ivec2(n%bw,n/bw));one(ch.x);` + OUT;
// ---- for phones. astc, 4 x 4, one line: three channels with 16 steps, or four with 8. Its ends have 192 steps, a third number (0 to 2) and 6 bits each, five of the thirds together in 8 bits
const trits = T => { const b = i => T >> i & 1; let C, t3, t4; if ((T >> 2 & 7) === 7) { C = (T >> 5) << 2 | T & 3; t3 = t4 = 2; } else { C = T & 31; if ((T >> 5 & 3) === 3) { t4 = 2; t3 = b(7); } else { t4 = b(7); t3 = T >> 5 & 3; } } const c = i => C >> i & 1; return (C & 3) === 3 ? [c(3) << 1 | c(2) & (c(3) ^ 1), c(4), 2, t3, t4] : (C >> 2 & 3) === 3 ? [C & 3, 2, 2, t3, t4] : [c(1) << 1 | c(0) & (c(1) ^ 1), C >> 2 & 3, c(4), t3, t4]; };
const thirds = () => { const L = new Array(243).fill(-1); for (let T = 0; T < 256; T++) { const t = trits(T), k = t[0] + 3 * t[1] + 9 * t[2] + 27 * t[3] + 81 * t[4]; if (L[k] < 0) L[k] = T; } return L; };
// for every number from 0 to 255 the nearest that 192 steps can say, and how it is written: number | third << 8 | bits << 10
const ends = () => { const all = []; for (let d = 0; d < 3; d++) for (let m = 0; m < 64; m++) { const A = m & 1 ? 511 : 0, x = m >> 1, B = x << 4 | x >> 4; let T = d * 5 + B; T ^= A; all.push([A & 128 | T >> 2, d, m]); } return Array.from({ length: 256 }, (_, v) => { const [n, d, m] = all.reduce((a, b) => Math.abs(b[0] - v) < Math.abs(a[0] - v) ? b : a); return n | d << 8 | m << 10; }); };
const ASTC = n => HEAD + `
const int Q[256]=int[](${ends().join()});const int Z3[243]=int[](${thirds().join()});const int N=${n},ST=${n === 3 ? 15 : 7};uint I[16];
float wt(int j){return float(j)/float(ST);}
vec4 use(vec4 t){${n === 3 ? 't.a=1.;' : ''}return t;}
ivec4 snap(vec4 e){ivec4 c=ivec4(clamp(e,0.,1.)*255.+.5);return ivec4(Q[c.x]&255,Q[c.y]&255,Q[c.z]&255,${n === 3 ? '255' : 'Q[c.w]&255'});}
float fit(ivec4 a,ivec4 b,out uint J[16]){vec4 A=vec4(a),D=vec4(b-a);float q=dot(D,D),e=0.;for(int i=0;i<16;i++){vec4 t=T[i]*255.;int k=q>0.?clamp(int(dot(t-A,D)/q*float(ST)+.5),0,ST):0;vec4 c=A+D*wt(k)-t;e+=dot(c,c);J[i]=uint(k);}return e;}
void num(int v[5],int c){int t[5],k=0,p=1;for(int i=0;i<5;i++){t[i]=i<c?(Q[v[i]]>>8)&3:0;k+=t[i]*p;p*=3;}int z=Z3[k];int f[5]=int[](0,2,4,5,7),g[5]=int[](2,2,1,2,1);for(int i=0;i<c;i++){bits(uint(Q[v[i]]>>10),6);bits(uint((z>>f[i])&((1<<g[i])-1)),g[i]);}}
void main(){load(ivec2(gl_FragCoord.xy));vec4 m=vec4(0.),lo=vec4(1.),hi=vec4(0.);for(int i=0;i<16;i++){T[i]=use(T[i]);m+=T[i];lo=min(lo,T[i]);hi=max(hi,T[i]);}m/=16.;
mat4 C=mat4(0.);for(int i=0;i<16;i++){vec4 d=T[i]-m;C+=outerProduct(d,d);}
vec4 v=hi-lo;{int k=0;float b=-1.;for(int i=0;i<4;i++)if(C[i][i]>b){b=C[i][i];k=i;}if(b>0.)v=C[k];}for(int i=0;i<6;i++){vec4 n=C*v;float l=length(n);if(l<1e-9)break;v=n/l;}float vl=length(v);v=vl>0.?v/vl:vec4(.5);
float a=1e9,b=-1e9;for(int i=0;i<16;i++){float t=dot(T[i]-m,v);a=min(a,t);b=max(b,t);}
ivec4 E0=snap(m+v*a),E1=snap(m+v*b);float e=fit(E0,E1,I);
for(int r=0;r<3&&e>0.;r++){float aa=0.,ab=0.,bb=0.;vec4 x=vec4(0.),y=vec4(0.);for(int i=0;i<16;i++){float w=wt(int(I[i])),u=1.-w;aa+=u*u;ab+=u*w;bb+=w*w;x+=u*T[i];y+=w*T[i];}float d=aa*bb-ab*ab;if(abs(d)<1e-5)break;ivec4 p=snap((x*bb-y*ab)/d),q=snap((y*aa-x*ab)/d);uint J[16];float f=fit(p,q,J);if(f>=e)break;e=f;E0=p;E1=q;I=J;}
// the darker end comes first, or the card reads the block in another way
if(E0.x+E0.y+E0.z>E1.x+E1.y+E1.z){ivec4 t=E0;E0=E1;E1=t;for(int i=0;i<16;i++)I[i]=uint(ST)-I[i];}
B=uint[](0u,0u,0u,0u);at=0;bits(${n === 3 ? '578u' : '83u'},11);bits(0u,2);bits(${n === 3 ? '8u' : '12u'},4);num(int[](E0.x,E1.x,E0.y,E1.y,E0.z),5);num(int[](E1.z,E0.w,E1.w,0,0),${n === 3 ? 1 : 3});
int p=127;for(int i=0;i<16;i++)for(int k=0;k<${n === 3 ? 4 : 3};k++){B[p>>5]|=((I[i]>>k)&1u)<<(p&31);p--;}O=uvec4(B[0],B[1],B[2],B[3]);}`;
// eac: a middle, one of 16 rows of eight steps, and how wide they are. Written from the highest byte down, and the points column by column
const EAC1 = HEAD + `
const int R[64]=int[](3,6,9,15,3,7,10,13,2,5,8,13,2,4,6,13,3,6,8,12,3,7,9,11,4,7,8,11,3,5,8,11,2,6,8,10,2,5,8,10,2,4,8,10,2,5,7,10,3,4,7,10,1,2,3,10,4,6,8,9,3,5,7,9);
uint swap(uint v){return (v>>24)|((v>>8)&0xff00u)|((v<<8)&0xff0000u)|(v<<24);}
uvec2 one(int c){float lo=1.,hi=0.;for(int i=0;i<16;i++){lo=min(lo,T[i][c]);hi=max(hi,T[i][c]);}lo*=255.;hi*=255.;float be=1e9;int bb=0,bm=1,bt=13;
for(int t=0;t<16&&be>.5;t++){float top=float(R[t*4+3]);int m0=int(floor((hi-lo)/(2.*top-1.)));for(int m=max(m0,1);m<=min(m0+1,15);m++){int b=clamp(int((lo+hi)*.5+float(m)*.5),0,255);float e=0.;for(int i=0;i<16&&e<be;i++){float d=T[i][c]*255.-float(b)-.5,g=1e9;for(int k=0;k<4;k++){float r=float(R[t*4+k]);g=min(g,min(abs(d+r*float(m)),abs(d-(r-1.)*float(m))));}e+=g*g;}if(e<be){be=e;bb=b;bm=m;bt=t;}}}
uint H=(uint(bb)<<24)|(uint(bm)<<20)|(uint(bt)<<16),L=0u;for(int i=0;i<16;i++){float d=T[(i&3)*4+(i>>2)][c]*255.-float(bb)-.5,g=1e9;uint s=0u;for(int k=0;k<4;k++){float r=float(R[bt*4+k]),x=abs(d+r*float(bm)),y=abs(d-(r-1.)*float(bm));if(x<g){g=x;s=uint(k);}if(y<g){g=y;s=uint(k+4);}}int o=45-3*i;if(o>=32)H|=s<<(o-32);else{L|=s<<o;if(o>29)H|=s>>(32-o);}}
return uvec2(swap(H),swap(L));}`;
const EAC2 = EAC1 + `void main(){load(ivec2(gl_FragCoord.xy));O=uvec4(one(ch.x),one(ch.y));}`, EACH = EAC1 + `void main(){ivec2 q=ivec2(gl_FragCoord.xy);int n=2*(q.y*bw+q.x);load(ivec2(n%bw,n/bw));O.xy=one(ch.x);n++;load(ivec2(n%bw,n/bw));O.zw=one(ch.x);}`;
const DESK = { four: BC7, three: BC7, two: BC5, one: BC4 }, HAND = { four: () => ASTC(4), three: () => ASTC(3), two: EAC2, one: EACH };
export class Squeezer {
  // null where the card cannot read it, and for a week where it gave up over it (main.js, webglcontextlost). Computers read bc, phones astc and eac
  static of(gl) {
    const x = n => gl.getExtension(n), Q = globalThis.location?.search || ''; if (/[?&]loose/.test(Q) || Date.now() - (+globalThis.localStorage?.getItem('hob.loose') || 0) < 6048e5) return null; const a = x('EXT_texture_compression_bptc'), b = x('EXT_texture_compression_rgtc'), c = x('WEBGL_compressed_texture_astc'), d = x('WEBGL_compressed_texture_etc');
    if (a && b && !/[?&]astc/.test(Q)) return new Squeezer(gl, DESK, { four: a.COMPRESSED_RGBA_BPTC_UNORM_EXT, three: a.COMPRESSED_RGBA_BPTC_UNORM_EXT, colour: a.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT, two: b.COMPRESSED_RED_GREEN_RGTC2_EXT, one: b.COMPRESSED_RED_RGTC1_EXT });
    return c && d ? new Squeezer(gl, HAND, { four: c.COMPRESSED_RGBA_ASTC_4x4_KHR, three: c.COMPRESSED_RGBA_ASTC_4x4_KHR, colour: c.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR, two: d.COMPRESSED_RG11_EAC, one: d.COMPRESSED_R11_EAC }) : null;
  }
  constructor(gl, code, F) { this.gl = gl; this.code = code; this.F = F; this.P = {}; this.w = 0; this.work = 0; this.q = Promise.resolve(); }
  // Not too much at once, or a weak card gives up: await this before a picture of n points. After every four million the card finishes what it has first
  gate(n) { return this.q = this.q.then(() => (this.work += n) > 4e6 ? (this.work = n, this.done()) : null); }
  done() { const gl = this.gl, f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); return new Promise(r => { let i = 0; const look = () => { if (!f || gl.isContextLost() || gl.getSyncParameter(f, gl.SYNC_STATUS) === gl.SIGNALED || ++i > 500) { gl.deleteSync(f); r(); } else setTimeout(look, 2); }; setTimeout(look, 0); }); }
  prog(k) {
    const gl = this.gl, sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, p = gl.createProgram(), v = sh(gl.VERTEX_SHADER, `#version 300 es\nvoid main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(q,0.,1.);}`), f = sh(gl.FRAGMENT_SHADER, typeof this.code[k] === 'function' ? this.code[k]() : this.code[k]);
    gl.attachShader(p, v); gl.attachShader(p, f); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('squeeze ' + gl.getProgramInfoLog(p) + gl.getShaderInfoLog(f)); gl.deleteShader(v); gl.deleteShader(f); return { p, ...Object.fromEntries(['S', 'lv', 'ch', 'bw', 'sr'].map(n => [n, gl.getUniformLocation(p, n)])) };
  }
  // First half. src: a picture of W x H on the card with its smaller ones (levels of them), W and H by four; jobs: [how, c], colour for a picture the card reads as SRGB8, c which channels (two, one). What comes out lies in a buffer of the card.
  // Leaves the state of the card behind: R.r.resetState()
  cook(src, W, H, levels, jobs) {
    const gl = this.gl, parts = []; let n = 0; this.fb ??= gl.createFramebuffer(); this.va ??= gl.createVertexArray(); const w0 = Math.ceil(Math.max(W, H) / 4); gl.activeTexture(gl.TEXTURE0);
    if (this.w < w0) { if (this.t) gl.deleteTexture(this.t); this.w = w0; this.t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32UI, w0, w0); }
    jobs.forEach(([how], j) => { for (let l = 0; l < levels; l++) { const w = Math.max(1, W >> l), h = Math.max(1, H >> l), x = Math.ceil(w / 4), y = Math.ceil(h / 4), rows = how === 'one' ? Math.ceil(y / 2) : y; parts.push({ j, l, w, h, x, rows, at: n, size: x * y * (how === 'one' ? 8 : 16) }); n += x * rows * 16; } });
    const buf = gl.createBuffer(); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, buf); gl.bufferData(gl.PIXEL_PACK_BUFFER, n, gl.STREAM_COPY); gl.bindVertexArray(this.va); for (const x of [gl.BLEND, gl.DEPTH_TEST, gl.SCISSOR_TEST, gl.STENCIL_TEST, gl.CULL_FACE]) gl.disable(x); gl.colorMask(true, true, true, true); gl.bindTexture(gl.TEXTURE_2D, src); gl.pixelStorei(gl.PACK_ALIGNMENT, 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.t, 0); gl.drawBuffers([gl.COLOR_ATTACHMENT0]); gl.readBuffer(gl.COLOR_ATTACHMENT0); let was = -1;
    for (const q of parts) { const [how, c = [0, 1]] = jobs[q.j], k = how === 'colour' ? 'three' : how, P = this.P[k] ??= this.prog(k); if (was !== q.j) { was = q.j; gl.useProgram(P.p); gl.uniform1i(P.S, 0); if (P.sr) gl.uniform1i(P.sr, how === 'colour' ? 1 : 0); if (P.ch) gl.uniform2i(P.ch, c[0], c[1] ?? 0); } gl.uniform1i(P.lv, q.l); if (P.bw) gl.uniform1i(P.bw, q.x); gl.viewport(0, 0, q.x, q.rows); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, 0, q.x, q.rows, gl.RGBA_INTEGER, gl.UNSIGNED_INT, q.at); }
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { buf, parts, jobs };
  }
  // Second half: into the pictures it is for, one for each job, [texture, layer] or a plain texture. In the middle of play some frames later, or the card has to be waited for
  serve({ buf, parts, jobs }, dst) {
    const gl = this.gl; gl.activeTexture(gl.TEXTURE0); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, buf);
    for (const { j, l, w, h, at, size } of parts) { const d = dst[j], f = this.F[jobs[j][0]]; if (Array.isArray(d)) { gl.bindTexture(gl.TEXTURE_2D_ARRAY, d[0]); gl.compressedTexSubImage3D(gl.TEXTURE_2D_ARRAY, l, 0, 0, d[1], w, h, 1, f, size, at); } else { gl.bindTexture(gl.TEXTURE_2D, d); gl.compressedTexSubImage2D(gl.TEXTURE_2D, l, 0, 0, w, h, f, size, at); } }
    gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null); gl.deleteBuffer(buf); gl.bindTexture(gl.TEXTURE_2D, null); gl.bindTexture(gl.TEXTURE_2D_ARRAY, null);
  }
  // an empty one, S x H (x layers), with room for all its smaller pictures
  room(how, W, H, levels, layers = 0, aniso = 1, wrap = this.gl.REPEAT) {
    const gl = this.gl, T = layers ? gl.TEXTURE_2D_ARRAY : gl.TEXTURE_2D, id = gl.createTexture(), e = gl.getExtension('EXT_texture_filter_anisotropic'), f = this.F[how]; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(T, id); if (layers) gl.texStorage3D(T, levels, f, W, H, layers); else gl.texStorage2D(T, levels, f, W, H);
    gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(T, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(T, gl.TEXTURE_WRAP_T, wrap); if (e) gl.texParameterf(T, e.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(aniso, gl.getParameter(e.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); return id;
  }
}
// a texture of the card in the hands of three.js
export function adopt(R, t, id) { const p = R.r.properties.get(t); p.__webglTexture = id; p.__webglInit = true; p.__version = t.version; t.addEventListener('dispose', () => R.r.getContext().deleteTexture(id)); return t; }
