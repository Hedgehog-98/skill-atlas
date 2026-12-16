// 主题落地：把 state.theme 变成页面根类名 + tabBar 图标与选中色。
// 每个页面在 onShow 里调用一次 applyTo(this) 即可，不需要各页各写一套。
var store = require('./store.js');
var theme = require('./theme.js');

// tabBar 的 5 项，顺序必须与 app.json 的 list 一致
var TABS = [
  { pagePath: 'pages/index/index', icon: 'atlas' },
  { pagePath: 'pages/plan/plan', icon: 'plan' },
  { pagePath: 'pages/badges/badges', icon: 'badges' },
  { pagePath: 'pages/timeline/timeline', icon: 'timeline' },
  { pagePath: 'pages/profile/profile', icon: 'profile' }
];

// 上一次同步过的主题：避免每次 onShow 都发 5 次 setTabBarItem
var lastApplied = null;

function syncTabBar(id) {
  if (lastApplied === id) return;
  var t = theme.tabbarOf(id);
  try {
    // tabBar 的 borderStyle 只支持 black/white，纸色底上必须用 black，否则上边线发灰白。
    // 未选中色必须与 app.json 的 color 同源（theme.NEUTRAL）：这两处一旦取值不同，
    // 冷启动第一帧（app.json）和 onShow 之后（这里）会是两种灰，文字颜色在启动瞬间跳一下。
    wx.setTabBarStyle({ selectedColor: t.color, color: theme.NEUTRAL, backgroundColor: '#FCFAF5', borderStyle: 'black' });
    // 路径与 app.json 保持一致（相对项目根，不带前导斜杠）。
    // 实测：带前导 '/' 时 setTabBarItem 静默失败，五个图标直接消失（连占位图都没有）。
    for (var i = 0; i < TABS.length; i++) {
      wx.setTabBarItem({
        index: i,
        iconPath: 'assets/tabbar/' + TABS[i].icon + '.png',
        selectedIconPath: 'assets/tabbar/' + TABS[i].icon + '-active' + t.suffix + '.png'
      });
    }
    lastApplied = id;
  } catch (e) {
    // tabBar API 在非 tab 页调用会失败，属预期；主题类名仍然生效
  }
}

// 返回当前主题 id；页面把它写进 data.themeClass
function applyTo(page) {
  var state = store.getState();
  var id = theme.normalize(state && state.data ? state.data.theme : '');
  if (page && page.setData) page.setData({ themeClass: theme.themeClass(id) });
  syncTabBar(id);
  return id;
}

// 切换主题：写库 + 立即同步 tabBar，返回是否成功
function switchTo(id) {
  var res = store.setTheme(id);
  if (res.error) return { ok: false, error: res.error };
  var key = theme.normalize(id);
  lastApplied = null; // 强制下次 sync 真的执行
  syncTabBar(key);
  return { ok: true, theme: key };
}

// 当前主题的确认按钮色：给 wx.showModal 的 confirmColor 用。
// 系统弹框不吃 CSS 变量，只能运行时取十六进制；各页写死朱砂的话，切靛青后不符。
function confirmColor() {
  var state = store.getState();
  var id = theme.normalize(state && state.data ? state.data.theme : '');
  return theme.accentOf(id);
}

module.exports = {
  applyTo: applyTo,
  switchTo: switchTo,
  syncTabBar: syncTabBar,
  confirmColor: confirmColor,
  // 测试用：重置缓存，避免用例之间互相影响
  _reset: function () { lastApplied = null; }
};
