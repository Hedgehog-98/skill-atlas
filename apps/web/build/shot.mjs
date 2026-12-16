// 用 playwright-core 驱动本机 Chrome 做截图与交互验收。
// 用法：node build/shot.mjs <outDir> [--mobile|--pc|--both]
// 输出：outDir/<page>.png（mobile 390×844，pc 1440×896）+ 控制台错误清单
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('/Users/panjunfu/node_modules/playwright-core');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(process.argv[2] || path.join(__dirname, '..', '.shots'));
fs.mkdirSync(outDir, { recursive: true });
const mode = process.argv[3] || '--both';
const BASE = process.env.BASE_URL || 'http://127.0.0.1:4173/';

const PAGES = [
  ['index', 'pages/index/index'],
  ['catalog', 'pages/catalog/catalog'],
  ['skill-form', 'pages/skill-form/skill-form'],
  ['skill-detail', 'pages/skill-detail/skill-detail?id=sk_badminton'],
  ['practice', 'pages/practice/practice'],
  ['plan', 'pages/plan/plan'],
  ['badges', 'pages/badges/badges'],
  ['timeline', 'pages/timeline/timeline'],
  ['profile', 'pages/profile/profile']
];

const errors = [];

async function shot(browser, viewport, prefix, pages) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, locale: 'zh-CN' });
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error') errors.push('[' + prefix + '] console: ' + m.text()); });
  page.on('pageerror', (e) => errors.push('[' + prefix + '] pageerror: ' + e.message));
  for (const [name, route] of pages) {
    await page.goto(BASE + '#/' + route, { waitUntil: 'networkidle' });
    // 首次引导会盖住首页：截图前点「跳过」
    await page.waitForTimeout(260);
    const skip = await page.$('.onboard-panel .sheet-btn.ghost');
    if (skip) { await skip.click(); await page.waitForTimeout(160); }
    // 鼠标移出内容区：避免悬停态影响截图（页面切换后指针会停在旧位置）
    await page.mouse.move(1, 1);
    await page.waitForTimeout(120);
    await page.screenshot({ path: path.join(outDir, prefix + '-' + name + '.png') });
    console.log('shot', prefix + '-' + name);
  }
  await ctx.close();
}

const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  args: ['--no-sandbox', '--disable-gpu']
});
try {
  if (mode !== '--pc') await shot(browser, { width: 390, height: 844 }, 'h5', PAGES);
  if (mode !== '--mobile') await shot(browser, { width: 1440, height: 896 }, 'pc', PAGES);
} finally {
  await browser.close();
}
if (errors.length) {
  console.log('\nERRORS:');
  errors.forEach((e) => console.log('  ' + e));
  process.exitCode = 2;
} else {
  console.log('\nno console errors');
}
