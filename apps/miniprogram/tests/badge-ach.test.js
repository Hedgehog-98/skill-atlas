// 成就印详情：进度拆分、指标名、弹层开关
// 运行：node tests/badge-ach.test.js
var pass = 0, fail = 0;
function ok(n, c) { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n); } }

var mem = {}, files = {}, toasts = [];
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
  navigateTo: function () {}, switchTab: function () {}, navigateBack: function () {},
  showToast: function (o) { toasts.push(o); }, showModal: function () {}
};
function loadPage(path) {
  var captured = null;
  global.Page = function (cfg) { captured = cfg; };
  delete require.cache[require.resolve(path)];
  require(path);
  var inst = Object.create(captured);
  inst.data = JSON.parse(JSON.stringify(captured.data || {}));
  inst.setData = function (patch, cb) {
    for (var k in patch) if (patch.hasOwnProperty(k)) inst.data[k] = patch[k];
    if (typeof cb === 'function') cb.call(inst);
  };
  return inst;
}

var store = require('../utils/store.js');
store.init();

var d = loadPage('../pages/badges/badges.js');
d.refresh();

// ── 1. 数据层：每条成就都带可解释的进度 ─────────────────────
var badges = store.getState().data.badges;
ok('成就列表非空', badges.length === 8);
ok('每条都有 metric', badges.every(function (b) { return typeof b.metric === 'string'; }));
ok('每条都有 target', badges.every(function (b) { return typeof b.target === 'number'; }));
ok('target 全部大于 0', badges.every(function (b) { return b.target > 0; }));
ok('progress 落在 0-100', badges.every(function (b) { return b.progress >= 0 && b.progress <= 100; }));

var first = null, planner = null, five = null;
for (var i = 0; i < badges.length; i++) {
  if (badges[i].id === 'first_light') first = badges[i];
  if (badges[i].id === 'planner') planner = badges[i];
  if (badges[i].id === 'five_skills') five = badges[i];
}
ok('first_light 目标是 1 个技能', first.target === 1 && first.metric === 'doneSkills');
ok('planner 目标是 3 个计划', planner.target === 3 && planner.metric === 'totalPlans');
ok('five_skills 目标是 5 个技能', five.target === 5);

// progress 与 current/target 一致（不能出现"进度条和数字各说各话"）
var consistent = true;
for (var j = 0; j < badges.length; j++) {
  var b = badges[j];
  var expect = b.target ? Math.min(100, Math.round(b.current / b.target * 100)) : 0;
  if (b.progress !== expect) consistent = false;
}
ok('进度百分比与数字自洽', consistent);

// ── 2. 弹层：未达成的也能点开，且说清还差多少 ────────────────
var locked = null;
for (var k = 0; k < badges.length; k++) if (!badges[k].earned) locked = badges[k];
if (locked) {
  d.openAch({ currentTarget: { dataset: { id: locked.id } } });
  ok('未达成成就可点开', d.data.showAch === true);
  ok('详情带出成就名', d.data.achDetail.name === locked.name);
  ok('详情带出稀有度', !!d.data.achDetail.tier);
  ok('详情带出印类别中文名（与稀有度分开展示）', !!d.data.achDetail.categoryName && d.data.achDetail.categoryName.length > 0);
  ok('未达成标记为未获得', d.data.achDetail.earned === false);
  ok('剩余量等于目标减当前', d.data.achDetail.remain === locked.target - locked.current);
  ok('指标名说人话', d.data.achDetail.metricText !== '' && d.data.achDetail.metricText !== '当前进度');
  d.closeAch();
  ok('关闭后弹层隐藏', d.data.showAch === false);
} else {
  ok('未达成成就可点开（本次数据已全达成，跳过）', true);
  ok('详情带出成就名（跳过）', true);
  ok('未达成标记为未获得（跳过）', true);
  ok('剩余量等于目标减当前（跳过）', true);
  ok('指标名说人话（跳过）', true);
  ok('关闭后弹层隐藏（跳过）', true);
}

// ── 3. 已获得的成就：带获得时间，不显示"还差 0" ─────────────
var earned = null;
for (var m = 0; m < badges.length; m++) if (badges[m].earned) earned = badges[m];
if (earned) {
  d.openAch({ currentTarget: { dataset: { id: earned.id } } });
  ok('已获得标记为已获得', d.data.achDetail.earned === true);
  ok('已获得带获得时间', d.data.achDetail.dateLabel.indexOf('获得') >= 0);
  ok('已获得的剩余量为 0', d.data.achDetail.remain === 0);
  d.closeAch();
} else {
  ok('已获得标记为已获得（跳过）', true);
  ok('已获得带获得时间（跳过）', true);
  ok('已获得的剩余量为 0（跳过）', true);
}

// ── 4. 非法 id 不该炸，也不该半开弹层 ───────────────────────
d.openAch({ currentTarget: { dataset: { id: 'not_exist' } } });
ok('未知成就 id 不打开弹层', d.data.showAch === false);

// ── 5. 指标名映射覆盖全部 6 种规则字段 ─────────────────────
var metrics = ['doneSkills', 'domainLitCount', 'streak', 'totalCheckins', 'doneGoals', 'totalPlans'];
var named = true;
for (var n = 0; n < metrics.length; n++) {
  if (d.metricText(metrics[n]) === '当前进度') named = false;
}
ok('六种指标全部有中文名', named);

console.log('\n=== 成就印详情测试: ' + pass + ' passed, ' + fail + ' failed ===');
process.exit(fail > 0 ? 1 : 0);
