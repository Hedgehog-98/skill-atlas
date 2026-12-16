// 主题定义：两套强调色家族。纸与墨（中性色）两套完全共用，只换"最响的那一处颜色"。
// 这样切换时版式、字号、留白、对比度基线都不变，换的只是语气。
// 实现要点：强调色走 CSS 变量（已实测 WXSS 支持 var()），中性色仍写死。
// tabBar 不吃 CSS 变量，只能运行时调 wx.setTabBarStyle / setTabBarItem。

var THEMES = [
  { id: 'ink', name: '朱砂', note: '印谱感', accent: '#9E3D2F' },
  { id: 'indigo', name: '靛青', note: '档案感', accent: '#2F5A7A' }
];

var DEFAULT_THEME = 'ink';

function isValid(id) {
  for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) return true;
  return false;
}

function normalize(id) { return isValid(id) ? id : DEFAULT_THEME; }

// 根节点类名：theme-ink / theme-indigo
function themeClass(id) { return 'theme-' + normalize(id); }

// tabBar 未选中色：必须与 app.json 的 color 同一个值。
// 曾经运行时用 #6B6558（墨-4，正文说明色），app.json 是 #8C8474（墨-3）。
// 后果：冷启动第一帧是浅灰，onShow 之后变深灰；而 #6B6558 与选中朱砂的
// 明度差只有 1.15 倍——22px 的图标上这点差别看不出来，选中项像是没高亮。
// 单一真源放这里，app.json 抄同一个值。
var NEUTRAL = '#8C8474';

// tabBar 的选中色 + 选中图标后缀（靛青版图标由脚本另出一套）
function tabbarOf(id) {
  var key = normalize(id);
  if (key === 'indigo') return { color: '#2F5A7A', suffix: '-indigo' };
  return { color: '#9E3D2F', suffix: '' };
}

// 页面侧统一入口：返回 { themeClass, tabbar }，避免每页重复判断
function forPage(themeId) {
  var key = normalize(themeId);
  return { themeClass: themeClass(key), tabbar: tabbarOf(key), theme: key };
}

// 当前主题的强调色：给 wx.showModal 的 confirmColor 这类「系统弹框颜色」用。
// 系统 modal 不吃 CSS 变量，只能运行时传十六进制；原来各页写死 #9E3D2F，
// 切到靛青后确认按钮仍是朱砂——和主题不一致。统一从主题取。
function accentOf(id) {
  var key = normalize(id);
  for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === key) return THEMES[i].accent;
  return THEMES[0].accent;
}

module.exports = {
  THEMES: THEMES,
  DEFAULT_THEME: DEFAULT_THEME,
  NEUTRAL: NEUTRAL,
  isValid: isValid,
  normalize: normalize,
  themeClass: themeClass,
  tabbarOf: tabbarOf,
  accentOf: accentOf,
  forPage: forPage
};
