// On the train, on the box behind the dining car: a tin of soup and a note. Who takes it: snow_rules.js
import * as THREE from 'three'; import { COMMON } from '../gfx/shaders.js'; import { mat } from '../gfx/render.js'; import { Prop } from '../gfx/model.js'; import { SOUP } from './snow_rules.js';
export class Gift {
  constructor(R) {
    this.R = R; this.can = new Prop(R, 'soup'); this.can.mesh.scale.setScalar(1.7); this.can.mesh.rotation.y = .1; const c = document.createElement('canvas'); c.width = 512; c.height = 320; const g = c.getContext('2d'), T = this.T = new THREE.CanvasTexture(c); T.anisotropy = 8;
    const write = () => { g.fillStyle = '#f6ecd2'; g.fillRect(0, 0, 512, 320); g.fillStyle = '#d8402c'; g.beginPath(); g.arc(256, 30, 13, 0, 7); g.fill(); g.fillStyle = '#22304f'; g.textAlign = 'center'; g.font = '84px L'; g.fillText('Keep warm.', 256, 166); g.textAlign = 'right'; g.fillText('D.', 452, 272); T.needsUpdate = true; };
    this.note = new THREE.Mesh(new THREE.PlaneGeometry(.96, .60), mat('out vec2 u; void main(){u=uv;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}', COMMON + 'uniform sampler2D uT; uniform float uK; in vec2 u; out vec4 o; void main(){vec3 c=texture(uT,u).rgb;o=vec4(c*c*uK*(.88+.12*u.y),0.);}', { uniforms: { uT: { value: T }, uK: { value: 1.5 } } }));
    this.note.rotation.z = -.05; write(); R.scene.add(this.note); document.fonts.load('84px L').then(() => { write(); R.r.initTexture(T); }, () => { });
  }
  // back: how far the wagon has rolled away. dark: in a tunnel
  step(on, taken, back, dark) { on = on && back < 90; this.note.visible = on; this.can.on = on && !taken; if (!on) return; this.note.position.set(SOUP.x + .95, SOUP.y - .66, SOUP.z + .372 + back); this.note.material.uniforms.uK.value = 1.5 - 1.2 * dark; this.can.mesh.position.set(SOUP.x, SOUP.y + .2, SOUP.z + back); }
  dispose() { this.can.dispose(); this.R.scene.remove(this.note); this.note.geometry.dispose(); this.note.material.dispose(); this.T.dispose(); }
}
