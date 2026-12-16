// 技能目录独立页：纯函数 + 页面刷新链路离线测试
// 运行：node tests/catalog.test.js
var pass = 0, fail = 0;
function ok(n, c) { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n); } }

var view = require('../utils/atlas-view.js');

// ---- searchNodes：名称 / 目标 / 领域名，任一命中 ----
var nodes = [
  { id: 'a', name: '羽毛球高远球', goal: '打到后场', domainName: '运动', levelGoal: '入门' },
  { id: 'b', name: 'CSS 布局', goal: '掌握 Flex', domainName: '前端开发', levelGoal: '进阶' },
  { id: 'c', name: '日语入门', goal: '日常对话', domainName: '语言', levelGoal: '入门' }
];
ok('空关键词返回全部', view.searchNodes(nodes, '').length === 3);
ok('按名称命中', view.searchNodes(nodes, '羽毛球')[0].id === 'a');
ok('按目标命中', view.searchNodes(nodes, 'Flex')[0].id === 'b');
ok('按领域名命中', view.searchNodes(nodes, '语言')[0].id === 'c');
ok('大小写不敏感', view.searchNodes(nodes, 'flex')[0].id === 'b');
ok('前后空格被 trim', view.searchNodes(nodes, '  日语  ')[0].id === 'c');
ok('无命中返回空数组', view.searchNodes(nodes, '不存在的东西').length === 0);
ok('不修改原数组', (function () { var before = nodes.length; view.searchNodes(nodes, '羽毛球'); return nodes.length === before; })());

// ---- groupNodes：按 group 聚合，空组不输出 ----
var groups = [
  { id: 'dev', name: '编程开发', color: '#52697A' },
  { id: 'sports', name: '运动', color: '#3F6E6B' }
];
var grouped = [
  { id: 'a', group: 'dev', name: 'CSS' },
  { id: 'b', group: 'dev', name: 'Go' },
  { id: 'c', group: 'sports', name: '羽毛球' },
  { id: 'd', group: 'other', name: '杂项' }
];
var sections = view.groupNodes(grouped, groups);
ok('只输出有内容的组', sections.length === 2);
ok('组内条目正确', sections[0].items.length === 2 && sections[1].items.length === 1);
ok('组名与颜色带上', sections[0].name === '编程开发' && sections[0].color === '#52697A');
ok('未列入 groups 的节点被忽略', (function () {
  var all = [];
  for (var i = 0; i < sections.length; i++) all = all.concat(sections[i].items.map(function (x) { return x.id; }));
  return all.indexOf('d') < 0;
})());

// ---- 页面刷新链路：用最小 Page/wx 桩子跑真实 refresh ----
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
  showToast: function () {}, showModal: function () {}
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
ok('目录页有分组结果', cat.data.sections.length > 0);
ok('目录页总数与技能数一致', cat.data.totalCount === store.getState().data.skills.length);
ok('目录页结果数等于总数（无筛选）', cat.data.resultCount === cat.data.totalCount);
ok('目录页状态 tab 带计数', cat.data.statusTabs.length === 4 && cat.data.statusTabs[0].count === cat.data.totalCount);
ok('目录页无筛选标记', cat.data.hasFilter === false);

// 搜索联动（种子里羽毛球技能名是「正手高远球」，用能命中的词）
cat.data.keyword = '高远球';
cat.refresh();
ok('搜索后结果减少', cat.data.resultCount > 0 && cat.data.resultCount < cat.data.totalCount);
ok('搜索后有筛选标记', cat.data.hasFilter === true);
ok('搜索结果按组渲染', cat.data.sections.length > 0 && cat.data.sections[0].items.length === cat.data.resultCount);

// 重置
cat.onReset();
ok('重置后恢复全部', cat.data.resultCount === cat.data.totalCount && cat.data.keyword === '' && cat.data.activeGroup === 'all');

// 组筛选
cat.data.activeGroup = 'dev';
cat.refresh();
ok('编程开发组只含前端/后端技能', (function () {
  var ids = [];
  for (var i = 0; i < cat.data.sections.length; i++) {
    for (var j = 0; j < cat.data.sections[i].items.length; j++) ids.push(cat.data.sections[i].items[j].id);
  }
  return ids.length > 0 && ids.indexOf('sk_badminton') < 0 && (ids.indexOf('sk_css') >= 0 || ids.indexOf('sk_html') >= 0);
})());

console.log('\n=== 技能目录页测试: ' + pass + ' passed, ' + fail + ' failed ===');
process.exit(fail > 0 ? 1 : 0);
