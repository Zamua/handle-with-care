// Chrome for the tests: with the graphics chip on a Mac, drawn by the processor everywhere else
import { chromium as pw } from 'playwright-core';
const mac = process.platform === 'darwin';
export const CHROME = process.env.CHROME || (mac ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : '/opt/pw-browsers/chromium');
export const GL = mac ? ['--use-angle=metal', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
// Chrome on a Mac moves the real mouse when a page holds it, even without a window. So pages of the tests get a stand-in: the same events, the real mouse stays where it is
const noGrab = () => {
  if (window.noGrab) return; window.noGrab = true; let el = null; const tell = () => Promise.resolve().then(() => document.dispatchEvent(new Event('pointerlockchange')));
  Object.defineProperty(Document.prototype, 'pointerLockElement', { configurable: true, get: () => el });
  Element.prototype.requestPointerLock = function () { el = this; return tell(); }; Document.prototype.exitPointerLock = function () { if (el) { el = null; tell(); } };
};
export const tame = x => x.addInitScript(noGrab).then(() => x);
export const chromium = {
  launch: async o => { const b = await pw.launch(o); if (o?.headless === false) return b; const nc = b.newContext.bind(b), np = b.newPage.bind(b); b.newContext = q => nc(q).then(tame); b.newPage = q => np(q).then(tame); return b; },
  launchPersistentContext: async (d, o) => { const x = await pw.launchPersistentContext(d, o); return o?.headless === false ? x : tame(x); }
};
