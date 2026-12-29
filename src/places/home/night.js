// What hangs in the night sky and what the bombs came on: the ship's tugs with their searchlights, the tea trolley, the teapot on Hob's roof; and the scene of the arrival.
// { k: 'tugs', L: [[x, y, z, a], ...] }. Tugs over houses that go up and down move with them (fights.js)
import * as THREE from 'three'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'; import { Bombs } from '../../gfx/bombs.js'; import { mat } from '../../gfx/render.js'; import { COMMON } from '../../gfx/shaders.js'; import { duo } from '../../film.js'; import { LINES } from '../home_story.js';
const V3 = THREE.Vector3, M4 = THREE.Matrix4, { sin, cos, min, max, abs, hypot, PI, random } = Math, DEG = PI / 180, UP = new V3(0, 1, 0), q = new THREE.Quaternion(), eu = new THREE.Euler(), M = new M4(), N = new M4(), a = new V3(), b = new V3(), one = new V3(1, 1, 1);
export const POT = [-82.3, 12.82, 48.1], ROCK = [83.3, 6.2, 49.9], SPOT = [[81.4, 47.2, .4], [82.6, 52.6, 2.6], [85.6, 48.4, -.7], [80.8, 49.6, .9], [84.6, 53.2, 2.9], [86.4, 50.8, -1.6], [83.2, 46.4, 0]];
const ropes = n => mat(COMMON + `uniform vec4 uDent; uniform float uTorn, uWide, uTop; uniform vec4 uNet; in float aSide; out vec3 vW; out vec2 vU; void main(){vec3 p=position;vec3 q=p;vec2 k=clamp((p.xz-uNet.xy)/(uNet.zw-uNet.xy),0.,1.);float e=16.*k.x*(1.-k.x)*k.y*(1.-k.y);p.y-=.55*e*(.8+.2*sin(uTime*.9+p.x*.2));float d=length(p.xz-uDent.xz);if(uTorn<=0.){float g=max(0.,d-uWide);p.y-=uDent.w*1.5*exp(-g*g*.22)*exp(-uDent.y*4.)*cos(uDent.y*13.);}else p.y-=max(0.,uTorn*9.-d*.35)*uTorn*2.4*max(e,min(aSide,1.));if(aSide>0.){float t=min(uTop-q.y,3.)/3.,w=.07*t*(sin(uTime*.8+q.y*.5+(q.x+q.z)*.6)+sin(uTime*1.3-(q.x+q.z)*.23));if(aSide<1.5)p.z+=w;else p.x+=w;}vU=aSide<.5?p.xz:aSide<1.5?q.xy:q.zy;vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  COMMON + `uniform vec4 uDent; uniform float uTorn; in vec3 vW; in vec2 vU; out vec4 o; void main(){vec2 u=vU/.62,f=abs(fract(u)-.5),w=fwidth(u);vec2 s=smoothstep(.055+w*.7,vec2(.04),.5-f);float a=max(s.x,s.y);a=mix(a,.16,smoothstep(.25,.7,max(w.x,w.y)));if(uTorn>0.&&length(vW.xz-uDent.xz)<uTorn*16.)discard;if(a<.04)discard;vec3 c=vec3(.62,.50,.34)*(uSunCol*max(uSun.y,0.)*.5+uZen*3.+vec3(.05,.045,.04));o=vec4(air(c,vW),a);}`, { transparent: true, side: THREE.DoubleSide, uniforms: { uDent: { value: new THREE.Vector4(0, 9, 0, 0) }, uTorn: { value: 0 }, uWide: { value: 0 }, uTop: { value: n.y }, uNet: { value: new THREE.Vector4(n.box[0], n.box[2], n.box[1], n.box[3]) } } });
// its top and the four sides that hang down from it to the ground, where home_rules.js stops him
const hung = n => { const [x0, x1, z0, z1] = n.box, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, h = n.y - 1, side = (w, x, z, turn) => new THREE.PlaneGeometry(w, h, Math.ceil(w / 1.2), 12).rotateY(turn).translate(x, n.y - h / 2, z), L = [[new THREE.PlaneGeometry(x1 - x0, z1 - z0, 48, 72).rotateX(-PI / 2).translate(cx, n.y, cz), 0], [side(x1 - x0, cx, z0, 0), 1], [side(x1 - x0, cx, z1, 0), 1], [side(z1 - z0, x0, cz, PI / 2), 2], [side(z1 - z0, x1, cz, PI / 2), 2]]; return mergeGeometries(L.map(([g, k]) => g.setAttribute('aSide', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(k), 1)))); };
const S = { on: 0, p: new V3(), yaw: 0, roll: 0, tip: 0, wheel: null, pip: new V3() };      // the trolley of the scene
// the searchlights of the big ship: each wanders over the roofs in its own time
const EYE = [[-92, 0, 26, 40, .11, 0], [-60, 20, 34, 30, .083, 2.1], [30, -20, 60, 40, .06, 4]];
export default {
  id: 'night',
  ent(G, e) { if (e.k !== 'tugs') return false; G.tugs = e.L.map(([x, y, z, w]) => ({ p: new V3(x, y, z), yaw: w * DEG })); return true; },
  place: { gear: 'home_gear.bin' },
  
  make(X) {
    let G_ = null, row = null, net = null, torn = 9; const hole = new V3(); const begin = () => { G_ = { trolley: new X.Gear(X.R, 'trolley', 1), pot0: new X.Gear(X.R, 'pot0', 1), tug: new X.Gear(X.R, 'tug', 8), balloon: new X.Gear(X.R, 'balloon', 6) }; row = new Bombs(X.R, 7); }, bomb = (x, y, z, yaw, s = 1.3, tip = 0) => { q.setFromEuler(eu.set(tip, yaw + PI, 0, 'YXZ')); row.bomb(M.compose(a.set(x, y + .245 * s, z), q, b.setScalar(s))); };
    return {
      who: { trolley: o => o.copy(S.p), pip: o => o.copy(S.pip), pot: o => o.set(POT[0], POT[1] + .3, POT[2]) }, get trip() { return S; },
      // the net: meshes of rope, a dent where he bounced, and when it tears it opens from there
      net(dt, G) { const n = G.home?.net; if (!n) return; if (!net) { net = new THREE.Mesh(hung(n), ropes(n)); net.frustumCulled = false; net.renderOrder = 5; X.R.scene.add(net); }
        const U = net.material.uniforms, d = n.dent; if (n.on) torn = 0; else torn += dt; net.visible = torn < 3.4; U.uTorn.value = torn; U.uWide.value = d.wide || 0; if (n.on) U.uDent.value.set(d.p.x, d.t, d.p.z, d.k); else U.uDent.value.set(hole.x, 0, hole.z, 0); },
      leave() { if (net) { X.R.scene.remove(net); net.geometry.dispose(); net.material.dispose(); net = null; } if (G_) for (const k in G_) G_[k].dispose(); row?.hide(); G_ = null; }, reset() { S.on = 0; torn = 9; },
      on: { nettorn({ p }) { hole.copy(p); torn = 0; X.snd('rip', p); X.cam.hit(.6); } },
      over: { arrive() { S.on = 0; X.hob.on = true; X.G.quiet = false; X.G.hero.lock = false; X.G.hero.put(78, 6.22, 48, PI); X.cam.snap(X.G.hero, PI); X.begin(); } },
      tick(dt, G) {
        if (!G) return; if (!G_) begin(); const T = X.T, C = X.R.cam.position, fl = X.stage.fleet; for (const k in G_) G_[k].begin(); row.begin(dt);
        for (const [i, t] of (G.tugs || []).entries()) { const l = G.fights?.lifted.find(l => hypot(l.at.x - t.p.x, l.at.z - t.p.z) < 1); G_.tug.add(M.compose(a.set(t.p.x, t.p.y + (l ? l.k * l.h : 0) + sin(T * .7 + i) * .1, t.p.z), q.setFromAxisAngle(UP, t.yaw + sin(T * .2 + i * 2) * .1), b.setScalar(1.15))); }
        for (const b_ of G.home?.balloons || []) G_.balloon.add(M.compose(a.copy(b_.m.pos), q.setFromAxisAngle(UP, .3), one));
        this.net(dt, G);
        // searchlights, the ones nearest to the camera
        const bp = X.stage.bargeP; if (bp && !X.stage.parked) for (const [x, z, rx, rz, v, o] of EYE) { a.set(x + sin(T * v + o) * rx, 0, z + sin(T * v * 1.7 + o * 2) * rz); b.set(bp.x + (x + 60) * .12, bp.y - 6, bp.z - 8 + z * .2); const far = (X.scene || X.act.boss) && hypot(C.x + 80.4, C.z - 27.3) < 45 ? min(1, max(0, (hypot(a.x + 80.4, a.z - 27.3) - 26) / 8)) : 1; const u = min(1, max(0, C.y / b.y)), out = min(1, max(0, (hypot(C.x - a.x - (b.x - a.x) * u, C.z - a.z - (b.z - a.z) * u) - 5.5 + 4.7 * u) / 4)), k = far * out; if (k > .02) fl.beam(a, 5.5, b, .8, .22 * k); }   // gone while the camera is inside: its far side would cut a hard line into floor and roof.   // not between him and those he fights or talks to
        if (!(X.G.done.has('taken') || X.act.house?.pot || X.act.potgone)) G_.pot0.add(M.compose(a.set(...POT), q.setFromAxisAngle(UP, .7), b.setScalar(1.05)), .78, .60, .82);
        // the trolley: in the scene it flies, afterwards it lies on the rock and the bombs hop round it
        if (S.on) { M.compose(S.p, q.setFromEuler(eu.set(S.tip, S.yaw, S.roll, 'YXZ')), one); G_.trolley.add(N.copy(M)); for (let i = 0; i < 6; i++) { const p = i < 4 ? new V3((i & 1 ? 1 : -1) * .5, -.3, (i & 2 ? 1 : -1) * .4) : new V3((i & 1 ? 1 : -1) * .3, 1.12, -.95); p.applyMatrix4(N); if (i === 5) S.pip.copy(p).y += .3; bomb(p.x, p.y, p.z, S.yaw + (i === 5 ? S.look || 0 : 0), 1.15, i < 4 ? -.2 : 0); if (i < 4 && random() < dt * 40) X.fx.puff(p.setY(p.y - .1), 1, random() < .5 ? '#ffd27a' : '#e8dcd0', .25, .5, .5); } }
        else if (hypot(C.x - ROCK[0], C.z - ROCK[2]) < 90) { G_.trolley.add(M.compose(a.set(ROCK[0], ROCK[1] + .52, ROCK[2]), q.setFromEuler(eu.set(.1, .5, PI / 2 - .06, 'YXZ')), one)); for (const [i, [x, z, w]] of SPOT.entries()) bomb(x, 6.22 + max(0, sin(T * 6 + i * 1.9)) * (sin(T * .7 + i * 3) > .5 ? .22 : 0), z, w + sin(T * .6 + i) * .3); }
        for (const k in G_) G_[k].end(); row.end();
      },
    };
  },
  films(K) {
    const { act, snd, v, sm, hob } = K, H = () => K.G.hero, COL = '#cfe0ff', WARM = '#ffd9a0', lamp = (w = .6, r = 1.8, y = .5, k = 1, col = WARM) => ({ at: () => { const h = H(); return [h.pos.x + sin(h.yaw + w) * r, h.pos.y + 1.1 + y, h.pos.z + cos(h.yaw + w) * r]; }, col, r: 4, k }), before = (w, r, y = 0) => () => { const h = H(), p = K.who('hob', v()); return [p.x + sin(h.yaw + w) * r, p.y + y, p.z + cos(h.yaw + w) * r]; };
    // where the trolley is u seconds after the first picture: in from the open sea, low over the water
    const fly = (u, o = {}) => { S.on = 1; S.p.set(300 - u * 8.4, 21 + sin(u * .9) * .5, 66 - u * .5); S.yaw = -PI / 2 - .06; S.roll = sin(u * 1.3) * .05; S.tip = -.06 + sin(u * 1.7) * .02; S.look = 0; Object.assign(S, o); ride(); }, ride = () => { const h = H(); h.put(S.p.x + sin(S.yaw) * .3, S.p.y + .9, S.p.z + cos(S.yaw) * .3, S.yaw); /* well forward: the two bombs behind him need room beside what he has on his back */ h.st = 'ground'; h.lock = true; h.landT = 9; h.vel.set(0, 0, 0); }; let u0 = 0; const on = t0 => ({ go() { u0 = t0; }, each: t => fly(t0 + t) });
    const arrive = {
      lines: LINES.arrive, light: [lamp()],
      start() { K.G.quiet = true; K.music('title'); hob.on = true; hob.watch(null); fly(0); },
      shots: [
        { t: 6.2, card: ['Pell Quay', 'In the middle of the night'], light: [{ at: ['trolley', 2, 2.4, 1.6], col: WARM, r: 5, k: .9 }], ...on(0), cam: { at: ['trolley', 5.4, 2.2, 3.2], look: ['trolley', -20, 1.2, -4], to: { at: ['trolley', 4.2, 1.9, 1.6], look: ['trolley', -20, 2.6, -2] }, ease: 'io', mm: 26, hand: .15, f: 11, focus: 'trolley' }, do: [[.1, () => snd('motor')]] },
        { say: 0, pre: .3, post: .4, light: [{ at: ['pip', -1.2, .7, 1.2], col: WARM, r: 3, k: 1 }], ...on(8), cam: { at: ['pip', -1.7, .25, 1.0], look: ['pip', 0, -.02, 0], to: { at: ['pip', -1.45, .22, .85] }, ease: 'lin', mm: 38, hand: .2, f: 3 } },
        { say: 1, pre: .7, post: .7, mood: 'ok', ...on(12), cam: { at: before(-.42, 1.7, -.02), look: ['hob', 0, -.10, 0], to: { at: before(-.34, 1.5, -.02) }, ease: 'lin', mm: 46, hand: .15, f: 3 } },
        { say: 2, off: 1, pre: .8, post: .6, light: [], ...on(12), cam: { at: [40, 30, 60], look: [-70, 62, 14], to: { at: [24, 28, 56], look: [-72, 48, 12] }, ease: 'io', mm: 30, hand: .12, f: 14 }, do: [[.1, () => snd('tannoy')], [2.2, () => snd('crumple', v(-70, 30, 14))]] },
        { say: 3, pre: .4, post: .3, ...duo(H, .5, 1.85, { col: WARM }), ...on(14), do: [[.1, () => hob.clock.set('panic', 1)]] },
        { say: 4, pre: .5, cut: .34, light: [{ at: [POT[0] + 2.4, POT[1] + 2.2, POT[2] + 2.6], col: COL, r: 5, k: 1.3 }], ...on(16), cam: { at: [POT[0] + 9, POT[1] + 3.4, POT[2] + 11], look: ['pot', 0, 0, 0], to: { at: [POT[0] + 2.2, POT[1] + .8, POT[2] + 2.7] }, ease: 'io', mm: 46, hand: .1, f: 4, focus: 'pot' } },
        { on: 1, post: .5, mood: 'ok', ...on(17), cam: { at: before(.44, 1.65, -.02), look: ['hob', 0, -.10, 0], to: { at: before(.36, 1.45, -.02) }, ease: 'lin', mm: 46, hand: .15, f: 3 } },
        // a wheel comes off and falls into the sea
        { say: 5, pre: 1.2, post: .5, light: [{ at: ['pip', -1.2, .7, 1.2], col: WARM, r: 3, k: 1 }], go() { }, each: t => fly(21 + t, { roll: .16 * sm(.4, .9, t) + sin(t * 9) * .03, look: .9 * sm(1, 1.4, t) }), cam: { at: ['trolley', -4.6, 1.9, 3.3], look: ['trolley', 0, 1.35, 0], to: { at: ['trolley', -4, 1.8, 2.8] }, ease: 'lin', mm: 34, hand: .25, f: 5 }, do: [[.4, () => { snd('clang', S.p); K.fx.sparks(S.p.clone(), 10, '#ffd88a', 5); }], [1.5, () => K.splash?.(v(S.p.x + 3, 0, S.p.z), .6)]] },
        { say: 6, pre: .1, post: .6, mood: 'wide', light: [{ at: ['trolley', -2, 2, 1.6], col: WARM, r: 5, k: 1 }], go() { snd('fall'); hob.clock.set('panic', 1); }, each(t) { const k = min(1, t / 2.0), e = k * k; S.on = 1; S.p.set(100 - 16.4 * k, 16.5 - 9.7 * e, 53 - 2.6 * k); S.yaw = -PI / 2 + k * .5; S.roll = .2 + sin(t * 11) * .14; S.tip = .30 * k; ride(); }, cam: { at: [74, 7.4, 43], look: ['trolley', 0, .8, 0], mm: 30, hand: .35, f: 8 }, do: [[2.0, () => { snd('boom', v(...ROCK), .7); snd('clang', v(...ROCK)); K.fx.puff(v(...ROCK), 26, '#cbbfa8', .8, 5, .8); K.cam.hit(.9); }]] },
        { t: 3.2, light: [lamp(.7)], go() { S.on = 0; const h = H(); h.put(78, 6.22, 48, PI); h.vel.set(0, 0, 0); h.st = 'ground'; h.lock = true; snd('land', h.pos); hob.play('nod', 1); }, cam: { at: [80.4, 7.5, 45.2], look: ['hob', 0, -.1, 0], to: {}, wait: .9, mm: 30, hand: .2, f: 6, play: 1 } },
      ],
      end() { S.on = 0; hob.watch(null); H().lock = false; K.G.quiet = false; },
    };
    return { arrive };
  },
};
