// Renders the icon/splash SVGs (made from the game's own Teapot artwork in src/app.tsx) to PNGs with headless Chrome.
const { chromium } = require('/workspace/projects/sunnis-tea-party/sunnis-v1-test/playwright-core');
const fs = require('fs'), path = require('path');
const A = __dirname, RES = path.join(A, '..', 'android', 'app', 'src', 'main', 'res');
const read = f => fs.readFileSync(path.join(A, f), 'utf8');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage();
  const shot = async (svg, w, h, out, transparent) => {
    await p.setViewportSize({ width: w, height: h });
    const html = '<html><body style="margin:0;background:' + (transparent ? 'transparent' : '#FFF3E6') + '">' +
      svg.replace(/SIZEW/g, w).replace(/SIZEH/g, h).replace(/SIZE/g, w) + '</body></html>';
    await p.setContent(html);
    await p.screenshot({ path: out, omitBackground: !!transparent, clip: { x: 0, y: 0, width: w, height: h } });
  };
  const dens = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
  for (const [d, k] of Object.entries(dens)) {
    const dir = RES + '/mipmap-' + d;
    await shot(read('icon-foreground.svg'), Math.round(108 * k), Math.round(108 * k), dir + '/ic_launcher_foreground.png', true);
    await shot(read('icon-legacy.svg'), Math.round(48 * k), Math.round(48 * k), dir + '/ic_launcher.png', true);
    await shot(read('icon-round.svg'), Math.round(48 * k), Math.round(48 * k), dir + '/ic_launcher_round.png', true);
  }
  await shot(read('icon-512.svg'), 512, 512, A + '/sunnis-tea-party-icon-512.png', true);
  const splashes = { 'drawable/splash.png': [480, 320],
    'drawable-land-mdpi/splash.png': [480, 320], 'drawable-land-hdpi/splash.png': [800, 480], 'drawable-land-xhdpi/splash.png': [1280, 720], 'drawable-land-xxhdpi/splash.png': [1600, 960], 'drawable-land-xxxhdpi/splash.png': [1920, 1280],
    'drawable-port-mdpi/splash.png': [320, 480], 'drawable-port-hdpi/splash.png': [480, 800], 'drawable-port-xhdpi/splash.png': [720, 1280], 'drawable-port-xxhdpi/splash.png': [960, 1600], 'drawable-port-xxxhdpi/splash.png': [1280, 1920] };
  for (const [f, [w, h]] of Object.entries(splashes)) {
    const s = Math.min(w, h) / 108 * 0.55;
    const svg = read('splash.svg').replace(/CX/g, w / 2).replace(/CY/g, h / 2).replace(/SC/g, s.toFixed(3));
    await shot(svg, w, h, RES + '/' + f, false);
  }
  await b.close();
})();
