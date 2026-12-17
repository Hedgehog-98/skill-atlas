// 主题测试：两套强调色的定义、校验、持久化、以及「不污染内容」的边界
// 运行：node tests/theme.test.js
var pass = 0, fail = 0;
function ok(n, c) { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n); } }

function freshStore() {
  var mem = {};
  var files = {};
  global.wx = {
    getStorageSync: function (k) { return mem[k]; },
    setStorageSync: function (k, v) { mem[k] = v; },
    env: { USER_DATA_PATH: 'wxfile://usr' },
    getFileSystemManager: function () {
      return {
        writeFileSync: function (p, d) { files[p] = d; },
        readFileSync: function (p) { if (!(p in files)) throw new Error('ENOENT'); return files[p]; },
        accessSync: function (p) { if (!(p in files)) throw new Error('ENOENT'); }
      };
    }
  };
  delete require.cache[require.resolve('../utils/store.js')];
  delete require.cache[require.resolve('../utils/theme.js')];
  delete require.cache[require.resolve('../utils/theme-apply.js')];
  return { store: require('../utils/store.js'), theme: require('../utils/theme.js'), mem: mem, files: files };
}

var env = freshStore();
var store = env.store;
var theme = env.theme;
store.init();

// ---- 定义层 ----
ok('提供两套主题', theme.THEMES.length === 2);
ok('默认主题是朱砂', theme.DEFAULT_THEME === 'ink');
ok('两套都有 id/name/note/accent', theme.THEMES.every(function (t) {
  return t.id && t.name && t.note && /^#[0-9A-F]{6}$/i.test(t.accent);
}));
ok('两套 id 互不相同', theme.THEMES[0].id !== theme.THEMES[1].id);
ok('两套强调色互不相同', theme.THEMES[0].accent !== theme.THEMES[1].accent);

// ---- 对比度：两套都必须过 WCAG AA（正文 4.5:1）----
function lum(hex) {
  var h = hex.replace('#', '');
  var rgb = [0, 2, 4].map(function (i) {
    var c = parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}
function ratio(a, b) {
  var l1 = lum(a), l2 = lum(b);
  var hi = Math.max(l1, l2), lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}
var PAPER = '#FCFAF5';
theme.THEMES.forEach(function (t) {
  ok(t.name + ' 强调色对纸面达 AA（≥4.5:1）', ratio(t.accent, PAPER) >= 4.5);
  ok(t.name + ' 白字放其上仍可读（≥4.5:1）', ratio(PAPER, t.accent) >= 4.5);
});

// ---- 校验与兜底 ----
ok('已知 id 合法', theme.isValid('indigo') === true);
ok('未知 id 非法', theme.isValid('purple') === false);
ok('空值归一为默认', theme.normalize('') === 'ink');
ok('null 归一为默认', theme.normalize(null) === 'ink');
ok('未知值归一为默认', theme.normalize('rainbow') === 'ink');
ok('已知值原样返回', theme.normalize('indigo') === 'indigo');
ok('themeClass 生成正确', theme.themeClass('indigo') === 'theme-indigo');
ok('themeClass 对脏值兜底', theme.themeClass('x') === 'theme-ink');

// ---- tabBar 映射 ----
ok('朱砂 tabBar 无后缀', theme.tabbarOf('ink').suffix === '');
ok('靛青 tabBar 有后缀', theme.tabbarOf('indigo').suffix === '-indigo');
ok('tabBar 选中色随主题变', theme.tabbarOf('ink').color !== theme.tabbarOf('indigo').color);
ok('靛青 tabBar 色等于其强调色', theme.tabbarOf('indigo').color === '#2F5A7A');
ok('tabBar 对脏值兜底为朱砂', theme.tabbarOf('x').color === theme.tabbarOf('ink').color);

// ---- tabBar 选中态必须"看得出是选中" ----
// 现象：底部导航当前项看着没高亮。根因不是图标没换，是未选中色太深——
// 运行时曾用 #6B6558（墨-4，正文说明色），与选中朱砂的对比只有 1.15 倍，
// 22px 图标上肉眼分不出。这几条锁住"两处同源 + 差距够大"。
var appJson = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', 'app.json'), 'utf8'));
ok('theme 导出未选中色', /^#[0-9A-F]{6}$/i.test(theme.NEUTRAL || ''));
ok('app.json 的 color 与 theme.NEUTRAL 同源', appJson.tabBar.color === theme.NEUTRAL);
theme.THEMES.forEach(function (t) {
  // 选中色与未选中色的明度比 ≥1.6：低于这个数在 22px 细线图标上就等于没高亮
  var contrast = ratio(theme.tabbarOf(t.id).color, theme.NEUTRAL);
  ok(t.name + ' 选中/未选中 对比 ≥1.6（当前 ' + contrast.toFixed(2) + '）', contrast >= 1.6);
  // 未选中色本身仍要看得清（不能被压得太淡当作"禁用"）
  ok(t.name + ' 未选中色对纸面 ≥3:1', ratio(theme.NEUTRAL, PAPER) >= 3);
});
// app.json 里五个页签都必须挂选中图标，否则某一项永远不亮
ok('五个页签都有 selectedIconPath', appJson.tabBar.list.length === 5 && appJson.tabBar.list.every(function (i) {
  return typeof i.selectedIconPath === 'string' && i.selectedIconPath.length > 0;
}));
ok('五个选中图标文件名带 -active', appJson.tabBar.list.every(function (i) {
  return /-active\.png$/.test(i.selectedIconPath);
}));

// ---- 持久化 ----
ok('默认主题为 ink', store.getState().data.theme === 'ink');
ok('setTheme 成功切换', store.setTheme('indigo').data.theme === 'indigo');
ok('setTheme 后重新读取仍是 indigo', store.getState().data.theme === 'indigo');
ok('setTheme 非法值被拒', store.setTheme('rainbow').error === 'INVALID_PAYLOAD');
ok('setTheme 被拒时不改变现状', store.getState().data.theme === 'indigo');

// ---- 边界：主题是偏好，不是内容 ----
store.resetToSeed();
ok('恢复示例不冲掉主题偏好', store.getState().data.theme === 'indigo');
store.clearAll();
ok('清空全部不冲掉主题偏好', store.getState().data.theme === 'indigo');
ok('清空确实清掉了内容', store.getState().data.skills.length === 0);

// ---- 主题随导出/导入一起走 ----
// 注意顺序：上面刚 clearAll 过，先恢复一份内容再导出，否则导出的是空库
store.resetToSeed();
var json = JSON.parse(store.exportData().data);
ok('导出的 JSON 含 theme', json.data.theme === 'indigo');
store.setTheme('ink');
store.importData(JSON.stringify(json));
ok('导入后主题被恢复为 indigo', store.getState().data.theme === 'indigo');
ok('导入后内容也一并恢复', store.getState().data.skills.length > 0);

// ---- 迁移：老数据没有 theme 字段 ----
var migrated = store.getState().data;
ok('decorateState 一定给出 theme', typeof migrated.theme === 'string' && migrated.theme.length > 0);

// ---- theme-apply：页面侧入口 ----
var apply = require('../utils/theme-apply.js');
var fakePage = { data: {}, setData: function (p) { for (var k in p) this.data[k] = p[k]; } };
var applied = apply.applyTo(fakePage);
ok('applyTo 返回当前主题 id', applied === 'indigo');
ok('applyTo 写入 themeClass', fakePage.data.themeClass === 'theme-indigo');
var switched = apply.switchTo('ink');
ok('switchTo 成功', switched.ok === true && switched.theme === 'ink');
ok('switchTo 后落库', store.getState().data.theme === 'ink');
ok('switchTo 非法值返回失败', apply.switchTo('rainbow').ok === false);

// tabBar API 不可用（node 环境没有 wx.setTabBarStyle）时不能抛
ok('无 tabBar API 时 applyTo 不抛异常', (function () {
  try { apply.applyTo(fakePage); return true; } catch (e) { return false; }
})());

// ---- confirmColor：系统弹框的确认色随主题变 ----
ok('accentOf 朱砂取朱砂', theme.accentOf('ink') === '#9E3D2F');
ok('accentOf 靛青取靛青', theme.accentOf('indigo') === '#2F5A7A');
ok('accentOf 对脏值兜底为朱砂', theme.accentOf('rainbow') === '#9E3D2F');
store.setTheme('indigo');
ok('靛青主题下 confirmColor 为靛青', apply.confirmColor() === '#2F5A7A');
store.setTheme('ink');
ok('朱砂主题下 confirmColor 为朱砂', apply.confirmColor() === '#9E3D2F');

console.log('\n=== 主题测试: ' + pass + ' passed, ' + fail + ' failed ===');
process.exit(fail === 0 ? 0 : 1);
