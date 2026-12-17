// 四个正交概念：领域 domain(25) / 分组 group(9) / 练法 method(4) / 印类别 category(4)
// 核心断言：数量口径不混、tier 与 category 正交、领域只推荐练法不决定练法
// 运行：node tests/concepts.test.js
var pass = 0, fail = 0;
function ok(n, c) { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n); } }

var concepts = require('../utils/concepts.js');
var store = require('../utils/store.js');
var templates = require('../utils/templates.js');

// ---- 1. 概念定义自洽 ------------------------------------------------------
ok('四个概念都定义了', Object.keys(concepts.CONCEPTS).length === 4);
ok('领域标注 25 类', concepts.of('domain').count === 25 && concepts.of('domain').label === '领域');
ok('分组标注 9 类', concepts.of('group').count === 9 && concepts.of('group').label === '分组');
ok('练法标注 4 种', concepts.of('method').count === 4 && concepts.of('method').label === '练法');
ok('印类别标注 4 类', concepts.of('category').count === 4 && concepts.of('category').label === '印类别');
ok('领域是数据属性', concepts.of('domain').nature === '数据属性');
ok('分组是展示维度', concepts.of('group').nature === '展示维度');
ok('未知概念返回 null', concepts.of('nope') === null);

// ---- 2. 数量口径与实际数据一致（防止文档说 9、数据变 10）------------------
ok('DOMAINS 确实是 25 个', store.DOMAINS.length === 25);
ok('GROUPS 确实是 9 个', store.GROUPS.length === 9);
ok('每个领域都归属一个分组', store.DOMAINS.every(function (d) {
  return store.GROUPS.some(function (g) { return g.id === d.group; });
}));
ok('前端后端都归 dev 分组（聚合的意义）', (function () {
  var fe = store.DOMAINS.filter(function (d) { return d.id === 'frontend'; })[0];
  var be = store.DOMAINS.filter(function (d) { return d.id === 'backend'; })[0];
  return fe.group === 'dev' && be.group === 'dev';
})());
ok('模板确实是 4 种练法', templates.list().length === 4);
ok('每个练法都有 id/name/goals', templates.list().every(function (t) {
  return t.id && t.name && Array.isArray(t.goals) && t.goals.length > 0;
}));

// ---- 2b. 领域继承分组色 + 常用技能库 --------------------------------------
ok('每个领域的颜色都等于所属分组色', store.DOMAINS.every(function (d) {
  var g = store.GROUPS.filter(function (x) { return x.id === d.group; })[0];
  return !!g && d.color === g.color;
}));
ok('分组色两两不同（组间色唯一）', (function () {
  var seen = {};
  for (var i = 0; i < store.GROUPS.length; i++) {
    if (seen[store.GROUPS[i].color]) return false;
    seen[store.GROUPS[i].color] = 1;
  }
  return true;
})());
ok('旧 9 个领域 id 全部保留', ['frontend','backend','design','language','softskill','life','sports','art','other']
  .every(function (id) { return store.DOMAINS.some(function (d) { return d.id === id; }); }));
ok('常用技能库非空且每条领域有效', store.COMMON_SKILLS.length >= 50 && store.COMMON_SKILLS.every(function (c) {
  return !!c.id && !!c.name && store.DOMAINS.some(function (d) { return d.id === c.domain; });
}));
ok('常用技能库 id 唯一', (function () {
  var seen = {};
  for (var i = 0; i < store.COMMON_SKILLS.length; i++) { if (seen[store.COMMON_SKILLS[i].id]) return false; seen[store.COMMON_SKILLS[i].id] = 1; }
  return true;
})());
ok('常用技能每条有 3–4 步子目标与别名', store.COMMON_SKILLS.every(function (c) {
  return Array.isArray(c.goals) && c.goals.length >= 3 && c.goals.length <= 4 &&
    Array.isArray(c.aliases) && c.aliases.length > 0 && typeof c.goal === 'string' && c.goal.length > 0;
}));
ok('常用技能库按 id 可查', (function () {
  var x = store.commonSkillById('c_capcut');
  return !!x && x.domain === 'video' && store.commonSkillById('nope') === null;
})());

// ---- 3. 领域与练法正交：领域只推荐练法，不决定练法 -------------------------
ok('25 个领域都有练法推荐', (function () {
  return store.DOMAINS.every(function (d) {
    return templates.list().some(function (t) { return t.id === templates.suggestFor(d.id, ''); });
  });
})());
ok('不同领域可推荐同一种练法（正交的证据）', (function () {
  var fe = templates.suggestFor('frontend', '');
  var be = templates.suggestFor('backend', '');
  return fe === be; // 前端后端都推 concept，说明领域不唯一决定练法
})());
ok('技能名能覆盖领域推荐（名字信息量更大）', (function () {
  // 生活领域默认推 habit，但「学做粤菜」应该推 craft
  var byDomain = templates.suggestFor('life', '随便一个技能');
  var byName = templates.suggestFor('life', '学做粤菜');
  return byDomain === 'habit' && byName === 'craft';
})());
ok('模板 id 不是领域的子类（id 空间不重叠）', (function () {
  var domainIds = store.DOMAINS.map(function (d) { return d.id; });
  var methodIds = templates.list().map(function (t) { return t.id; });
  return methodIds.every(function (m) { return domainIds.indexOf(m) < 0; });
})());

// ---- 4. 印类别与稀有度正交 ------------------------------------------------
ok('成就印都带 category', store.ACHIEVEMENTS.every(function (a) { return !!a.category; }));
ok('成就印类别都在 4 类里', store.ACHIEVEMENTS.every(function (a) {
  return concepts.ACH_CATEGORIES.some(function (c) { return c.id === a.category; });
}));
ok('成就印都还有 tier（稀有度没被类别取代）', store.ACHIEVEMENTS.every(function (a) { return !!a.tier; }));
ok('同一稀有度可以有不同类别（正交的证据）', (function () {
  var gold = store.ACHIEVEMENTS.filter(function (a) { return a.tier === '黄金'; });
  var cats = {};
  for (var i = 0; i < gold.length; i++) cats[gold[i].category] = 1;
  return gold.length >= 2 && Object.keys(cats).length >= 2;
})());
ok('同一类别可以有不同稀有度（正交的证据）', (function () {
  var light = store.ACHIEVEMENTS.filter(function (a) { return a.category === 'light'; });
  var tiers = {};
  for (var i = 0; i < light.length; i++) tiers[light[i].tier] = 1;
  return light.length >= 2 && Object.keys(tiers).length >= 2;
})());
ok('类别中文名能查到', concepts.categoryName('persist') === '坚持' && concepts.categoryName('nope') === '');
ok('8 枚成就印数量未因分类改变', store.ACHIEVEMENTS.length === 8);

// ---- 5. 数据层透传 category ----------------------------------------------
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
  showToast: function () {}, showModal: function () {},
  navigateTo: function () {}, switchTab: function () {}, navigateBack: function () {}
};
store.init();
var badges = store.getState().data.badges;
ok('badges 带出 category', badges.length === 8 && badges.every(function (b) { return !!b.category; }));
ok('badges 带出 categoryName 中文', badges.every(function (b) { return b.categoryName.length > 0; }));
ok('badges 仍带 tier', badges.every(function (b) { return !!b.tier; }));

// ---- 6. 技能印的类别就是它的领域（不另设字段）-----------------------------
var skills = store.getState().data.skills;
ok('技能带领域名（即技能印的分类依据）', skills.length > 0 && skills.every(function (s) {
  return typeof s.domainName === 'string' && s.domainName.length > 0;
}));
ok('技能带分组（展示归属）', skills.every(function (s) { return typeof s.group === 'string' && !!s.group; }));
ok('技能印不设 category 字段（避免和成就印混）', skills.every(function (s) { return !('category' in s); }));

console.log('\n=== 概念区分测试: ' + pass + ' passed, ' + fail + ' failed ===');
process.exit(fail > 0 ? 1 : 0);
