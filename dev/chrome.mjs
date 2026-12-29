// Chrome for the tests: with the graphics chip on a Mac, drawn by the processor everywhere else
import { chromium as pw } from 'playwright-core';
const mac = process.platform === 'darwin';
export const CHROME = process.env.CHROME || (mac ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : '/opt/pw-browsers/chromium');
export const GL = mac ? ['--use-angle=metal', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
// Chrome on a Mac moves the real mouse when a page holds it, even without a window. So pages of the tests get a stand-in: the same events, the real mouse stays where it is
const noGrab = () => {
  addEventListener('webglcontextlost', () => console.warn('CONTEXT_LOST: the page has lost its graphics'), true);
  if (window.noGrab) return; window.noGrab = true; let el = null; const tell = () => Promise.resolve().then(() => document.dispatchEvent(new Event('pointerlockchange')));
  Object.defineProperty(Document.prototype, 'pointerLockElement', { configurable: true, get: () => el });
  Element.prototype.requestPointerLock = function () { el = this; return tell(); }; Document.prototype.exitPointerLock = function () { if (el) { el = null; tell(); } };
};
// What the card refuses is only said in the page's console, and the picture just lacks it. So it is printed here, and the test fails
const refused = new Set(), listen = p => p.on('console', m => { const t = m.text(); if (!/GL_INVALID|INVALID_(OPERATION|ENUM|VALUE|FRAMEBUFFER)|too many errors|Shader Error|CONTEXT_LOST|Error creating WebGL context|Failed to allocate/.test(t)) return; const k = t.replace(/^\[.*?\]/, '').slice(0, 300); if (!refused.has(k)) { refused.add(k); console.log('GL REFUSED ' + k); } });
process.on('exit', () => { if (refused.size) process.exitCode = 1; });
export const tame = x => { if (x.pages) { x.pages().forEach(listen); x.on('page', listen); } else listen(x); return x.addInitScript(noGrab).then(() => x); };
export const chromium = {
  launch: async o => { const b = await pw.launch(o); if (o?.headless === false) return b; const nc = b.newContext.bind(b), np = b.newPage.bind(b); b.newContext = q => nc(q).then(tame); b.newPage = q => np(q).then(tame); return b; },
  launchPersistentContext: async (d, o) => { const x = await pw.launchPersistentContext(d, o); return o?.headless === false ? x : tame(x); }
};
