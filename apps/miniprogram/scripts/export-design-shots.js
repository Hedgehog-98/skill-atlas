/**
 * 把 skill-atlas-design/design-demos 下的 HTML 原型导出为设计稿截图。
 *
 * 为什么不用现成 PNG：仓库里的 dir-1/2/3.png 是整版展示图（1600×2900），
 * 直接裁切会带上板式标题、图注、设备外壳。蓝湖需要的是逐屏 393×852 的纯界面图。
 *
 * 做法：无头 Chromium 打开 HTML → 把每个 .unit 的 transform 归零（统一尺寸）
 * → 按 .dev 的 boundingClientRect 裁切 → 2x 输出 786×1704。
 * .dev 的圆角/描边是 box-shadow（画在元素盒外部），裁盒内区域正好是纯屏幕内容。
 *
 * 用法：node scripts/export-design-shots.js
 */
var path = require('path');
var fs = require('fs');
var pw = require('/Users/panjunfu/node_modules/playwright-core');

var DEMO = path.resolve(__dirname, '..', '..', 'skill-atlas-design', 'design-demos');
var OUT = path.resolve(__dirname, '..', '..', '资料库', '技能图谱小程序', '设计稿截图');

var TARGETS = [
  { html: 'dir-1.html', tag: 'A-解剖' },
  { html: 'dir-2.html', tag: 'B-夜间流水' },
  { html: 'dir-3.html', tag: 'C-时令' }
];

// 屏名不能按固定顺序猜：dir-1 是 图谱/计划/徽章/时间线/我的，
// dir-2 与 dir-3 是 图谱/计划/时间线/徽章/我的。按 data-home 映射才可靠。
var SCREEN_NAME = {
  atlas: '图谱',
  plan: '计划',
  timeline: '时间线',
  badges: '徽章',
  profile: '我的'
};
var SCREEN_ORDER = ['atlas', 'plan', 'badges', 'timeline', 'profile'];

(async function () {
  if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });

  var browser = await pw.chromium.launch();
  var summary = [];

  for (var t = 0; t < TARGETS.length; t++) {
    var cfg = TARGETS[t];
    var page = await browser.newPage({
      viewport: { width: 1600, height: 2000 },
      deviceScaleFactor: 2
    });
    var fileUrl = 'file://' + path.join(DEMO, cfg.html);
    await page.goto(fileUrl, { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);

    // 统一缩放：方向一的首屏原本放大 1.17 倍用于展示重点，导出时要还原成 1:1
    await page.evaluate(function () {
      var units = document.querySelectorAll('.unit');
      for (var i = 0; i < units.length; i++) {
        units[i].style.transform = 'none';
        units[i].style.visibility = 'visible';
      }
    });
    await page.waitForTimeout(200);

    // 整版图：把 stage 高度撑到能装下所有屏
    var boardBox = await page.evaluate(function () {
      var stage = document.querySelector('.stage') || document.body;
      var maxB = 0;
      document.querySelectorAll('.dev').forEach(function (d) {
        var r = d.getBoundingClientRect();
        if (r.bottom > maxB) maxB = r.bottom;
      });
      return { width: document.documentElement.scrollWidth, height: Math.ceil(maxB + 40) };
    });

    var rects = await page.evaluate(function () {
      var out = [];
      document.querySelectorAll('.unit').forEach(function (u, idx) {
        var d = u.querySelector('.dev');
        var cap = u.querySelector('.cap');
        var r = d ? d.getBoundingClientRect() : null;
        out.push({
          idx: idx,
          home: u.getAttribute('data-home') || '',
          label: cap ? (cap.querySelector('b') || {}).textContent || '' : '',
          x: r ? Math.round(r.left) : 0,
          y: r ? Math.round(r.top) : 0,
          w: r ? Math.round(r.width) : 0,
          h: r ? Math.round(r.height) : 0
        });
      });
      return out;
    });

    var devs = page.locator('.unit > .dev');
    var shots = [];
    for (var i = 0; i < rects.length; i++) {
      if (!rects[i].w) continue;
      var home = rects[i].home;
      var seq = SCREEN_ORDER.indexOf(home) + 1;
      shots.push({
        i: i,
        name: cfg.tag + '-' + String(seq || (i + 1)).padStart(2, '0') + '-' + (SCREEN_NAME[home] || rects[i].label || home) + '.png'
      });
    }

    // 单屏模式：隐藏其余屏，再按目标 .dev 的盒裁切。
    // 之前用 clip 会串到邻屏，是因为邻屏仍然可见且绝对定位互相重叠；
    // 先 display:none 掉其余屏，裁切范围就只剩这一屏。
    for (var s = 0; s < shots.length; s++) {
      var box = await page.evaluate(function (idx) {
        var units = document.querySelectorAll('.unit');
        for (var k = 0; k < units.length; k++) {
          units[k].style.display = (k === idx) ? '' : 'none';
        }
        var d = units[idx].querySelector('.dev');
        var r = d.getBoundingClientRect();
        return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) };
      }, shots[s].i);
      await page.waitForTimeout(120);
      await page.screenshot({
        path: path.join(OUT, shots[s].name),
        clip: { x: box.x, y: box.y, width: box.w, height: box.h }
      });
      summary.push(shots[s].name + '  ' + (box.w * 2) + '×' + (box.h * 2));
    }

    // 还原展示板，再出整版图（用于对齐构图与页面间距）
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(300);
    await page.evaluate(function () {
      var units = document.querySelectorAll('.unit');
      for (var i = 0; i < units.length; i++) units[i].style.transform = 'none';
    });

    // 整版：用于对齐构图与页面间距
    var boardName = '整版-' + cfg.tag + '.png';
    await page.setViewportSize({ width: boardBox.width, height: boardBox.height });
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT, boardName), fullPage: true });
    summary.push(boardName + '  ' + boardBox.width + '×' + boardBox.height + ' → 2x');

    await page.close();
  }

  await browser.close();
  console.log(summary.join('\n'));
  console.log('\n共 ' + summary.length + ' 张，输出目录：' + OUT);
})().catch(function (e) {
  console.error('FAILED:', e.message);
  process.exit(1);
});
