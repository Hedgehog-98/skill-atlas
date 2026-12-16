// 详情页练习记录升级：practiceList 回看 + 完整 payload 提交
// 运行：node tests/detail-practice.test.js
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
    for (var k in patch) if (patch.hasOwnProperty(k)) this.data[k] = patch[k];
    if (typeof cb === 'function') cb.call(this);
  };
  return inst;
}

var store = require('../utils/store.js');
store.init();

// 先塞一条完整练习记录，验证详情页能回看
var r = store.checkin('sk_badminton', {
  content: '正手高远球对拉 20 分钟', note: '击球点还是偏后', duration: 20, goalId: 'g2'
});
ok('完整练习记录写入成功', r.error === null);

var d = loadPage('../pages/skill-detail/skill-detail.js');
d.data.id = 'sk_badminton';
d.refresh();
ok('详情页带出练习记录列表', d.data.practiceList.length > 0);
var item = d.data.practiceList[0];
ok('练习内容回看正确', item.content === '正手高远球对拉 20 分钟');
ok('练习时长回看正确', item.duration === 20);
ok('练习心得回看正确', item.note === '击球点还是偏后');
ok('关联子目标文本回看', item.goalText === '拍面触球瞬间正对');

// 打开弹层：子目标选项含未完成的
d.onCheckin();
ok('打卡弹层打开', d.data.showNoteModal === true);
ok('子目标选项带「不关联」', d.data.practiceGoals[0].id === '');
ok('未完成子目标排在前面', d.data.practiceGoals[1].text === '击球点点在右肩前上方' ||
   d.data.practiceGoals[1].text.indexOf('击球点') >= 0);

// 填完整表单并提交
d.data.practiceContent = '反手练习';
d.data.practiceDuration = '35';
d.data.noteValue = '手腕要再松一点';
d.onPracticeGoal({ detail: { value: '1' } });
ok('子目标选择写入 id', d.data.practiceGoalId.length > 0);
ok('子目标选择写入显示文本', d.data.practiceGoalLabel !== '不关联子目标');
var before = store.getState().data.checkins.length;
d.confirmCheckin();
var after = store.getState().data.checkins.length;
ok('提交后新增一条练习记录', after === before + 1);
var last = store.getState().data.checkins[after - 1];
ok('提交内容落库', last.content === '反手练习' && last.duration === 35 && last.note === '手腕要再松一点');
ok('提交关联子目标落库', last.goalId.length > 0);
ok('提交后弹层关闭', d.data.showNoteModal === false);

// 时长非法时归零而非 NaN
d.onCheckin();
d.data.practiceContent = '无时长练习';
d.data.practiceDuration = 'abc';
d.confirmCheckin();
var last2 = store.getState().data.checkins[store.getState().data.checkins.length - 1];
ok('非法时长归零', last2.duration === 0);

// 删掉子目标后，指向它的练习记录不该留一个指向虚空的 goalId
var dg = loadPage('../pages/skill-detail/skill-detail.js');
dg.data.id = 'sk_badminton';
dg.refresh();
var goalToKill = 'g1';
var beforeKill = store.getState().data.checkins.filter(function (c) { return c.goalId === goalToKill; }).length;
store.checkin('sk_badminton', { content: '关联后被删', goalId: goalToKill });
var withGoal = store.getState().data.checkins.filter(function (c) { return c.goalId === goalToKill; }).length;
ok('练习记录成功关联子目标', withGoal === beforeKill + 1);
store.updateSkill('sk_badminton', { goals: dg.data.skill.goals.slice(1).map(function (g) { return { id: g.id, text: g.text }; }) });
var orphan = store.getState().data.checkins.filter(function (c) { return c.goalId === goalToKill; }).length;
ok('子目标被删后练习记录的 goalId 被清空', orphan === 0);

// ── 8. 提交口径统一：空内容拦下、只写心得提升为内容、连点不重复落库 ──
var d2 = loadPage('../pages/skill-detail/skill-detail.js');
d2.data.id = 'sk_badminton';
d2.refresh();

var countBeforeEmpty = store.getState().data.checkins.length;
var toastBeforeEmpty = toasts.length;
d2.onCheckin();
d2.confirmCheckin();
ok('内容与心得都空时不落库', store.getState().data.checkins.length === countBeforeEmpty);
ok('空提交有提示', toasts.length === toastBeforeEmpty + 1 && toasts[toasts.length - 1].title === '写一句练了什么');
ok('空提交后弹层仍开着', d2.data.showNoteModal === true);

// 只写心得：提升为内容，note 不再留重复副本
d2.onCheckin();
d2.data.practiceContent = '';
d2.data.noteValue = '只写了心得也该记下';
d2.confirmCheckin();
var lastNoteOnly = store.getState().data.checkins[store.getState().data.checkins.length - 1];
ok('只写心得时提升为内容', lastNoteOnly.content === '只写了心得也该记下');
ok('只写心得时 note 不留重复副本', lastNoteOnly.note === '');

// 连点两次只落一条（标志位在写入前就挡住第二次）
d2.onCheckin();
d2.data.practiceContent = '连点测试';
d2.data.noteValue = '';
var countBeforeDouble = store.getState().data.checkins.length;
d2.confirmCheckin();
ok('首次提交落一条', store.getState().data.checkins.length === countBeforeDouble + 1);
ok('连点不会重复落库', (function () {
  // 直接模拟第二次点击：首次成功后弹层已关，但按钮可能还在退场动画中
  d2.confirmCheckin();
  return store.getState().data.checkins.length === countBeforeDouble + 1;
})());
ok('提交成功后标志位未放开（防退场动画里的连点）', d2._checking === true);
// 重新打开弹层即新的提交意图，标志位归位
d2.onCheckin();
ok('重新打开弹层后标志位归位', d2._checking === false);

// 失败分支放开标志位：技能不存在时提交失败后还能再试
var dFail = loadPage('../pages/skill-detail/skill-detail.js');
dFail.data.id = 'ghost_skill';
dFail.data.practiceContent = '不存在的技能';
dFail.confirmCheckin();
ok('技能不存在提交失败不抛异常', true);
ok('失败后标志位放开', dFail._checking === false);

console.log('\n=== 详情页练习记录测试: ' + pass + ' passed, ' + fail + ' failed ===');
process.exit(fail > 0 ? 1 : 0);
