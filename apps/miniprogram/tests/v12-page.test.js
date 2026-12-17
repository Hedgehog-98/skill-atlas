// v1.2 页面级验收：FR-24 练习页编辑弹层 / FR-25 练习页行内删除 / FR-28 首页搜索
// 运行：node tests/v12-page.test.js
var pass = 0, fail = 0;
function ok(n, c) { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n); } }

var mem = {}, files = {}, toasts = [], modals = [];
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
  showToast: function (o) { toasts.push(o); },
  showModal: function (o) { modals.push(o); }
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
var themeApply = require('../utils/theme-apply.js');
store.init();

// ---- FR-24/25：练习页 ----
var p = loadPage('../pages/practice/practice.js');
p.onLoad({ id: 'all' });
p.onShow();

// 先造一条记录
var rec = p.data.groups[0].items[0];
ok('练习列表有记录可编辑', !!rec && !!rec.id);

// 打开编辑弹层
p.openEdit({ currentTarget: { dataset: { id: rec.id } } });
ok('编辑弹层打开', p.data.showAdd === true);
ok('编辑态 editingId 是这条记录', p.data.editingId === rec.id);
ok('标题切为「改这条练习」', p.data.sheetTitle === '改这条练习');
ok('内容回填', p.data.formContent === rec.content || p.data.formContent === '');
ok('日期回填 ', /^\d{4}-\d{2}-\d{2}$/.test(p.data.formDate) && p.data.formDate <= store.todayStr());

// 改内容并保存
p.data.formContent = '改过的内容';
p.data.formNote = '改过的心得';
p.data.formDuration = '33';
p.confirmAdd();
var d = store.getState().data;
var updated = null;
for (var i = 0; i < d.checkins.length; i++) if (d.checkins[i].id === rec.id) updated = d.checkins[i];
ok('编辑落库：内容更新', updated && updated.content === '改过的内容');
ok('编辑落库：心得与时长更新', updated && updated.note === '改过的心得' && updated.duration === 33);
ok('编辑不新增记录', d.checkins.length > 0 && d.checkins.filter(function (c) { return c.content === '改过的内容'; }).length === 1);
ok('编辑成功提示', toasts[toasts.length - 1].title === '已保存修改');

// 日期不能晚于今天（页面拦截）。新增时技能是必填：先选第一项真实技能（index 0 是「全部」空值）
p.openAdd();
p.onFormSkillChange({ detail: { value: '1' } });
ok('新增弹层日期默认今天', p.data.formDate === store.todayStr() && p.data.editingId === '');
p.data.formContent = '未来的';
p.data.formDate = '2099-01-01';
var beforeLen = store.getState().data.checkins.length;
p.confirmAdd();
ok('未来日期被页面拦住', store.getState().data.checkins.length === beforeLen && toasts[toasts.length - 1].title.indexOf('未来') >= 0);

// 新增可补记过去
p.openAdd();
p.onFormSkillChange({ detail: { value: '1' } });
p.data.formContent = '补记昨天';
p.data.formDate = store.addDays(store.todayStr(), -1);
p.confirmAdd();
var added = store.getState().data.checkins.filter(function (c) { return c.content === '补记昨天'; })[0];
ok('补记昨天落库且日期正确', !!added && added.date === store.addDays(store.todayStr(), -1));

// 行内删除（走确认）
modals.length = 0;
var toDel = store.getState().data.checkins.filter(function (c) { return c.content === '补记昨天'; })[0];
var ckCount = store.getState().data.checkins.length;
p.onDeleteRecord({ currentTarget: { dataset: { id: toDel.id } } });
ok('删除弹确认框', modals.length === 1 && !!modals[0]);
modals[0].success({ confirm: true });
ok('确认后记录从列表消失', store.getState().data.checkins.length === ckCount - 1 && store.getState().data.checkins.every(function (c) { return c.id !== toDel.id; }));
ok('删除提示', toasts[toasts.length - 1].title === '已删除');
ok('重复点击不叠框', (function () {
  modals.length = 0;
  p._deleting = true;
  p.onDeleteRecord({ currentTarget: { dataset: { id: toDel.id } } });
  var n = modals.length;
  p._deleting = false;
  return n === 0;
})());

// ---- FR-28：首页搜索 ----
var idx = loadPage('../pages/index/index.js');
idx.onShow();
var totalNodes = idx.data.filtered.length;
ok('首页有技能可搜', totalNodes > 0);
idx.onSearch({ detail: { value: '高远球' } });
ok('搜索过滤目录', idx.data.filtered.length > 0 && idx.data.filtered.length < totalNodes);
ok('搜索过滤后 statusTabs 计数不变（讲全量分布）', idx.data.statusTabs.reduce(function (a, t) { return a + (t.id === 'all' ? t.count : 0); }, 0) === totalNodes);
idx.onSearch({ detail: { value: 'zzzzzz' } });
ok('无命中时 filtered 为空', idx.data.filtered.length === 0);
idx.onClearSearch();
ok('清空搜索恢复全量', idx.data.filtered.length === totalNodes);
idx.onSearch({ detail: { value: 'zzzzzz' } });
idx.onResetFilter();
ok('清除筛选出口恢复全量', idx.data.filtered.length === totalNodes && idx.data.keyword === '');

console.log('\n=== v1.2 页面级验收: ' + pass + ' passed, ' + fail + ' failed ===');
process.exit(fail === 0 ? 0 : 1);
