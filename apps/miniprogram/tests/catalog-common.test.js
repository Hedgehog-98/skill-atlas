// 常用技能库 + 别名搜索 + 两级领域选择：纯函数 + 页面离线测试
// 运行：node tests/catalog-common.test.js
var pass = 0, fail = 0;
function ok(n, c) { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n); } }

var view = require('../utils/atlas-view.js');

// ---- 1. searchNodes 支持别名 ----
var nodes = [
  { id: 'a', name: '平面设计基础', goal: '做出符合规范的平面作品', domainName: '设计', levelGoal: '入门', aliases: ['ps', 'photoshop', '海报'] },
  { id: 'b', name: '剪映短视频剪辑', goal: '剪出节奏顺畅的短视频', domainName: '视频剪辑', levelGoal: '入门', aliases: ['剪映', '剪辑', '短视频'] },
  { id: 'c', name: '正手高远球', goal: '打到后场', domainName: '运动', levelGoal: '入门', aliases: ['羽毛球'] }
];
ok('按别名命中（PS → 平面设计基础）', view.searchNodes(nodes, 'PS')[0].id === 'a');
ok('别名大小写不敏感（photoshop）', view.searchNodes(nodes, 'Photoshop')[0].id === 'a');
ok('按别名命中（剪映 → 剪映短视频剪辑）', view.searchNodes(nodes, '剪映')[0].id === 'b');
ok('按别名命中（羽毛球 → 正手高远球）', view.searchNodes(nodes, '羽毛球')[0].id === 'c');
ok('没有别名的节点照常按名称命中', view.searchNodes(nodes, '高远球')[0].id === 'c');
ok('别名搜不到时返回空数组', view.searchNodes(nodes, '不存在的别名').length === 0);
ok('别名不改变原节点数组', (function () { var n = nodes.length; view.searchNodes(nodes, 'PS'); return nodes.length === n; })());

// ---- 2. frequentNodes：我的常用（本地派生，按练习次数倒序） ----
var checkins = [
  { skillId: 'b' }, { skillId: 'b' }, { skillId: 'b' },
  { skillId: 'a' }, { skillId: 'a' },
  { skillId: 'c' }
];
var freq = view.frequentNodes(nodes, checkins);
ok('只保留练过的技能', freq.length === 3);
ok('按练习次数从多到少排', freq[0].id === 'b' && freq[0].practiceCount === 3 && freq[1].id === 'a' && freq[1].practiceCount === 2);
ok('次数相同保持原顺序', freq[2].id === 'c');
ok('没有练习记录时为空', view.frequentNodes(nodes, []).length === 0);
ok('非法输入不抛错', view.frequentNodes(null, null).length === 0);
ok('派生不修改原节点（不加 practiceCount 到原对象）', nodes[1].practiceCount === undefined);

// ---- 3. 页面离线：目录页常用筛选 / 表单常用库带入 ----
var mem = {}, files = {};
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
  showToast: function () {}, showModal: function (o) { if (o.success) o.success({ confirm: true, cancel: false }); },
  setNavigationBarTitle: function () {}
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

var cat = loadPage('../pages/catalog/catalog.js');
cat.refresh();
ok('目录页带出常用技能库 70 条', cat.data.commonCount === store.COMMON_SKILLS.length && cat.data.commonGroups.length === 9);
ok('目录页带出我的常用数量', cat.data.frequentCount > 0 && cat.data.frequentCount <= cat.data.totalCount);

cat.onQuickTap({ currentTarget: { dataset: { id: 'mine' } } });
ok('切到我的常用：结果数等于我的常用数', cat.data.activeQuick === 'mine' && cat.data.resultCount === cat.data.frequentCount);
cat.onQuickTap({ currentTarget: { dataset: { id: 'mine' } } });
ok('再点一次取消我的常用', cat.data.activeQuick === '' && cat.data.resultCount === cat.data.totalCount);
cat.onQuickTap({ currentTarget: { dataset: { id: 'lib' } } });
ok('切到常用技能库：分组列表有内容', cat.data.activeQuick === 'lib' && cat.data.commonGroups.length > 0);

// 别名搜索：从常用库带入一条技能后，用别名能搜到
var cs = store.commonSkillById('c_capcut');
var added = store.addSkill({
  name: cs.name, domain: cs.domain, levelGoal: cs.levelGoal, goal: cs.goal,
  goals: cs.goals.slice(), commonId: cs.id, aliases: cs.aliases.slice()
});
ok('常用库技能可保存（带 commonId 与 aliases）', !!added.data && added.error === null);
cat.onReset();
cat.data.keyword = '剪映';
cat.refresh();
ok('搜索别名「剪映」命中刚建的技能', cat.data.resultCount === 1 && cat.data.sections[0].items[0].name === '剪映短视频剪辑');

// 表单：常用库带入
var form = loadPage('../pages/skill-form/skill-form.js');
form.onLoad({});
ok('新建表单载入常用库总数', form.data.commonTotal === store.COMMON_SKILLS.length);
ok('新建表单默认在编程开发组', form.data.activeGroup === 'dev' && form.data.groupDomains.length === 3);
form.openCommon();
ok('打开常用库弹层：列出全部 70 条', form.data.showCommon === true && form.data.commonList.length === store.COMMON_SKILLS.length);
form.onCommonGroupTap({ currentTarget: { dataset: { id: 'life' } } });
ok('按生活分组筛常用库：19 条', form.data.commonGroup === 'life' && form.data.commonList.length === 19);
form.onCommonPick({ currentTarget: { dataset: { id: 'c_closet' } } });
ok('点常用条目后带入名称', form.data.name === '衣橱收纳');
ok('带入后领域切到居家收纳、分组定位到生活', form.data.domain === 'home' && form.data.activeGroup === 'life');
ok('带入后学习目标与子目标骨架来自常用库', form.data.goal.length > 0 && form.data.goalInputs.length === 4);
ok('带入后关闭弹层并记下来源与别名', form.data.showCommon === false && form.data.commonId === 'c_closet' && form.data.aliases.indexOf('收纳') >= 0);
form.onSave();
var saved = null;
var st = store.getState().data;
for (var i = 0; i < st.skills.length; i++) if (st.skills[i].name === '衣橱收纳') saved = st.skills[i];
ok('常用库带入的技能能保存（含别名与来源）', !!saved && saved.commonId === 'c_closet' && saved.aliases.indexOf('收纳') >= 0 && saved.domain === 'home');
var rawSaved = null;
for (var r = 0; r < st.rawSkills.length; r++) if (st.rawSkills[r].name === '衣橱收纳') rawSaved = st.rawSkills[r];
ok('保存后领域色继承分组色（生活 #A8622B）', !!rawSaved && rawSaved.color === '#A8622B' && saved.domainColor === '#A8622B');

// 通过 ?common= 直达：表单 onLoad 直接带入
var form2 = loadPage('../pages/skill-form/skill-form.js');
form2.onLoad({ common: 'c_coffee' });
ok('?common= 直达时表单已带入该条', form2.data.name === '手冲咖啡' && form2.data.domain === 'cooking' && form2.data.activeGroup === 'life');
ok('?common= 带入后目标等级来自常用库', form2.data.levelGoal === '入门');

// 编辑已有技能时不显示常用库入口（入口由 WXML 的 !isEdit 控制）
var editForm = loadPage('../pages/skill-form/skill-form.js');
editForm.onLoad({ id: st.skills[0].id });
ok('编辑场景保留原技能领域与分组定位', editForm.data.isEdit === true && !!editForm.data.activeGroup && editForm.data.groupDomains.length > 0);

// 两级选择：组内切换领域
var f3 = loadPage('../pages/skill-form/skill-form.js');
f3.onLoad({});
f3.onGroupTap({ currentTarget: { dataset: { id: 'design' } } });
ok('点设计·影像分组：组内 3 个领域', f3.data.activeGroup === 'design' && f3.data.groupDomains.length === 3);
f3.onDomainChange({ detail: { value: 2 } });
ok('组内选第 3 个领域（视频剪辑）', f3.data.domain === 'video');
ok('切领域后推荐练法跟着变（作品交付）', f3.data.tplSuggestId === 'work');

console.log('\n=== 常用库与别名搜索测试: ' + pass + ' passed, ' + fail + ' failed ===');
process.exit(fail > 0 ? 1 : 0);
