// 首次引导：三步流转、只弹一次、跳过不写脏数据
// 运行：node tests/onboard.test.js
var pass = 0, fail = 0;
function ok(n, c) { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n); } }

var mem = {}, files = {}, navs = [];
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

// ── 1. 新装：默认没看过引导 ─────────────────────────────────
// 彻底清干净：storage + 本机镜像。只清 storage 会被镜像恢复回来，
// 那正是"兜底成功"的表现，不是测试失败。
function wipeAll() {
  for (var k in mem) if (mem.hasOwnProperty(k)) delete mem[k];
  for (var f in files) if (files.hasOwnProperty(f)) delete files[f];
}
wipeAll();
store.init();
ok('新装默认未看引导', store.isOnboarded() === false);

// ── 2. 首页只弹一次，且三步内容齐 ──────────────────────────
var p = loadPage('../pages/index/index.js');
p.onShow();
ok('新装首次打开自动弹引导', p.data.showOnboard === true);
ok('从第一步开始', p.data.onboardStep === 0);
ok('三步内容齐全', p.data.onboardSteps.length === 3);
ok('每步都有标题和正文', p.data.onboardSteps.every(function (s) { return !!s.title && !!s.text; }));

// ── 3. 逐步推进，最后一屏是「建第一项技能」 ────────────────
navs = [];
p.onOnboardNext();
ok('下一步进入第二步', p.data.onboardStep === 1);
p.onOnboardNext();
ok('下一步进入第三步', p.data.onboardStep === 2);
p.onOnboardNext();   // 越界即视为完成
ok('最后一步点下去关掉引导', p.data.showOnboard === false);
ok('完成后写入已看过', store.isOnboarded() === true);
ok('完成后直接进新建技能', navs.length === 1 && navs[0].indexOf('/pages/skill-form/skill-form') === 0);

// 已看过之后不再弹
var p2 = loadPage('../pages/index/index.js');
p2.onShow();
ok('已看过不再弹引导', p2.data.showOnboard === false);

// ── 4. 跳过：也算看过，但不跳转 ────────────────────────────
// 彻底清干净：除了 storage，还有本机镜像文件——只清 storage 会被镜像恢复回来，
// 那正是"兜底成功"的表现，不是测试失败。
function wipeAll() {
  for (var k in mem) if (mem.hasOwnProperty(k)) delete mem[k];
  for (var f in files) if (files.hasOwnProperty(f)) delete files[f];
}
wipeAll();
store.init();
ok('清空重装后回到未看状态', store.isOnboarded() === false);
var p3 = loadPage('../pages/index/index.js');
p3.onShow();
ok('重装后再次弹引导', p3.data.showOnboard === true);
navs = [];
p3.onOnboardSkip();
ok('跳过立即关闭', p3.data.showOnboard === false);
ok('跳过也记为已看过', store.isOnboarded() === true);
ok('跳过不跳转任何页面', navs.length === 0);

// ── 5. 老用户升级：缺字段按已看过补，不打扰 ────────────────
var rules = require('../utils/rules.js');
ok('缺 onboarded 的旧数据迁移为已看过',
  rules.migrateState({ schemaVersion: 3, skills: [], checkins: [] }).state.onboarded === true);

// ── 6. 恢复示例 / 清空 都不重置引导状态 ────────────────────
store.setOnboarded(true);
store.resetToSeed();
ok('恢复示例不重置引导状态', store.isOnboarded() === true);
store.clearAll();
ok('清空数据不重置引导状态', store.isOnboarded() === true);

console.log('\n=== 首次引导测试: ' + pass + ' passed, ' + fail + ' failed ===');
process.exit(fail > 0 ? 1 : 0);
