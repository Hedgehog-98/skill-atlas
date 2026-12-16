/**
 * 把 design-demos/dir-1.html 的 5 屏「烘焙」成静态 HTML，供 Pixso code_to_design 使用。
 *
 * 为什么不能直接传 dir-1.html：
 *   原型的 .pane 是空的，内容靠在 <div id="bank"> 里用 JS 克隆进去（见文件末尾 mount()）。
 *   code_to_design 只做静态 HTML → 图层，不执行 JS，直接传过去会得到 5 个空壳手机。
 *
 * 做法：
 *   1. 无头 Chromium 打开原型，让 mount() 正常跑完
 *   2. 逐屏取出「当前 home 对应的 bank 内容 + tabbar 真实 DOM」
 *   3. 丢掉展示板（board/bhead/foot/cap）、设备外壳（.dev 的 box-shadow 描边）
 *   4. 输出一张 1965×852 的板（5 × 393），每屏一个 393×852 的绝对定位容器
 *
 * 用法：node scripts/build-pixso-html.js
 */
var path = require('path');
var fs = require('fs');
var pw = require('/Users/panjunfu/node_modules/playwright-core');

var DEMO = path.resolve(__dirname, '..', '..', 'skill-atlas-design', 'design-demos', 'dir-1.html');
var OUT_DIR = path.resolve(__dirname, '..', 'pixso-import');
var SCREEN_W = 393;
var SCREEN_H = 852;

(async function () {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  var browser = await pw.chromium.launch();
  var page = await browser.newPage({ viewport: { width: 2200, height: 2000 } });
  await page.goto('file://' + DEMO, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);

  // 取出每屏的组成：bank 内容、tabbar DOM、状态栏、岛、hbar
  var screens = await page.evaluate(function () {
    var BANK = {};
    document.querySelectorAll('#bank > [data-screen]').forEach(function (el) {
      BANK[el.getAttribute('data-screen')] = el.innerHTML;
    });

    var out = [];
    document.querySelectorAll('.unit').forEach(function (unit) {
      var home = unit.getAttribute('data-home');
      var tabbar = unit.querySelector('.tabbar');
      var sbar = unit.querySelector('.sbar');
      var island = unit.querySelector('.island');
      var hbar = unit.querySelector('.hbar');
      out.push({
        home: home,
        screen: BANK[home] || '',
        tabbar: tabbar ? tabbar.outerHTML : '',
        sbar: sbar ? sbar.outerHTML : '',
        island: island ? island.outerHTML : '',
        hbar: hbar ? hbar.outerHTML : '',
        // 屏名取自图注 <b>，用于 Pixso 图层命名
        title: (unit.querySelector('.cap b') || {}).textContent || home
      });
    });
    return out;
  });

  // 原型样式：只取 <style> 内容，另加一段「去展示板化」覆盖
  var baseCss = await page.evaluate(function () {
    var s = document.querySelector('style');
    return s ? s.textContent : '';
  });

  await browser.close();

  var screensCss = baseCss + [
    '',
    '/* ══ Pixso 导入适配：去掉展示板与设备外壳 ══ */',
    'html, body { margin: 0; padding: 0; background: #F2F0EA; }',
    'body { width: ' + (SCREEN_W * screens.length) + 'px; height: ' + SCREEN_H + 'px; position: relative; }',
    '.screen { position: absolute; top: 0; width: ' + SCREEN_W + 'px; height: ' + SCREEN_H + 'px;',
    '          overflow: hidden; background: #F2F0EA; }',
    '/* 原 .dev 上的机身描边是 box-shadow（画在盒外），这里不要 */',
    '.screen .sbar, .screen .pane, .screen .tabbar { position: absolute; }',
    '.screen .pane { overflow: hidden; }',
    '/* 交互态在静态稿里没有意义，去掉避免误读 */',
    '.tb { transition: none !important; }',
    '.tb:hover { color: inherit !important; }'
  ].join('\n');

  var body = screens.map(function (s, i) {
    return [
      '  <!-- ' + (i + 1) + '. ' + s.title + ' -->',
      '  <div class="screen" style="left:' + (i * SCREEN_W) + 'px">',
      '    ' + s.sbar,
      '    ' + s.island,
      '    <div class="pane">' + s.screen + '</div>',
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
    screensCss,
    '</style></head>',
    '<body>',
    body,
    '</body></html>'
  ].join('\n');

  var outFile = path.join(OUT_DIR, 'dir-1-5screens.html');
  fs.writeFileSync(outFile, html, 'utf8');

  console.log('已生成:', outFile);
  console.log('尺寸:', (SCREEN_W * screens.length) + '×' + SCREEN_H);
  console.log('屏序:', screens.map(function (s, i) { return (i + 1) + '.' + s.title; }).join('  '));
  console.log('字节:', fs.statSync(outFile).size);

  // 顺手截一张校验图，确认烘焙后不是空壳
  var b2 = await pw.chromium.launch();
  var p2 = await b2.newPage({ viewport: { width: SCREEN_W * screens.length, height: SCREEN_H }, deviceScaleFactor: 2 });
  await p2.goto('file://' + outFile, { waitUntil: 'networkidle' });
  await p2.waitForTimeout(400);
  var shot = path.join(OUT_DIR, 'verify-dir-1-5screens.png');
  await p2.screenshot({ path: shot });
  await b2.close();
  console.log('校验图:', shot);
})();
