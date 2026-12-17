// 数据层规则层纯函数测试
// 运行：node tests/rules.test.js
var rules;
try { rules = require('../utils/rules.js'); }
catch (e) { console.log('FAIL 无法加载 utils/rules.js: ' + e.message); process.exit(1); }

var pass = 0, fail = 0;
function ok(n, c) { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n); } }

// ---- 显式状态机 ----
var S = [
  { id: 'a', name: 'A', status: 'active', prereqIds: [] },
  { id: 'b', name: 'B', status: 'todo', prereqIds: ['a'] },
  { id: 'c', name: 'C', status: 'done', prereqIds: [] }
];
ok('STATES 含三态', rules.STATES.active === 'active' && rules.STATES.done === 'done' && rules.STATES.locked === 'locked');
ok('TRANSITIONS 集中式转换表存在', !!rules.TRANSITIONS && !!rules.TRANSITIONS.active.complete && !!rules.TRANSITIONS.done.reopen);
ok('active+前置满足→可点亮', (function () { var g = rules.guardTransition(S[0], 'complete', S); return g.ok === true && g.to === 'done'; })());
ok('locked 点亮被拒 LOCKED', rules.guardTransition(S[1], 'complete', S).code === 'LOCKED');
ok('重复点亮被拒 ALREADY_DONE', rules.guardTransition(S[2], 'complete', S).code === 'ALREADY_DONE');
ok('done 可重开→active', (function () { var g = rules.guardTransition(S[2], 'reopen', S); return g.ok === true && g.to === 'active'; })());
ok('active 重开被拒 NOT_DONE', rules.guardTransition(S[0], 'reopen', S).code === 'NOT_DONE');
ok('未知动作 INVALID_ACTION', rules.guardTransition(S[0], 'fly', S).code === 'INVALID_ACTION');
ok('缺技能 NOT_FOUND', rules.guardTransition(null, 'complete', S).code === 'NOT_FOUND');
ok('前置不存在视为 locked', rules.guardTransition({ id: 'x', status: 'active', prereqIds: ['ghost'] }, 'complete', S).code === 'LOCKED');
ok('todo 归一为 active', rules.viewState(S[1], [{ id: 'a', status: 'done', prereqIds: [] }]) === 'active');

// ---- 依赖图无环（拓扑/DFS） ----
var cyc = [{ id: 'a', prereqIds: ['b'] }, { id: 'b', prereqIds: ['c'] }, { id: 'c', prereqIds: ['a'] }];
ok('三元环被检测', rules.detectCycle(cyc) !== null);
var dag = [{ id: 'a', prereqIds: [] }, { id: 'b', prereqIds: ['a'] }, { id: 'c', prereqIds: ['b'] }];
ok('无环返回 null', rules.detectCycle(dag) === null);
ok('新增边造成环被拒', rules.wouldCreateCycle(dag, 'a', ['c']) === true);
ok('新增合法依赖通过', rules.wouldCreateCycle(dag, 'c', ['a']) === false);
ok('自依赖被检测', rules.wouldCreateCycle([{ id: 'a', prereqIds: [] }], 'a', ['a']) === true);
ok('环路径含闭环节点', (function () { var c = rules.detectCycle(cyc); return !!c && c[0] === c[c.length - 1]; })());

// ---- 徽章证据链 ----
var ev = rules.buildBadgeEvidence(S[2], S, '2026-12-14T10:00:00Z');
ok('证据含技能标识', ev.skillId === 'c' && !!ev.skillName);
ok('证据固化点亮时间', ev.litAt === '2026-12-14T10:00:00Z');
ok('证据含子目标快照数组', Array.isArray(ev.goals));
ok('证据含前置状态快照', Array.isArray(ev.prerequisites));
ok('证据含 whyLearn 字段', typeof ev.whyLearn === 'string');
var withGoals = { id: 'x', name: 'X', status: 'active', prereqIds: ['c'], goals: [{ id: 'g1', text: '子目标一', done: true }], whyLearn: '想转型' };
var ev2 = rules.buildBadgeEvidence(withGoals, S.concat([withGoals]), 'NOW');
ok('证据固化子目标文本', ev2.goals.length === 1 && ev2.goals[0].text === '子目标一' && ev2.goals[0].done === true);
ok('证据固化前置完成情况', ev2.prerequisites[0].status === 'done');
ok('证据固化 whyLearn', ev2.whyLearn === '想转型');

// ---- schema 版本迁移 ----
var m1 = rules.migrateState({ version: 1, skills: [{ id: 'a', name: '旧技能', status: 'active' }], events: [], checkins: [], plans: [] });
ok('v1 迁移到当前版本 v4', m1.version === 4 && m1.state.schemaVersion === 4);
ok('补 whyLearn', m1.state.skills[0].whyLearn === '');
ok('补 badge', m1.state.skills[0].badge === null);
ok('迁移记录变更', m1.changes.length > 0);
ok('迁移补 motif 字段（旧数据无此字段）', (function () { var m = rules.migrateState({ version: 1, skills: [{ id: 'a', name: 'A', status: 'active' }] }); return typeof m.state.skills[0].motif === 'string' && m.state.skills[0].motif === ''; })());
ok('迁移不改用户已选器具', (function () { var m = rules.migrateState({ version: 2, skills: [{ id: 'a', name: 'A', status: 'active', motif: 'pot' }] }); return m.state.skills[0].motif === 'pot'; })());
ok('null 输入归一化', rules.migrateState(null).state.skills.length === 0);
ok('截断 skills 修复', rules.migrateState({ version: 1, skills: 'oops' }).state.skills.length === 0);
ok('坏技能条目修复', (function () { var m = rules.migrateState({ version: 1, skills: [null] }); return !!m.state.skills[0].id; })());
ok('done 旧数据合成证据', (function () { var m = rules.migrateState({ version: 1, skills: [{ id: 'd', name: 'D', status: 'done', goals: [], prereqIds: [] }], createdAt: '2026-01-01' }); return !!m.state.skills[0].badge && m.state.skills[0].badge.version === 1; })());
ok('已是 v4 且字段齐全时无变更（round-trip 基础）', rules.migrateState({ schemaVersion: 4, skills: [], events: [], checkins: [], plans: [], awards: {}, profile: {}, createdAt: '2026-01-01', theme: 'ink', onboarded: true, exportCount: 0, rev: 0, deviceId: 'dev_x' }).changed === false);
ok('缺 theme 会被迁移补上', (function () { var m = rules.migrateState({ schemaVersion: 3, skills: [], events: [], checkins: [], plans: [], awards: {}, profile: {}, createdAt: '2026-01-01' }); return m.state.theme === 'ink' && m.changed === true; })());
ok('v3 迁移补 awards', (function () { var m = rules.migrateState({ schemaVersion: 2, skills: [], checkins: [] }); return m.state.awards && typeof m.state.awards === 'object' && !Array.isArray(m.state.awards); })());
ok('v3 迁移补 checkin 新字段', (function () { var m = rules.migrateState({ schemaVersion: 2, skills: [], checkins: [{ id: 'ck1', skillId: 'a', date: '2026-01-01' }] }); var c = m.state.checkins[0]; return c.content === '' && c.note === '' && c.goalId === '' && c.duration === 0; })());
ok('迁移不改已存在的 checkin 字段', (function () { var m = rules.migrateState({ schemaVersion: 3, skills: [], checkins: [{ id: 'ck1', skillId: 'a', date: '2026-01-01', content: '已有', note: '心得', duration: 30, goalId: 'g1' }] }); var c = m.state.checkins[0]; return c.content === '已有' && c.note === '心得' && c.duration === 30 && c.goalId === 'g1'; })());
ok('迁移补 badgeHistory', (function () { var m = rules.migrateState({ schemaVersion: 2, skills: [{ id: 'a', name: 'A', status: 'done', goals: [], prereqIds: [] }], checkins: [] }); return Array.isArray(m.state.skills[0].badgeHistory); })());
ok('迁移补 onboarded 且默认按已看过（不打扰老用户）', (function () { var m = rules.migrateState({ schemaVersion: 3, skills: [], checkins: [] }); return m.state.onboarded === true; })());
ok('迁移不改已存在的 onboarded=false', (function () { var m = rules.migrateState({ schemaVersion: 3, skills: [], checkins: [], onboarded: false }); return m.state.onboarded === false; })());

// ---- 容量测量 ----
var cap = rules.measureStorage({ a: '中文' });
ok('容量有 bytes', cap.bytes > 0);
ok('单 key 上限 1MB', cap.limit === 1048576);
ok('总量上限 10MB', cap.totalLimit === 10485760);
ok('小数据不预警', cap.warn === false);
ok('接近阈值预警', rules.measureStorage({ blob: 'x'.repeat(900000) }).warn === true);
ok('emoji 按 4 字节计', (function () { var e = rules.measureStorage({ e: '😀' }).bytes; var a = rules.measureStorage({ e: 'a' }).bytes; return e - a === 3; })());
ok('循环引用不抛异常', (function () { var o = {}; o.self = o; try { rules.measureStorage(o); return true; } catch (e) { return false; } })());

// ---- 文本清洗（超长/控制字符/emoji） ----
ok('超长截断到上限', rules.sanitizeText('a'.repeat(200), 60).length === 60);
ok('去控制字符', rules.sanitizeText('ab\u0000cd').indexOf('\u0000') < 0);
ok('空值兜底', rules.sanitizeText(null) === '');
ok('trim 生效', rules.sanitizeText('  hi  ') === 'hi');
ok('emoji 可被保留', rules.sanitizeText('学习 😀').indexOf('😀') >= 0);


// ---- 错误码文案：每个已知码都有人话，未知码带原码兜底 ----
ok('已知错误码有人话', rules.errorText('LOCKED').indexOf('前置') >= 0);
ok('每个错误码都有文案', Object.keys(rules.ERROR_TEXT).every(function (k) { return typeof rules.ERROR_TEXT[k] === 'string' && rules.ERROR_TEXT[k].length > 0; }));
ok('未知错误码带原码兜底', rules.errorText('WHATEVER').indexOf('WHATEVER') >= 0);
ok('空码返回空串', rules.errorText('') === '' && rules.errorText(null) === '');

console.log('\n=== 规则层测试: ' + pass + ' passed, ' + fail + ' failed ===');
process.exit(fail > 0 ? 1 : 0);
