// v1.1 数据地基验收测试：FR-21 记录级时间与软删除 / FR-22 状态版本与设备标识 / FR-23 备份载荷
// 运行：node tests/v11-reserved.test.js
// 断言编号对应 PRD 15.7.8 / 15.8.8 / 15.9.8 的 AC。
var pass = 0, fail = 0;
function ok(n, c) { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n); } }

var rules = require('../utils/rules.js');

function freshStore(opts) {
  var mem = {};
  var files = {};
  var failNext = false;
  global.wx = {
    getStorageSync: function (k) { return mem[k]; },
    setStorageSync: function (k, v) { if (failNext) { failNext = false; throw new Error('QUOTA'); } mem[k] = v; },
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
  return { store: s, mem: mem, files: files, failNextSet: function () { failNext = true; } };
}

function raw(env) { return env.mem[env.store.STORAGE_KEY]; }

// ═══════════════════════════════════════════════════════════════
// FR-21 记录级变更时间与软删除
// ═══════════════════════════════════════════════════════════════
var env = freshStore(); var store = env.store;

// AC-1 新建即带字段
(function () {
  var r = store.addSkill({ name: 'AC1 技能', domain: 'life', goals: ['子一', '子二'] });
  var s = raw(env).skills.filter(function (x) { return x.name === 'AC1 技能'; })[0];
  ok('AC-1 新建技能带 updatedAt 且 deletedAt 为空串', !!s && typeof s.updatedAt === 'string' && s.updatedAt.length > 0 && s.deletedAt === '');
  ok('AC-1 新建子目标带 updatedAt / deletedAt', s && s.goals.every(function (g) { return typeof g.updatedAt === 'string' && g.updatedAt && g.deletedAt === ''; }));
  var ck = store.checkin(s.id, { content: '练一下' });
  var c = raw(env).checkins.filter(function (x) { return x.skillId === s.id; })[0];
  ok('AC-1 新建练习记录带 updatedAt / deletedAt', !!c && typeof c.updatedAt === 'string' && c.updatedAt && c.deletedAt === '');
  var pl = store.addPlan({ title: 'AC1 计划', skillId: s.id });
  var p = raw(env).plans.filter(function (x) { return x.title === 'AC1 计划'; })[0];
  ok('AC-1 新建计划带 updatedAt / deletedAt', !!p && typeof p.updatedAt === 'string' && p.updatedAt && p.deletedAt === '');
})();

// AC-2 修改只动被改记录
(function () {
  var a = store.addSkill({ name: 'AC2 甲' }).data.rawSkills.filter(function (x) { return x.name === 'AC2 甲'; })[0];
  var b = store.addSkill({ name: 'AC2 乙' }).data.rawSkills.filter(function (x) { return x.name === 'AC2 乙'; })[0];
  var aBefore = raw(env).skills.filter(function (x) { return x.id === a.id; })[0].updatedAt;
  var bBefore = raw(env).skills.filter(function (x) { return x.id === b.id; })[0].updatedAt;
  // 等 2ms 再改，确保时间串可区分（ISO 毫秒精度）
  var t0 = Date.now(); while (Date.now() - t0 < 3) {}
  store.updateSkill(a.id, { name: 'AC2 甲改' });
  var aAfter = raw(env).skills.filter(function (x) { return x.id === a.id; })[0].updatedAt;
  var bAfter = raw(env).skills.filter(function (x) { return x.id === b.id; })[0].updatedAt;
  ok('AC-2 被改记录 updatedAt 刷新', aAfter !== aBefore && aAfter > aBefore);
  ok('AC-2 未改记录 updatedAt 不变', bAfter === bBefore);
})();

// AC-3 删除为软删除：技能 + 级联练习/计划标记，统计不含它们
(function () {
  var env2 = freshStore(); var s2 = env2.store;
  var baseline = s2.getState().data.stats;
  var r = s2.addSkill({ name: 'AC3 待删', domain: 'life', goals: ['g1'] });
  var sk = r.data.rawSkills.filter(function (x) { return x.name === 'AC3 待删'; })[0];
  s2.checkin(sk.id, { content: '练一' });
  s2.checkin(sk.id, { content: '练二' });
  s2.addPlan({ title: 'AC3 计划', skillId: sk.id });
  var withSkill = s2.getState().data.stats;
  ok('AC-3 前置：加入后技能/练习/计划数各增', withSkill.totalSkills === baseline.totalSkills + 1 && withSkill.totalCheckins === baseline.totalCheckins + 2 && withSkill.totalPlans === baseline.totalPlans + 1);
  var eventsBefore = raw(env2).events.length;
  s2.removeSkill(sk.id);
  var r2 = raw(env2);
  var sRaw = r2.skills.filter(function (x) { return x.id === sk.id; })[0];
  ok('AC-3 技能仍在数组但 deletedAt 非空', !!sRaw && sRaw.deletedAt && sRaw.deletedAt.length > 0);
  ok('AC-3 级联练习记录被软删', r2.checkins.filter(function (c) { return c.skillId === sk.id; }).every(function (c) { return c.deletedAt && c.deletedAt.length > 0; }));
  ok('AC-3 级联计划被软删', r2.plans.filter(function (p) { return p.skillId === sk.id; }).every(function (p) { return p.deletedAt && p.deletedAt.length > 0; }));
  ok('AC-3 events 保留（含 remove 事件）', r2.events.length > eventsBefore && r2.events.some(function (e) { return e.type === 'remove'; }));
  var after = s2.getState().data.stats;
  ok('AC-3 列表不含已删技能', s2.getState().data.skills.every(function (x) { return x.id !== sk.id; }));
  ok('AC-3 统计不含已删记录（技能数/练习数/计划数回到基线）',
    after.totalSkills === baseline.totalSkills && after.totalCheckins === baseline.totalCheckins && after.totalPlans === baseline.totalPlans);
  ok('AC-3 已删技能不能被打卡/编辑', s2.checkin(sk.id, { content: 'x' }).error === 'NOT_FOUND' && s2.updateSkill(sk.id, { name: 'x' }).error === 'NOT_FOUND_OR_FORBIDDEN');
})();

// AC-4 删子目标软删：留在原数组、deletedAt 非空、其余不变、界面只显示存活
(function () {
  var env3 = freshStore(); var s3 = env3.store;
  var r = s3.addSkill({ name: 'AC4 技能', domain: 'life', goals: ['甲', '乙', '丙'] });
  var sk = r.data.rawSkills.filter(function (x) { return x.name === 'AC4 技能'; })[0];
  var goalsBefore = raw(env3).skills.filter(function (x) { return x.id === sk.id; })[0].goals;
  var keep = goalsBefore.filter(function (g) { return g.text !== '乙'; }).map(function (g) { return { id: g.id, text: g.text }; });
  var t0 = Date.now(); while (Date.now() - t0 < 3) {}
  s3.updateSkill(sk.id, { goals: keep });
  var goalsAfter = raw(env3).skills.filter(function (x) { return x.id === sk.id; })[0].goals;
  var killed = goalsAfter.filter(function (g) { return g.text === '乙'; })[0];
  ok('AC-4 被删子目标仍在数组且 deletedAt 非空', !!killed && killed.deletedAt && killed.deletedAt.length > 0);
  ok('AC-4 其余子目标 updatedAt 未变', goalsAfter.filter(function (g) { return g.text !== '乙'; }).every(function (g) {
    var b = goalsBefore.filter(function (x) { return x.id === g.id; })[0];
    return b && g.updatedAt === b.updatedAt;
  }));
  var view = s3.getState().data.skills.filter(function (x) { return x.id === sk.id; })[0];
  ok('AC-4 对外只显示 2 个子目标', view.goals.length === 2 && view.goalTotal === 2);
})();

// AC-5 旧备份兼容：schemaVersion=3 裸 state 导入
(function () {
  var env4 = freshStore(); var s4 = env4.store;
  var old = {
    schemaVersion: 3, profile: { name: '旧用户', title: '' },
    skills: [{ id: 'old1', name: '旧技能', status: 'active', prereqIds: [], goals: [{ id: 'g1', text: '旧子目标', done: false }], createdAt: '2026-01-01', completedAt: '' }],
    events: [], checkins: [{ id: 'ck1', skillId: 'old1', date: '2026-12-01', content: '旧练习', note: '', duration: 10, goalId: '' }],
    plans: [{ id: 'pl1', skillId: 'old1', title: '旧计划', date: '2026-12-10', done: false }],
    awards: {}, createdAt: '2026-01-01', theme: 'ink', onboarded: true, exportCount: 2
  };
  var res = s4.importData(JSON.stringify(old));
  ok('AC-5 旧版裸 state 导入成功', res.error === null);
  var st = s4.getState().data;
  ok('AC-5 旧技能内容一致且补齐字段', st.skills.length === 1 && st.skills[0].name === '旧技能' && st.skills[0].goals.length === 1);
  var r4 = raw(env4);
  ok('AC-5 迁移补 updatedAt / deletedAt', r4.skills[0].updatedAt && r4.skills[0].deletedAt === '' && r4.checkins[0].updatedAt && r4.plans[0].deletedAt === '');
  ok('AC-5 迁移补 deviceId 与 rev', typeof r4.deviceId === 'string' && r4.deviceId.length > 0 && typeof r4.rev === 'number' && r4.rev >= 0);
  ok('AC-5 导入后 schemaVersion 升到 4', r4.schemaVersion === 4);
})();

// AC-6 round-trip 幂等：v4 字段齐全时迁移无变更
(function () {
  var env5 = freshStore(); var s5 = env5.store;
  var state = raw(env5);
  var m = rules.migrateState(JSON.parse(JSON.stringify(state)));
  ok('AC-6 v4 字段齐全时迁移无变更', m.changed === false && m.changes.length === 0);
})();

// AC-7 指标不变：种子迁移前后 doneSkills / activeWeeks / exportCount / 分组分布一致
(function () {
  var env6 = freshStore(); var s6 = env6.store;
  var st = s6.getState().data.stats;
  ok('AC-7 种子指标不变（doneSkills=2 / activeWeeks=3 / exportCount=0）', st.doneSkills === 2 && st.activeWeeks === 3 && st.exportCount === 0);
  ok('AC-7 种子技能数 13、打卡 13', st.totalSkills === 13 && st.totalCheckins === 13);
})();

// 时间格式：ISO 串可比较、只增不减
(function () {
  var t1 = rules.isoNow();
  ok('ISO 时间串格式正确（YYYY-MM-DDTHH:mm:ss.sss±HH:MM）', /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}[+-]\d{2}:\d{2}$/.test(t1));
  var t0 = Date.now(); while (Date.now() - t0 < 3) {}
  var t2 = rules.isoNow();
  ok('ISO 时间串可比较且递增', t2 > t1);
  ok('isoNow 支持传入时间戳', rules.isoNow(1700000000000).indexOf('T') > 0);
})();

// ═══════════════════════════════════════════════════════════════
// FR-22 状态版本与设备标识
// ═══════════════════════════════════════════════════════════════
(function () {
  var env7 = freshStore(); var s7 = env7.store;

  // AC-1 写入自增
  var rev0 = raw(env7).rev;
  s7.addSkill({ name: 'FR22 技能', domain: 'life' });
  var rev1 = raw(env7).rev;
  ok('AC-1 成功写入 rev +1', rev1 === rev0 + 1);

  // AC-2 只读不变
  s7.getState(); s7.exportData(); s7.getStorageInfo();
  ok('AC-2 只读操作 rev 不变', raw(env7).rev === rev1);

  // AC-3 失败不计
  var revBeforeFail = raw(env7).rev;
  env7.failNextSet();
  var fr = s7.addSkill({ name: 'FR22 写失败' });
  ok('AC-3 写入失败返回 CLIENT_EXCEPTION', fr.error === 'CLIENT_EXCEPTION');
  ok('AC-3 失败后 rev 不变', raw(env7).rev === revBeforeFail);

  // AC-4 一次写入只 +1（级联删除带 2 练习 1 计划的技能）
  var env8 = freshStore(); var s8 = env8.store;
  var r = s8.addSkill({ name: 'FR22 级联', domain: 'life' });
  var sk = r.data.rawSkills.filter(function (x) { return x.name === 'FR22 级联'; })[0];
  s8.checkin(sk.id, { content: 'a' }); s8.checkin(sk.id, { content: 'b' });
  s8.addPlan({ title: '级联计划', skillId: sk.id });
  var revB = raw(env8).rev;
  s8.removeSkill(sk.id);
  ok('AC-4 级联删除一次写入只 +1', raw(env8).rev === revB + 1);

  // AC-5 deviceId 稳定
  var dev0 = raw(env7).deviceId;
  s7.addSkill({ name: 'FR22 稳定' });
  s7.clearAll();
  s7.resetToSeed();
  ok('AC-5 deviceId 多次写入/清空/恢复后不变', raw(env7).deviceId === dev0 && dev0.indexOf('dev_') === 0);

  // AC-6 清空/恢复示例不回退且各计一次写入
  var env9 = freshStore(); var s9 = env9.store;
  var d9 = raw(env9).deviceId;
  // 把 rev 拨到 7 做确定性断言
  raw(env9).rev = 7; env9.mem[env9.store.STORAGE_KEY] = raw(env9);
  s9.clearAll();
  ok('AC-6 clearAll 后 deviceId 不变且 rev=8', raw(env9).deviceId === d9 && raw(env9).rev === 8);
  s9.resetToSeed();
  ok('AC-6 resetToSeed 后 deviceId 不变且 rev=9', raw(env9).deviceId === d9 && raw(env9).rev === 9);
  s9.addSkill({ name: 'AC6 业务写' });
  ok('AC-6 随后第一次业务写入 rev=10', raw(env9).rev === 10);

  // AC-7 导入不倒退
  var env10 = freshStore(); var s10 = env10.store;
  raw(env10).rev = 10;
  var backup = { schemaVersion: 4, format: 'skill-atlas-backup', exportedAt: '2026-01-01T00:00:00.000+08:00', data: { schemaVersion: 4, profile: {}, skills: [], events: [], checkins: [], plans: [], awards: {}, createdAt: '2026-01-01', theme: 'ink', onboarded: true, exportCount: 0, deviceId: 'dev_other', rev: 3 } };
  var ir = s10.importData(JSON.stringify(backup));
  ok('AC-7 导入成功且 rev >= 11', ir.error === null && raw(env10).rev >= 11);
  ok('AC-7 导入保留本机 deviceId', raw(env10).deviceId !== 'dev_other');

  // AC-8 迁移兼容：旧备份补 deviceId/rev
  var env11 = freshStore(); var s11 = env11.store;
  s11.importData(JSON.stringify({ schemaVersion: 3, skills: [], checkins: [] }));
  ok('AC-8 旧备份导入补齐 deviceId 与 rev', typeof raw(env11).deviceId === 'string' && raw(env11).deviceId && raw(env11).rev >= 0);

  // R8：deviceId 不含 PII
  ok('R8 deviceId 为随机串不含身份信息', /^dev_[a-z0-9]+$/.test(raw(env7).deviceId));
})();

// ═══════════════════════════════════════════════════════════════
// FR-23 备份载荷带导出时间并双向兼容
// ═══════════════════════════════════════════════════════════════
(function () {
  var env12 = freshStore(); var s12 = env12.store;

  // AC-1 导出带壳
  var out = s12.exportData().data;
  var obj = JSON.parse(out);
  ok('AC-1 导出顶层含 format', obj.format === 'skill-atlas-backup');
  ok('AC-1 导出顶层含 exportedAt（ISO）', typeof obj.exportedAt === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}[+-]\d{2}:\d{2}$/.test(obj.exportedAt));
  ok('AC-1 导出顶层含 schemaVersion', obj.schemaVersion === 4);
  ok('AC-1 导出顶层含 data（完整 state）', !!obj.data && Array.isArray(obj.data.skills) && obj.data.schemaVersion === 4);

  // AC-2 导出只读
  var revB = raw(env12).rev, expB = raw(env12).exportCount;
  s12.exportData();
  ok('AC-2 导出不改 rev 与 exportCount', raw(env12).rev === revB && raw(env12).exportCount === expB);

  // AC-3 新格式导入
  var env13 = freshStore(); var s13 = env13.store;
  var payload = s12.exportData().data;
  var ir = s13.importData(payload);
  ok('AC-3 带壳备份导入成功', ir.error === null);
  ok('AC-3 imported state 与备份 data 一致（rev 除外）', (function () {
    var a = JSON.parse(JSON.stringify(raw(env13))); var b = JSON.parse(JSON.stringify(JSON.parse(payload).data));
    delete a.rev; delete b.rev; delete a.deviceId; delete b.deviceId;
    return JSON.stringify(a) === JSON.stringify(b);
  })());
  ok('AC-3 exportedAt 不写入 state', raw(env13).exportedAt === undefined && raw(env13).format === undefined);

  // AC-4 旧格式兼容（裸 state）
  var env14 = freshStore(); var s14 = env14.store;
  var bare = { schemaVersion: 3, profile: { name: '裸备份', title: '' }, skills: [{ id: 'b1', name: '裸技能', status: 'active', prereqIds: [], goals: [] }], events: [], checkins: [], plans: [], awards: {}, createdAt: '2026-01-01', theme: 'ink', onboarded: true, exportCount: 0 };
  ok('AC-4 旧裸 state 导入成功', s14.importData(JSON.stringify(bare)).error === null && s14.getState().data.skills.length === 1);

  // AC-5 坏输入报错且不覆盖现有数据
  var beforeSkills = s14.getState().data.skills.length;
  ok('AC-5 坏 JSON → INVALID_JSON', s14.importData('{bad').error === 'INVALID_JSON');
  ok('AC-5 无 skills 裸对象 → INVALID_FORMAT', s14.importData('{"foo":1}').error === 'INVALID_FORMAT');
  ok('AC-5 带壳缺 data → INVALID_FORMAT', s14.importData('{"format":"skill-atlas-backup"}').error === 'INVALID_FORMAT');
  ok('AC-5 带壳 data 无 skills → INVALID_FORMAT', s14.importData('{"format":"skill-atlas-backup","data":{"foo":1}}').error === 'INVALID_FORMAT');
  ok('AC-5 坏输入不覆盖现有数据', s14.getState().data.skills.length === beforeSkills);

  // AC-6 往返一致
  var env15 = freshStore(); var s15 = env15.store;
  var d1 = s15.exportData().data;
  s15.clearAll();
  s15.importData(d1);
  var d2 = s15.exportData().data;
  ok('AC-6 往返后 data 逐字段一致（rev/deviceId 除外）', (function () {
    var a = JSON.parse(JSON.stringify(JSON.parse(d2).data)); var b = JSON.parse(JSON.stringify(JSON.parse(d1).data));
    delete a.rev; delete b.rev; delete a.deviceId; delete b.deviceId;
    return JSON.stringify(a) === JSON.stringify(b);
  })());

  // AC-7 导入递增 rev
  var env16 = freshStore(); var s16 = env16.store;
  raw(env16).rev = 10;
  s16.importData(d1);
  ok('AC-7 导入后 rev >= 11', raw(env16).rev >= 11);
})();

// ═══════════════════════════════════════════════════════════════
// 迁移函数补充断言（rules 层）
// ═══════════════════════════════════════════════════════════════
(function () {
  var m = rules.migrateState({ schemaVersion: 3, skills: [{ id: 'a', name: 'A', status: 'active', goals: [{ id: 'g1', text: 't', done: false }] }], events: [], checkins: [{ id: 'c1', skillId: 'a', date: '2026-01-01' }], plans: [{ id: 'p1', skillId: 'a', title: 't', date: '2026-01-01' }] });
  ok('迁移 v3→v4：技能/子目标/练习/计划全带 updatedAt 与 deletedAt', (function () {
    var s = m.state.skills[0];
    return s.updatedAt && s.deletedAt === '' && s.goals[0].updatedAt && s.goals[0].deletedAt === '' &&
      m.state.checkins[0].updatedAt && m.state.checkins[0].deletedAt === '' &&
      m.state.plans[0].updatedAt && m.state.plans[0].deletedAt === '';
  })());
  ok('迁移 v3→v4：state.rev=0 且 deviceId 非空', m.state.rev === 0 && typeof m.state.deviceId === 'string' && m.state.deviceId.length > 0);
  ok('迁移 v3→v4：schemaVersion 升 4', m.state.schemaVersion === 4);
  ok('迁移不改已有 rev / deviceId', (function () {
    var mm = rules.migrateState({ schemaVersion: 4, skills: [], events: [], checkins: [], plans: [], awards: {}, profile: {}, createdAt: '2026-01-01', theme: 'ink', onboarded: true, exportCount: 0, rev: 9, deviceId: 'dev_keep' });
    return mm.state.rev === 9 && mm.state.deviceId === 'dev_keep';
  })());
  ok('非法 rev 归一为 0', rules.migrateState({ schemaVersion: 4, skills: [], events: [], checkins: [], plans: [], awards: {}, profile: {}, createdAt: '2026-01-01', theme: 'ink', onboarded: true, exportCount: 0, rev: -3, deviceId: 'dev_x' }).state.rev === 0);
  ok('非法 deviceId 重新生成', rules.migrateState({ schemaVersion: 4, skills: [], events: [], checkins: [], plans: [], awards: {}, profile: {}, createdAt: '2026-01-01', theme: 'ink', onboarded: true, exportCount: 0, rev: 1, deviceId: '' }).state.deviceId.indexOf('dev_') === 0);
})();

// 软删过滤：aliveList / isAlive 纯函数
(function () {
  var list = [{ id: 'a' }, { id: 'b', deletedAt: '2026-12-17T00:00:00.000+08:00' }, { id: 'c', deletedAt: '' }];
  ok('aliveList 过滤软删记录', rules.aliveList(list).length === 2 && rules.aliveList(list).every(function (x) { return x.id !== 'b'; }));
  ok('isAlive 判定软删', rules.isAlive(list[0]) === true && rules.isAlive(list[1]) === false && rules.isAlive(null) === false);
})();

console.log('\n=== v1.1 数据地基验收测试: ' + pass + ' passed, ' + fail + ' failed ===');
process.exit(fail > 0 ? 1 : 0);
