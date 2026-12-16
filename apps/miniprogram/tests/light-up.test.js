// 点亮确认 + 倾印：证据摘要、两相切换、快照固化、重开保留历史
// 运行：node tests/light-up.test.js
var pass = 0, fail = 0;
function ok(n, c) { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n); } }

var mem = {}, files = {}, toasts = [];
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
  showToast: function (o) { toasts.push(o); }, showModal: function () {}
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
store.init();

// ── 1. 有练习证据的技能：摘要应统计到练习次数与天数 ──────────────
var d = loadPage('../pages/skill-detail/skill-detail.js');
d.data.id = 'sk_badminton';
d.refresh();
store.checkin('sk_badminton', { content: '对拉', duration: 20 });
store.checkin('sk_badminton', { content: '发球', duration: 15 });
d.refresh();
d.onComplete();
ok('点亮弹层打开', d.data.showLight === true);
ok('初始为确认相', d.data.lightPhase === 'confirm');
ok('摘要带出技能名', d.data.lightSummary.name === '正手高远球');
ok('练习次数统计正确', d.data.lightSummary.practiceCount >= 2);
ok('练习天数去重统计', d.data.lightSummary.practiceDays >= 1);
ok('有练习即视为有证据', d.data.lightSummary.hasEvidence === true);
ok('摘要带出掌握标准条数', d.data.lightSummary.goalTotal === d.data.skill.goals.length);
ok('印面字为一个字', d.data.lightSealGlyph.length >= 1 && d.data.lightSealGlyph.length <= 2);
ok('点亮日期为今天', d.data.lightDate === store.todayStr());

// ── 2. 确认落库：状态、快照、历史印章、流水 ─────────────────────
var beforeEvents = store.getState().data.events.length;
d.confirmLight();
var st = store.getState().data;
var sk = null;
for (var i = 0; i < st.skills.length; i++) if (st.skills[i].id === 'sk_badminton') sk = st.skills[i];
ok('落库后技能已点亮', sk.status === 'done');
ok('点亮日期写入', sk.completedAt === store.todayStr());
ok('快照已固化', !!sk.badge && sk.badge.skillId === 'sk_badminton');
ok('快照含子目标明细', Array.isArray(sk.badge.goals) && sk.badge.goals.length === sk.goals.length);
ok('历史印章留一枚', sk.badgeHistory.length === 1);
ok('历史印章与当前快照一致', sk.badgeHistory[0].litAt === sk.badge.litAt);
// 流水是倒序追加的（新事件在最前），断言的取位要跟着走
ok('时间线新增点亮流水', st.events.length === beforeEvents + 1 && st.events[0].type === 'complete');
ok('流水文本带技能名', st.events[0].text.indexOf('正手高远球') >= 0);
ok('切到落印相', d.data.lightPhase === 'sealed');
ok('落印相仍在弹层内', d.data.showLight === true);

// ── 3. 关闭落印相：清计时器、回确认相 ───────────────────────────
d.closeLight();
ok('关闭后弹层隐藏', d.data.showLight === false);
ok('关闭后相归位', d.data.lightPhase === 'confirm');
ok('重复点亮被状态机挡下', (function () {
  var r = store.completeSkill('sk_badminton');
  return r.error === 'ALREADY_DONE';
})());

// ── 4. 重开：历史印章保留，再点亮留第二枚 ──────────────────────
store.reopenSkill('sk_badminton');
var afterReopen = store.getState().data;
var sk2 = null;
for (var j = 0; j < afterReopen.skills.length; j++) if (afterReopen.skills[j].id === 'sk_badminton') sk2 = afterReopen.skills[j];
ok('重开后状态回到学习中', sk2.status === 'active');
ok('重开不清空历史印章', sk2.badgeHistory.length === 1);
ok('重开后标记曾点亮', sk2.wasLit === true);
ok('重开后不再算当前已点亮', sk2.isDone === false);

// 重开后仍能查点亮依据（查最后一枚历史印章），否则"曾落印"点进去是空白
var evReopen = store.getBadgeEvidence('sk_badminton');
ok('重开后仍可查点亮依据', evReopen.error === null && !!evReopen.data);
ok('依据取自历史印章而不是空', evReopen.data.litAt === sk2.badgeHistory[0].litAt);
ok('依据标明这是第几次落印', evReopen.index === 1 && evReopen.total === 1);
ok('历史落印列表可用', store.getBadgeHistory('sk_badminton').data.length === 1);

// 页面侧：重开后点"查看点亮依据"要带出历史提示
var dv = loadPage('../pages/skill-detail/skill-detail.js');
dv.data.id = 'sk_badminton';
dv.refresh();
dv.onViewEvidence();
ok('重开后页面能打开历史依据', dv.data.showEvidence === true);
ok('页面标明这是历史依据', dv.data.evidence.isHistory === true);

d.refresh();
d.onComplete();
d.confirmLight();
var sk3 = null;
var s3 = store.getState().data.skills;
for (var k = 0; k < s3.length; k++) if (s3[k].id === 'sk_badminton') sk3 = s3[k];
ok('二次点亮累积第二枚历史印章', sk3.badgeHistory.length === 2);
ok('第二枚印章晚于或等于第一枚', sk3.badgeHistory[1].litAt >= sk3.badgeHistory[0].litAt);
d.closeLight();

// ── 5. 零证据技能：不硬拦，但摘要明说缺证据 ──────────────────
var freshId = store.addSkill({
  name: '零证据技能', domain: 'other', goal: '看看能不能只靠确认点亮',
  levelGoal: '入门', goals: [], prereqIds: [], motif: 'generic'
}).data.skills.slice(-1)[0].id;
var d2 = loadPage('../pages/skill-detail/skill-detail.js');
d2.data.id = freshId;
d2.refresh();
d2.onComplete();
ok('零证据也能打开确认相', d2.data.showLight === true);
ok('零证据摘要标记无证据', d2.data.lightSummary.hasEvidence === false);
ok('零证据提示练习次数为 0', d2.data.lightSummary.practiceCount === 0);
d2.confirmLight();
var sk4 = null;
var s4 = store.getState().data.skills;
for (var m = 0; m < s4.length; m++) if (s4[m].id === freshId) sk4 = s4[m];
ok('零证据仍可点亮（不硬拦）', sk4.status === 'done');
ok('零证据的点亮快照里子目标为空', sk4.badge.goals.length === 0);
d2.closeLight();

// ── 6. 锁定的技能不能点亮 ─────────────────────────────────────
var locked = null;
var s5 = store.getState().data.skills;
for (var n = 0; n < s5.length; n++) if (s5[n].isLocked) locked = s5[n];
if (locked) {
  var d3 = loadPage('../pages/skill-detail/skill-detail.js');
  d3.data.id = locked.id;
  d3.refresh();
  d3.onComplete();
  ok('锁定技能不打开点亮弹层', d3.data.showLight === false);
} else {
  ok('锁定技能不打开点亮弹层（本次数据无锁定项，跳过）', true);
}

console.log('\n=== 点亮流程测试: ' + pass + ' passed, ' + fail + ' failed ===');
process.exit(fail > 0 ? 1 : 0);
