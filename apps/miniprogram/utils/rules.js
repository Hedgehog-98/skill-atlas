// 数据层规则（纯函数，无 wx 依赖，可单测）
// 职责：显式状态机、依赖图无环、徽章证据链、schema 迁移、容量测量、文本清洗。

// v3：练习记录升级（content/duration/note/goalId）、成就印落库 earnedAt、
// 技能印保留历史（badgeHistory）、导出计数 exportCount。迁移负责补全旧数据，round-trip 不再产生变更。
// v4（2026-12-17，FR-21/22/23 · v1.1 数据地基）：
//   · 记录级 updatedAt（ISO 时间串，毫秒）/ deletedAt（'' = 未删；非空 = 软删除）
//   · state.rev（每次成功写入 +1）、state.deviceId（设备标识，随机串不含 PII）
var SCHEMA_VERSION = 4;
var SINGLE_KEY_LIMIT = 1048576;   // 1MB，微信官方单 key 上限
var TOTAL_LIMIT = 10485760;        // 10MB，微信官方总上限
var WARN_RATIO = 0.8;

var STATES = { active: 'active', done: 'done', locked: 'locked' };

// 集中式状态机：键为当前状态，值为「动作→目标状态」
var TRANSITIONS = {
  active: { complete: 'done' },
  done: { reopen: 'active' },
  locked: {}
};

function safeArray(v) { return Array.isArray(v) ? v : []; }

function findById(list, id) {
  var l = safeArray(list);
  for (var i = 0; i < l.length; i++) {
    var r = l[i];
    if (r && r.id === id && !r.deletedAt) return r;
  }
  return null;
}

function todayStr() {
  var d = new Date();
  var m = (d.getMonth() + 1) < 10 ? '0' + (d.getMonth() + 1) : '' + (d.getMonth() + 1);
  var day = d.getDate() < 10 ? '0' + d.getDate() : '' + d.getDate();
  return d.getFullYear() + '-' + m + '-' + day;
}

function padNum(n, w) {
  var s = '' + n;
  while (s.length < w) s = '0' + s;
  return s;
}

// ISO 时间串（本地时区，精确到毫秒）：2026-12-17T15:45:00.123+08:00
// FR-21 时间口径：记录级 updatedAt / deletedAt 与 FR-23 的 exportedAt 统一用它。
// 与业务日期 date（YYYY-MM-DD）分工，不混用。
function isoNow(ms) {
  var d = (typeof ms === 'number' && isFinite(ms)) ? new Date(ms) : new Date();
  var off = -d.getTimezoneOffset();
  var sign = off >= 0 ? '+' : '-';
  var abs = Math.abs(off);
  return d.getFullYear() + '-' + padNum(d.getMonth() + 1, 2) + '-' + padNum(d.getDate(), 2) +
    'T' + padNum(d.getHours(), 2) + ':' + padNum(d.getMinutes(), 2) + ':' + padNum(d.getSeconds(), 2) + '.' + padNum(d.getMilliseconds(), 3) +
    sign + padNum(Math.floor(abs / 60), 2) + ':' + padNum(abs % 60, 2);
}

// 设备标识：随机串，不含任何用户身份信息（openid / 手机号 / 机型一律不进）
function genDeviceId() {
  return 'dev_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// 视图状态：done > locked（前置未完成）> active。todo 归一为 active。
function viewState(skill, allSkills) {
  if (!skill || typeof skill !== 'object') return STATES.locked;
  var status = skill.status;
  if (status === 'done') return STATES.done;
  var pre = safeArray(skill.prereqIds);
  for (var i = 0; i < pre.length; i++) {
    var p = findById(allSkills, pre[i]);
    if (!p || p.status !== 'done') return STATES.locked;
  }
  return STATES.active;
}

// 集中式转换守卫：返回 { ok, code, to }，错误码稳定可断言。
function guardTransition(skill, action, allSkills) {
  if (!skill || typeof skill !== 'object') return { ok: false, code: 'NOT_FOUND', to: null };
  var cur = viewState(skill, allSkills);
  var table = TRANSITIONS[cur] || {};
  if (table[action]) return { ok: true, code: 'OK', to: table[action] };
  var code = 'INVALID_ACTION';
  if (action === 'complete') code = cur === STATES.done ? 'ALREADY_DONE' : (cur === STATES.locked ? 'LOCKED' : code);
  else if (action === 'reopen') code = 'NOT_DONE';
  return { ok: false, code: code, to: null };
}

// 依赖图环检测：DFS 三色标记，返回闭环路径 [a,b,c,a]；无环返回 null。
function detectCycle(skills) {
  var list = safeArray(skills);
  var colors = {}; // 0=未访问 1=在栈 2=完成
  var stack = [];
  var found = null;
  function dfs(id) {
    colors[id] = 1;
    stack.push(id);
    var node = findById(list, id);
    var pre = safeArray(node && node.prereqIds);
    for (var i = 0; i < pre.length && !found; i++) {
      var p = pre[i];
      if (colors[p] === 1) {
        var idx = stack.indexOf(p);
        found = stack.slice(idx >= 0 ? idx : 0);
        found.push(p);
        return;
      }
      if (!colors[p] && findById(list, p)) dfs(p);
    }
    stack.pop();
    colors[id] = 2;
  }
  for (var j = 0; j < list.length && !found; j++) {
    var id = list[j] && list[j].id;
    if (id && !colors[id]) dfs(id);
  }
  return found;
}

// 预演：若把 id 的前置改成 prereqIds，是否成环。
function wouldCreateCycle(skills, id, prereqIds) {
  var list = safeArray(skills);
  var virtual = [];
  for (var i = 0; i < list.length; i++) {
    var s = list[i];
    if (s && s.id === id) {
      var copy = {};
      for (var k in s) if (Object.prototype.hasOwnProperty.call(s, k)) copy[k] = s[k];
      copy.prereqIds = safeArray(prereqIds);
      virtual.push(copy);
    } else virtual.push(s);
  }
  if (!findById(virtual, id)) virtual.push({ id: id, prereqIds: safeArray(prereqIds) });
  return detectCycle(virtual) !== null;
}

// 徽章证据链：点亮瞬间固化子目标快照、前置完成情况、时间戳、动机备注。
function buildBadgeEvidence(skill, allSkills, litAt) {
  // FR-21：已软删的子目标不进证据快照
  var gs = aliveList(skill && skill.goals);
  var goals = [];
  for (var i = 0; i < gs.length; i++) {
    var g = gs[i] || {};
    goals.push({ id: g.id || '', text: typeof g.text === 'string' ? g.text : '', done: !!g.done });
  }
  var pre = safeArray(skill && skill.prereqIds);
  var prerequisites = [];
  for (var j = 0; j < pre.length; j++) {
    var p = findById(allSkills, pre[j]);
    prerequisites.push({
      id: pre[j],
      name: p ? (p.name || '') : '',
      status: p ? p.status : 'missing'
    });
  }
  return {
    version: 1,
    skillId: skill && skill.id ? skill.id : '',
    skillName: skill && typeof skill.name === 'string' ? skill.name : '',
    litAt: litAt || todayStr(),
    whyLearn: skill && typeof skill.whyLearn === 'string' ? skill.whyLearn : '',
    goals: goals,
    prerequisites: prerequisites,
    note: '点亮瞬间的子目标与前置完成快照，用于追溯点亮依据'
  };
}

// schema 迁移：把任意旧结构归一为当前版本，记录变更项；已是最新版且字段齐全则不产生变更。
function migrateState(raw) {
  var changes = [];
  var state = (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
  if (!state.schemaVersion) { state.schemaVersion = SCHEMA_VERSION; changes.push('补 schemaVersion'); }
  else if (typeof state.schemaVersion === 'number' && state.schemaVersion < SCHEMA_VERSION) {
    changes.push('schemaVersion ' + state.schemaVersion + ' → ' + SCHEMA_VERSION);
    state.schemaVersion = SCHEMA_VERSION;
  }
  if (!Array.isArray(state.skills)) { state.skills = []; changes.push('补 skills'); }
  if (!Array.isArray(state.events)) { state.events = []; changes.push('补 events'); }
  if (!Array.isArray(state.checkins)) { state.checkins = []; changes.push('补 checkins'); }
  if (!Array.isArray(state.plans)) { state.plans = []; changes.push('补 plans'); }
  // awards：成就印的获得时间 { [achievementId]: 'YYYY-MM-DD' }。
  // 实时达成即写一次，之后即使条件不再满足（如断签）也保留——历史印章不可抹除。
  if (!state.awards || typeof state.awards !== 'object' || Array.isArray(state.awards)) {
    state.awards = {}; changes.push('补 awards');
  }
  if (!state.profile || typeof state.profile !== 'object') { state.profile = { name: '学习者', title: '' }; changes.push('补 profile'); }
  if (typeof state.createdAt !== 'string') { state.createdAt = todayStr(); changes.push('补 createdAt'); }
  if (typeof state.theme !== 'string' || !state.theme) { state.theme = 'ink'; changes.push('补 theme'); }
  // onboarded：首次引导是否看过。缺字段时按「已看过」补——老用户突然被引导
  // 拦一次，比新用户少看一次引导更烦。只在新装（无数据）时才主动给 false。
  if (typeof state.onboarded !== 'boolean') { state.onboarded = true; changes.push('补 onboarded'); }
  // exportCount：导出备份次数（M3「备份意识」指标的唯一计数来源）。缺字段补 0。
  if (typeof state.exportCount !== 'number' || !isFinite(state.exportCount) || state.exportCount < 0) {
    state.exportCount = 0; changes.push('补 exportCount');
  }
  // ---- v4：状态级 rev / deviceId（FR-22）与记录级 updatedAt / deletedAt（FR-21）----
  // 迁移统一用同一个时间戳：同一次迁移出来的旧记录 updatedAt 相同，这是预期行为
  // （它们确实「同一刻被迁移」），不代表修改先后。
  var MIGRATE_AT = isoNow();
  if (typeof state.rev !== 'number' || !isFinite(state.rev) || state.rev < 0) {
    state.rev = 0; changes.push('补 rev');
  } else {
    state.rev = Math.floor(state.rev);
  }
  if (typeof state.deviceId !== 'string' || !state.deviceId) {
    state.deviceId = genDeviceId(); changes.push('补 deviceId');
  }

  // 练习记录升级：旧 checkin 只有 id/skillId/date，补齐四个业务字段。
  for (var ci = 0; ci < state.checkins.length; ci++) {
    var ck = state.checkins[ci];
    if (!ck || typeof ck !== 'object') { state.checkins[ci] = null; changes.push('修复打卡#' + ci); continue; }
    if (typeof ck.content !== 'string') { ck.content = ''; changes.push('补打卡 content'); }
    if (typeof ck.note !== 'string') { ck.note = ''; changes.push('补打卡 note'); }
    if (typeof ck.goalId !== 'string') { ck.goalId = ''; changes.push('补打卡 goalId'); }
    if (typeof ck.duration !== 'number' || ck.duration < 0) { ck.duration = 0; changes.push('补打卡 duration'); }
    if (typeof ck.updatedAt !== 'string' || !ck.updatedAt) { ck.updatedAt = MIGRATE_AT; changes.push('补打卡 updatedAt'); }
    if (typeof ck.deletedAt !== 'string') { ck.deletedAt = ''; changes.push('补打卡 deletedAt'); }
  }

  // 计划：补 updatedAt / deletedAt（FR-21）
  for (var pi = 0; pi < state.plans.length; pi++) {
    var pl = state.plans[pi];
    if (!pl || typeof pl !== 'object') { state.plans[pi] = null; changes.push('修复计划#' + pi); continue; }
    if (typeof pl.updatedAt !== 'string' || !pl.updatedAt) { pl.updatedAt = MIGRATE_AT; changes.push('补计划 updatedAt'); }
    if (typeof pl.deletedAt !== 'string') { pl.deletedAt = ''; changes.push('补计划 deletedAt'); }
  }

  for (var i = 0; i < state.skills.length; i++) {
    var s = state.skills[i];
    if (!s || typeof s !== 'object') { state.skills[i] = { id: 'invalid_' + i, name: '无效数据', status: 'active', prereqIds: [], goals: [] }; changes.push('修复技能#' + i); continue; }
    if (!s.id) { s.id = 'migrated_' + i; changes.push('补技能 id'); }
    if (typeof s.name !== 'string') { s.name = '未命名技能'; changes.push('补技能 name'); }
    if (!s.status) { s.status = 'active'; changes.push('补技能 status'); }
    if (!Array.isArray(s.prereqIds)) { s.prereqIds = []; changes.push('补 prereqIds'); }
    if (!Array.isArray(s.goals)) { s.goals = []; changes.push('补 goals'); }
    if (typeof s.whyLearn !== 'string') { s.whyLearn = ''; changes.push('补 whyLearn'); }
    if (typeof s.motif !== 'string') { s.motif = ''; changes.push('补 motif'); }
    // 别名与常用库来源：只给新字段缺省的技能补空，不改变已有值
    if (!Array.isArray(s.aliases)) { s.aliases = []; changes.push('补 aliases'); }
    if (typeof s.commonId !== 'string') { s.commonId = ''; changes.push('补 commonId'); }
    if (typeof s.updatedAt !== 'string' || !s.updatedAt) { s.updatedAt = MIGRATE_AT; changes.push('补技能 updatedAt'); }
    if (typeof s.deletedAt !== 'string') { s.deletedAt = ''; changes.push('补技能 deletedAt'); }
    if (!('badge' in s)) {
      s.badge = s.status === 'done' ? buildBadgeEvidence(s, state.skills, s.completedAt || state.createdAt) : null;
      changes.push('补 badge');
    }
    // badgeHistory：历次点亮的印章快照。重开不清历史，再次点亮追加一枚。
    // 旧数据若当前是 done 且已有 badge，把这一枚作为第一条历史补进去。
    if (!Array.isArray(s.badgeHistory)) {
      s.badgeHistory = (s.status === 'done' && s.badge) ? [s.badge] : [];
      changes.push('补 badgeHistory');
    }
    for (var j = 0; j < s.goals.length; j++) {
      var g = s.goals[j];
      if (!g || typeof g !== 'object') { s.goals[j] = { id: 'g_' + i + '_' + j, text: '', done: false }; changes.push('修复子目标'); continue; }
      if (!g.id) g.id = 'g_' + i + '_' + j;
      if (typeof g.text !== 'string') g.text = '';
      g.done = !!g.done;
      if (typeof g.updatedAt !== 'string' || !g.updatedAt) { g.updatedAt = MIGRATE_AT; changes.push('补子目标 updatedAt'); }
      if (typeof g.deletedAt !== 'string') { g.deletedAt = ''; changes.push('补子目标 deletedAt'); }
    }
  }
  return { state: state, version: SCHEMA_VERSION, changes: changes, changed: changes.length > 0 };
}

// M2「活跃周数」：近 30 天内有至少一条练习记录的周数（按自然周，周一为一周起点）。
// 口径在 PRD 2.3 定义：只算近 30 天窗口内、出现过的自然周，不要求周周连续。
function activeWeeks(checkins, today) {
  var list = safeArray(checkins);
  var end = (typeof today === 'string' && today) ? today : todayStr();
  var ep = end.split('-');
  var endMs = new Date(+ep[0], +ep[1] - 1, +ep[2]).getTime();
  if (isNaN(endMs)) return 0;
  var windowStartMs = endMs - 29 * 86400000;
  var weeks = {};
  for (var i = 0; i < list.length; i++) {
    var d = list[i] && list[i].date;
    if (typeof d !== 'string' || !d) continue;
    var p = d.split('-');
    if (p.length !== 3) continue;
    var ms = new Date(+p[0], +p[1] - 1, +p[2]).getTime();
    if (isNaN(ms) || ms > endMs || ms < windowStartMs) continue;
    // 周一为一周起点：getDay() 周日=0、周一=1…周六=6
    var day = new Date(ms).getDay();
    var offset = day === 0 ? -6 : 1 - day;
    var monday = new Date(ms + offset * 86400000);
    var key = monday.getFullYear() + '-' + (monday.getMonth() + 1) + '-' + monday.getDate();
    weeks[key] = 1;
  }
  return Object.keys(weeks).length;
}

// UTF-8 字节数（不依赖 Buffer，小程序环境可用）
function utf8Bytes(str) {
  var n = 0;
  for (var i = 0; i < str.length; i++) {
    var c = str.charCodeAt(i);
    if (c < 0x80) n += 1;
    else if (c < 0x800) n += 2;
    else if (c >= 0xD800 && c <= 0xDBFF && i + 1 < str.length) {
      var next = str.charCodeAt(i + 1);
      if (next >= 0xDC00 && next <= 0xDFFF) { n += 4; i++; }
      else n += 3;
    } else n += 3;
  }
  return n;
}

function measureStorage(state) {
  var text = '';
  try { text = JSON.stringify(state === undefined || state === null ? null : state); } catch (e) { text = ''; }
  var bytes = utf8Bytes(text);
  return {
    bytes: bytes,
    limit: SINGLE_KEY_LIMIT,
    totalLimit: TOTAL_LIMIT,
    warn: bytes >= SINGLE_KEY_LIMIT * WARN_RATIO,
    overLimit: bytes > SINGLE_KEY_LIMIT
  };
}

function sanitizeText(s, maxLen) {
  if (typeof s !== 'string') return '';
  var limit = (typeof maxLen === 'number' && maxLen > 0) ? maxLen : 60;
  var out = s.replace(/[\u0000-\u001F\u007F]/g, '').trim();
  return out.length > limit ? out.slice(0, limit) : out;
}

// 错误码 → 人话。所有页面共用一份，避免同一个错误在不同页显示不同措辞
var ERROR_TEXT = {
  NOT_FOUND: '技能不存在，可能已被删除',
  NOT_FOUND_OR_FORBIDDEN: '找不到这条记录',
  LOCKED: '前置技能还没完成',
  ALREADY_DONE: '已经点亮了，不用再来一次',
  NOT_DONE: '还没点亮，无法重开',
  CYCLE_DETECTED: '前置关系不能形成循环',
  INVALID_PREREQ: '关联的技能不存在',
  INVALID_PAYLOAD: '请把必填项填上',
  INVALID_JSON: '这段内容不是有效的备份',
  INVALID_FORMAT: '备份格式不对，缺少必要字段',
  NO_EVIDENCE: '这次点亮没有留下依据',
  CLIENT_EXCEPTION: '本机存储写入失败，可能是空间不足',
  INVALID_ACTION: '这个操作在当前状态下不适用'
};

function errorText(code) {
  if (!code) return '';
  return ERROR_TEXT[code] || ('操作失败（' + code + '）');
}

// 软删除过滤（FR-21 R6）：deletedAt 非空的记录视同不存在。
// 所有读取路径（列表、搜索、统计、视图派生、徽章/成就计算）统一走这里，避免「删了还出现」。
function isAlive(rec) {
  return !!rec && typeof rec === 'object' && !rec.deletedAt;
}

// 从数组中过滤掉软删记录（不改原数组，返回新数组）
function aliveList(list) {
  var arr = safeArray(list);
  var out = [];
  for (var i = 0; i < arr.length; i++) if (isAlive(arr[i])) out.push(arr[i]);
  return out;
}

// 给一条记录打「已修改」标记：刷新 updatedAt，保留 deletedAt
function touch(rec, at) {
  if (!rec || typeof rec !== 'object') return rec;
  rec.updatedAt = at || isoNow();
  if (typeof rec.deletedAt !== 'string') rec.deletedAt = '';
  return rec;
}

// 给一条记录打「已删除」标记：deletedAt = 现在，同时刷新 updatedAt
function softDelete(rec, at) {
  if (!rec || typeof rec !== 'object') return rec;
  var t = at || isoNow();
  rec.deletedAt = t;
  rec.updatedAt = t;
  return rec;
}

module.exports = {
  SCHEMA_VERSION: SCHEMA_VERSION,
  ERROR_TEXT: ERROR_TEXT,
  errorText: errorText,
  SINGLE_KEY_LIMIT: SINGLE_KEY_LIMIT,
  TOTAL_LIMIT: TOTAL_LIMIT,
  STATES: STATES,
  TRANSITIONS: TRANSITIONS,
  viewState: viewState,
  guardTransition: guardTransition,
  detectCycle: detectCycle,
  wouldCreateCycle: wouldCreateCycle,
  buildBadgeEvidence: buildBadgeEvidence,
  migrateState: migrateState,
  activeWeeks: activeWeeks,
  measureStorage: measureStorage,
  sanitizeText: sanitizeText,
  isoNow: isoNow,
  genDeviceId: genDeviceId,
  isAlive: isAlive,
  aliveList: aliveList,
  touch: touch,
  softDelete: softDelete
};
