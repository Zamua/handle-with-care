// Chrome for the tests: with the graphics chip on a Mac, drawn by the processor everywhere else
const mac = process.platform === 'darwin';
export const CHROME = process.env.CHROME || (mac ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : '/opt/pw-browsers/chromium');
export const GL = mac ? ['--use-angle=metal', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
