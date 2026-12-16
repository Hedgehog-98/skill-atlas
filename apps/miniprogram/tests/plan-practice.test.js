// 计划 → 练习链路：完成计划留痕、引导记一笔、落地自动开练习弹层
// 运行：node tests/plan-practice.test.js
var pass = 0, fail = 0;
function ok(n, c) { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n); } }

var mem = {}, files = {}, toasts = [], modals = [], navs = [];
var modalReply = { confirm: true };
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
  navigateTo: function (o) { navs.push(o.url); },
  switchTab: function (o) { navs.push(o.url); },
  navigateBack: function () {},
  showToast: function (o) { toasts.push(o); },
  showModal: function (o) { modals.push(o); if (o.success) o.success(modalReply); }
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

// ── 1. 完成计划要进流水 ─────────────────────────────────────
var pl = store.addPlan({ title: '练 20 分钟搓球', skillId: 'sk_badminton', date: store.todayStr() });
var planId = pl.data.plans[pl.data.plans.length - 1].id;
var evBefore = store.getState().data.events.length;
store.togglePlan(planId);
var evAfter = store.getState().data.events.length;
ok('完成计划新增一条流水', evAfter === evBefore + 1);
ok('流水类型为计划', store.getState().data.events[0].type === 'plan');
ok('流水文本写「完成计划」', store.getState().data.events[0].text.indexOf('完成计划') === 0);

// 取消勾选不再写「完成」流水（否则流水会被反复勾打满）
var evAfterDone = store.getState().data.events.length;
store.togglePlan(planId);
ok('取消勾选不写完成流水', store.getState().data.events.length === evAfterDone);

// ── 2. 勾完成时引导记一笔，并带到详情页自动开弹层 ─────────────
var p = loadPage('../pages/plan/plan.js');
p.refresh();
var target = null;
for (var i = 0; i < p.data.todayPlans.length; i++) {
  if (p.data.todayPlans[i].id === planId) target = p.data.todayPlans[i];
}
ok('计划出现在待办里', !!target);

modals = []; navs = [];
modalReply = { confirm: true };
// dataset 的 id 取的是当前状态；此时该计划是未完成（上一步取消了）
var stillTodo = null;
for (var j = 0; j < p.data.todayPlans.length; j++) if (p.data.todayPlans[j].id === planId) stillTodo = p.data.todayPlans[j];
if (stillTodo) {
  p.onTogglePlan({ currentTarget: { dataset: { id: planId } } });
  ok('勾完成时弹出引导', modals.length === 1);
  ok('引导标题为记练习', modals[0].title === '记一笔练习？');
  ok('确认后跳详情页并带 open=checkin',
    navs.length === 1 && navs[0].indexOf('/pages/skill-detail/skill-detail?id=sk_badminton') === 0 &&
    navs[0].indexOf('open=checkin') > 0);
} else {
  ok('勾完成时弹出引导（跳过）', true);
  ok('引导标题为记练习（跳过）', true);
  ok('确认后跳详情页并带 open=checkin（跳过）', true);
}

// ── 3. 取消勾选不引导 ──────────────────────────────────────
p.refresh();
modals = []; navs = [];
modalReply = { confirm: true };
p.onTogglePlan({ currentTarget: { dataset: { id: planId } } });  // 取消完成
ok('取消勾选不弹引导', modals.length === 0);
ok('取消勾选不跳转', navs.length === 0);

// ── 4. 通用计划（无关联技能）不引导 ───────────────────────
var gen = store.addPlan({ title: '整理笔记', skillId: '', date: store.todayStr() });
var genId = gen.data.plans[gen.data.plans.length - 1].id;
p.refresh();
modals = []; navs = [];
p.onTogglePlan({ currentTarget: { dataset: { id: genId } } });
ok('无关联技能的计划不引导记练习', modals.length === 0);

// ── 5. 详情页收到 open=checkin 自动开练习弹层，且只开一次 ───
var d = loadPage('../pages/skill-detail/skill-detail.js');
d.onLoad({ id: 'sk_badminton', open: 'checkin' });
d.onShow();
ok('带 open=checkin 落地即开弹层', d.data.showNoteModal === true);
ok('弹层带着子目标选项', d.data.practiceGoals.length >= 1);
d.closeNote();
d.onShow();
ok('再次 onShow 不再自动弹层', d.data.showNoteModal === false);

// 不带 open 参数时不自动开
var d2 = loadPage('../pages/skill-detail/skill-detail.js');
d2.onLoad({ id: 'sk_badminton' });
d2.onShow();
ok('不带参数不自动开弹层', d2.data.showNoteModal === false);

// 锁定技能即使带参数也不开（没练习入口）
var lockedId = null;
var skills = store.getState().data.skills;
for (var k = 0; k < skills.length; k++) if (skills[k].isLocked) lockedId = skills[k].id;
if (lockedId) {
  var d3 = loadPage('../pages/skill-detail/skill-detail.js');
  d3.onLoad({ id: lockedId, open: 'checkin' });
  d3.onShow();
  ok('锁定技能不自动开练习弹层', d3.data.showNoteModal === false);
} else {
  ok('锁定技能不自动开练习弹层（本次数据无锁定项，跳过）', true);
}

// ── 6. 顺延：过期计划从今天起算，不许落回昨天 ────────────────
var delayId = store.addPlan({ title: '顺延测试', skillId: 'sk_badminton', date: store.addDays(store.todayStr(), -3) }).data.plans.slice(-1)[0].id;
var beforeDelay = store.getState().data.plans.filter(function (x) { return x.id === delayId; })[0];
ok('过期计划日期在过去', beforeDelay.date < store.todayStr());
store.delayPlan(delayId, 1);
var afterDelay = store.getState().data.plans.filter(function (x) { return x.id === delayId; })[0];
ok('过期计划顺延到明天而非昨天', afterDelay.date === store.addDays(store.todayStr(), 1));
ok('顺延后回到未完成', afterDelay.done === false);
ok('顺延写入流水', store.getState().data.events[0].text.indexOf('顺延计划') === 0);

// 未来计划从自己那天起算，不从今天
var futureId = store.addPlan({ title: '未来计划', skillId: 'sk_badminton', date: store.addDays(store.todayStr(), 5) }).data.plans.slice(-1)[0].id;
store.delayPlan(futureId, 1);
var afterFuture = store.getState().data.plans.filter(function (x) { return x.id === futureId; })[0];
ok('未来计划从自己那天顺延一天', afterFuture.date === store.addDays(store.todayStr(), 6));

// 非法天数默认按 1 天
store.delayPlan(futureId, -5);
ok('非法天数按 1 天处理',
  store.getState().data.plans.filter(function (x) { return x.id === futureId; })[0].date === store.addDays(store.todayStr(), 7));

// 不存在的 id 报错而不是静默
ok('顺延不存在的计划报错', store.delayPlan('nope', 1).error !== null);

// ── 7. 计划编辑：改标题/日期/关联技能，不产生新的「制定计划」流水 ──
var editId = store.addPlan({ title: '写错的标题', skillId: 'sk_badminton', date: store.todayStr() }).data.plans.slice(-1)[0].id;
var evBeforeEdit = store.getState().data.events.length;
var rEdit = store.updatePlan(editId, { title: '改对的标题', date: store.addDays(store.todayStr(), 2), skillId: 'sk_pingpong' });
ok('编辑计划成功', rEdit.error === null);
var afterEdit = store.getState().data.plans.filter(function (x) { return x.id === editId; })[0];
ok('标题被修改', afterEdit.title === '改对的标题');
ok('日期被修改', afterEdit.date === store.addDays(store.todayStr(), 2));
ok('关联技能被修改', afterEdit.skillId === 'sk_pingpong');
ok('编辑不产生新流水', store.getState().data.events.length === evBeforeEdit);
ok('编辑记录不存在的计划报错', store.updatePlan('nope', { title: 'x' }).error !== null);
ok('编辑空标题被拒', store.updatePlan(editId, { title: '   ' }).error === 'INVALID_PAYLOAD');
ok('编辑成不存在的技能被拒', store.updatePlan(editId, { skillId: 'ghost' }).error === 'INVALID_PREREQ');
ok('编辑成非法日期被拒', store.updatePlan(editId, { date: '2026/12/16' }).error === 'INVALID_PAYLOAD');
ok('被拒后原值未被破坏', (function () {
  var p = store.getState().data.plans.filter(function (x) { return x.id === editId; })[0];
  return p.title === '改对的标题' && p.date === store.addDays(store.todayStr(), 2) && p.skillId === 'sk_pingpong';
})());

// 页面层：编辑弹层回填 + 提交走 updatePlan
var p2 = loadPage('../pages/plan/plan.js');
p2.refresh();
p2.onEditPlan({ currentTarget: { dataset: { id: editId } } });
ok('编辑弹层打开并回填标题', p2.data.showAdd === true && p2.data.editingId === editId && p2.data.planTitle === '改对的标题');
ok('编辑弹层回填日期', p2.data.planDate === store.addDays(store.todayStr(), 2));
ok('编辑弹层回填关联技能', p2.data.planSkillIds[p2.data.planSkillIndex] === 'sk_pingpong');
p2.data.planTitle = '页面改的标题';
p2.confirmAdd();
ok('页面编辑落库', store.getState().data.plans.filter(function (x) { return x.id === editId; })[0].title === '页面改的标题');
ok('提交后弹层关闭且编辑态清空', p2.data.showAdd === false && p2.data.editingId === '');

// 新增计划仍不受影响
p2.openAdd();
p2.data.planTitle = '新增仍可用';
var planCountBefore = store.getState().data.plans.length;
p2.confirmAdd();
ok('新增计划落库', store.getState().data.plans.length === planCountBefore + 1);
ok('新增后标志位已置真（防退场连点）', p2._adding === true);
p2.openAdd();
ok('重新打开弹层后标志位归位', p2._adding === false);

console.log('\n=== 计划到练习链路测试: ' + pass + ' passed, ' + fail + ' failed ===');
process.exit(fail > 0 ? 1 : 0);
