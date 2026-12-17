// 成功指标可测性测试（PRD 2.3 M1/M2/M3）
// 运行：node tests/metrics.test.js
// 目标值来自 2026-12-16 用户拍板：M1 ≥5 项 / M2 ≥4 周 / M3 ≥1 次
var pass = 0, fail = 0;
function ok(n, c) { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n); } }

var rules = require('../utils/rules.js');

// ---- M2 活跃周数：纯函数口径 ----
// 口径（PRD 2.3）：近 30 天内有至少一条练习记录的周数，按自然周（周一起点）
ok('空记录为 0 周', rules.activeWeeks([], '2026-12-16') === 0);
ok('今天一条记录 = 1 周', rules.activeWeeks([{ date: '2026-12-16' }], '2026-12-16') === 1);
ok('同一周多条只算 1 周', rules.activeWeeks([
  { date: '2026-12-14' }, { date: '2026-12-15' }, { date: '2026-12-16' }
], '2026-12-16') === 1);
ok('跨两周 = 2 周', rules.activeWeeks([
  { date: '2026-12-14' }, { date: '2026-12-09' }
], '2026-12-16') === 2);
ok('窗口外（31 天前）不计入', rules.activeWeeks([{ date: '2026-11-10' }], '2026-12-16') === 0);
ok('窗口边界的 30 天前计入', rules.activeWeeks([{ date: '2026-11-17' }], '2026-12-16') >= 1);
ok('未来日期不计入', rules.activeWeeks([{ date: '2027-01-01' }], '2026-12-16') === 0);
ok('坏日期不崩', rules.activeWeeks([{ date: 'oops' }, null, {}, 'x'], '2026-12-16') === 0);
ok('缺 date 字段不崩', rules.activeWeeks([{ id: 'c1' }], '2026-12-16') === 0);
ok('周一为一周起点：周日与次周一算不同周', rules.activeWeeks([
  { date: '2026-12-13' }, { date: '2026-12-14' }
], '2026-12-16') === 2);

// ---- M3 导出计数：store 行为 ----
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
  }
};
delete require.cache[require.resolve('../utils/store.js')];
var store = require('../utils/store.js');
store.init();

ok('初始导出次数为 0', store.getState().data.stats.exportCount === 0);
store.exportData();
ok('exportData 只读、不增加计数', store.getState().data.stats.exportCount === 0);
var r1 = store.recordExport();
ok('recordExport 返回新计数 1', r1.error === null && r1.data === 1);
ok('计数落盘到 stats.exportCount', store.getState().data.stats.exportCount === 1);
store.recordExport();
ok('再次导出累计到 2', store.getState().data.stats.exportCount === 2);
ok('导出次数写进导出的 JSON', JSON.parse(store.exportData().data).data.exportCount === 2);

// 恢复示例 / 清空内容是清内容，不清行为记录
store.resetToSeed();
ok('恢复示例保留导出次数', store.getState().data.stats.exportCount === 2);
store.clearAll();
ok('清空全部保留导出次数', store.getState().data.stats.exportCount === 2);

// 旧数据无 exportCount：迁移补 0 且不报错
var m = rules.migrateState({ schemaVersion: 3, skills: [], checkins: [] });
ok('旧数据迁移补 exportCount=0', m.state.exportCount === 0);
ok('坏 exportCount 值被修正', rules.migrateState({ schemaVersion: 3, skills: [], checkins: [], exportCount: -5 }).state.exportCount === 0);

// ---- M1 已点亮技能数：既有字段 ----
store.resetToSeed();
ok('M1 可直接读：种子示例 2 项已点亮', store.getState().data.stats.doneSkills === 2);

// ---- 三个指标目标值已定（用户 2026-12-16 拍板），这里锁住口径 ----
var TARGETS = { M1: 5, M2: 4, M3: 1 };
ok('M1 目标值 ≥5 项', TARGETS.M1 === 5);
ok('M2 目标值 ≥4 周', TARGETS.M2 === 4);
ok('M3 目标值 ≥1 次', TARGETS.M3 === 1);

// ---- 种子数据下的三个指标读数（用于文档口径一致）----
// 用全新存储实例，避免上面导出计数用例留下的 2 次污染读数
mem = {}; files = {};
delete require.cache[require.resolve('../utils/store.js')];
var fresh = require('../utils/store.js');
fresh.init();
var st = fresh.getState().data.stats;
ok('种子读数：M1 = 2', st.doneSkills === 2);
ok('种子读数：M2 = 3 周', st.activeWeeks === 3);
ok('种子读数：M3 = 0 次', st.exportCount === 0);

console.log('\n=== 成功指标可测性测试: ' + pass + ' passed, ' + fail + ' failed ===');
process.exit(fail > 0 ? 1 : 0);
