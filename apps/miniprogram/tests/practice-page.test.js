// 练习记录全屏页：纯函数派生 + 页面筛选/新增链路
// 运行：node tests/practice-page.test.js
var pass = 0, fail = 0;
function ok(n, c) { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n); } }

var view = require('../utils/atlas-view.js');

// ---- 1. practiceRows：摊平 + 过滤 + 孤儿标记 ------------------------------
var skills = [
  { id: 's1', name: '羽毛球', domainColor: '#3F6E6B', motif: 'badminton',
    goals: [{ id: 'g1', text: '正手高远球' }, { id: 'g2', text: '搓球' }] },
  { id: 's2', name: '煲汤', domainColor: '#A8622B', motif: 'pot', goals: [] }
];
var checkins = [
  { id: 'c1', skillId: 's1', date: '2026-12-16', content: '对拉', note: '击球点偏后', duration: 30, goalId: 'g1' },
  { id: 'c2', skillId: 's2', date: '2026-12-15', content: '煲汤', note: '', duration: 0, goalId: '' },
  { id: 'c3', skillId: 's1', date: '2026-12-16', content: '发球', note: '', duration: 15, goalId: '' },
  // 孤儿 goalId：指向不存在的子目标
  { id: 'c4', skillId: 's1', date: '2026-12-14', content: '旧目标练习', note: '', duration: 10, goalId: 'gX' },
  null,
  { id: 'c5', skillId: 'sGhost', date: '2026-12-13', content: '孤儿技能', note: '', duration: 0, goalId: '' }
];

var all = view.practiceRows(checkins, skills, '');
ok('全量摊平跳过 null', all.length === 5);
ok('按技能过滤', view.practiceRows(checkins, skills, 's1').length === 3);
ok('带出技能名与领域色', all[0].skillName === '羽毛球' && all[0].domainColor === '#3F6E6B');
ok('带出器具图', all[0].motifSrc === '/assets/motifs/badminton.png');
ok('关联子目标文本带出', all[0].goalText === '正手高远球');
ok('孤儿 goalId 被标记', (function () {
  var r = null;
  for (var i = 0; i < all.length; i++) if (all[i].id === 'c4') r = all[i];
  return !!r && r.orphanGoal === true && r.goalText === '';
})());
ok('已删除技能也能显示（不吞记录）', (function () {
  var r = null;
  for (var i = 0; i < all.length; i++) if (all[i].id === 'c5') r = all[i];
  return !!r && r.skillName === '已删除的技能';
})());
ok('日期倒序', all[0].date === '2026-12-16' && all[all.length - 1].date === '2026-12-13');
// practiceRows 同日保持写入顺序；groupPractice 组内才倒过来（新的在前）
ok('同日保持写入顺序', (function () {
  var d16 = all.filter(function (r) { return r.date === '2026-12-16'; });
  return d16.length === 2 && d16[0].id === 'c1' && d16[1].id === 'c3';
})());
ok('非法 duration 归零', (function () {
  var rows = view.practiceRows([{ id: 'x', skillId: 's1', date: '2026-01-01', duration: -5 }], skills, '');
  return rows[0].duration === 0;
})());
ok('缺省实体不炸', view.practiceRows().length === 0);

// ---- 2. groupPractice：按日期分组 + 标签 + 分钟合计 ------------------------
var groups = view.groupPractice(all, '2026-12-16');
ok('按不同日期分成 4 组', groups.length === 4);
ok('今天的标签正确', groups[0].label === '今天');
ok('昨天的标签正确', groups[1].label === '昨天');
ok('更早的日期压成中文', groups[2].label === '12月14日');
ok('组数与实际条数一致', (function () {
  var n = 0;
  for (var i = 0; i < groups.length; i++) n += groups[i].items.length;
  return n === all.length;
})());
ok('同日组内新在前', groups[0].items[0].id === 'c3');
ok('当日分钟合计', groups[0].minutes === 45);
ok('无时长组不显示噪音', groups[1].minutes === 0);
ok('不传 today 时用原始日期', view.groupPractice(all)[0].label === '2026-12-16');

// ---- 3. practiceSummary：与列表自洽 --------------------------------------
var sum = view.practiceSummary(all);
ok('次数一致', sum.count === all.length);
ok('去重天数正确', sum.days === 4);
ok('累计分钟正确', sum.minutes === 55);
ok('涉及技能数正确（含已删除的幽灵技能）', sum.skills === 3);
ok('最近日期正确', sum.lastDate === '2026-12-16');
ok('带心得计数正确', sum.withNote === 1);
ok('带子目标计数正确', sum.withGoal === 1);
ok('空数据集汇总为 0', view.practiceSummary([]).count === 0);

// ---- 4. 页面实例：从详情页带 id 进入、切换技能、筛选 ----------------------
var mem = {}, files = {}, toasts = [], navs = [];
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
  navigateTo: function (o) { navs.push(o.url); }, switchTab: function () {}, navigateBack: function () {},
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

var p = loadPage('../pages/practice/practice.js');
p.onLoad({ id: 'sk_badminton' });
p.onShow();
ok('带 id 进入后技能预筛', p.data.skillId === 'sk_badminton');
ok('标题带技能名', p.data.skillName === '正手高远球');
ok('列表只含该技能', (function () {
  var ids = {};
  for (var i = 0; i < p.data.groups.length; i++) {
    for (var j = 0; j < p.data.groups[i].items.length; j++) ids[p.data.groups[i].items[j].skillId] = 1;
  }
  return Object.keys(ids).length <= 1;
})());
ok('汇总来自同一视图', p.data.summary.count > 0 && p.data.totalCount === p.data.summary.count);

// 切到全部
p.onSkillTap({ currentTarget: { dataset: { id: 'all' } } });
ok('切到全部技能', p.data.skillId === 'all' && p.data.skillName === '全部技能');
ok('全部视图条数不少于单技能', p.data.summary.count >= 4);
ok('技能 chip 含全部 + 现有技能', p.data.skillTabs.length === store.getState().data.skills.length + 1);

// 筛选：有心得 / 有子目标。汇总不变，列表变
var allCount = p.data.summary.count;
p.onFilter({ currentTarget: { dataset: { id: 'note' } } });
ok('按心得筛选后条数减少', p.data.totalCount < allCount && p.data.totalCount >= 0);
ok('筛选不影响汇总（汇总讲"一共练了多少"）', p.data.summary.count === allCount);
p.onFilter({ currentTarget: { dataset: { id: 'goal' } } });
ok('按子目标筛选不炸', typeof p.data.totalCount === 'number');
p.onFilter({ currentTarget: { dataset: { id: 'all' } } });
ok('切回全部恢复条数', p.data.totalCount === allCount);

// ---- 5. 新增记录：预选技能、联动子目标、落库 ------------------------------
p.onSkillTap({ currentTarget: { dataset: { id: 'sk_badminton' } } });
p.openAdd();
ok('弹层打开', p.data.showAdd === true);
ok('技能预选到正在看的技能', p.data.formSkillIds[p.data.formSkillIndex] === 'sk_badminton');
ok('带出该技能子目标', p.data.formGoals.length >= 1);
ok('默认不关联子目标', p.data.formGoalId === '' && p.data.formGoalLabel === '不关联子目标');

// 切换技能 → 子目标联动清空
p.onFormSkillChange({ detail: { value: '0' } });  // 全部技能
ok('切到全部时无子目标选项', p.data.formGoals.length === 0);
p.onFormSkillChange({ detail: { value: String(p.data.formSkillIds.indexOf('sk_badminton')) } });
ok('切回来重新带出子目标', p.data.formGoals.length >= 1);

p.onFormGoal({ detail: { value: '1' } });
ok('子目标选择写入 id', p.data.formGoalId.length > 0);
ok('子目标选择写入显示文本', p.data.formGoalLabel !== '不关联子目标');

var before = store.getState().data.checkins.length;
var viewCountBefore = p.data.summary.count;
p.data.formContent = '全屏页新增';
p.data.formDuration = '25';
p.data.formNote = '心得一条';
p.confirmAdd();
var after = store.getState().data.checkins.length;
ok('新增落库', after === before + 1);
var last = store.getState().data.checkins[after - 1];
ok('内容/时长/心得落库', last.content === '全屏页新增' && last.duration === 25 && last.note === '心得一条');
ok('关联子目标落库', last.goalId.length > 0);
ok('提交后弹层关闭', p.data.showAdd === false);
ok('提交后列表刷新（视图内 +1）', p.data.summary.count === viewCountBefore + 1);

// 非法时长归零
p.openAdd();
p.data.formContent = '无时长';
p.data.formDuration = 'abc';
p.confirmAdd();
var last2 = store.getState().data.checkins[store.getState().data.checkins.length - 1];
ok('非法时长归零', last2.duration === 0);

// 全屏页没选技能时拦一下
p.openAdd();
p.onFormSkillChange({ detail: { value: '0' } });
p.data.formContent = '没有技能';
p.confirmAdd();
ok('未选技能不新增', store.getState().data.checkins.length === after + 1);
ok('未选技能有提示', toasts.length > 0);

// 空内容但有心得也能记（用心得当内容）
p.openAdd();
p.onFormSkillChange({ detail: { value: String(p.data.formSkillIds.indexOf('sk_badminton')) } });
p.data.formContent = '';
p.data.formNote = '只写了心得';
p.confirmAdd();
var last3 = store.getState().data.checkins[store.getState().data.checkins.length - 1];
ok('只有心得也能记一笔', last3.content === '只写了心得');

// 提交防重入：成功后标志位留在 true 防退场连点；重新打开弹层归位
ok('提交成功后标志位未放开（防退场连点）', p._adding === true);
var countBeforeDouble = store.getState().data.checkins.length;
p.confirmAdd();
ok('连点不会重复落库', store.getState().data.checkins.length === countBeforeDouble);
p.openAdd();
ok('重新打开弹层后标志位归位', p._adding === false);

// 内容与心得都空：拦下不落库
p.onFormSkillChange({ detail: { value: String(p.data.formSkillIds.indexOf('sk_badminton')) } });
p.data.formContent = '';
p.data.formNote = '';
var countBeforeEmpty = store.getState().data.checkins.length;
var toastBeforeEmpty = toasts.length;
p.confirmAdd();
ok('空内容不落库', store.getState().data.checkins.length === countBeforeEmpty);
ok('空内容有提示', toasts.length === toastBeforeEmpty + 1 && toasts[toasts.length - 1].title === '写一句练了什么');
ok('空内容时弹层仍开着', p.data.showAdd === true);

// ---- 6. 跳详情 ------------------------------------------------------------
navs = [];
p.goDetail({ currentTarget: { dataset: { id: 'sk_badminton' } } });
ok('技能名可跳详情', navs.length === 1 && navs[0].indexOf('/pages/skill-detail/skill-detail?id=sk_badminton') === 0);

// ---- 7. 长列表分页：70 条不能一次全渲染 ----------------------------------
// 直接塞 70 条到 store，避免 70 次 checkin 每次都写盘
var allState = store.getState().data;
var many = [];
for (var mi = 0; mi < 70; mi++) {
  many.push({ id: 'mk' + mi, skillId: 'sk_badminton', date: '2026-11-' + String((mi % 28) + 1).padStart(2, '0'),
    content: '批量记录 ' + mi, note: '', duration: 0, goalId: '' });
}
allState.checkins = allState.checkins.concat(many);
wx.setStorageSync(store.STORAGE_KEY, allState);
// 触发重新读取
store.init();

var pg = loadPage('../pages/practice/practice.js');
pg.onLoad({ id: 'sk_badminton' });
pg.onShow();
function renderedCount(inst) {
  var n = 0;
  for (var gi = 0; gi < inst.data.groups.length; gi++) n += inst.data.groups[gi].items.length;
  return n;
}
ok('70 条时首屏只渲染 30 条', renderedCount(pg) === 30);
ok('hasMore 为真', pg.data.hasMore === true);
ok('汇总基于全量而非截断', pg.data.summary.count >= 70);
pg.loadMore();
ok('再看 30 条后渲染 60 条', renderedCount(pg) === 60);
pg.loadMore();
ok('再点渲染全部且 hasMore 变假', renderedCount(pg) >= 70 && pg.data.hasMore === false);

// 换技能/筛选要归位到第一页
pg.onSkillTap({ currentTarget: { dataset: { id: 'all' } } });
ok('换技能后可见数归位', pg.data.visibleCount === pg.data.pageSize);
pg.onFilter({ currentTarget: { dataset: { id: 'note' } } });
ok('换筛选后可见数归位', pg.data.visibleCount === pg.data.pageSize);
ok('分页不影响总数口径', pg.data.summary.count >= 70);

console.log('\n=== 练习记录全屏页测试: ' + pass + ' passed, ' + fail + ' failed ===');
process.exit(fail > 0 ? 1 : 0);
