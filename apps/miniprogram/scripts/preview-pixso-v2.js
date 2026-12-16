// 用无头 Chromium 渲染 pixso-v2/*.html，产出预览图（导入 Pixso 前先自己看一眼）
var path = require('path');
var fs = require('fs');
var { chromium } = require('/Users/panjunfu/node_modules/playwright-core');

var ROOT = path.resolve(__dirname, '..', 'pixso-v2');
var OUT = path.join(ROOT, 'preview');
if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });

var FILES = [
  ['00-design-spec.html', 393, 1480],
  ['01-atlas.html', 393, 852],
  ['02-detail.html', 393, 852],
  ['03-form.html', 393, 852],
  ['04-plan.html', 393, 852],
  ['05-badges.html', 393, 852],
  ['06-timeline.html', 393, 852],
  ['07-profile.html', 393, 852]
];

(async function () {
  // 缓存里 1248 只是占位（无二进制），用实际装好的 1228
  var exe = '/Users/panjunfu/Library/Caches/ms-playwright/chromium-1228/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing';
  var browser = await chromium.launch({ executablePath: exe, args: ['--font-render-hinting=none'] });
  for (var i = 0; i < FILES.length; i++) {
    var f = FILES[i];
    var page = await browser.newPage({ viewport: { width: f[1], height: f[2] }, deviceScaleFactor: 2 });
    await page.goto('file://' + path.join(ROOT, f[0]), { waitUntil: 'load' });
    await page.waitForTimeout(200);
    var name = f[0].replace('.html', '.png');
    await page.screenshot({ path: path.join(OUT, name) });
    var box = await page.evaluate(function () {
      return { w: document.body.scrollWidth, h: document.body.scrollHeight };
    });
    console.log(name, box.w + 'x' + box.h);
    await page.close();
  }
  await browser.close();
})();
