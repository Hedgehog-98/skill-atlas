#!/usr/bin/env node
// 小程序静态检查：把「必须靠模拟器逐屏点才能发现」的缺陷搬到代码层。
//
// 为什么要有这个文件：这个项目里已经有一批缺陷是靠截图 + 手点才发现的
//   · 底部保存条没写 z-index，输入框的原生层压在按钮上
//   · 痕迹格 width:14.2857% 累加不足 100%，第 7 格掉行，7×7 变成 6×8
//   · 弹层面板写 catchtap=""，空字符串拦不住冒泡，点一下就关
//   · bottom-space 留白比固定栏还矮，滚到底最后一行被压掉半行
// 这些都属于「机器一眼能判、人得滚半天」的类型，逐条写进检查项。
//
// 运行：node scripts/check.js
// 退出码：0 = 全过；1 = 有问题（可直接用于 CI / 提交前钩子）
var fs = require('fs');
var path = require('path');

var ROOT = path.join(__dirname, '..');
var problems = [];
var checked = 0;

function fail(rule, file, detail) {
  problems.push({ rule: rule, file: file, detail: detail });
}
function ok() { checked++; }

function read(p) { return fs.readFileSync(path.join(ROOT, p), 'utf8'); }

// 去掉注释后再做文本匹配。
// 不加这一步，注释里写的示例（如「原来挂了 class="catalog"」「navigateBack 会静默失败」）
// 会被当成真代码报出来——检查器自己的注释就是第一批受害者。
function stripComments(src) {
  // 保留字符串内容（规则里有 '#' 之类），只删 /* */ 与 // 行注释
  return src
    // HTML 注释（WXML 里的 <!-- -->）：注释里提到的类名/函数名不应算作"用了"
    .replace(/<!--[\s\S]*?-->/g, function (m) { return m.replace(/[^\n]/g, ' '); })
    .replace(/\/\*[\s\S]*?\*\//g, function (m) { return m.replace(/[^\n]/g, ' '); })
    .replace(/(^|[^:'"\\])\/\/[^\n]*/g, function (m, pre) { return pre + ' '.repeat(m.length - pre.length); });
}
function listPages() {
  return JSON.parse(read('app.json')).pages;
}
function filesOf(page, ext) {
  var p = page + '.' + ext;
  return fs.existsSync(path.join(ROOT, p)) ? p : null;
}

var pages = listPages();
var appJson = JSON.parse(read('app.json'));

// ── 1. 页面文件完整性 ────────────────────────────────────────────
pages.forEach(function (page) {
  ['js', 'wxml', 'wxss', 'json'].forEach(function (ext) {
    if (filesOf(page, ext)) ok();
    else fail('页面文件缺失', page, '缺 ' + ext);
  });
});

// ── 2. WXML 事件处理函数必须在 JS 里真实存在 ─────────────────────
var HANDLER_RE = /(?:bind|catch):?(?:tap|input|change|focus|blur|confirm|longpress|touchstart|touchmove|touchend|scroll)="([^"{}]+)"/g;
pages.forEach(function (page) {
  var wxml = filesOf(page, 'wxml'), js = filesOf(page, 'js');
  if (!wxml || !js) return;
  var src = stripComments(read(wxml)), code = read(js);
  var seen = {};
  var m;
  HANDLER_RE.lastIndex = 0;
  while ((m = HANDLER_RE.exec(src))) {
    var h = m[1].trim();
    if (!h || seen[h]) continue;
    seen[h] = 1;
    if (new RegExp('\\b' + h + '\\s*:\\s*function').test(code)) ok();
    else fail('绑定了不存在的处理函数', wxml, h);
  }
});

// ── 3. 不允许出现空字符串事件处理器 ──────────────────────────────
// catchtap="" 拦不住冒泡：实测点弹层内部，点击照样冒到遮罩把弹层关掉。
var EMPTY_HANDLER_RE = /(?:bind|catch):?(?:tap|touchstart|touchmove)="\s*"/g;
pages.forEach(function (page) {
  var wxml = filesOf(page, 'wxml');
  if (!wxml) return;
  var src = stripComments(read(wxml));
  var m;
  EMPTY_HANDLER_RE.lastIndex = 0;
  var found = 0;
  while ((m = EMPTY_HANDLER_RE.exec(src))) found++;
  if (found === 0) ok();
  else fail('空字符串事件处理器（拦不住冒泡）', wxml, found + ' 处');
});

// ── 4. setData 的键必须在 data 里声明过 ──────────────────────────
// 没声明不会报错，但 WXML 里永远读不到——表现为"数据变了视图不动"。
pages.forEach(function (page) {
  var js = filesOf(page, 'js');
  if (!js) return;
  var code = read(js);
  var dm = code.match(/data:\s*\{/);
  if (!dm) return;
  // 取 data: { ... } 的平衡括号块
  var start = dm.index + dm[0].length - 1;
  var depth = 0, end = start;
  for (var i = start; i < code.length; i++) {
    if (code[i] === '{') depth++;
    else if (code[i] === '}') { depth--; if (depth === 0) { end = i; break; } }
  }
  var dataBlock = code.slice(start, end + 1);
  var declared = {};
  dataBlock.replace(/^\s{4}([A-Za-z_$][\w$]*)\s*:/gm, function (_, k) { declared[k] = 1; });

  var re = /setData\(\s*\{/g, mm;
  while ((mm = re.exec(code))) {
    var s2 = mm.index + mm[0].length - 1;
    var d2 = 0, e2 = s2;
    for (var j = s2; j < code.length; j++) {
      if (code[j] === '{') d2++;
      else if (code[j] === '}') { d2--; if (d2 === 0) { e2 = j; break; } }
    }
    var body = code.slice(s2, e2 + 1);
    // 只看第一层键：嵌套对象里的键（如 statusCounts:{all:0}）是内层字段。
    // 三目运算符的 ':' 也会命中，所以还要求前一个非空白字符是 '{' 或 ','，
    // 否则 `focusTrace: focus ? focus.trace : []` 里的 trace 会被误判成键。
    var depth2 = 0, topKeys = [];
    for (var k = 0; k < body.length; k++) {
      var ch = body[k];
      if (ch === '{') depth2++;
      else if (ch === '}') depth2--;
      else if (depth2 === 1 && ch === ':') {
        var before = body.slice(0, k);
        var km = before.match(/([A-Za-z_$][\w$]*)\s*$/);
        if (!km) continue;
        var prev = before.slice(0, before.length - km[0].length).replace(/\s+$/, '');
        var lastCh = prev.charAt(prev.length - 1);
        if (lastCh === '{' || lastCh === ',') topKeys.push(km[1]);
      }
    }
    topKeys.forEach(function (key) {
      if (declared[key]) ok();
      else fail('setData 写了未在 data 声明的键', js, key);
    });
  }
});

// ── 5. 资源引用必须存在 ─────────────────────────────────────────
var RES_RE = /["'(](\/assets\/[A-Za-z0-9_\/.-]+\.(?:png|jpg|jpeg|svg|gif))["')]/g;
pages.forEach(function (page) {
  ['wxml', 'wxss', 'js'].forEach(function (ext) {
    var f = filesOf(page, ext);
    if (!f) return;
    var src = read(f), m;
    RES_RE.lastIndex = 0;
    while ((m = RES_RE.exec(src))) {
      var rel = m[1].replace(/^\//, '');
      if (fs.existsSync(path.join(ROOT, rel))) ok();
      else fail('引用了不存在的资源', f, m[1]);
    }
  });
});

// ── 6. 模版里的静态 class 必须有样式定义 ────────────────────────
// 提示：动态拼接的类名（state-{{x}}）会先被剔除，只看写死的那部分。
var cssAll = '';
['app.wxss'].concat(pages.map(function (p) { return filesOf(p, 'wxss'); }))
  .filter(Boolean)
  .forEach(function (f) { cssAll += read(f); });
var defined = {};
cssAll.replace(/\.([a-zA-Z][\w-]*)/g, function (_, c) { defined[c] = 1; });
// 这些类由运行时拼出来，静态看不到定义，跳过
var DYNAMIC_PREFIX = ['theme-', 'state-', 'guard-', 'view-status-', 'lv-', 'mark-',
  'pressed', 'seal-', 'tpl-', 'motif-', 'prereq-', 'level-', 'chip-', 'seg-'];

pages.forEach(function (page) {
  var wxml = filesOf(page, 'wxml');
  if (!wxml) return;
  var src = stripComments(read(wxml));
  var re = /class="([^"]*)"/g, m;
  while ((m = re.exec(src))) {
    var raw = m[1].replace(/\{\{[\s\S]*?\}\}/g, ' ');
    raw.split(/\s+/).forEach(function (c) {
      if (!c) return;
      if (defined[c]) { ok(); return; }
      for (var i = 0; i < DYNAMIC_PREFIX.length; i++) {
        if (c.indexOf(DYNAMIC_PREFIX[i]) === 0) return; // 动态拼接，跳过
      }
      fail('用了未定义的 class', wxml, c);
    });
  }
});

// ── 7. position:fixed 必须显式 z-index ──────────────────────────// 不写就参与默认层叠：input/textarea 这类原生组件会被画到它上面，
// 表现为"输入框里的字压在底部按钮上"。
var wxssFiles = ['app.wxss'].concat(pages.map(function (p) { return filesOf(p, 'wxss'); })).filter(Boolean);
wxssFiles.forEach(function (f) {
  var src = stripComments(read(f));
  var re = /([^{}]+)\{([^}]*)\}/g, m;
  while ((m = re.exec(src))) {
    var sel = m[1].trim(), body = m[2];
    if (!/position:\s*fixed/.test(body)) continue;
    if (/z-index\s*:/.test(body)) ok();
    else fail('fixed 定位没写 z-index', f, sel);
  }
});

// ── 8. flex-wrap 容器里不用长小数百分比宽度 ─────────────────────
// 事故：痕迹格写 width:14.2857%（=100/7），7 个应该正好铺满。
// 但 rpx 换算后每格 92.0002rpx，7 格累加比容器宽 0.0014rpx，
// 第 7 格被挤到下一行——7×7 渲染成 6×8，看着像"某几周多了一天"。
// 结论：多列格子一律用固定 rpx 或折成 1/n 的短小数（33.33 / 48.5），
// 不用 4 位以上小数的百分比。
var LONG_PCT_RE = /width:\s*(\d+\.\d{4,})%/;
wxssFiles.forEach(function (f) {
  var src = stripComments(read(f));
  var lines = src.split('\n');
  lines.forEach(function (line) {
    var m = line.match(LONG_PCT_RE);
    if (m) {
      fail('百分比宽度小数位过长（rpx 取整后会溢出挤行）', f, line.trim().slice(0, 60));
    } else if (/width:\s*\d+(\.\d+)?%/.test(line)) {
      ok();
    }
  });
});

// ── 9. 底部固定栏必须有足够的 bottom-space ───────────────────────
// 依据：栏高 = 按钮高度 + 上下内边距 + 安全区。这里只做下界检查，
// 精确高度需要真机，但"留白比按钮本身还矮"一定是错的。
pages.forEach(function (page) {
  var wxml = filesOf(page, 'wxml'), wxss = filesOf(page, 'wxss');
  if (!wxml || !wxss) return;
  var src = read(wxml);
  var fixedBars = ['save-bar', 'action-bar'];
  var hasBar = fixedBars.some(function (b) { return src.indexOf(b) >= 0; });
  if (!hasBar) return;
  var css = read(wxss), appCss = read('app.wxss');
  var m = css.match(/\.bottom-space\s*\{\s*height:\s*(\d+)rpx/) || appCss.match(/\.bottom-space\s*\{\s*height:\s*(\d+)rpx/);
  if (!m) { fail('有底部固定栏但没有 bottom-space', wxml, page); return; }
  var h = parseInt(m[1], 10);
  // 按钮 92rpx + 上下内边距 36rpx + 安全区 ≈ 130rpx 是绝对下界
  if (h >= 190) ok();
  else fail('bottom-space 可能不足以盖住底部固定栏', wxss, h + 'rpx');
});

// ── 10. wx:for 必须带 wx:key ───────────────────────────────────
pages.forEach(function (page) {
  var wxml = filesOf(page, 'wxml');
  if (!wxml) return;
  var src = read(wxml);
  var re = /<[a-zA-Z-]+[^>]*wx:for=[^>]*>/g, m;
  while ((m = re.exec(src))) {
    if (/wx:key=/.test(m[0])) ok();
    else fail('wx:for 缺 wx:key（重排会复用错节点）', wxml, m[0].slice(0, 60));
  }
});

// ── 11. tabBar 配置一致性 ───────────────────────────────────────
var themeSrc = read('utils/theme.js');
var neutral = (themeSrc.match(/var NEUTRAL = '(#[0-9A-Fa-f]{6})'/) || [])[1];
if (!neutral) fail('tabBar 未选中色没有单一真源', 'utils/theme.js', '缺 NEUTRAL');
else if (appJson.tabBar && appJson.tabBar.color === neutral) ok();
else fail('app.json 的 tabBar.color 与 theme.NEUTRAL 不一致', 'app.json', appJson.tabBar.color + ' vs ' + neutral);

(appJson.tabBar && appJson.tabBar.list ? appJson.tabBar.list : []).forEach(function (item) {
  if (item.iconPath && fs.existsSync(path.join(ROOT, item.iconPath))) ok();
  else fail('tabBar 图标不存在', 'app.json', item.iconPath);
  if (item.selectedIconPath && fs.existsSync(path.join(ROOT, item.selectedIconPath))) ok();
  else fail('tabBar 选中图标不存在', 'app.json', item.selectedIconPath);
});

// ── 12. 主题类必须挂在每个页面根节点 ─────────────────────────────
pages.forEach(function (page) {
  var wxml = filesOf(page, 'wxml');
  if (!wxml) return;
  var src = read(wxml);
  var firstTag = src.match(/<view[^>]*class="([^"]*)"/);
  if (firstTag && /themeClass/.test(firstTag[1])) ok();
  else fail('页面根节点没挂 themeClass（切主题不生效）', wxml, firstTag ? firstTag[1] : '无根 view');
});

// ── 13. 页面里不允许残留调试语句 ────────────────────────────────
pages.forEach(function (page) {
  var js = filesOf(page, 'js');
  if (!js) return;
  var src = read(js);
  if (/console\.(log|debug|warn)\(/.test(src)) fail('残留 console 调试语句', js, '');
  else ok();
  if (/\bdebugger\b/.test(src)) fail('残留 debugger', js, '');
  else ok();
});

// ── 14. 提交/删除这类破坏性操作要有防重入 ───────────────────────
// Toast 后 600ms 才返回，这期间按钮仍然可点：连点两次会建出两条。
[ 
  { js: 'pages/skill-form/skill-form.js', fn: 'onSave', label: '保存' },
  { js: 'pages/skill-detail/skill-detail.js', fn: 'onDelete', label: '删除' },
  { js: 'pages/skill-detail/skill-detail.js', fn: 'confirmCheckin', label: '打卡' },
  { js: 'pages/practice/practice.js', fn: 'confirmAdd', label: '新增练习' },
  { js: 'pages/plan/plan.js', fn: 'confirmAdd', label: '新增/修改计划' }
].forEach(function (t) {
  var src = stripComments(read(t.js));
  var at = src.indexOf(t.fn + ': function');
  if (at < 0) { fail('找不到方法，检查项需更新', t.js, t.fn); return; }
  // 取方法起始后的一段窗口：里面要出现「先判标志位再置标志位」的痕迹。
  // 不用括号配对切片，因为内层回调的 } 会提前截断匹配。
  var win = src.slice(at, at + 1200);
  // 两件事缺一不可：
  //   ① 开头就有「标志位为真则直接 return」的挡板（晚一步挡不住连点）
  //   ② 后续把标志位置真，并在失败分支放开
  var hasGuard = /if\s*\(\s*(?:self|this)\._\w+\s*\)\s*return/.test(win);
  var hasSet = /(?:self|this)\._\w+\s*=\s*true/.test(win);
  var hasRelease = /(?:self|this)\._\w+\s*=\s*false/.test(win);
  if (hasGuard && hasSet) ok();
  else fail(t.label + ' 操作没有防重入（连点会重复执行）', t.js, t.fn + (hasGuard ? ' 缺标志位' : ' 缺挡板'));
  if (hasSet && !hasRelease) fail(t.label + ' 失败分支没有放开标志位（之后永久失效）', t.js, t.fn);
  else if (hasSet) ok();
});

// ── 15. navigateBack 必须有兜底 ─────────────────────────────────
// 直接进入该页（分享卡片 / 扫码 / 场景值直达）时页面栈只有一层，
// navigateBack 静默失败，用户被留在已删除的页面上。
pages.forEach(function (page) {
  var js = filesOf(page, 'js');
  if (!js) return;
  var src = stripComments(read(js));
  if (src.indexOf('navigateBack') < 0) return;
  if (/getCurrentPages\(\)/.test(src)) ok();
  else fail('navigateBack 没有页面栈兜底（直达进入时会卡住）', js, '');
});

// ── 16. 跨页共用的类必须在 app.wxss 里定义 ──────────────────────
// WXSS 是页面作用域：`.empty-seed` 只在 index.wxss 里定义时，
// 时间线页写同一个类名，样式是空的——不报错，只是"点了没反应的样子"。
// 这里只查一组已知跨页的公共类，不做全量推断（全量会误报动态类）。
var SHARED_CLASSES = ['empty-card', 'empty-title', 'empty-desc', 'empty-hint', 'empty-seed', 'empty-illu',
  'sheet-panel', 'sheet-btn', 'sheet-actions', 'field-box', 'field-input', 'state-chip',
  'row', 'row-figure', 'row-motif', 'row-body', 'row-head', 'row-name', 'row-meta', 'row-guard', 'row-arrow'];
var appCss = stripComments(read('app.wxss'));
var appDefined = {};
appCss.replace(/\.([a-zA-Z][\w-]*)/g, function (_, c) { appDefined[c] = 1; });
SHARED_CLASSES.forEach(function (cls) {
  if (appDefined[cls]) ok();
  else fail('跨页公共类没有在 app.wxss 定义（页面引用时样式为空）', 'app.wxss', '.' + cls);
});

// ── 17. 代码包体积防线：根目录不放开发/设计文件，且 ignore 规则必须齐全 ──
// 背景：2026-12-16 预览上传报 80051「source size 2213KB exceed max limit 2MB」，
// 根因是根目录混进了 pixso-import(1.1M) + pixso-v2(996K) 两个设计过程目录，
// 被开发者工具一起打进包。真正的小程序资源 assets 只有 276K——
// "包大了先压图片"是错的方向，先查有没有不该在包里的东西。
// 这条规则把那次事故固化成机器检查：以后再混进类似文件，verify 直接拦。

// 项目根目录允许出现的项（运行时必需 + 已知工具文件）。
// 新增目录时先想清楚：它要不要进小程序包？不要就放资料库，或加进 ignore。
var ROOT_ALLOW = {
  // 运行时
  'app.js': 1, 'app.json': 1, 'app.wxss': 1, 'sitemap.json': 1,
  'pages': 1, 'utils': 1, 'assets': 1,
  // 配置
  'project.config.json': 1, 'project.private.config.json': 1,
  // 开发工具与依赖（已 ignore，不算异常）
  'scripts': 1, 'tests': 1, 'node_modules': 1, '.workbuddy': 1,
  'package.json': 1, 'package-lock.json': 1, '.impeccable.md': 1
};
fs.readdirSync(ROOT).forEach(function (name) {
  if (name.charAt(0) === '.' && name !== '.workbuddy') return; // 编辑器杂项（.DS_Store 等）忽略
  if (ROOT_ALLOW[name]) { ok(); return; }
  fail('根目录出现不该打包的文件/目录（会撑爆 2MB 主包上限）', name,
    '应移到资料库，或加入 project.config.json 的 packOptions.ignore');
});

// packOptions.ignore 必须覆盖已知的开发目录，防止有人误删规则后再次进包。
var cfg = JSON.parse(read('project.config.json'));
var ignored = ((cfg.packOptions && cfg.packOptions.ignore) || []).map(function (x) { return x.value; });
var MUST_IGNORE = ['.workbuddy', 'tests', 'scripts', 'node_modules',
  'assets/motifs/_svg', 'assets/tabbar/_svg', 'assets/empty/_svg', '资料库', 'package.json', 'package-lock.json'];
MUST_IGNORE.forEach(function (v) {
  if (ignored.indexOf(v) >= 0) ok();
  else fail('packOptions.ignore 缺少规则（该类文件会被打进代码包）', 'project.config.json', v);
});

// ── 18. 系统弹框的 confirmColor 不许写死主题色 ───────────────────
// wx.showModal 不吃 CSS 变量，只能传十六进制；页面里写死 #9E3D2F 的话，
// 切到靛青主题后确认按钮仍是朱砂——和页面其他强调色不一致。
// 统一用 themeApply.confirmColor()，它从当前主题取 accent。
var THEME_HEX = { '#9E3D2F': 1, '#2F5A7A': 1 };
pages.forEach(function (page) {
  var js = filesOf(page, 'js');
  if (!js) return;
  var src = stripComments(read(js));
  var re = /confirmColor\s*:\s*'([^']*)'/g, m;
  var found = false;
  while ((m = re.exec(src))) {
    found = true;
    if (THEME_HEX[m[1].toUpperCase()]) fail('confirmColor 写死了主题色（切主题后不会变）', js, m[1]);
    else ok();
  }
  if (!found) ok();
});

// ── 19. 纯逻辑真源与小程序副本一致（packages/core ↔ utils）──────────
// 小程序运行时不能跨出 miniprogramRoot，所以 utils 下保留同名副本；
// 真源在 packages/core，由 scripts/sync-core.js 单向复制。手改副本必须被拦。
(function () {
  var coreDir = path.join(ROOT, '..', '..', 'packages', 'core');
  var files = ['rules.js', 'atlas-view.js', 'concepts.js', 'templates.js', 'theme.js'];
  files.forEach(function (f) {
    var corePath = path.join(coreDir, f);
    var utilPath = path.join(ROOT, 'utils', f);
    if (!fs.existsSync(corePath)) { fail('19-core', 'packages/core/' + f, '缺少真源文件'); return; }
    var a = fs.readFileSync(corePath, 'utf8');
    var b = fs.readFileSync(utilPath, 'utf8');
    if (a !== b) fail('19-core', 'utils/' + f, '与 packages/core/' + f + ' 不一致，运行 node scripts/sync-core.js');
    ok();
  });
})();

// ── 输出 ───────────────────────────────────────────────────────
if (problems.length === 0) {
  console.log('通过 ' + checked + ' 项检查，未发现问题。');
  process.exit(0);
}

console.log('通过 ' + checked + ' 项检查，发现 ' + problems.length + ' 个问题：\n');
var byRule = {};
problems.forEach(function (p) {
  (byRule[p.rule] = byRule[p.rule] || []).push(p);
});
Object.keys(byRule).forEach(function (rule) {
  console.log('【' + rule + '】');
  byRule[rule].forEach(function (p) {
    console.log('  ' + p.file + (p.detail ? '  → ' + p.detail : ''));
  });
  console.log('');
});
process.exit(1);
