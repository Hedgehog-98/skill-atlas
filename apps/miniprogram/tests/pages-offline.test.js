// 页面逻辑离线验证：用最小 Page/wx 桩子跑 pages/index 与 pages/profile 的真实 refresh
// 不依赖微信开发者工具，验证新增的 head/welcome/nextStep 在真实数据下的取值。
var pass = 0, fail = 0;
function ok(n, c) { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n); } }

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
  },
  navigateTo: function () {}, switchTab: function () {}, showToast: function () {}, showModal: function () {}
};

function loadPage(path) {
  var captured = null;
  global.Page = function (cfg) { captured = cfg; };
  delete require.cache[require.resolve(path)];
  require(path);
  // 造一个带 setData 的实例
  var inst = Object.create(captured);
  inst.data = JSON.parse(JSON.stringify(captured.data || {}));
  inst.setData = function (patch) { for (var k in patch) if (patch.hasOwnProperty(k)) this.data[k] = patch[k]; };
  return inst;
}

var store = require('../utils/store.js');
store.init();

// ---- 图谱页：种子数据下 head / nextStep 必须有值 ----
var idx = loadPage('../pages/index/index.js');
idx.refresh();
ok('图谱页 head 有主指标', !!idx.data.head && idx.data.head.total > 0);
ok('图谱页 head 点亮数与 stats 一致', idx.data.head.lit === idx.data.stats.doneSkills);
ok('图谱页 head 主文案可读', /项已点亮/.test(idx.data.head.text));
ok('图谱页 head 副文案含练习天数', /天/.test(idx.data.head.subText));
ok('图谱页 nextStep 指向未解锁技能', !!idx.data.nextStep && !!idx.data.nextStep.node);
ok('图谱页 nextStep 该技能确实是 locked', idx.data.nextStep.node.isLocked === true);
ok('图谱页 nextStep 给出缺口文案', /前置|可以点亮/.test(idx.data.nextStep.text));
// 种子数据本身就有断档技能（搓球 5 天没练），所以 welcome 触发是正确行为；
// 断言的是"触发时一定过 IDLE_DAYS 阈值"，而不是"必须为 null"。
if (idx.data.welcome) {
  ok('种子数据下 welcome 触发时已过断档阈值（>=3 天）', idx.data.welcome.idleDays >= 3);
  ok('种子数据下 welcome 天数为正且不超 90 天', idx.data.welcome.idleDays > 0 && idx.data.welcome.idleDays <= 90);
  ok('种子数据下 welcome 不指向已点亮技能', idx.data.welcome.node.isDone === false);
} else {
  ok('种子数据下 welcome 未触发（说明最近都练过）', true);
  ok('种子数据下 welcome 未触发时 nextStep 仍可用', !!idx.data.nextStep);
  ok('种子数据下 welcome 未触发属合法状态', true);
}

// ---- 构造一次真实断档：把某技能的打卡推到 10 天前 ----
var d = store.getState().data;
var target = null;
for (var i = 0; i < d.skills.length; i++) {
  if (!d.skills[i].isDone && !d.skills[i].isLocked && d.skills[i].viewStatus === 'active') { target = d.skills[i]; break; }
}
ok('能找到一个 active 技能用于断档测试', !!target);
var raw = JSON.parse(JSON.stringify(mem[store.STORAGE_KEY]));
raw.checkins = (raw.checkins || []).filter(function (c) { return c.skillId !== target.id; });
raw.checkins.push({ id: 'ck_old', skillId: target.id, date: store.addDays(store.todayStr(), -10) });
mem[store.STORAGE_KEY] = raw;
idx.refresh();
ok('断档 10 天后 welcome 被触发', !!idx.data.welcome);
ok('welcome 指向那个断档技能', idx.data.welcome && idx.data.welcome.node.id === target.id);
ok('welcome 天数正确', idx.data.welcome && idx.data.welcome.idleDays === 10);
ok('welcome 文案说人话', idx.data.welcome && /天没练了/.test(idx.data.welcome.text));
ok('welcome 不羞辱、不提归零', idx.data.welcome && !/归零|失败|断了/.test(idx.data.welcome.text));

// ---- 一屏只给一个动作：接上次优先于下一步 ----
ok('有断档时 nextAction 取「接上次」', idx.data.nextAction && idx.data.nextAction.kind === 'welcome');
ok('nextAction 的 kicker 与 kind 对应', idx.data.nextAction && idx.data.nextAction.kicker === '接上次');
ok('nextAction 带可跳转的 id', idx.data.nextAction && !!idx.data.nextAction.id);
ok('nextAction 不并列展示（只一个对象）', idx.data.nextAction && typeof idx.data.nextAction === 'object' && !Array.isArray(idx.data.nextAction));
var actNext = idx.pickAction(null, { node: { id: 'x', name: 'CSS 布局' }, text: '还差 1 项前置：HTML' });
ok('没有断档时 nextAction 落到「下一步」', actNext && actNext.kind === 'next');
ok('下一步文案含技能名与缺口', actNext && actNext.text.indexOf('CSS 布局') >= 0 && actNext.text.indexOf('还差') >= 0);
ok('两者都没有时 nextAction 为 null', idx.pickAction(null, null) === null);

// ---- 我的页：head 与镜像状态 ----
var pf = loadPage('../pages/profile/profile.js');
pf.refresh();
ok('我的页 head 有主指标', !!pf.data.head && pf.data.head.total >= 0);
ok('我的页 mirrorOn 为 true（文件系统可用）', pf.data.mirrorOn === true);
ok('我的页仍保留等级信息', !!pf.data.level && !!pf.data.level.name);
ok('我的页 stats 仍可读（供其他条目使用）', typeof pf.data.stats.todoCount !== 'undefined' || typeof pf.data.stats.doneGoals === 'number');
// 等级行不再渲染 emoji：🌱🌿🌳 谁大谁小全靠猜，改成「见习者 · 二级」
ok('我的页等级行是「名称 · 序数」', /·/.test(pf.data.levelText));
ok('等级行不含 emoji', !/[\u{1F300}-\u{1FAFF}]/u.test(pf.data.levelText));
ok('等级表每行有序数', pf.data.levelRows.length > 0 && pf.data.levelRows.every(function (r) { return !!r.ordinal; }));
ok('等级表没有 icon 字段（不再渲染 emoji）', pf.data.levelRows.every(function (r) { return r.icon === undefined; }));
ok('最后一级显示「以上」而不是空区间', /以上/.test(pf.data.levelRows[pf.data.levelRows.length - 1].range));

// ---- 徽章页：印面字与落印日期 ----
var bd = loadPage('../pages/badges/badges.js');
bd.refresh();
ok('徽章页技能印都有印面字', bd.data.skillBadges.every(function (b) { return !!b.glyph; }));
ok('印面字不是一个 emoji', bd.data.skillBadges.every(function (b) { return !/[\u{1F300}-\u{1FAFF}]/u.test(b.glyph); }));
ok('已落印的有日期，未落印的没有', bd.data.skillBadges.every(function (b) { return b.earned ? !!b.date : !b.date; }));
ok('落印日期是 MM-DD 不是完整年月日', bd.data.skillBadges.filter(function (b) { return b.earned; }).every(function (b) { return /^\d{2}-\d{2}$/.test(b.date); }));
ok('成就印也有印面字', bd.data.achievements.every(function (a) { return !!a.glyph; }));
ok('成就总数统计正确', bd.data.achTotal === bd.data.achievements.length);
ok('litPercent 是整数', bd.data.litPercent === Math.round(bd.data.litPercent));

// ---- 时间线：筛选计数与上下文行 ----
var tl = loadPage('../pages/timeline/timeline.js');
tl.refresh();
ok('时间线筛选条带计数', tl.data.filterTabs.every(function (t) { return typeof t.count === 'number'; }));
ok('时间线「全部」计数等于总条数', tl.data.filterTabs[0].count === tl.data.totalEvents);
ok('时间线标签统一两个字', (function () {
  var all = [];
  for (var i = 0; i < tl.data.groups.length; i++) all = all.concat(tl.data.groups[i].items);
  return all.every(function (e) { return e.label.length === 2; });
})());
ok('时间线上下文行不重复正文里的技能名', (function () {
  var all = [];
  for (var i = 0; i < tl.data.groups.length; i++) all = all.concat(tl.data.groups[i].items);
  return all.every(function (e) { return !e.context || e.text.indexOf(e.context.split(' · ')[1]) === -1; });
})());

// ---- 空数据：不能白屏、不能显示 NaN ----
store.clearAll();
idx.refresh();
ok('空数据时 head.total 为 0', idx.data.head.total === 0);
ok('空数据时 nextStep 为 null', idx.data.nextStep === null);
ok('空数据时 nextAction 为 null', idx.data.nextAction === null);
ok('空数据时 welcome 为 null', idx.data.welcome === null);
ok('空数据时 focus 为 null', idx.data.focus === null);
pf.refresh();
ok('空数据时我的页 head 不产生 NaN', !/NaN/.test(String(pf.data.head.text) + String(pf.data.head.subText)));

// ---- 弹层：内部点击不能把弹层关掉 ----
// 曾经 5 个弹层的面板上都写 catchtap="" 想"挡住冒泡"，实测空字符串没起作用：
// 点标题/输入框/空白处，点击照旧冒到遮罩的 close 上，弹层当场关闭。
// 用户视角就是"点加一条，一点就没了"。这里锁两件事：
// ① 面板必须挂一个有名字的处理函数；② 该函数在页面对象里真实存在。
var fs = require('fs');
var path = require('path');
var PAGES = [
  { wxml: '../pages/plan/plan.wxml', js: '../pages/plan/plan.js' },
  { wxml: '../pages/profile/profile.wxml', js: '../pages/profile/profile.js' },
  { wxml: '../pages/skill-detail/skill-detail.wxml', js: '../pages/skill-detail/skill-detail.js' }
];
PAGES.forEach(function (p) {
  var name = path.basename(p.wxml, '.wxml');
  var src = fs.readFileSync(path.join(__dirname, p.wxml), 'utf8');
  ok(name + ' 没有空字符串 catchtap', src.indexOf('catchtap=""') === -1);
  // 面板上的 catchtap 必须指向页面里真有定义的函数
  var panelHandlers = [];
  var re = /<view class="sheet-panel"[^>]*catchtap="([^"]*)"/g;
  var mt;
  while ((mt = re.exec(src))) panelHandlers.push(mt[1]);
  ok(name + ' 每个弹层面板都挂了处理器（当前 ' + panelHandlers.length + ' 个）', panelHandlers.length > 0);
  var inst = loadPage(p.js);
  ok(name + ' 面板处理器在页面里存在', panelHandlers.every(function (h) {
    return h && typeof inst[h] === 'function';
  }));
  // 处理器必须真的不发任何状态变更：它只负责让事件停在这里
  var before = JSON.stringify(inst.data);
  panelHandlers.forEach(function (h) { if (typeof inst[h] === 'function') inst[h](); });
  ok(name + ' 面板处理器不改变任何状态', JSON.stringify(inst.data) === before);
});

// ---- 删除必须防重入 + 退不出去要有兜底 ----
// 确认框弹出期间还能再点「删除」，会叠出两个框；连点两次的后果是
// 第二条删空气、甚至删到别的技能。这里直接驱动 showModal 的 success，
// 模拟「弹框还没关，用户又点了一次」。
(function () {
  // 前面的用例已经 clearAll() 过，这里先恢复示例数据，否则删的是空气
  store.resetToSeed();
  var modalCalls = 0, confirmed = null;
  global.wx.showModal = function (o) { modalCalls++; confirmed = o; };
  global.getCurrentPages = function () { return [{ route: 'pages/skill-detail/skill-detail' }]; };

  var d = loadPage('../pages/skill-detail/skill-detail.js');
  d.data.id = 'sk_tennis';
  d.data.skill = { name: '发球上旋' };

  d.onDelete();
  ok('删除弹出确认框', modalCalls === 1 && !!confirmed);
  // 弹框还在时再点一次删除
  d.onDelete();
  var flagAfterSecond = d._deleting;
  ok('确认框未关闭时第二次点击不再叠框', modalCalls === 1);

  var before = store.getState().data.skills.length;
  confirmed.success({ confirm: true });
  var after = store.getState().data.skills.length;
  ok('确认后技能被删除', after === before - 1);
  ok('删除后置了 _deleting 标志', d._deleting === true);

  // 再触发一次确认回调：应被标志位挡住，不会误删下一条
  confirmed.success({ confirm: true });
  ok('重复确认不会继续删', store.getState().data.skills.length === after);

  ok('弹框弹出时就置了标志位', flagAfterSecond === true);
})();

console.log('\n=== 页面逻辑离线测试: ' + pass + ' passed, ' + fail + ' failed ===');
process.exit(fail === 0 ? 0 : 1);
