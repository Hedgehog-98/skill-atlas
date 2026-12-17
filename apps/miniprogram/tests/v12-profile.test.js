// v1.2 我的页验收：FR-26 回收站恢复 / FR-27 导入差异预览（页面驱动）
// 运行：node tests/v12-profile.test.js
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
store.init();

var pf = loadPage('../pages/profile/profile.js');
pf.onShow();
ok('初始回收站为空', Array.isArray(pf.data.deletedSkills) && pf.data.deletedSkills.length === 0);

// 删一个技能 → 回收站出现
var victim = store.getState().data.skills[0];
var victimName = victim.name;
var skillCountBefore = store.getState().data.skills.length;
store.removeSkill(victim.id);
pf.refresh();
ok('删除后回收站列出它', pf.data.deletedSkills.some(function (d) { return d.id === victim.id && d.name === victimName }));
ok('回收站带回删除日期', pf.data.deletedSkills.filter(function (d) { return d.id === victim.id; })[0].deletedLabel.length === 10);

// 页面点恢复
pf.onRestoreSkill({ currentTarget: { dataset: { id: victim.id } } });
pf.refresh();
ok('点恢复后技能回到列表', store.getState().data.skills.length === skillCountBefore);
ok('恢复后回收站清空', pf.data.deletedSkills.length === 0);
ok('恢复提示', toasts[toasts.length - 1].title === '已恢复');

// 恢复失败要有提示（不静默）
pf.onRestoreSkill({ currentTarget: { dataset: { id: victim.id } } });
ok('恢复不存在的记录有错误提示', toasts[toasts.length - 1].title !== '已恢复');

// ---- FR-27：导入预览（页面驱动）----
var backup = store.exportData().data;
store.addSkill({ name: 'FR27 页面新增', domain: 'life' });
pf.refresh();
pf.openImport();
ok('导入弹层打开且无预览', pf.data.showImport === true && pf.data.importPreview === null);

// 未预览直接点覆盖导入 → 被拦
pf.data.importText = backup;
modals.length = 0;
pf.confirmImport();
ok('未预览就点导入被拦住', modals.length === 0 && toasts[toasts.length - 1].title.indexOf('预览') >= 0);

// 预览
pf.onImportPreview();
ok('预览生成', pf.data.importPreview && pf.data.importPreview.exportedDate.length === 10);
ok('预览数量对比正确（下一步导入前技能数）', pf.data.importPreview.current.skills === store.getState().data.skills.length &&
  pf.data.importPreview.backup.skills === store.getState().data.skills.length - 1);
ok('预览不改数据（只读）', pf.data.importPreview && store.getState().data.skills.some(function (s) { return s.name === 'FR27 页面新增'; }));

// 改动粘贴内容 → 预览作废（避免预览 A 导入 B）
pf.onImportInput({ detail: { value: '{"foo":1}' } });
ok('改动内容后预览作废', pf.data.importPreview === null);
// 坏内容预览报错
pf.onImportPreview();
ok('坏内容预览报错且无预览', pf.data.importPreview === null && toasts[toasts.length - 1].title.length > 0);

// 粘贴回备份，预览 → 覆盖导入
pf.onImportInput({ detail: { value: backup } });
pf.onImportPreview();
modals.length = 0;
pf.confirmImport();
ok('预览后点导入弹确认框', modals.length === 1);
modals[0].success({ confirm: true });
ok('确认后覆盖导入成功（新增的技能被冲掉）', store.getState().data.skills.every(function (s) { return s.name !== 'FR27 页面新增'; }));
ok('导入成功提示', toasts[toasts.length - 1].title === '导入成功');
ok('导入弹层关闭并清预览', pf.data.showImport === false && pf.data.importPreview === null);

console.log('\n=== v1.2 我的页验收: ' + pass + ' passed, ' + fail + ' failed ===');
process.exit(fail === 0 ? 0 : 1);
