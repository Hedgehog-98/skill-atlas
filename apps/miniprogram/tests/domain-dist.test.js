// 领域能力分布：9 组摊开、点亮占比、空组保留
// 运行：node tests/domain-dist.test.js
var pass = 0, fail = 0;
function ok(n, c) { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n); } }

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
    for (var k in patch) if (patch.hasOwnProperty(k)) inst.data[k] = patch[k];
    if (typeof cb === 'function') cb.call(inst);
  };
  return inst;
}

var store = require('../utils/store.js');
var view = require('../utils/atlas-view.js');
store.init();

// ── 1. 纯函数：9 组全出，空组保留而不是被过滤掉 ─────────────
var d = store.getState().data;
var nodes = view.deriveNodes(d.skills);
var dist = view.domainDistribution(nodes, d.groups, d.checkins);
ok('组数等于 GROUPS 长度', dist.list.length === store.GROUPS.length);
ok('GROUPS 是 9 组', store.GROUPS.length === 9);
ok('空组也保留', dist.list.some(function (x) { return x.empty; }));
ok('每组带领域色', dist.list.every(function (x) { return typeof x.color === 'string' && x.color.charAt(0) === '#'; }));
ok('每组带点亮占比', dist.list.every(function (x) { return typeof x.litPercent === 'number' && x.litPercent >= 0 && x.litPercent <= 100; }));
ok('空组点亮占比为 0', dist.list.filter(function (x) { return x.empty; }).every(function (x) { return x.litPercent === 0; }));

// ── 2. 合计与明细自洽（不能出现"各块加起来不等于总数"）────────
var sumCount = 0, sumLit = 0, sumPractice = 0;
for (var i = 0; i < dist.list.length; i++) {
  sumCount += dist.list[i].count;
  sumLit += dist.list[i].lit;
  sumPractice += dist.list[i].practice;
}
ok('各块技能数合计等于总数', sumCount === dist.total);
ok('各块点亮数合计等于总点亮', sumLit === dist.lit);
ok('各块练习数合计等于总练习', sumPractice === dist.practice);
ok('总数等于实际技能数', dist.total === d.skills.length);
ok('总练习数等于实际打卡数', dist.practice === d.checkins.length);

// ── 3. 前端/后端同属 dev 组，聚合到一处 ─────────────────────
var devGroup = dist.list.filter(function (x) { return x.group === 'dev'; })[0];
var fe = d.skills.filter(function (s) { return s.domain === 'frontend'; }).length;
var be = d.skills.filter(function (s) { return s.domain === 'backend'; }).length;
ok('dev 组把前端后端合成一处', devGroup.count === fe + be);

// ── 4. 有技能但全空、有技能且有练习，两种都要能区分 ─────────
var touched = dist.list.filter(function (x) { return !x.empty; });
ok('有技能的组至少 1 个', touched.length >= 1);
ok('touchedGroups 等于有技能的组数', dist.touchedGroups === touched.length);

var withPractice = dist.list.filter(function (x) { return x.practice > 0; });
ok('练习数只落在有练习的组上', withPractice.every(function (x) { return x.count > 0; }));

// ── 5. 空数据集不炸 ───────────────────────────────────────
var empty = view.domainDistribution([], store.GROUPS, []);
ok('空数据集返回 9 组', empty.list.length === 9);
ok('空数据集总数为 0', empty.total === 0 && empty.lit === 0 && empty.practice === 0);
ok('空数据集 touchedGroups 为 0', empty.touchedGroups === 0);
ok('全部为空组', empty.list.every(function (x) { return x.empty; }));

// ── 6. 缺参 / 脏数据不炸 ──────────────────────────────────
ok('不传参数返回空结构', view.domainDistribution().list.length === 0);
// null 直接跳过（不崩）；没有 group 的节点不归属任何组，也不该被硬塞进某一类
var dirty = view.domainDistribution([null, { id: 'x' }, { id: 'y', group: 'life', isDone: true }], store.GROUPS, [null, {}]);
ok('脏节点被容错且只统计可归组的', dirty.total === 1 && dirty.lit === 1);
ok('无 group 的节点不被塞进任何组', dirty.list.filter(function (g) { return g.group === 'other'; })[0].count === 0);

// ── 7. 页面：我的页真的把分布挂上去了 ─────────────────────
var p = loadPage('../pages/profile/profile.js');
p.refresh();
ok('我的页带出领域分布', !!p.data.domainDist && p.data.domainDist.list.length === store.GROUPS.length);
ok('我的页分布合计与数据一致', p.data.domainDist.total === store.getState().data.skills.length);

console.log('\n=== 领域分布测试: ' + pass + ' passed, ' + fail + ' failed ===');
process.exit(fail > 0 ? 1 : 0);
