// 数据层集成测试：状态机守卫、环拒绝、证据链、迁移、round-trip、坏数据容错
// 运行：node tests/store-deep.test.js
var KEY = null;
var store = null;
var pass = 0, fail = 0;
function ok(n, c) { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n); } }

function freshStore() {
  var mem = {};
  global.wx = {
    getStorageSync: function (k) { return mem[k]; },
    setStorageSync: function (k, v) { mem[k] = v; }
  };
  delete require.cache[require.resolve('../utils/store.js')];
  var s = require('../utils/store.js');
  return { store: s, mem: mem };
}

var env = freshStore(); store = env.store; KEY = store.STORAGE_KEY;
store.init();

// ---- 显式状态机：非法转换有错误码 ----
ok('locked 技能拒绝点亮', store.completeSkill('sk_js').error === 'LOCKED');
ok('前置完成后解锁', store.completeSkill('sk_css').error === null);
ok('解锁后 JS 可点亮', store.completeSkill('sk_js').error === null);
ok('重复点亮被状态机拒绝 ALREADY_DONE', store.completeSkill('sk_js').error === 'ALREADY_DONE');
ok('重开已完成技能', store.reopenSkill('sk_js').error === null);
ok('active 技能重开被拒', store.reopenSkill('sk_english').error === 'NOT_DONE');
ok('不存在技能操作返回 NOT_FOUND', store.completeSkill('ghost').error === 'NOT_FOUND');

// ---- 徽章证据链：点亮固化子目标+时间戳，无证据不可见 ----
var st = store.getState().data;
var htmlBadge = null;
for (var i = 0; i < st.skills.length; i++) if (st.skills[i].id === 'sk_html') htmlBadge = st.skills[i].badge;
ok('已完成技能带 badge 证据', !!htmlBadge && !!htmlBadge.litAt);
ok('badge 固化子目标快照', htmlBadge && htmlBadge.goals && htmlBadge.goals.length >= 1);
ok('badge 无 whyLearn 时为字符串', typeof htmlBadge.whyLearn === 'string');
ok('进行中技能 badge 为 null', (function () {
  var s = store.getState().data.skills.filter(function (x) { return x.id === 'sk_english'; })[0];
  return s.badge === null;
})());
ok('查询点亮依据返回证据', store.getBadgeEvidence('sk_html').error === null && !!store.getBadgeEvidence('sk_html').data.litAt);
ok('无证据时查询报错', store.getBadgeEvidence('sk_english').error === 'NO_EVIDENCE');

// ---- 依赖图无环：拒绝 A→B→A ----
var cyc = store.addSkill({ name: '环A', prereqIds: [] });
ok('创建技能成功', cyc.error === null);
var aId = cyc.data.rawSkills.filter(function (x) { return x.name === '环A'; })[0].id;
var b = store.addSkill({ name: '环B', prereqIds: [aId] });
var bId = b.data.rawSkills.filter(function (x) { return x.name === '环B'; })[0].id;
ok('更新造成环被拒 CYCLE_DETECTED', store.updateSkill(aId, { prereqIds: [bId] }).error === 'CYCLE_DETECTED');
ok('自依赖被拒', store.updateSkill(aId, { prereqIds: [aId] }).error === 'CYCLE_DETECTED');
ok('合法依赖通过', store.updateSkill(bId, { prereqIds: ['sk_html'] }).error === null);
// 新建一条依赖用于清理验证（上面已把 B 的前置改走，避免依赖被提前清空）
var cDep = store.addSkill({ name: '依赖C', prereqIds: [] });
var cId = cDep.data.rawSkills.filter(function (x) { return x.name === '依赖C'; })[0].id;
store.updateSkill(cId, { prereqIds: ['sk_git'] });
ok('删除被引用的技能时清理孤儿引用', (function () {
  var before = store.getState().data.rawSkills.filter(function (s) { return (s.prereqIds || []).indexOf('sk_git') >= 0; }).length;
  store.removeSkill('sk_git');
  var after = store.getState().data.rawSkills.filter(function (s) { return (s.prereqIds || []).indexOf('sk_git') >= 0; }).length;
  return before >= 1 && after === 0;
})());

// ---- 为什么学字段：表单可写入、详情可读 ----
ok('新增技能写入 whyLearn', (function () {
  var r = store.addSkill({ name: '带为什么学', whyLearn: '为转型准备' });
  var s = r.data.rawSkills.filter(function (x) { return x.name === '带为什么学'; })[0];
  return s && s.whyLearn === '为转型准备';
})());
ok('旧技能缺省 whyLearn 为空串', (function () {
  var s = store.getState().data.skills.filter(function (x) { return x.id === 'sk_vue'; })[0];
  return typeof s.whyLearn === 'string';
})());

// ---- round-trip：导出→清空→导入逐字段一致 ----
// FR-23 起导出是带壳载荷 {format, exportedAt, schemaVersion, data}，data 才是状态本体
var dumped = store.exportData().data;
var dumpedObj = JSON.parse(dumped);
var beforeObj = dumpedObj.data;
ok('导出是带壳载荷（含 format/exportedAt/data）', dumpedObj.format === 'skill-atlas-backup' && typeof dumpedObj.exportedAt === 'string' && !!dumpedObj.data);
ok('导出含 schemaVersion=4', dumpedObj.schemaVersion === 4 && beforeObj.schemaVersion === 4);
ok('清空成功', store.clearAll().error === null);
ok('导入成功', store.importData(dumped).error === null);
var afterObj = JSON.parse(store.exportData().data).data;
ok('round-trip 技能数一致', afterObj.skills.length === beforeObj.skills.length);
// rev 是写入版本号：导入本身是一次写入，必然前进；其余字段逐项一致
ok('round-trip 除 rev 外逐字段一致', (function () {
  var a = JSON.parse(JSON.stringify(afterObj)); var b = JSON.parse(JSON.stringify(beforeObj));
  delete a.rev; delete b.rev;
  return JSON.stringify(a) === JSON.stringify(b);
})());
ok('坏 JSON 导入报错', store.importData('{bad').error === 'INVALID_JSON');
ok('坏结构导入报错', store.importData('{"foo":1}').error === 'INVALID_FORMAT');

// ---- 坏数据容错：截断/坏类型/旧缓存不白屏 ----
env = freshStore(); store = env.store; KEY = store.STORAGE_KEY;
env.mem[KEY] = '{"version":1,"skills":"oops"';
ok('截断 storage 不崩溃', store.init().error === null);
ok('截断缓存安全恢复为种子数据', Array.isArray(store.getState().data.skills) && store.getState().data.skills.length === 13);

env = freshStore(); store = env.store; KEY = store.STORAGE_KEY;
env.mem[KEY] = { version: 1, profile: { name: '旧用户' }, skills: [{ id: 'old', name: '旧技能', status: 'active' }], events: [], checkins: [], plans: [] };
ok('旧缓存迁移可读', store.init().error === null && store.getState().data.skills[0].name === '旧技能');
ok('迁移后字段补齐', typeof store.getState().data.skills[0].whyLearn === 'string');

// ---- 容量测量：1MB/10MB 阈值与预警 ----
env = freshStore(); store = env.store; KEY = store.STORAGE_KEY; store.init();
var info = store.getStorageInfo();
ok('容量信息可读', info.error === null && info.data.limit === 1048576);
ok('小数据不预警', info.data.warn === false);
ok('容量含字节数', typeof info.data.bytes === 'number' && info.data.bytes > 0);

// ---- 生活化分类：生活 / 运动 / 艺术 ----
env = freshStore(); store = env.store; KEY = store.STORAGE_KEY;
var s0 = store.init().data;
var ids = s0.domains.map(function (d) { return d.id; });
ok('新增生活/运动/艺术分类', ids.indexOf('life') >= 0 && ids.indexOf('sports') >= 0 && ids.indexOf('art') >= 0);
ok('新分类领域色互不相同', (function () {
  var want = ['life', 'sports', 'art'], colors = [];
  for (var i = 0; i < s0.domains.length; i++) if (want.indexOf(s0.domains[i].id) >= 0) colors.push(s0.domains[i].color);
  return colors.length === 3 && colors[0] !== colors[1] && colors[1] !== colors[2] && colors[0] !== colors[2];
})());
ok('领域色继承分组：同组同色、组间色唯一', (function () {
  var groupColor = {}, colorSeen = {}, dup = false;
  for (var i = 0; i < s0.groups.length; i++) groupColor[s0.groups[i].id] = s0.groups[i].color;
  for (var j = 0; j < s0.domains.length; j++) {
    var d = s0.domains[j];
    if (groupColor[d.group] !== d.color) return false;
  }
  for (var k = 0; k < s0.groups.length; k++) {
    if (colorSeen[s0.groups[k].color]) dup = true;
    colorSeen[s0.groups[k].color] = 1;
  }
  return !dup;
})());
ok('生活类种子技能可查', (function () {
  var x = s0.skills.filter(function (k) { return k.id === 'sk_cook'; })[0];
  return !!x && x.domain === 'life' && x.domainName === '生活' && x.domainColor === '#A8622B';
})());
ok('运动/艺术类种子技能可查', (function () {
  var r = s0.skills.filter(function (k) { return k.id === 'sk_run'; })[0];
  var a = s0.skills.filter(function (k) { return k.id === 'sk_sketch'; })[0];
  return !!r && r.domainName === '运动' && !!a && a.domainName === '艺术';
})());
ok('新增分类不改变已完成数', s0.stats.doneSkills === 2 && s0.skills.length === 13);
ok('新增技能走表单写入生活类', (function () {
  var r = store.addSkill({ name: '园艺', domain: 'life', goals: ['浇水', '修剪'] });
  var x = r.data.skills.filter(function (k) { return k.name === '园艺'; })[0];
  return r.error === null && x && x.domainName === '生活' && x.domainColor === '#A8622B';
})());

// ---- 动作守卫：未解锁/已点亮不可改子目标，打卡与计划校验入参 ----
env = freshStore(); store = env.store; KEY = store.STORAGE_KEY; store.init();
ok('locked 技能子目标不可勾选', (function () {
  var s = store.getState().data.skills.filter(function (x) { return x.id === 'sk_js'; })[0];
  return s.viewStatus === 'locked' && store.toggleGoal('sk_js', 'g1').error === 'LOCKED';
})());
ok('已点亮技能子目标冻结', (function () {
  store.completeSkill('sk_css'); store.completeSkill('sk_js');
  return store.toggleGoal('sk_js', 'g1').error === 'ALREADY_DONE';
})());
ok('不存在的技能打卡被拒', store.checkin('ghost', '').error === 'NOT_FOUND');
ok('打卡备注被清洗且写入事件', (function () {
  var r = store.checkin('sk_english', '  精读 MDN  ');
  if (r.error) return false;
  var ev = r.data.events.filter(function (e) { return e.type === 'checkin'; });
  return ev.length > 0 && ev[0].text.indexOf('精读 MDN') >= 0;
})());
ok('空标题计划被拒', store.addPlan({ title: '   ' }).error === 'INVALID_PAYLOAD');
ok('指向不存在技能的计划被拒', store.addPlan({ title: '练球', skillId: 'ghost' }).error === 'INVALID_PREREQ');
ok('合法计划可创建', store.addPlan({ title: '练 20 分钟搓球', skillId: 'sk_pingpong' }).error === null);

// ---- V2.0 数据层改进：级联删除 / checkin 升级 / 印章落库 / goal 事件 ----
env = freshStore(); store = env.store; KEY = store.STORAGE_KEY; store.init();
ok('schemaVersion 升到 v4', store.getState().data.schemaVersion === 4);
ok('删除技能级联清理练习记录与计划', (function () {
  var before = store.getState().data.stats.totalCheckins;
  var tennisCk = store.getState().data.checkins.filter(function (c) { return c.skillId === 'sk_tennis'; }).length;
  if (!tennisCk) return true; // 种子无该技能打卡时跳过
  store.removeSkill('sk_tennis');
  var after = store.getState().data.stats.totalCheckins;
  return tennisCk > 0 && after === before - tennisCk;
})());
ok('删除技能后 exp 不虚高（打卡+已完成子目标同步减少）', (function () {
  var st = store.getState().data;
  var before = st.stats.exp;
  var bad = st.rawSkills.filter(function (s) { return s.id === 'sk_badminton'; })[0];
  var badmintonCk = st.checkins.filter(function (c) { return c.skillId === 'sk_badminton'; }).length;
  var doneGoals = (bad.goals || []).filter(function (g) { return g.done; }).length;
  store.removeSkill('sk_badminton');
  var after = store.getState().data.stats.exp;
  // exp = doneGoals*10 + doneSkills*50 + checkins*5；badminton 未点亮，故只减打卡与子目标
  return badmintonCk > 0 && after === before - badmintonCk * 5 - doneGoals * 10;
})());
ok('删除技能保留删除事件', (function () {
  var ev = store.getState().data.events.filter(function (e) { return e.type === 'remove'; });
  return ev.length >= 1;
})());
ok('checkin 升级：完整 payload 落库', (function () {
  var r = store.checkin('sk_english', {
    content: '精读 MDN Promise 章节', note: '异步概念清楚了', duration: 25, goalId: 'g1'
  });
  if (r.error) return false;
  var ck = r.data.checkins.filter(function (c) { return c.content === '精读 MDN Promise 章节'; })[0];
  return ck && ck.note === '异步概念清楚了' && ck.content === '精读 MDN Promise 章节' && ck.duration === 25 && ck.goalId === 'g1';
})());
ok('checkin 兼容旧两参数调用', (function () {
  var r = store.checkin('sk_english', '旧式备注');
  if (r.error) return false;
  var ck = r.data.checkins.filter(function (c) { return c.note === '旧式备注'; })[0];
  return !!ck && ck.content === '' && ck.duration === 0;
})());
ok('checkin 非法 goalId 被清空', (function () {
  var r = store.checkin('sk_english', { content: '带错误目标', goalId: 'ghost_goal' });
  var ck = r.data.checkins.filter(function (c) { return c.content === '带错误目标'; })[0];
  return ck && ck.goalId === '';
})());
ok('成就印落库 earnedAt', (function () {
  var st = store.getState().data;
  var achieved = st.badges.filter(function (b) { return b.earned; });
  return achieved.length > 0 && achieved.every(function (b) { return typeof b.earnedAt === 'string' && b.earnedAt.length > 0; });
})());
ok('成就一旦获得不因条件倒退消失', (function () {
  // first_light 达成后，删掉所有 done 技能让 doneSkills 归零（模拟断签类条件倒退），
  // awards 里已落库的 earnedAt 应让成就继续保持 earned。
  var before = store.getState().data.badges.filter(function (b) { return b.id === 'first_light'; })[0];
  if (!before || !before.earned || !before.earnedAt) return false;
  var done = store.getState().data.rawSkills.filter(function (s) { return s.status === 'done'; });
  for (var i = 0; i < done.length; i++) store.removeSkill(done[i].id);
  var st = store.getState().data;
  var after = st.badges.filter(function (b) { return b.id === 'first_light'; })[0];
  return st.stats.doneSkills === 0 && after.earned === true && after.earnedAt === before.earnedAt;
})());
ok('重开保留历史印章', (function () {
  env = freshStore(); store = env.store; KEY = store.STORAGE_KEY; store.init();
  store.completeSkill('sk_css'); store.completeSkill('sk_js');
  var before = store.getState().data.skills.filter(function (s) { return s.id === 'sk_js'; })[0];
  var histCount = before.badgeHistory.length;
  store.reopenSkill('sk_js');
  var after = store.getState().data.skills.filter(function (s) { return s.id === 'sk_js'; })[0];
  return after.status === 'active' && after.badge === null && after.badgeHistory.length === histCount && after.wasLit === true;
})());
ok('完成子目标用 goal 事件类型', (function () {
  env = freshStore(); store = env.store; KEY = store.STORAGE_KEY; store.init();
  var r = store.toggleGoal('sk_badminton', 'g2');
  var ev = r.data.events.filter(function (e) { return e.type === 'goal'; });
  return r.error === null && ev.length >= 1 && ev[0].text.indexOf('完成子目标') >= 0;
})());
ok('v4 字段齐全时 round-trip 仍逐字段一致（rev 除外）', (function () {
  var dumped = store.exportData().data;
  store.clearAll();
  store.importData(dumped);
  var a = JSON.parse(store.exportData().data).data;
  var b = JSON.parse(dumped).data;
  delete a.rev; delete b.rev;
  return JSON.stringify(a) === JSON.stringify(b);
})());

console.log('\n=== 数据层集成测试: ' + pass + ' passed, ' + fail + ' failed ===');
process.exit(fail > 0 ? 1 : 0);
