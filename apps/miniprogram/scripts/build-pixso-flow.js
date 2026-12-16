/**
 * 把 dir-1.html 的 5 屏烘焙成「流式布局」静态 HTML，供 Pixso code_to_design 导入。
 *
 * 为什么不用原型的 .pane 结构：
 *   原型里 .pane 是 position:absolute + overflow:auto，靠 JS 往里面塞内容。
 *   code_to_design 只做静态转换，第一次尝试时 .pane 的绝对定位 + 溢出裁切
 *   导致内容整片丢失（导出的 PNG 只剩状态栏和标题）。
 *   改成普通文档流 + 底部 tabbar 绝对定位，图层才完整。
 *
 * 输出：pixso-import/dir-1-flow.html（1965×852，5 屏横向排列）
 */
var path = require('path');
var fs = require('fs');
var pw = require('/Users/panjunfu/node_modules/playwright-core');

var DEMO = path.resolve(__dirname, '..', '..', 'skill-atlas-design', 'design-demos', 'dir-1.html');
var OUT_DIR = path.resolve(__dirname, '..', 'pixso-import');
var W = 393, H = 852, N = 5;

(async function () {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  var browser = await pw.chromium.launch();
  var page = await browser.newPage({ viewport: { width: 2200, height: 2000 } });
  await page.goto('file://' + DEMO, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);

  var screens = await page.evaluate(function () {
    var BANK = {};
    document.querySelectorAll('#bank > [data-screen]').forEach(function (el) {
      BANK[el.getAttribute('data-screen')] = el.innerHTML;
    });
    var out = [];
    document.querySelectorAll('.unit').forEach(function (unit) {
      var home = unit.getAttribute('data-home');
      out.push({
        home: home,
        screen: BANK[home] || '',
        tabbar: (unit.querySelector('.tabbar') || {}).outerHTML || '',
        sbar: (unit.querySelector('.sbar') || {}).outerHTML || '',
        island: (unit.querySelector('.island') || {}).outerHTML || '',
        hbar: (unit.querySelector('.hbar') || {}).outerHTML || '',
        title: (unit.querySelector('.cap b') || {}).textContent || home
      });
    });
    return out;
  });

  var baseCss = await page.evaluate(function () {
    var s = document.querySelector('style');
    return s ? s.textContent : '';
  });
  await browser.close();

  var adaptCss = [
    '',
    '/* ══ Pixso 导入适配：流式布局，不用 .pane 绝对定位 ══ */',
    'html, body { margin: 0; padding: 0; background: #F2F0EA; }',
    'body { width: ' + (W * N) + 'px; height: ' + H + 'px; position: relative; }',
    '.screen { position: absolute; top: 0; width: ' + W + 'px; height: ' + H + 'px;',
    '          background: #F2F0EA; overflow: hidden; }',
    '.flow { position: absolute; top: 54px; left: 0; width: ' + W + 'px; }',
    '.screen .sbar { position: absolute; top: 0; left: 0; right: 0; }',
    '.screen .island { position: absolute; }',
    '.screen .tabbar { position: absolute; bottom: 0; left: 0; right: 0; }',
    '.screen .hbar { position: absolute; }',
    '/* 交互态对静态稿无意义 */',
    '.tb, .row, .box, .gb, .bg, .medal { transition: none !important; }',
    '.tb:hover, .row:hover .rname, .box:hover, .gb:hover, .bg:hover .medal.lit { color: inherit !important; background: inherit !important; transform: none !important; }'
  ].join('\n');

  var body = screens.map(function (s, i) {
    return [
      '  <!-- ' + (i + 1) + '. ' + s.title + ' -->',
      '  <div class="screen" style="left:' + (i * W) + 'px">',
      '    ' + s.sbar,
      '    ' + s.island,
      '    <div class="flow">',
      s.screen,
      '    </div>',
      '    ' + s.tabbar,
      '    ' + s.hbar,
      '  </div>'
    ].join('\n');
  }).join('\n');

  var html = [
    '<!DOCTYPE html>',
    '<html lang="zh-CN"><head><meta charset="utf-8">',
    '<title>技能图谱 · A 解剖 · 5 屏</title>',
    '<style>',
    baseCss,
    adaptCss,
    '</style></head>',
    '<body>',
    body,
    '</body></html>'
  ].join('\n');

  var outFile = path.join(OUT_DIR, 'dir-1-flow.html');
  fs.writeFileSync(outFile, html, 'utf8');
  console.log('已生成:', outFile, '|', (W * N) + '×' + H, '|', fs.statSync(outFile).size, 'bytes');
  console.log('屏序:', screens.map(function (s, i) { return (i + 1) + '.' + s.title; }).join('  '));

  var b2 = await pw.chromium.launch();
  var p2 = await b2.newPage({ viewport: { width: W * N, height: H }, deviceScaleFactor: 2 });
  await p2.goto('file://' + outFile, { waitUntil: 'networkidle' });
  await p2.waitForTimeout(400);
  var shot = path.join(OUT_DIR, 'verify-flow.png');
  await p2.screenshot({ path: shot });
  await b2.close();
  console.log('校验图:', shot);
})();
