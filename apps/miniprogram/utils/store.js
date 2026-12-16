// 技能图谱 · 本地数据层
// 所有方法返回 { data, error }，不 reject，便于页面统一处理。
// 规则层（状态机/环检测/证据/迁移/容量）为纯函数，见 utils/rules.js。

var rules = require('./rules.js');
var concepts = require('./concepts.js');
var SCHEMA_VERSION = rules.SCHEMA_VERSION;
var STORAGE_KEY = 'skill_atlas_state_v1';

// 领域聚合分组（8 组）：前端/后端归入「编程开发」，其余一对一。
// 9 个 domain id 一个不改，只加 group 字段做展示聚合——改 id 会迁移所有用户数据、打断旧备份。
var GROUPS = [
  { id: 'dev', name: '编程开发', color: '#52697A' },
  { id: 'design', name: '设计', color: '#9C6249' },
  { id: 'language', name: '语言', color: '#5E7357' },
  { id: 'softskill', name: '软技能', color: '#8A743D' },
  { id: 'life', name: '生活', color: '#A0522D' },
  { id: 'sports', name: '运动', color: '#3F6E6B' },
  { id: 'art', name: '艺术', color: '#8A5A6B' },
  { id: 'other', name: '其他', color: '#7B7669' }
];

// 领域配置（含主题色，用于图谱着色）。group 指向 GROUPS。
var DOMAINS = [
  { id: 'frontend', name: '前端开发', color: '#52697A', icon: '🎨', group: 'dev' },
  { id: 'backend', name: '后端开发', color: '#6B6252', icon: '⚙️', group: 'dev' },
  { id: 'design', name: '设计', color: '#9C6249', icon: '✏️', group: 'design' },
  { id: 'language', name: '语言', color: '#5E7357', icon: '🌍', group: 'language' },
  { id: 'softskill', name: '软技能', color: '#8A743D', icon: '💡', group: 'softskill' },
  { id: 'life', name: '生活', color: '#A0522D', icon: '🏠', group: 'life' },
  { id: 'sports', name: '运动', color: '#3F6E6B', icon: '🏃', group: 'sports' },
  { id: 'art', name: '艺术', color: '#8A5A6B', icon: '🎭', group: 'art' },
  { id: 'other', name: '其他', color: '#7B7669', icon: '✨', group: 'other' }
];

function groupOfDomain(domainId) {
  for (var i = 0; i < DOMAINS.length; i++) if (DOMAINS[i].id === domainId) return DOMAINS[i].group;
  return 'other';
}

// 等级体系：按累计经验划分
var LEVELS = [
  { min: 0, name: '初学者', icon: '🌱' },
  { min: 100, name: '见习者', icon: '🌿' },
  { min: 300, name: '实践者', icon: '🌳' },
  { min: 600, name: '进阶者', icon: '🔥' },
  { min: 1000, name: '精通者', icon: '⚡' },
  { min: 1600, name: '大师', icon: '👑' }
];

// 成就印定义（规则在数据层计算 earned，首次达成写入 state.awards[].earnedAt）。
// 两个正交维度，别混：tier = 稀有度（多难得），category = 印类别（哪一类成就）。
// 类别取值见 concepts.ACH_CATEGORIES：light 点亮 / depth 精进 / persist 坚持 / start 起步。
var ACHIEVEMENTS = [
  { id: 'first_light', name: '初次点亮', icon: '🌟', tier: '青铜', category: 'start', desc: '完成第一个技能', rule: 'doneSkills >= 1' },
  { id: 'five_skills', name: '小有成就', icon: '🏅', tier: '白银', category: 'light', desc: '完成 5 个技能', rule: 'doneSkills >= 5' },
  { id: 'ten_skills', name: '技能达人', icon: '🏆', tier: '黄金', category: 'light', desc: '完成 10 个技能', rule: 'doneSkills >= 10' },
  { id: 'all_round', name: '全面开花', icon: '🌈', tier: '黄金', category: 'light', desc: '点亮 3 个不同领域', rule: 'domainLitCount >= 3' },
  { id: 'streak_7', name: '七日不辍', icon: '🔥', tier: '白银', category: 'persist', desc: '连续打卡 7 天', rule: 'streak >= 7' },
  { id: 'checkin_50', name: '持之以恒', icon: '💪', tier: '黄金', category: 'persist', desc: '累计打卡 50 次', rule: 'totalCheckins >= 50' },
  { id: 'goal_master', name: '目标大师', icon: '🎯', tier: '钻石', category: 'depth', desc: '完成 30 个子目标', rule: 'doneGoals >= 30' },
  { id: 'planner', name: '谋定后动', icon: '📋', tier: '青铜', category: 'depth', desc: '制定 3 个学习计划', rule: 'totalPlans >= 3' }
];

function uid(prefix) {
  return (prefix || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function todayStr() {
  return formatDate(new Date());
}

function formatDate(d) {
  var y = d.getFullYear();
  var m = (d.getMonth() + 1) < 10 ? '0' + (d.getMonth() + 1) : '' + (d.getMonth() + 1);
  var day = d.getDate() < 10 ? '0' + d.getDate() : '' + d.getDate();
  return y + '-' + m + '-' + day;
}

function addDays(dateStr, n) {
  var parts = dateStr.split('-');
  var d = new Date(parts[0], parts[1] - 1, parts[2]);
  d.setDate(d.getDate() + n);
  return formatDate(d);
}

function daysBetween(a, b) {
  var pa = a.split('-'), pb = b.split('-');
  var da = new Date(pa[0], pa[1] - 1, pa[2]);
  var db = new Date(pb[0], pb[1] - 1, pb[2]);
  return Math.round((db - da) / 86400000);
}

// ---- 文件系统镜像 ----
// 为什么需要：wx.setStorageSync 的数据会被「微信 设置→通用→存储空间 清理缓存」清掉，
// 而 wx.env.USER_DATA_PATH 下的文件不会。用户最常见的"清理缓存"实际是静默删库。
// 所以每次写入同时落一份文件，Storage 读空时从文件恢复，用户无感。
// 边界要说清：救得了清缓存，救不了删小程序 / 换手机 / 卸载微信 —— 那种只能靠导出 JSON。
var MIRROR_FILE = 'state-mirror.json';
var mirrorAvailable = null; // 三态：null 未探测 / true 可用 / false 不可用（测试环境无文件系统）

function mirrorPath() {
  try {
    if (typeof wx === 'undefined' || !wx.env || !wx.env.USER_DATA_PATH) return '';
    return wx.env.USER_DATA_PATH + '/' + MIRROR_FILE;
  } catch (e) {
    return '';
  }
}

function fsReady() {
  if (mirrorAvailable !== null) return mirrorAvailable;
  mirrorAvailable = false;
  try {
    mirrorAvailable = !!(typeof wx !== 'undefined' && wx.getFileSystemManager && mirrorPath());
  } catch (e) {
    mirrorAvailable = false;
  }
  return mirrorAvailable;
}

function writeMirror(state) {
  if (!fsReady()) return;
  try {
    wx.getFileSystemManager().writeFileSync(mirrorPath(), JSON.stringify(state), 'utf8');
  } catch (e) {
    // 镜像失败不能影响主流程：Storage 写成功就算成功
  }
}

// 返回解析后的 state 或 null。文件不存在、内容损坏都当没有。
function readMirror() {
  if (!fsReady()) return null;
  try {
    var text = wx.getFileSystemManager().readFileSync(mirrorPath(), 'utf8');
    if (typeof text !== 'string' || !text) return null;
    var obj = JSON.parse(text);
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return null;
    return obj;
  } catch (e) {
    return null;
  }
}

// 成就首次达成写 earnedAt；已落库的不改（断签/倒退也不抹除历史印章）。
// 返回是否有新增——供只读路径判断是否需要补写一次。
function syncAwards(state, stats) {
  if (!state.awards || typeof state.awards !== 'object' || Array.isArray(state.awards)) state.awards = {};
  var added = false;
  for (var k = 0; k < ACHIEVEMENTS.length; k++) {
    var a = ACHIEVEMENTS[k];
    if (state.awards[a.id]) continue; // 已获得，历史不抹除
    var ok = false;
    try { ok = evalRule(a.rule, stats); } catch (e) { ok = false; }
    if (ok) { state.awards[a.id] = todayStr(); added = true; }
  }
  return added;
}

function readState() {
  var raw = null;
  var fromMirror = false;
  try { raw = wx.getStorageSync(STORAGE_KEY); } catch (e) { raw = null; }
  // 容错：被截断或被写成字符串的缓存，尝试解析；仍非法则视为无缓存
  if (typeof raw === 'string') {
    try { raw = JSON.parse(raw); } catch (e) { raw = null; }
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    // Storage 空了（多半是被清缓存）：试着从文件镜像恢复，并回填 Storage
    raw = readMirror();
    fromMirror = !!raw;
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  var migrated = rules.migrateState(raw);
  // 迁移产生变更、或刚从镜像恢复，都写回，保证后续读取一致
  if (migrated.changed || fromMirror) {
    try { wx.setStorageSync(STORAGE_KEY, migrated.state); } catch (e) {}
  }
  // 老版本升级上来的用户只有 Storage、没有镜像：读成功时补写一次，
  // 否则"兜底已开启"这句话要等到用户下次写操作才成立——那就等于没开。
  if (!fromMirror && !hasMirror()) writeMirror(migrated.state);
  return migrated.state;
}

function writeState(state) {
  // 所有写路径统一固化成就：达成即记 earnedAt，之后断签也不抹除。
  // 放在写盘前一步，保证 awards 和触发它的练习/点亮在同一次写入里落盘。
  syncAwards(state, computeStats(state));
  try {
    wx.setStorageSync(STORAGE_KEY, state);
  } catch (e) {
    return { data: null, error: 'CLIENT_EXCEPTION' };
  }
  // Storage 成功后再落镜像：两条腿都写，少一条就是单点故障
  writeMirror(state);
  return { data: state, error: null };
}

// 是否有镜像可用：给「我的」页展示"上次自动恢复过吗"这类诚实提示留的钩子
function hasMirror() {
  if (!fsReady()) return false;
  try {
    wx.getFileSystemManager().accessSync(mirrorPath());
    return true;
  } catch (e) {
    return false;
  }
}

function buildSeed() {
  var t = todayStr();
  var skills = [
    {
      id: 'sk_html', name: 'HTML 语义化', icon: '🏗️', domain: 'frontend', levelGoal: '入门',
      goal: '掌握常用语义标签，能独立搭建页面结构', prereqIds: [], goals: [
        { id: 'g1', text: '熟悉 HTML5 常用标签', done: true },
        { id: 'g2', text: '理解语义化与 SEO', done: true },
        { id: 'g3', text: '完成一个静态页面', done: true }
      ], status: 'done', createdAt: addDays(t, -30), completedAt: addDays(t, -20), color: '#52697A'
    },
    {
      id: 'sk_css', name: 'CSS 布局', icon: '🎨', domain: 'frontend', levelGoal: '进阶',
      goal: '熟练使用 Flex 与 Grid 完成响应式布局', prereqIds: ['sk_html'], goals: [
        { id: 'g1', text: '掌握 Flexbox', done: true },
        { id: 'g2', text: '掌握 Grid 布局', done: false },
        { id: 'g3', text: '响应式适配实战', done: false }
      ], status: 'active', createdAt: addDays(t, -18), completedAt: '', color: '#52697A'
    },
    {
      id: 'sk_js', name: 'JavaScript 核心', icon: '🟨', domain: 'frontend', levelGoal: '进阶',
      goal: '理解作用域、异步与 DOM，能写交互逻辑', prereqIds: ['sk_css'], goals: [
        { id: 'g1', text: '变量与作用域', done: false },
        { id: 'g2', text: '异步与 Promise', done: false },
        { id: 'g3', text: 'DOM 事件实战', done: false }
      ], status: 'todo', createdAt: addDays(t, -10), completedAt: '', color: '#52697A'
    },
    {
      id: 'sk_vue', name: 'Vue 3 组合式 API', icon: '🟢', domain: 'frontend', levelGoal: '精通',
      goal: '能用 Composition API 开发组件与状态管理', prereqIds: ['sk_js'], goals: [
        { id: 'g1', text: 'ref 与 reactive', done: false },
        { id: 'g2', text: 'computed 与 watch', done: false }
      ], status: 'todo', createdAt: addDays(t, -5), completedAt: '', color: '#52697A'
    },
    {
      id: 'sk_git', name: 'Git 协作', icon: '🌳', domain: 'softskill', levelGoal: '入门',
      goal: '掌握分支管理与团队协作流程', prereqIds: [], goals: [
        { id: 'g1', text: '常用命令', done: true },
        { id: 'g2', text: '分支策略', done: true }
      ], status: 'done', createdAt: addDays(t, -28), completedAt: addDays(t, -12), color: '#8A743D'
    },
    {
      id: 'sk_english', name: '技术英语阅读', icon: '📖', domain: 'language', levelGoal: '进阶',
      goal: '能流畅阅读英文技术文档', prereqIds: [], goals: [
        { id: 'g1', text: '每日精读一篇文档', done: false }
      ], status: 'active', createdAt: addDays(t, -7), completedAt: '', color: '#5E7357'
    },
    {
      id: 'sk_cook', name: '家常烹饪', icon: '🍳', domain: 'life', levelGoal: '入门',
      goal: '掌握几道家常菜，能独立安排一周晚餐', prereqIds: [], goals: [
        { id: 'g1', text: '学会三道家常菜', done: true },
        { id: 'g2', text: '独立完成一餐', done: false }
      ], status: 'active', createdAt: addDays(t, -6), completedAt: '', color: '#A0522D'
    },
    {
      id: 'sk_run', name: '规律跑步', icon: '🏃', domain: 'sports', levelGoal: '入门',
      goal: '养成规律运动习惯，能连续完成 5 公里', prereqIds: [], goals: [
        { id: 'g1', text: '每周跑步三次', done: false },
        { id: 'g2', text: '完成一次 5 公里', done: false }
      ], status: 'active', createdAt: addDays(t, -4), completedAt: '', color: '#3F6E6B'
    },
    {
      id: 'sk_sketch', name: '素描基础', icon: '🎭', domain: 'art', levelGoal: '入门',
      goal: '掌握线条与明暗，能完成一幅静物素描', prereqIds: [], goals: [
        { id: 'g1', text: '练习线条与构图', done: false },
        { id: 'g2', text: '完成一幅静物', done: false }
      ], status: 'active', createdAt: addDays(t, -2), completedAt: '', color: '#8A5A6B'
    },
    {
      id: 'sk_badminton', name: '正手高远球', icon: '🏸', domain: 'sports', levelGoal: '入门',
      goal: '把球稳定打到对方后场底线', prereqIds: [], goals: [
        { id: 'g1', text: '击球点在右肩前上方', done: true },
        { id: 'g2', text: '拍面触球瞬间正对', done: false },
        { id: 'g3', text: '连续对拉 20 拍不失误', done: false }
      ], status: 'active', createdAt: addDays(t, -16), completedAt: '', color: '#3F6E6B'
    },
    {
      id: 'sk_pingpong', name: '搓球', icon: '🏓', domain: 'sports', levelGoal: '入门',
      goal: '能控制搓球落点与旋转，接住对方下旋', prereqIds: [], goals: [
        { id: 'g1', text: '拍面后仰约 45 度', done: true },
        { id: 'g2', text: '触球中下部向前下方摩擦', done: false }
      ], status: 'active', createdAt: addDays(t, -12), completedAt: '', color: '#3F6E6B'
    },
    {
      id: 'sk_tennis', name: '发球上旋', icon: '🎾', domain: 'sports', levelGoal: '进阶',
      goal: '发出稳定上旋，二发不双误', prereqIds: [], goals: [
        { id: 'g1', text: '抛球稍偏左前上方', done: true },
        { id: 'g2', text: '刷球由下向上包住球', done: false },
        { id: 'g3', text: '连续 20 个二发进区', done: false }
      ], status: 'active', createdAt: addDays(t, -9), completedAt: '', color: '#3F6E6B'
    },
    {
      id: 'sk_soup', name: '老火例汤', icon: '🍲', domain: 'life', levelGoal: '入门',
      goal: '掌握煲汤火候与下料顺序，汤清不浑', prereqIds: [], goals: [
        { id: 'g1', text: '冷水下料，焯水去浮沫', done: true },
        { id: 'g2', text: '小火 2.5 小时不沸', done: false },
        { id: 'g3', text: '盐最后放，不早调', done: false }
      ], status: 'active', createdAt: addDays(t, -7), completedAt: '', color: '#A0522D'
    }
  ];
  var events = [
    { id: uid('ev'), skillId: 'sk_html', type: 'complete', text: '点亮徽章「HTML 语义化」', date: addDays(t, -20), time: '20:10' },
    { id: uid('ev'), skillId: 'sk_git', type: 'complete', text: '点亮徽章「Git 协作」', date: addDays(t, -12), time: '09:30' },
    { id: uid('ev'), skillId: 'sk_css', type: 'goal', text: '完成子目标：掌握 Flexbox', date: addDays(t, -3), time: '21:15' },
    { id: uid('ev'), skillId: 'sk_english', type: 'checkin', text: '打卡：精读 MDN 文档', date: addDays(t, -1), time: '08:00' }
  ];
  return {
    schemaVersion: SCHEMA_VERSION,
    profile: { name: '学习者', title: '持续精进，每天进步一点点' },
    skills: skills,
    events: events,
    checkins: [
      { id: uid('ck'), skillId: 'sk_css', date: addDays(t, -3) },
      { id: uid('ck'), skillId: 'sk_english', date: addDays(t, -1) },
      { id: uid('ck'), skillId: 'sk_badminton', date: addDays(t, -1) },
      { id: uid('ck'), skillId: 'sk_badminton', date: addDays(t, -3) },
      { id: uid('ck'), skillId: 'sk_badminton', date: addDays(t, -6) },
      { id: uid('ck'), skillId: 'sk_badminton', date: addDays(t, -8) },
      { id: uid('ck'), skillId: 'sk_badminton', date: addDays(t, -12) },
      { id: uid('ck'), skillId: 'sk_badminton', date: addDays(t, -15) },
      { id: uid('ck'), skillId: 'sk_soup', date: addDays(t, -2) },
      { id: uid('ck'), skillId: 'sk_soup', date: addDays(t, -9) },
      { id: uid('ck'), skillId: 'sk_tennis', date: addDays(t, -4) },
      { id: uid('ck'), skillId: 'sk_pingpong', date: addDays(t, -5) },
      { id: uid('ck'), skillId: 'sk_pingpong', date: addDays(t, -11) }
    ],
    plans: [
      { id: uid('pl'), skillId: 'sk_css', title: '完成 Grid 布局子目标', date: t, done: false },
      { id: uid('pl'), skillId: 'sk_js', title: '学习 JavaScript 作用域', date: addDays(t, 1), done: false }
    ],
    createdAt: t,
    // 新装默认没看过引导。buildSeed 只在"完全没有数据"时执行，
    // 所以这个字段天然等价于"这是第一次打开"。
    onboarded: false,
    // 导出备份次数（M3 备份意识指标的计数来源）。导出是本地行为，改完写盘 + 镜像同步。
    exportCount: 0
  };
}

function ensureState() {
  var state = readState();
  if (!state) {
    // 新种子也走一次迁移，统一补齐 badge/whyLearn/schemaVersion，避免新旧数据形态分叉
    state = rules.migrateState(buildSeed()).state;
    writeState(state);
  } else {
    // 旧数据升级后首次读取：把已达成的成就固化一次，之后断签也不丢。
    // 只在真的新增时写盘，避免每次读取都产生一次存储写入。
    if (syncAwards(state, computeStats(state))) writeState(state);
  }
  return state;
}

// 派生统计数据
function computeStats(state) {
  var skills = state.skills || [];
  var doneSkills = 0, activeSkills = 0, doneGoals = 0, totalGoals = 0, exp = 0;
  var domainSet = {};
  var i, j;
  for (i = 0; i < skills.length; i++) {
    var s = skills[i];
    var gs = s.goals || [];
    for (j = 0; j < gs.length; j++) {
      totalGoals++;
      if (gs[j].done) { doneGoals++; exp += 10; }
    }
    if (s.status === 'done') { doneSkills++; exp += 50; domainSet[s.domain] = 1; }
    else { activeSkills++; }
  }
  var checkins = state.checkins || [];
  exp += checkins.length * 5;

  // 连续打卡天数
  var dateSet = {};
  for (i = 0; i < checkins.length; i++) dateSet[checkins[i].date] = 1;
  var streak = 0;
  var cursor = todayStr();
  if (!dateSet[cursor]) cursor = addDays(cursor, -1); // 今天没打卡则从昨天起算
  while (dateSet[cursor]) { streak++; cursor = addDays(cursor, -1); }

  var levelIndex = 0;
  for (i = 0; i < LEVELS.length; i++) { if (exp >= LEVELS[i].min) levelIndex = i; }
  var nextMin = levelIndex + 1 < LEVELS.length ? LEVELS[levelIndex + 1].min : LEVELS[levelIndex].min;
  var curMin = LEVELS[levelIndex].min;
  var levelProgress = nextMin > curMin ? Math.min(100, Math.round((exp - curMin) / (nextMin - curMin) * 100)) : 100;

  return {
    totalSkills: skills.length,
    doneSkills: doneSkills,
    activeSkills: activeSkills,
    totalGoals: totalGoals,
    doneGoals: doneGoals,
    completionRate: skills.length ? Math.round(doneSkills / skills.length * 100) : 0,
    streak: streak,
    totalCheckins: checkins.length,
    totalPlans: (state.plans || []).length,
    exp: exp,
    levelIndex: levelIndex,
    level: LEVELS[levelIndex],
    nextLevel: levelIndex + 1 < LEVELS.length ? LEVELS[levelIndex + 1] : null,
    levelProgress: levelProgress,
    domainLitCount: Object.keys(domainSet).length,
    // M2 活跃周数（PRD 2.3 口径）：近 30 天内有练习记录的自然周数，周一为一周起点
    activeWeeks: rules.activeWeeks(checkins, todayStr()),
    // M3 备份意识：导出备份累计次数（由 exportData 自增，随状态持久化）
    exportCount: (typeof state.exportCount === 'number' && isFinite(state.exportCount) && state.exportCount > 0) ? Math.floor(state.exportCount) : 0
  };
}

// 技能视图状态：done / locked / active
function decorateSkill(skill, state) {
  var prereqs = skill.prereqIds || [];
  var allMet = true;
  for (var i = 0; i < prereqs.length; i++) {
    var p = findById(state.skills, prereqs[i]);
    if (!p || p.status !== 'done') { allMet = false; break; }
  }
  var viewStatus = 'active';
  if (skill.status === 'done') viewStatus = 'done';
  else if (!allMet) viewStatus = 'locked';
  var doneCount = 0;
  var gs = skill.goals || [];
  for (var j = 0; j < gs.length; j++) if (gs[j].done) doneCount++;
  var domain = findDomain(skill.domain);
  return {
    id: skill.id, name: skill.name, icon: skill.icon, domain: skill.domain,
    group: groupOfDomain(skill.domain),
    domainName: domain ? domain.name : '其他', domainColor: domain ? domain.color : skill.color || '#8C8474',
    levelGoal: skill.levelGoal, goal: skill.goal, prereqIds: prereqs,
    whyLearn: typeof skill.whyLearn === 'string' ? skill.whyLearn : '',
    motif: typeof skill.motif === 'string' ? skill.motif : '',
    badge: skill.badge || null,
    badgeHistory: Array.isArray(skill.badgeHistory) ? skill.badgeHistory : [],
    wasLit: (skill.status === 'done') || (Array.isArray(skill.badgeHistory) && skill.badgeHistory.length > 0),
    goals: gs, status: skill.status, viewStatus: viewStatus,
    goalTotal: gs.length, goalDone: doneCount,
    completedAt: typeof skill.completedAt === 'string' ? skill.completedAt : '',
    goalProgress: gs.length ? Math.round(doneCount / gs.length * 100) : 0,
    isLocked: viewStatus === 'locked',
    isDone: viewStatus === 'done',
    prereqNames: (function () {
      var names = [];
      for (var k = 0; k < prereqs.length; k++) {
        var p = findById(state.skills, prereqs[k]);
        if (p && p.status !== 'done') names.push(p.name);
      }
      return names;
    })()
  };
}

function findById(list, id) {
  list = list || [];
  for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
  return null;
}

function findDomain(id) {
  for (var i = 0; i < DOMAINS.length; i++) if (DOMAINS[i].id === id) return DOMAINS[i];
  return null;
}

function pushEvent(state, skillId, type, text) {
  var d = new Date();
  var hh = d.getHours() < 10 ? '0' + d.getHours() : '' + d.getHours();
  var mm = d.getMinutes() < 10 ? '0' + d.getMinutes() : '' + d.getMinutes();
  state.events.unshift({ id: uid('ev'), skillId: skillId, type: type, text: text, date: todayStr(), time: hh + ':' + mm });
}

// ---------------- 对外 API ----------------

function init() {
  var state = ensureState();
  return { data: decorateState(state), error: null };
}

function decorateState(state) {
  var decorated = [];
  for (var i = 0; i < state.skills.length; i++) decorated.push(decorateSkill(state.skills[i], state));
  var stats = computeStats(state);
  var badges = computeBadges(state, stats);
  return {
    schemaVersion: state.schemaVersion || SCHEMA_VERSION,
    profile: state.profile,
    skills: decorated,
    rawSkills: state.skills,
    events: state.events || [],
    plans: state.plans || [],
    checkins: state.checkins || [],
    stats: stats,
    badges: badges,
    domains: DOMAINS,
    groups: GROUPS,
    levels: LEVELS,
    theme: require('./theme.js').normalize(state.theme),
    createdAt: state.createdAt
  };
}

function computeBadges(state, stats) {
  var earnedMap = {};
  // 技能徽章：完成的技能即点亮
  var skills = state.skills || [];
  for (var i = 0; i < skills.length; i++) {
    if (skills[i].status === 'done') earnedMap['skill_' + skills[i].id] = 1;
  }
  var result = [];
  for (var k = 0; k < ACHIEVEMENTS.length; k++) {
    var a = ACHIEVEMENTS[k];
    // earned 以 awards 为准：一旦达成即落库，断签或数据倒退都不抹除。
    // 只读路径不会写 awards，所以这里也认"当前条件满足"（兼容升级后首次读取）。
    var earnedAt = state.awards && typeof state.awards === 'object' ? state.awards[a.id] : '';
    var current = false;
    try { current = evalRule(a.rule, stats); } catch (e) { current = false; }
    // 进度：把 "doneSkills >= 5" 拆成 当前值/目标值，未达成时才需要给人看还差多少。
    // 放在数据层算，是因为只有这里知道 rule 的字段名，页面不该再解一遍字符串。
    var prog = ruleProgress(a.rule, stats);
    result.push({
      id: a.id, name: a.name, icon: a.icon, tier: a.tier, category: a.category,
      categoryName: concepts.categoryName(a.category), desc: a.desc,
      kind: 'achievement', earned: !!(earnedAt || current),
      earnedAt: typeof earnedAt === 'string' ? earnedAt : '',
      metric: prog.metric, current: prog.current, target: prog.target,
      progress: prog.target ? Math.min(100, Math.round(prog.current / prog.target * 100)) : 0
    });
  }
  return result;
}

// "doneSkills >= 5" → { metric:'doneSkills', current: 3, target: 5 }
// 解析失败一律返回 0/0，页面据此不显示进度条——宁可不说，也不显示一个编出来的百分比。
function ruleProgress(rule, ctx) {
  var m = typeof rule === 'string' ? rule.match(/^(\w+)\s*>=\s*(\d+)$/) : null;
  if (!m) return { metric: '', current: 0, target: 0 };
  var c = ctx && typeof ctx[m[1]] === 'number' ? ctx[m[1]] : 0;
  return { metric: m[1], current: Math.max(0, c), target: parseInt(m[2], 10) };
}

function evalRule(rule, ctx) {
  // 仅支持预定义规则的安全求值，避免直接 eval 任意输入
  var m;
  m = rule.match(/^(\w+)\s*>=\s*(\d+)$/);
  if (m) return (ctx[m[1]] || 0) >= parseInt(m[2], 10);
  return false;
}

function getState() {
  var state = ensureState();
  return { data: decorateState(state), error: null };
}

function updateProfile(profile) {
  var state = ensureState();
  state.profile = Object.assign({}, state.profile, profile);
  var r = writeState(state);
  return r.error ? r : { data: decorateState(state), error: null };
}

// 主题：存在 state.theme 里（随导出/导入一起走，换手机不丢偏好）
function setTheme(id) {
  var theme = require('./theme.js');
  if (!theme.isValid(id)) return { data: null, error: 'INVALID_PAYLOAD' };
  var state = ensureState();
  state.theme = id;
  var r = writeState(state);
  return r.error ? r : { data: decorateState(state), error: null };
}

function addSkill(payload) {
  var state = ensureState();
  if (!payload.name) return { data: null, error: 'INVALID_PAYLOAD' };
  var name = rules.sanitizeText(payload.name, 40);
  if (!name) return { data: null, error: 'INVALID_PAYLOAD' };
  // 依赖图无环：预演新增后的依赖是否成环（新增技能不会造成环，但校验前置引用合法性）
  var pre = payload.prereqIds || [];
  for (var pi = 0; pi < pre.length; pi++) {
    if (!findById(state.skills, pre[pi])) return { data: null, error: 'INVALID_PREREQ' };
  }
  var domain = findDomain(payload.domain) || DOMAINS[DOMAINS.length - 1];
  var goals = [];
  var rawGoals = payload.goals || [];
  for (var i = 0; i < rawGoals.length; i++) {
    if (rawGoals[i]) goals.push({ id: uid('g'), text: rules.sanitizeText(rawGoals[i], 60), done: false });
  }
  var skill = {
    id: uid('sk'), name: name, icon: payload.icon || '⭐', domain: domain.id,
    levelGoal: payload.levelGoal || '入门', goal: rules.sanitizeText(payload.goal || '', 120),
    whyLearn: rules.sanitizeText(payload.whyLearn || '', 120),
    motif: rules.sanitizeText(payload.motif || '', 20),
    prereqIds: pre, goals: goals, status: 'active', badge: null,
    createdAt: todayStr(), completedAt: '', color: domain.color
  };
  state.skills.push(skill);
  pushEvent(state, skill.id, 'create', '创建技能「' + skill.name + '」');
  var r = writeState(state);
  return r.error ? r : { data: decorateState(state), error: null };
}

function updateSkill(id, payload) {
  var state = ensureState();
  var skill = findById(state.skills, id);
  if (!skill) return { data: null, error: 'NOT_FOUND_OR_FORBIDDEN' };
  // 依赖图无环：预演修改后的前置关系
  if (payload.prereqIds !== undefined) {
    var pre = payload.prereqIds || [];
    for (var pi = 0; pi < pre.length; pi++) {
      if (pre[pi] === id) return { data: null, error: 'CYCLE_DETECTED' };
      if (!findById(state.skills, pre[pi])) return { data: null, error: 'INVALID_PREREQ' };
    }
    if (rules.wouldCreateCycle(state.skills, id, pre)) return { data: null, error: 'CYCLE_DETECTED' };
    skill.prereqIds = pre;
  }
  if (payload.name !== undefined) skill.name = rules.sanitizeText(payload.name, 40) || skill.name;
  if (payload.icon !== undefined) skill.icon = payload.icon;
  if (payload.domain !== undefined) {
    var d = findDomain(payload.domain);
    skill.domain = payload.domain; skill.color = d ? d.color : skill.color;
  }
  if (payload.levelGoal !== undefined) skill.levelGoal = payload.levelGoal;
  if (payload.goal !== undefined) skill.goal = rules.sanitizeText(payload.goal, 120);
  if (payload.whyLearn !== undefined) skill.whyLearn = rules.sanitizeText(payload.whyLearn, 120);
  if (payload.motif !== undefined) skill.motif = rules.sanitizeText(payload.motif, 20);
  if (payload.goals !== undefined) {
    var old = skill.goals || [];
    var ng = [];
    for (var i = 0; i < payload.goals.length; i++) {
      var g = payload.goals[i];
      if (typeof g === 'string') ng.push({ id: uid('g'), text: rules.sanitizeText(g, 60), done: false });
      else {
        var prev = findById(old, g.id);
        ng.push({ id: g.id || uid('g'), text: rules.sanitizeText(g.text, 60), done: prev ? prev.done : false });
      }
    }
    skill.goals = ng;
    // 子目标可能被删掉或被换成新 id：清掉练习记录里指向已消失目标的 goalId，
    // 否则详情页"关联子目标"会显示成空白，也不知道空白是从哪来的。
    var aliveIds = {};
    for (var gj = 0; gj < ng.length; gj++) aliveIds[ng[gj].id] = 1;
    for (var cj = 0; cj < (state.checkins || []).length; cj++) {
      var ck = state.checkins[cj];
      if (!ck || ck.skillId !== id) continue;
      if (ck.goalId && !aliveIds[ck.goalId]) ck.goalId = '';
    }
  }
  var r = writeState(state);
  return r.error ? r : { data: decorateState(state), error: null };
}

function removeSkill(id) {
  var state = ensureState();
  var idx = -1;
  for (var i = 0; i < state.skills.length; i++) if (state.skills[i].id === id) idx = i;
  if (idx < 0) return { data: null, error: 'NOT_FOUND_OR_FORBIDDEN' };
  var name = state.skills[idx].name;
  state.skills.splice(idx, 1);
  // 级联清理该技能的练习记录与计划：它们不再有归属，留着会让 totalCheckins / exp 虚高。
  // 事件（events）不删——「删除技能」本身要留在成长流水里，历史不可抹除。
  var removedCheckins = (state.checkins || []).filter(function (c) { return c && c.skillId === id; }).length;
  state.checkins = (state.checkins || []).filter(function (c) { return !(c && c.skillId === id); });
  state.plans = (state.plans || []).filter(function (p) { return !(p && p.skillId === id); });
  // 清理其他技能对该技能的依赖引用
  for (var j = 0; j < state.skills.length; j++) {
    state.skills[j].prereqIds = (state.skills[j].prereqIds || []).filter(function (x) { return x !== id; });
  }
  pushEvent(state, id, 'remove', '删除技能「' + name + '」' + (removedCheckins ? '，同时清理 ' + removedCheckins + ' 条练习记录' : ''));
  var r = writeState(state);
  return r.error ? r : { data: decorateState(state), error: null };
}

function toggleGoal(skillId, goalId) {
  var state = ensureState();
  var skill = findById(state.skills, skillId);
  if (!skill) return { data: null, error: 'NOT_FOUND' };
  var g = findById(skill.goals, goalId);
  if (!g) return { data: null, error: 'NOT_FOUND' };
  // 已点亮：子目标冻结（证据快照不被改写）；未解锁：同样不允许动
  if (skill.status === 'done') return { data: decorateState(state), error: 'ALREADY_DONE' };
  if (rules.viewState(skill, state.skills) === 'locked') return { data: null, error: 'LOCKED' };
  g.done = !g.done;
  // 独立事件类型 goal：完成子目标 ≠ 练习打卡，时间线单独一类
  if (g.done) pushEvent(state, skillId, 'goal', '完成子目标：' + g.text);
  var r = writeState(state);
  return r.error ? r : { data: decorateState(state), error: null };
}

function completeSkill(skillId) {
  var state = ensureState();
  var skill = findById(state.skills, skillId);
  var guard = rules.guardTransition(skill, 'complete', state.skills);
  if (!guard.ok) return { data: decorateState(state), error: guard.code };
  skill.status = guard.to;
  skill.completedAt = todayStr();
  // 所有子目标一并标记完成，随后固化证据快照
  for (var i = 0; i < skill.goals.length; i++) skill.goals[i].done = true;
  skill.badge = rules.buildBadgeEvidence(skill, state.skills, todayStr());
  if (!Array.isArray(skill.badgeHistory)) skill.badgeHistory = [];
  skill.badgeHistory.push(skill.badge); // 每次点亮留一枚历史印章
  pushEvent(state, skillId, 'complete', '点亮徽章「' + skill.name + '」');
  var r = writeState(state);
  return r.error ? r : { data: decorateState(state), error: null };
}

function reopenSkill(skillId) {
  var state = ensureState();
  var skill = findById(state.skills, skillId);
  var guard = rules.guardTransition(skill, 'reopen', state.skills);
  if (!guard.ok) return { data: decorateState(state), error: guard.code };
  skill.status = guard.to;
  skill.completedAt = '';
  // 历史印章保留：重开不抹掉过去的掌握记录。把这一枚收进 badgeHistory，
  // 徽章页据此显示「曾点亮」。再次点亮时 append 新印章，形成连续历史。
  if (skill.badge && typeof skill.badge === 'object') {
    if (!Array.isArray(skill.badgeHistory)) skill.badgeHistory = [];
    var dup = false;
    for (var h = 0; h < skill.badgeHistory.length; h++) {
      if (skill.badgeHistory[h] && skill.badgeHistory[h].litAt === skill.badge.litAt) { dup = true; break; }
    }
    if (!dup) skill.badgeHistory.push(skill.badge);
  }
  skill.badge = null; // 当前印章清空（当前状态不再是已点亮），但历史已留存
  pushEvent(state, skillId, 'reopen', '重新开启技能「' + skill.name + '」');
  var r = writeState(state);
  return r.error ? r : { data: decorateState(state), error: null };
}

// 练习记录：第二参数兼容旧调用（字符串当 note），也接受完整 payload。
// payload: { content, duration, note, goalId } —— content 是练了什么，note 是心得。
function checkin(skillId, payload) {
  var state = ensureState();
  var skill = findById(state.skills, skillId);
  // 技能必须存在：否则会写入孤儿打卡记录，污染统计与痕迹
  if (!skill) return { data: null, error: 'NOT_FOUND' };
  var p = (payload && typeof payload === 'object') ? payload : { note: payload };
  var content = rules.sanitizeText(p.content, 80);
  var note = rules.sanitizeText(p.note, 120);
  var duration = (typeof p.duration === 'number' && isFinite(p.duration) && p.duration >= 0) ? Math.round(p.duration) : 0;
  var goalId = typeof p.goalId === 'string' ? p.goalId : '';
  // goalId 必须属于该技能，否则是孤儿关联
  if (goalId && (!skill.goals || !findById(skill.goals, goalId))) goalId = '';
  state.checkins.push({
    id: uid('ck'), skillId: skillId, date: todayStr(),
    content: content, note: note, duration: duration, goalId: goalId
  });
  var label = content || note || skill.name;
  pushEvent(state, skillId, 'checkin', '练习：' + rules.sanitizeText(label, 50));
  var r = writeState(state);
  return r.error ? r : { data: decorateState(state), error: null };
}

function addPlan(payload) {
  var state = ensureState();
  if (!payload || typeof payload !== 'object') return { data: null, error: 'INVALID_PAYLOAD' };
  var title = rules.sanitizeText(payload.title, 40);
  if (!title) return { data: null, error: 'INVALID_PAYLOAD' };
  // 关联技能可留空（通用计划），但不能指向不存在的技能
  var skillId = payload.skillId || '';
  if (skillId && !findById(state.skills, skillId)) return { data: null, error: 'INVALID_PREREQ' };
  state.plans.push({
    id: uid('pl'), skillId: skillId, title: title,
    date: payload.date || todayStr(), done: false
  });
  pushEvent(state, skillId, 'plan', '制定计划：' + title);
  var r = writeState(state);
  return r.error ? r : { data: decorateState(state), error: null };
}

function togglePlan(planId) {
  var state = ensureState();
  var p = findById(state.plans, planId);
  if (!p) return { data: null, error: 'NOT_FOUND_OR_FORBIDDEN' };
  p.done = !p.done;
  // 完成计划也要留痕：原来只有「制定计划」进流水，做完的那一下没有记录，
  // 时间线上就变成"排了很多事但从没做成过一件"。
  if (p.done) pushEvent(state, p.skillId, 'plan', '完成计划：' + p.title);
  var r = writeState(state);
  return r.error ? r : { data: decorateState(state), error: null };
}

// 延期：把计划顺延 N 天（默认 1 天）。蓝图 4.2 要求「支持修改、延期和取消」，
// 原来只能删——今天做不完就只剩"删掉"一条路，那等于逼用户丢掉自己的安排。
// 已经过期的计划从"今天"起算，而不是从它原本的日期起算：
// 昨天没做的顺延一次应该落在明天，不是落回昨天。
function delayPlan(planId, days) {
  var state = ensureState();
  var p = findById(state.plans, planId);
  if (!p) return { data: null, error: 'NOT_FOUND_OR_FORBIDDEN' };
  var n = (typeof days === 'number' && isFinite(days) && days > 0) ? Math.round(days) : 1;
  var today = todayStr();
  var from = (typeof p.date === 'string' && p.date > today) ? p.date : today;
  p.date = addDays(from, n);
  // 顺延意味着它还是待办：原来勾了完成又后悔，顺延后应该是未完成
  p.done = false;
  pushEvent(state, p.skillId, 'plan', '顺延计划：' + p.title + '（到 ' + p.date + '）');
  var r = writeState(state);
  return r.error ? r : { data: decorateState(state), error: null };
}

// 编辑计划：蓝图 4.2 要求「支持修改、延期和取消」，原来只有新增/顺延/删除，
// 写错日期或改主意只能删了重建（流水会多出一条"制定计划"，历史也不好看了）。
// 规则与 addPlan 同一套：标题必填且限长、关联技能必须存在或为空（通用）、
// 日期必须是 YYYY-MM-DD；编辑不产生新的"制定计划"流水，也不动 done 状态。
function updatePlan(planId, payload) {
  var state = ensureState();
  var p = findById(state.plans, planId);
  if (!p) return { data: null, error: 'NOT_FOUND_OR_FORBIDDEN' };
  if (!payload || typeof payload !== 'object') return { data: null, error: 'INVALID_PAYLOAD' };
  if (payload.title !== undefined) {
    var title = rules.sanitizeText(payload.title, 40);
    if (!title) return { data: null, error: 'INVALID_PAYLOAD' };
    p.title = title;
  }
  if (payload.skillId !== undefined) {
    var skillId = payload.skillId || '';
    if (skillId && !findById(state.skills, skillId)) return { data: null, error: 'INVALID_PREREQ' };
    p.skillId = skillId;
  }
  if (payload.date !== undefined) {
    var date = rules.sanitizeText(payload.date, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { data: null, error: 'INVALID_PAYLOAD' };
    p.date = date;
  }
  var r = writeState(state);
  return r.error ? r : { data: decorateState(state), error: null };
}

function removePlan(planId) {  var state = ensureState();
  var idx = -1;
  for (var i = 0; i < state.plans.length; i++) if (state.plans[i].id === planId) idx = i;
  if (idx < 0) return { data: null, error: 'NOT_FOUND_OR_FORBIDDEN' };
  state.plans.splice(idx, 1);
  var r = writeState(state);
  return r.error ? r : { data: decorateState(state), error: null };
}

function exportData() {
  var state = ensureState();
  return { data: JSON.stringify(state, null, 2), error: null };
}

// 记一次导出备份（M3「备份意识」指标的计数来源）。
// 不由 exportData 自增：导出函数必须保持只读——round-trip 校验、测试与"看一眼备份内容"
// 都会调它，给读取加副作用会让"导一次就 +1"变成假数据。只有用户真的把备份复制出去才记。
function recordExport() {
  var state = ensureState();
  state.exportCount = (typeof state.exportCount === 'number' && isFinite(state.exportCount) ? state.exportCount : 0) + 1;
  var r = writeState(state);
  return r.error ? r : { data: state.exportCount, error: null };
}

function importData(jsonStr) {
  var parsed;
  try { parsed = JSON.parse(jsonStr); } catch (e) { return { data: null, error: 'INVALID_JSON' }; }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) || !Array.isArray(parsed.skills)) return { data: null, error: 'INVALID_FORMAT' };
  // 导入后统一走 schema 迁移，旧版本备份也能读入
  var migrated = rules.migrateState(parsed);
  var r = writeState(migrated.state);
  return r.error ? r : { data: decorateState(migrated.state), error: null };
}

function resetToSeed() {
  var state = buildSeed();
  // 恢复示例只换内容，不该把用户的主题偏好一起冲掉
  var prev = ensureState() || {};
  state.theme = require('./theme.js').normalize(prev.theme);
  // 「恢复示例」不是第一次打开：别让用户刚清完数据又被引导教一遍
  state.onboarded = prev.onboarded !== false;
  // 导出次数是用户行为记录，不是内容：恢复示例不该把"我记得备份过几次"抹掉
  state.exportCount = (typeof prev.exportCount === 'number' && prev.exportCount > 0) ? prev.exportCount : 0;
  var r = writeState(state);
  return r.error ? r : { data: decorateState(state), error: null };
}

function clearAll() {
  var prev = ensureState() || {};
  var state = {
    schemaVersion: SCHEMA_VERSION, profile: { name: '学习者', title: '持续精进，每天进步一点点' },
    skills: [], events: [], checkins: [], plans: [], createdAt: todayStr(),
    // 清空是清内容，不是清偏好：主题留着，否则用户会以为"清空把我设置也搞没了"
    theme: require('./theme.js').normalize(prev.theme),
    // 清空也不是第一次打开：用户已经知道这个产品怎么用了
    onboarded: prev.onboarded !== false,
    // 导出次数同样是行为记录，不随内容清空——否则 M3 指标会被一次误清归零
    exportCount: (typeof prev.exportCount === 'number' && prev.exportCount > 0) ? prev.exportCount : 0
  };
  var r = writeState(state);
  return r.error ? r : { data: decorateState(state), error: null };
}

// 查询点亮依据。
// 已点亮的技能查当前快照；重开过的技能查最后一枚历史印章——
// 否则"曾落印"的印章点进去是一片空白，那等于把历史记录成了一句标语。
// 返回 { data, index, total }：index/total 让页面能说"这是第 2 次落印，共 2 次"。
function getBadgeEvidence(skillId) {
  var state = ensureState();
  var skill = findById(state.skills, skillId);
  if (!skill) return { data: null, error: 'NOT_FOUND' };
  var history = Array.isArray(skill.badgeHistory) ? skill.badgeHistory : [];
  if (skill.status === 'done' && skill.badge) {
    return { data: skill.badge, index: history.length, total: history.length, error: null };
  }
  if (history.length) {
    return { data: history[history.length - 1], index: history.length, total: history.length, error: null };
  }
  return { data: null, error: 'NO_EVIDENCE' };
}

// 历次落印列表：供详情页在重开后回看"一共点亮过几次"。
// 新到旧排，页面直接渲染，不用自己倒序。
function getBadgeHistory(skillId) {
  var state = ensureState();
  var skill = findById(state.skills, skillId);
  if (!skill) return { data: [], error: 'NOT_FOUND' };
  var history = Array.isArray(skill.badgeHistory) ? skill.badgeHistory.slice() : [];
  history.reverse();
  return { data: history, error: null };
}

// 首次引导：只在新装（无任何数据）时跑一次。
// 三页讲清「这是干什么的 / 一条技能怎么长 / 数据只在本机」，
// 不用插图讲情怀——三步之后直接落到「建第一项技能」。
function isOnboarded() {
  var state = ensureState();
  return state.onboarded !== false;
}

function setOnboarded(v) {
  var state = ensureState();
  state.onboarded = v !== false;
  var r = writeState(state);
  return r.error ? r : { data: state.onboarded, error: null };
}

// 容量测量：对照微信单 key 1MB / 总 10MB 上限，接近阈值时预警
function getStorageInfo() {
  var state = ensureState();
  return { data: rules.measureStorage(state), error: null };
}

module.exports = {
  STORAGE_KEY: STORAGE_KEY,
  DOMAINS: DOMAINS,
  GROUPS: GROUPS,
  LEVELS: LEVELS,
  ACHIEVEMENTS: ACHIEVEMENTS,
  CONCEPTS: concepts.CONCEPTS,
  ACH_CATEGORIES: concepts.ACH_CATEGORIES,
  init: init,
  getState: getState,
  SCHEMA_VERSION: SCHEMA_VERSION,
  getBadgeEvidence: getBadgeEvidence,
  getBadgeHistory: getBadgeHistory,
  getStorageInfo: getStorageInfo,
  updateProfile: updateProfile,
  addSkill: addSkill,
  updateSkill: updateSkill,
  removeSkill: removeSkill,
  toggleGoal: toggleGoal,
  completeSkill: completeSkill,
  reopenSkill: reopenSkill,
  checkin: checkin,
  addPlan: addPlan,
  togglePlan: togglePlan,
  delayPlan: delayPlan,
  updatePlan: updatePlan,
  removePlan: removePlan,
  exportData: exportData,
  recordExport: recordExport,
  importData: importData,
  resetToSeed: resetToSeed,
  clearAll: clearAll,
  setTheme: setTheme,
  hasMirror: hasMirror,
  isOnboarded: isOnboarded,
  setOnboarded: setOnboarded,
  todayStr: todayStr,
  formatDate: formatDate,
  addDays: addDays
};
