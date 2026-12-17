// v1.2 记录可修正与导入预览验收测试：FR-24 练习可编辑 / FR-25 练习可删除 / FR-26 删除可恢复 / FR-27 导入差异预览 / FR-28 首页搜索
// 运行：node tests/v12-correction.test.js
// 断言编号对应 PRD 15.10.8 / 15.11.8 / 15.12.8 / 15.13.8 / 15.14.8 的 AC。
var pass = 0, fail = 0;
function ok(n, c) { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n); } }

var view = require('../utils/atlas-view.js');
var rules = require('../utils/rules.js');

function freshStore() {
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
  var s = require('../utils/store.js');
  s.init();
  return { store: s, mem: mem, files: files };
}
function raw(env) { return env.mem[env.store.STORAGE_KEY]; }

// ═══════════════════════════════════════════════════════════════
// FR-24 练习记录可编辑（内容/时长/心得/子目标/日期）
// ═══════════════════════════════════════════════════════════════
var env = freshStore(); var store = env.store;
var sk = store.addSkill({ name: 'FR24 技能', domain: 'life', goals: ['子一', '子二'] }).data.rawSkills.pop();
var sk2 = store.addSkill({ name: 'FR24 无关技能', domain: 'life' }).data.rawSkills.pop();
var goalId = sk.goals[0].id;

(function () {
  // AC-1 新建可指定日期（补记）
  var r = store.checkin(sk.id, { content: '补记前天', date: '2026-12-15' });
  ok('AC-1 可指定过去日期补记', r.error === null && raw(env).checkins.filter(function (c) { return c.content === '补记前天'; })[0].date === '2026-12-15');
  // 未来日期被拒
  var future = '2099-01-01';
  ok('AC-1 未来日期被拒', store.checkin(sk.id, { content: '未来', date: future }).error === 'INVALID_PAYLOAD');
  // 非法格式被拒
  ok('AC-1 非法日期格式被拒', store.checkin(sk.id, { content: 'x', date: '2026/12/15' }).error === 'INVALID_PAYLOAD');
  // 缺省仍是今天
  var t = store.checkin(sk.id, { content: '今天' }).data.checkins.filter(function (c) { return c.content === '今天'; })[0];
  ok('AC-1 缺省日期=今天', t.date === store.todayStr());
})();

(function () {
  var ck = store.checkin(sk.id, { content: '原标题', note: '原心得', duration: 10, goalId: goalId }).data.checkins.filter(function (c) { return c.content === '原标题'; })[0];
  var other = store.checkin(sk2.id, { content: '别的技能记录' }).data.checkins.filter(function (c) { return c.content === '别的技能记录'; })[0];
  var otherBefore = raw(env).checkins.filter(function (c) { return c.id === other.id; })[0].updatedAt;
  var before = raw(env).checkins.filter(function (c) { return c.id === ck.id; })[0].updatedAt;
  var t0 = Date.now(); while (Date.now() - t0 < 3) {}

  // AC-2 编辑改内容/时长/心得/子目标，updatedAt 刷新
  var r = store.updateCheckin(ck.id, { content: '新标题', note: '新心得', duration: 25, goalId: sk.goals[1].id });
  var after = raw(env).checkins.filter(function (c) { return c.id === ck.id; })[0];
  ok('AC-2 编辑成功', r.error === null);
  ok('AC-2 四字段都改了', after.content === '新标题' && after.note === '新心得' && after.duration === 25 && after.goalId === sk.goals[1].id);
  ok('AC-2 updatedAt 刷新', after.updatedAt !== before);
  ok('AC-2 其他记录不动', raw(env).checkins.filter(function (c) { return c.id === other.id; })[0].updatedAt === otherBefore);

  // AC-3 改日期（不得晚于今天）
  var t1 = Date.now(); while (Date.now() - t1 < 3) {}
  var r2 = store.updateCheckin(ck.id, { date: '2026-12-01' });
  ok('AC-3 改日期成功', r2.error === null && raw(env).checkins.filter(function (c) { return c.id === ck.id; })[0].date === '2026-12-01');
  ok('AC-3 改日期为未来被拒', store.updateCheckin(ck.id, { date: '2099-01-01' }).error === 'INVALID_PAYLOAD');

  // AC-4 内容与心得不能同时为空
  ok('AC-4 清空内容与心得被拒', store.updateCheckin(ck.id, { content: '', note: '' }).error === 'INVALID_PAYLOAD');

  // AC-5 不存在的记录 / 已软删技能下的记录不可改
  ok('AC-5 不存在的记录被拒', store.updateCheckin('ghost_ck', { content: 'x' }).error === 'NOT_FOUND_OR_FORBIDDEN');

  // AC-6 越权/孤儿子目标被自动清空
  var r3 = store.updateCheckin(ck.id, { goalId: 'ghost_goal' });
  ok('AC-6 孤儿子目标被清空', r3.error === null && raw(env).checkins.filter(function (c) { return c.id === ck.id; })[0].goalId === '');
})();

// ═══════════════════════════════════════════════════════════════
// FR-25 练习记录可删除（软删）
// ═══════════════════════════════════════════════════════════════
(function () {
  var env2 = freshStore(); var s2 = env2.store;
  var a = s2.addSkill({ name: 'FR25 技能', domain: 'life' }).data.rawSkills.pop();
  var ck1 = s2.checkin(a.id, { content: '要删的' }).data.checkins.filter(function (c) { return c.content === '要删的'; })[0];
  var ck2 = s2.checkin(a.id, { content: '留下的' }).data.checkins.filter(function (c) { return c.content === '留下的'; })[0];
  var beforeStats = s2.getState().data.stats;
  var beforeEvents = raw(env2).events.length;

  var r = s2.removeCheckin(ck1.id);
  ok('AC-1 删除返回成功', r.error === null);
  var rec = raw(env2).checkins.filter(function (c) { return c.id === ck1.id; })[0];
  ok('AC-2 记录仍在数组但 deletedAt 非空', !!rec && !!rec.deletedAt);
  ok('AC-3 列表不含已删记录', s2.getState().data.checkins.every(function (c) { return c.id !== ck1.id; }));
  ok('AC-3 另一条记录不受影响', s2.getState().data.checkins.some(function (c) { return c.id === ck2.id; }));
  var afterStats = s2.getState().data.stats;
  ok('AC-4 总练习数 -1、经验 -5', afterStats.totalCheckins === beforeStats.totalCheckins - 1 && afterStats.exp === beforeStats.exp - 5);
  ok('AC-5 写了一条 remove 流水', raw(env2).events.length === beforeEvents + 1 && raw(env2).events[0].type === 'remove');
  ok('AC-6 已删记录不能被编辑', s2.updateCheckin(ck1.id, { content: 'x' }).error === 'NOT_FOUND_OR_FORBIDDEN');
  ok('AC-7 重复删除返回 NOT_FOUND', s2.removeCheckin(ck1.id).error === 'NOT_FOUND_OR_FORBIDDEN');
  ok('AC-8 视图层过滤（practiceRows 不带软删）', view.practiceRows(s2.getState().data.checkins, s2.getState().data.skills, '').every(function (row) { return row.id !== ck1.id; }));
})();

// ═══════════════════════════════════════════════════════════════
// FR-26 删除技能可恢复
// ═══════════════════════════════════════════════════════════════
(function () {
  var env3 = freshStore(); var s3 = env3.store;
  var host = s3.addSkill({ name: 'FR26 宿主', domain: 'life' }).data.rawSkills.pop();
  var victim = s3.addSkill({ name: 'FR26 被删', domain: 'life' }).data.rawSkills.pop();
  // victim 作为 host 的前置
  s3.updateSkill(host.id, { prereqIds: [victim.id] });
  s3.checkin(victim.id, { content: 'FR26 练习一' });
  s3.checkin(victim.id, { content: 'FR26 练习二' });
  s3.addPlan({ title: 'FR26 计划', skillId: victim.id });
  var before = s3.getState().data.stats;

  s3.removeSkill(victim.id);
  ok('AC-1 删除后回收站能列出被删技能', s3.listDeletedSkills().data.some(function (d) { return d.id === victim.id; }));
  ok('AC-1 前置引用被断开（host 不再锁死）', s3.getState().data.rawSkills.filter(function (x) { return x.id === host.id; })[0].prereqIds.indexOf(victim.id) < 0);

  var r = s3.restoreSkill(victim.id);
  ok('AC-2 恢复成功', r.error === null);
  ok('AC-3 技能回到列表', s3.getState().data.rawSkills.some(function (x) { return x.id === victim.id; }));
  ok('AC-4 同寿练习记录一并恢复', s3.getState().data.checkins.filter(function (c) { return c.skillId === victim.id; }).length === 2);
  ok('AC-5 同寿计划一并恢复', s3.getState().data.plans.filter(function (p) { return p.skillId === victim.id; }).length === 1);
  ok('AC-6 前置引用接回去', s3.getState().data.rawSkills.filter(function (x) { return x.id === host.id; })[0].prereqIds.indexOf(victim.id) >= 0);
  ok('AC-7 统计回到删除前', s3.getState().data.stats.totalSkills === before.totalSkills && s3.getState().data.stats.totalCheckins === before.totalCheckins && s3.getState().data.stats.totalPlans === before.totalPlans);
  ok('AC-8 恢复写 restore 流水', raw(env3).events.some(function (e) { return e.type === 'restore'; }));
  ok('AC-9 回收站里不再有它', s3.listDeletedSkills().data.every(function (d) { return d.id !== victim.id; }));
  ok('AC-10 恢复不存在的被删技能报错', s3.restoreSkill(victim.id).error === 'NOT_FOUND_OR_FORBIDDEN');
})();

// ═══════════════════════════════════════════════════════════════
// FR-27 导入前差异预览
// ═══════════════════════════════════════════════════════════════
(function () {
  var env4 = freshStore(); var s4 = env4.store;
  var before = s4.getState().data;
  var payload = s4.exportData().data;

  // 新增一条，保证备份与本机不同
  var z = s4.addSkill({ name: 'FR27 新增', domain: 'life' }).data.rawSkills.pop();
  s4.checkin(z.id, { content: 'FR27 练习' });
  var curBefore = { skills: s4.getState().data.rawSkills.length, checkins: s4.getState().data.checkins.length };

  var pv = s4.previewImport(payload);
  ok('AC-1 预览成功', pv.error === null && !!pv.data);
  ok('AC-2 预览带导出日期', pv.data.exportedDate === store.todayStr() || /^\d{4}-\d{2}-\d{2}$/.test(pv.data.exportedDate));
  ok('AC-3 新旧数量都给', pv.data.backup.skills === before.rawSkills.length && pv.data.current.skills === curBefore.skills);
  ok('AC-4 标出会覆盖（本机非空）', pv.data.willOverwrite === true);
  ok('AC-5 预览不改变状态（只读）', s4.getState().data.rawSkills.length === curBefore.skills && s4.getState().data.checkins.length === curBefore.checkins);

  // 坏输入
  ok('AC-6 坏 JSON 报 INVALID_JSON', s4.previewImport('{bad').error === 'INVALID_JSON');
  ok('AC-7 坏结构报 INVALID_FORMAT', s4.previewImport('{"foo":1}').error === 'INVALID_FORMAT');

  // 旧版裸 state 也能预览
  var bare = JSON.stringify({ schemaVersion: 3, profile: { name: '裸备份', title: '' }, skills: [{ id: 'b1', name: '裸技能', status: 'active', prereqIds: [], goals: [] }], events: [], checkins: [], plans: [], awards: {}, createdAt: '2026-01-01', theme: 'ink', onboarded: true, exportCount: 0 });
  var pvBare = s4.previewImport(bare);
  ok('AC-8 旧版裸备份可预览（无导出时间）', pvBare.error === null && pvBare.data.isWrapped === false && pvBare.data.exportedDate === '' && pvBare.data.backup.skills === 1);
})();

// ═══════════════════════════════════════════════════════════════
// FR-28 首页搜索（view 层口径与目录页一致；页面行为在 catalog.test.js）
// ═══════════════════════════════════════════════════════════════
(function () {
  var nodes = [
    { id: 'a', name: '正手高远球', domain: 'sports', domainName: '羽毛球', levelGoal: '入门', goal: '稳定打到后场', aliases: ['badminton'], viewStatus: 'active' },
    { id: 'b', name: '视频剪辑', domain: 'video', domainName: '视频剪辑', levelGoal: '入门', goal: '剪出节奏', aliases: ['剪映'], viewStatus: 'active' }
  ];
  ok('AC-1 名称命中', view.searchNodes(nodes, '正手').length === 1);
  ok('AC-2 别名命中（小写）', view.searchNodes(nodes, 'BADMINTON').length === 1);
  ok('AC-3 领域名命中', view.searchNodes(nodes, '羽毛球').length === 1);
  ok('AC-4 空关键词返回全部', view.searchNodes(nodes, '').length === 2);
  ok('AC-5 不命中返回空', view.searchNodes(nodes, 'zzz').length === 0);
})();

console.log('\n=== v1.2 记录可修正验收: ' + pass + ' passed, ' + fail + ' failed ===');
process.exit(fail === 0 ? 0 : 1);
