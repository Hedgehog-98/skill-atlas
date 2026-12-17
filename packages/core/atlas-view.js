// 图谱页视图派生（纯函数，无副作用，可单测）
// 职责：状态可访问性、依赖守卫文案、坏数据容错、状态计数。
// 不读写存储、不依赖 wx，输入决定输出。

var NAME_LIMIT = 24;

// 三态的文字+图标标识：状态不只靠颜色传达
// icon 留空：状态方块由 .state-chip::before 用 CSS 画（不用 emoji，见 app.wxss）
var STATUS_MAP = {
  done: { label: '已点亮', icon: '', kind: 'done' },
  active: { label: '学习中', icon: '', kind: 'active' },
  locked: { label: '未解锁', icon: '', kind: 'locked' }
};

function statusPresentation(viewStatus) {
  return STATUS_MAP[viewStatus] || STATUS_MAP.active;
}

// 未解锁时展示完整前置链，不让用户只看到第一个
function guardText(node) {
  var status = node.viewStatus;
  if (status === 'done') {
    return node.completedAt ? ('已于 ' + node.completedAt + ' 点亮') : '已点亮';
  }
  if (status === 'locked') {
    var names = node.prereqNames || [];
    if (!names.length) return '等待前置条件';
    return '需先完成：' + names.join('、');
  }
  var done = node.goalDone || 0;
  var total = node.goalTotal || 0;
  return total ? (done + '/' + total + ' 目标进行中') : '可开始学习';
}

function safeArray(v) { return Array.isArray(v) ? v : []; }

// 器具图形派生（第二套语言）--------------------------------------------
// 方向一「解剖」的核心是"技能 = 用一件东西的方式"。
// 有器具的（球拍/锅/刀）画器具；没有器具的（React/英语/软技能）画数据图形，
// 不硬造一个齿轮来凑数。
//
// 优先级（v1.3 调整）：名称关键词 > 领域 > icon > generic。
// 原来 icon 排第一，因为 icon 是用户在表单里手选的，理应最权威；
// 但那个 emoji 选择器已经被删掉（它选了也从不显示），剩下的 icon 全是种子数据里的
// 历史值——「CSS 布局」的 icon 是 🎨，于是它被画成一支画笔，而它明明属于前端。
// 现在 icon 只在领域识别不出来时兜底。
var MOTIF_BY_ICON = {
  '🏸': 'badminton', '🏓': 'pingpong', '🎾': 'tennis',
  '🍲': 'pot', '🍳': 'pot', '🥘': 'pot',
  '🔪': 'cleaver', '🍴': 'cleaver',
  '🎨': 'brush', '🖌️': 'brush', '✏️': 'brush', '🎭': 'brush',
  '🏃': 'shoe', '👟': 'shoe',
  '📖': 'book', '📚': 'book', '🌍': 'book',
  '💡': 'steps', '🎤': 'steps',
  '🟨': 'brace', '🟢': 'brace', '⚛️': 'brace', '💻': 'brace',
  '🏗️': 'brace', '⚙️': 'brace', '🌳': 'brace'
};

// 名称关键词：中文技能名里常带器具名，命中率比 icon 高
var MOTIF_KEYWORDS = [
  { re: /羽毛球|高远球|挑球|杀球|步法/, motif: 'badminton' },
  { re: /乒乓|搓球|推挡|弧圈/, motif: 'pingpong' },
  { re: /网球|发球上旋|截击/, motif: 'tennis' },
  { re: /汤|煲|炖|煮|粥|锅/, motif: 'pot' },
  { re: /切丝|刀工|切菜|刀法|片鱼/, motif: 'cleaver' },
  { re: /素描|画画|水彩|油画|书法|绘画/, motif: 'brush' },
  { re: /跑步|跑鞋|马拉松|越野|晨跑/, motif: 'shoe' },
  { re: /英语|阅读|读书|语言|单词|翻译/, motif: 'book' },
  { re: /演讲|沟通|表达|谈判|会议|汇报/, motif: 'steps' }
];

// 领域兜底：同一领域内部没能识别出器具时，给一个不撒谎的图形
var MOTIF_BY_DOMAIN = {
  frontend: 'brace',
  backend: 'brace',
  design: 'brush',
  language: 'book',
  softskill: 'steps',
  life: 'pot',
  sports: 'shoe',
  art: 'brush',
  other: 'generic'
};

function motifOf(skill) {
  if (!skill || typeof skill !== 'object') return 'generic';

  // 1) 名称关键词：命中率最高，且和用户看到的字直接对应
  var name = typeof skill.name === 'string' ? skill.name : '';
  for (var i = 0; i < MOTIF_KEYWORDS.length; i++) {
    if (MOTIF_KEYWORDS[i].re.test(name)) return MOTIF_KEYWORDS[i].motif;
  }

  // 2) 领域：用户明确选了领域，领域比历史遗留的 icon 更可信。
  //    'other' 映射到 generic，那等于"领域没说话"，要继续往下问 icon。
  var domain = typeof skill.domain === 'string' ? skill.domain : '';
  var byDomain = MOTIF_BY_DOMAIN[domain];
  if (byDomain && byDomain !== 'generic') return byDomain;

  // 3) icon：领域没识别出来时兜底（老数据、other 领域）
  var icon = typeof skill.icon === 'string' ? skill.icon : '';
  if (MOTIF_BY_ICON[icon]) return MOTIF_BY_ICON[icon];

  return 'generic';
}

function motifPath(motif) {
  var m = typeof motif === 'string' && motif ? motif : 'generic';
  return '/assets/motifs/' + m + '.png';
}

// ---- 49 格练习痕迹 --------------------------------------------------------
// 7 周一格，像种子日历。比"完成度 67%"诚实——看得出哪几周空了。
// dateList：已打卡日期（YYYY-MM-DD），today：基准日。
var TRACE_DAYS = 49;

function shiftDate(dateStr, delta) {
  var parts = String(dateStr || '').split('-');
  if (parts.length !== 3) return '';
  var y = parseInt(parts[0], 10), m = parseInt(parts[1], 10), d = parseInt(parts[2], 10);
  if (!y || !m || !d) return '';
  var dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + delta);
  var mm = dt.getMonth() + 1, dd = dt.getDate();
  return dt.getFullYear() + '-' + (mm < 10 ? '0' + mm : mm) + '-' + (dd < 10 ? '0' + dd : dd);
}

function trace49(dateList, today) {
  var list = safeArray(dateList);
  var end = typeof today === 'string' && today ? today : '';
  if (!end) {
    var now = new Date();
    var mm = now.getMonth() + 1, dd = now.getDate();
    end = now.getFullYear() + '-' + (mm < 10 ? '0' + mm : mm) + '-' + (dd < 10 ? '0' + dd : dd);
  }

  var marked = {};
  for (var i = 0; i < list.length; i++) {
    if (typeof list[i] === 'string') marked[list[i]] = 1;
  }

  var out = [];
  for (var k = TRACE_DAYS - 1; k >= 0; k--) {
    var d = shiftDate(end, -k);
    out.push({ date: d, on: !!marked[d] });
  }
  return out;
}

// ---- 注解收敛 -------------------------------------------------------------
// 方向一原来在 HTML 里放了 3 条引线，缩到手机上会挤。
// 这里把子目标文案压到最多 3 条、每条不超过 12 字，供详情页做器材说明书。
var ANNO_LIMIT = 3;
var ANNO_TEXT_LIMIT = 12;

function shorten(text, limit) {
  var s = typeof text === 'string' ? text.trim() : '';
  if (!s) return '';
  // limit === 0 是「不截断」的显式约定，不能落到默认值上：
  // 默认值语义是"没传"，0 的语义是"不要截"。两者必须分开。
  if (limit === 0) return s;
  var cap = typeof limit === 'number' && limit > 0 ? limit : ANNO_TEXT_LIMIT;
  return s.length > cap ? s.slice(0, cap - 1) + '…' : s;
}

// limit 传 0 表示不截断：图谱页的注解栏只有 126rpx 宽，必须压到 12 字；
// 详情页的参数列表占满整行，同样一句话截断反而变成了"信息缺失"——
// 目标原文是用户自己写的，详情页必须完整呈现。
function annotationsOf(skill, limit) {
  if (!skill || typeof skill !== 'object') {
    return [{ label: '待定义', text: '还没有可标注的参数' }];
  }

  var goals = safeArray(skill.goals);
  var out = [];
  for (var i = 0; i < goals.length && out.length < ANNO_LIMIT; i++) {
    var g = goals[i];
    var raw = (g && typeof g.text === 'string') ? g.text : (typeof g === 'string' ? g : '');
    var t = shorten(raw, limit);
    if (!t) continue;
    // key 必须全局唯一：label 只有两种取值，直接拿 label 当 wx:key 会重复报警
    out.push({ key: 'a' + out.length, label: (g && g.done) ? '✓ 已达标' : '待达标', text: t });
  }

  if (out.length) return out;

  // 没有子目标：不编造参数，说明现状
  return [{
    key: 'a0',
    label: '当前状态',
    text: shorten(safeArray([skill.guardText]).join('') || (skill.goal || '还没有设置子目标'), limit)
  }];
}

// 把器具信息并入节点，页面直接读 node.motifSrc，不重复算
function withMotif(node) {
  var src = motifPath(node && node.motif);
  node.motifSrc = src;
  return node;
}

function truncateName(name) {
  var s = (typeof name === 'string') ? name : '';
  s = s.trim();
  if (!s) s = '未命名技能';
  return s.length > NAME_LIMIT ? s.slice(0, NAME_LIMIT - 1) + '…' : s;
}

// 把 store 的装饰结果再收敛一次：容错 + 补视图字段
function deriveNodes(rawSkills) {
  var list = safeArray(rawSkills);
  var result = [];
  for (var i = 0; i < list.length; i++) {
    var s = list[i];
    if (!s || typeof s !== 'object') {
      s = { id: 'invalid_' + i, name: '', viewStatus: 'active' };
    }
    var status = STATUS_MAP[s.viewStatus] ? s.viewStatus : 'active';
    var prereqNames = safeArray(s.prereqNames).filter(function (n) { return typeof n === 'string' && n; });
    var goals = safeArray(s.goals);
    var goalDone = typeof s.goalDone === 'number' ? s.goalDone : 0;
    var goalTotal = typeof s.goalTotal === 'number' ? s.goalTotal : goals.length;
    var node = {
      id: s.id || ('invalid_' + i),
      name: truncateName(s.name),
      icon: s.icon || '⭐',
      domain: s.domain || 'other',
      group: s.group || (s.domain === 'frontend' || s.domain === 'backend' ? 'dev' : (s.domain || 'other')),
      domainName: s.domainName || '其他',
      domainColor: s.domainColor || '#7B7669',
      levelGoal: s.levelGoal || '入门',
      goal: typeof s.goal === 'string' ? s.goal : '',
      prereqIds: safeArray(s.prereqIds),
      prereqNames: prereqNames,
      prereqCount: prereqNames.length,
      goals: goals,
      goalDone: goalDone,
      goalTotal: goalTotal,
      goalProgress: typeof s.goalProgress === 'number' ? s.goalProgress : 0,
      viewStatus: status,
      isDone: status === 'done',
      isLocked: status === 'locked',
      completedAt: typeof s.completedAt === 'string' ? s.completedAt : (s.status === 'done' ? '已完成' : ''),
      // 常用技能库带入的别名与来源（新建时从常用库选过才有）：供搜索匹配、目录标记
      aliases: safeArray(s.aliases).filter(function (a) { return typeof a === 'string' && a; }),
      commonId: typeof s.commonId === 'string' ? s.commonId : '',
      presentation: statusPresentation(status)
    };
    node.guardText = guardText(node);
    // 用户明确选过器具就尊重它（自动派生会撒谎，比如游泳→跑鞋）
    node.motif = (s.motif && typeof s.motif === 'string') ? s.motif : motifOf(node);
    withMotif(node);
    node.annotations = annotationsOf(node);
    result.push(node);
  }
  return result;
}

function statusCounts(nodes) {
  var list = safeArray(nodes);
  var c = { all: list.length, active: 0, done: 0, locked: 0 };
  for (var i = 0; i < list.length; i++) {
    var k = list[i] && list[i].viewStatus;
    if (k === 'active' || k === 'done' || k === 'locked') c[k]++;
  }
  return c;
}

// 把计数合并进 tab 数组，避免 WXML 依赖对象动态下标
function tabsWithCounts(tabs, counts) {
  var list = safeArray(tabs);
  var c = counts || {};
  var out = [];
  for (var i = 0; i < list.length; i++) {
    var t = list[i];
    out.push({ id: t.id, name: t.name, count: c[t.id] || 0 });
  }
  return out;
}

function filterNodes(nodes, domainId, statusId) {
  var list = safeArray(nodes);
  var d = domainId || 'all';
  var st = statusId || 'all';
  var out = [];
  for (var i = 0; i < list.length; i++) {
    var n = list[i];
    if (!n) continue;
    if (d !== 'all' && n.domain !== d) continue;
    if (st !== 'all' && n.viewStatus !== st) continue;
    out.push(n);
  }
  return out;
}

// 目录页搜索：名称 / 学习目标 / 领域名 / 别名，任一命中即可。
// 别名来自常用技能库（PS→设计、剪映→视频剪辑、整理师→居家收纳），
// 让用户用「自己会说的词」也能搜到规范名称。大小写不敏感，trim 后空串视为"不搜"。
function searchNodes(nodes, keyword) {
  var list = safeArray(nodes);
  var q = typeof keyword === 'string' ? keyword.trim().toLowerCase() : '';
  if (!q) return list.slice();
  var out = [];
  for (var i = 0; i < list.length; i++) {
    var n = list[i];
    if (!n) continue;
    var aliases = safeArray(n.aliases).join(' ');
    var hay = [n.name, n.goal, n.domainName, n.levelGoal, aliases].join(' ').toLowerCase();
    if (hay.indexOf(q) >= 0) out.push(n);
  }
  return out;
}

// 「我的常用」：本地派生，不存字段。练过的技能按练习次数倒序，次数相同保持原顺序。
// 不是「常用技能库」——那是内置的 70 条精选（store.COMMON_SKILLS）；
// 这里是用户自己练出来的常用，两者同名不同物，所以函数叫 frequentNodes。
function frequentNodes(nodes, checkins) {
  var list = safeArray(nodes);
  var cks = safeArray(checkins);
  var count = {};
  for (var c = 0; c < cks.length; c++) {
    var sid = cks[c] && cks[c].skillId;
    if (typeof sid === 'string' && sid) count[sid] = (count[sid] || 0) + 1;
  }
  var rows = [];
  for (var i = 0; i < list.length; i++) {
    var n = list[i];
    if (!n) continue;
    var k = count[n.id] || 0;
    if (k > 0) {
      var copy = {};
      for (var key in n) if (Object.prototype.hasOwnProperty.call(n, key)) copy[key] = n[key];
      copy.practiceCount = k;
      copy._order = i;
      rows.push(copy);
    }
  }
  rows.sort(function (a, b) { return (b.practiceCount - a.practiceCount) || (a._order - b._order); });
  for (var j = 0; j < rows.length; j++) delete rows[j]._order;
  return rows;
}

// 按分组聚合（9 类展示维度）：目录页用。返回 [{ group, name, color, items }]，
// 空组不输出。顺序跟随传入的 groups 数组（UI 的稳定顺序由调用方决定）。
// 命名纪律：这是 group（分组），不是 domain（领域，25 类数据属性）。
function groupNodes(nodes, groups) {
  var list = safeArray(nodes);
  var gs = safeArray(groups);
  var out = [];
  for (var g = 0; g < gs.length; g++) {
    var grp = gs[g];
    var items = [];
    for (var i = 0; i < list.length; i++) {
      var n = list[i];
      if (n && n.group === grp.id) items.push(n);
    }
    if (items.length) out.push({ group: grp.id, name: grp.name, color: grp.color, items: items });
  }
  return out;
}

// ---- 分组能力分布 --------------------------------------------------------
// 「我的」页原来说了「点亮领域 3」就没了——3 是几个，但看不出集中在哪、
// 哪一块是空的。这里把技能按 9 个分组摊开：每块有几项、几项已点亮、练了几次。
//
// 命名纪律：这里按 group（分组，9 类展示维度）统计，不是 domain（领域，25 类）。
// 只输出"有内容的分组"和一个"全部"，空分组由调用方决定要不要显示
// （「我的」页要显示，因为空的那块本身就是信息：那一类我还没开始）。
function domainDistribution(nodes, groups, checkins) {
  var list = safeArray(nodes);
  var gs = safeArray(groups);
  var cks = safeArray(checkins);

  // 技能 id → 打卡次数，供领域累加
  var ckBySkill = {};
  for (var c = 0; c < cks.length; c++) {
    var sid = cks[c] && cks[c].skillId;
    if (typeof sid === 'string' && sid) ckBySkill[sid] = (ckBySkill[sid] || 0) + 1;
  }

  var out = [];
  var totalSkills = 0, totalLit = 0, totalPractice = 0;
  for (var g = 0; g < gs.length; g++) {
    var grp = gs[g];
    var count = 0, lit = 0, practice = 0;
    for (var i = 0; i < list.length; i++) {
      var n = list[i];
      if (!n || n.group !== grp.id) continue;
      count++;
      if (n.isDone) lit++;
      practice += ckBySkill[n.id] || 0;
    }
    totalSkills += count; totalLit += lit; totalPractice += practice;
    out.push({
      group: grp.id, name: grp.name, color: grp.color,
      count: count, lit: lit, practice: practice,
      // 点亮占比用于画横条；0 项时不画（0/0 是 NaN）
      litPercent: count ? Math.round(lit / count * 100) : 0,
      empty: count === 0
    });
  }
  return {
    list: out,
    total: totalSkills, lit: totalLit, practice: totalPractice,
    // 有技能、且练过的领域数——「点亮领域」这个数只数已点亮的，这里数"有投入的"
    touchedGroups: out.filter(function (x) { return x.count > 0; }).length
  };
}

// ---- 练习记录全屏页 -------------------------------------------------------
// 把原始 checkins 摊平成页面能直接渲染的行。
// 详情页只显示最近 5 条，这里显示全部——但两边读的是同一份 store 数据，
// 不另造一套实体，否则两页的数字迟早对不上。
// skillId 传空串表示"全部技能"。
function practiceRows(checkins, skills, skillId) {
  var list = safeArray(checkins);
  var ss = safeArray(skills);
  var skillMap = {};
  var i;
  for (i = 0; i < ss.length; i++) if (ss[i] && ss[i].id) skillMap[ss[i].id] = ss[i];

  var want = typeof skillId === 'string' ? skillId : '';
  var rows = [];
  for (i = 0; i < list.length; i++) {
    var ck = list[i];
    if (!ck || typeof ck !== 'object') continue;
    if (want && ck.skillId !== want) continue;
    var sk = skillMap[ck.skillId] || null;
    var goalText = '';
    if (sk) {
      var gs = safeArray(sk.goals);
      for (var g = 0; g < gs.length; g++) {
        if (gs[g] && gs[g].id === ck.goalId) { goalText = gs[g].text || ''; break; }
      }
    }
    rows.push({
      id: ck.id || ('ck_' + i),
      skillId: ck.skillId || '',
      skillName: sk ? (sk.name || '') : '已删除的技能',
      domainColor: sk ? (sk.domainColor || '#7B7669') : '#7B7669',
      motifSrc: motifPath(sk && sk.motif ? sk.motif : 'generic'),
      date: typeof ck.date === 'string' ? ck.date : '',
      content: typeof ck.content === 'string' ? ck.content : '',
      note: typeof ck.note === 'string' ? ck.note : '',
      duration: (typeof ck.duration === 'number' && ck.duration > 0) ? Math.round(ck.duration) : 0,
      goalText: goalText,
      // 孤儿关联：goalId 指向已不存在的子目标。编辑技能时会清理，
      // 但旧数据可能还没走那次编辑，这里兜底显示成"目标已删除"比留空白诚实。
      orphanGoal: !!ck.goalId && !goalText && !!sk
    });
  }
  // 新在上：日期倒序；同一天内保持写入顺序（后来的在前面）
  rows.sort(function (a, b) {
    if (a.date === b.date) return 0;
    return a.date > b.date ? -1 : 1;
  });
  return rows;
}

// 按日期分组。日期相同的行并到一组，组顺序跟随 rows（已是新到旧）。
function groupPractice(rows, today) {
  var list = safeArray(rows);
  var map = {}, order = [];
  var i;
  for (i = 0; i < list.length; i++) {
    var d = list[i] && list[i].date;
    if (typeof d !== 'string') continue;
    if (!map[d]) { map[d] = []; order.push(d); }
    map[d].push(list[i]);
  }
  var out = [];
  for (i = 0; i < order.length; i++) {
    var date = order[i];
    var label = date;
    if (today) {
      if (date === today) label = '今天';
      else if (date === shiftDate(today, -1)) label = '昨天';
      else {
        var p = date.split('-');
        if (p.length === 3) label = parseInt(p[1], 10) + '月' + parseInt(p[2], 10) + '日';
      }
    }
    // 组内新在上：同一天的记录按写入顺序倒过来
    var items = map[date].slice().reverse();
    var mins = 0;
    for (var j = 0; j < items.length; j++) mins += items[j].duration || 0;
    out.push({ date: date, label: label, count: items.length, minutes: mins, items: items });
  }
  return out;
}

// 练习汇总：次数 / 去重天数 / 总分钟 / 涉及技能数 / 最近一次日期。
// 全部从同一批 rows 算，保证和列表自洽——不另算一遍 store。
function practiceSummary(rows) {
  var list = safeArray(rows);
  var days = {}, skills = {}, minutes = 0, last = '';
  var hasGoal = 0, hasNote = 0;
  for (var i = 0; i < list.length; i++) {
    var r = list[i];
    if (!r) continue;
    if (r.date) { days[r.date] = 1; if (r.date > last) last = r.date; }
    if (r.skillId) skills[r.skillId] = 1;
    minutes += r.duration || 0;
    if (r.goalText) hasGoal++;
    if (r.note) hasNote++;
  }
  return {
    count: list.length,
    days: Object.keys(days).length,
    skills: Object.keys(skills).length,
    minutes: minutes,
    lastDate: last,
    withGoal: hasGoal,
    withNote: hasNote
  };
}

// ---- 断档之后的台阶 -------------------------------------------------------
// 49 格已经诚实显示了"哪几周空了"，但"空了"之后没有回来的入口。
// 这不是 streak 归零羞辱，而是：找到最值得接着练的那一项，把台阶摆在眼前。
var IDLE_DAYS = 3; // 超过这个天数没练，才算真的断了；一两天不算

function daysSince(dateStr, today) {
  var a = String(dateStr || '').split('-');
  var b = String(today || '').split('-');
  if (a.length !== 3 || b.length !== 3) return -1;
  var da = new Date(+a[0], +a[1] - 1, +a[2]);
  var db = new Date(+b[0], +b[1] - 1, +b[2]);
  if (isNaN(da.getTime()) || isNaN(db.getTime())) return -1;
  return Math.round((db - da) / 86400000);
}

// 找"最该回来练的那一项"：练过、没点亮、断得最久但不至于太久（90 天内）。
// 完全不按断得最久排序会推一个半年前的技能，那是让人放弃；太近则没有意义。
function welcomeBack(nodes, today) {
  var list = safeArray(nodes);
  var end = today;
  if (!end) {
    var now = new Date();
    end = now.getFullYear() + '-' + pad2(now.getMonth() + 1) + '-' + pad2(now.getDate());
  }
  var best = null, bestIdle = -1;
  for (var i = 0; i < list.length; i++) {
    var n = list[i];
    if (!n || n.isDone || n.isLocked) continue;
    if (!n.traceCount) continue;                    // 从没练过的不算"回来"
    var last = lastTraceDate(n.trace);
    if (!last) continue;
    var idle = daysSince(last, end);
    if (idle < IDLE_DAYS || idle > 90) continue;     // 一两天不算断；太久推了也没用
    if (idle > bestIdle) { bestIdle = idle; best = n; }
  }
  if (!best) return null;
  return {
    node: best,
    idleDays: bestIdle,
    lastDate: lastTraceDate(best.trace),
    text: bestIdle + ' 天没练了，从' + shorten(best.name, 8) + '接着来'
  };
}

function pad2(n) { return n < 10 ? '0' + n : '' + n; }

function lastTraceDate(trace) {
  var list = safeArray(trace);
  var last = '';
  for (var i = 0; i < list.length; i++) {
    if (list[i] && list[i].on && list[i].date > last) last = list[i].date;
  }
  return last;
}

// ---- 下一步做什么：在 locked 里找"离解锁最近的那一项" ----------------------
// 技能图谱产品最容易犯的错是画一张好看的图却不指路。
// 这里只做一件事：前置缺口最少的那个（缺口同为 0 时取更早创建的），
// 因为它是最快能被点亮的——先让用户尝到一次解锁，比推荐"最有价值"的更能推动人。
function nextUnlock(nodes) {
  var list = safeArray(nodes);
  var best = null;
  for (var i = 0; i < list.length; i++) {
    var n = list[i];
    if (!n || !n.isLocked) continue;
    var missing = safeArray(n.prereqNames);
    if (!best || missing.length < best.missing.length) {
      best = { node: n, missing: missing };
    }
  }
  if (!best) return null;
  return {
    node: best.node,
    missing: best.missing,
    gap: best.missing.length,
    text: best.missing.length
      ? ('还差 ' + best.missing.length + ' 项前置：' + best.missing.join('、'))
      : '前置已满足，可以点亮了'
  };
}

// ---- 印面字 --------------------------------------------------------------
// 印谱原来用 emoji 当印面（⭐🎨💻🏆…）：emoji 是彩色位图，落在朱砂实底上
// 既不像印章也不像字，而且同一页里既有中文名又有彩色图形，视觉上两种语言打架。
// 改成「一个字」：中文取首字，拉丁取首字母，都做成印面里的白字。
// 撞字时退到两字——8 枚成就里「初」「持」这类前缀很容易重复。
var CJK_RE = /[\u4e00-\u9fa5]/;

function glyphOf(name) {
  var s = typeof name === 'string' ? name.trim() : '';
  if (!s) return '·';
  var first = s.charAt(0);
  if (CJK_RE.test(first)) return first;
  var m = s.match(/[A-Za-z0-9]/);
  return m ? m[0].toUpperCase() : first;
}

// 批量生成互不相同的印面字：先都取 1 字，冲突的改用前 2 字，仍冲突就保留原样
// （宁可重复也不编造缩写——用户认的是名字，不是我们发明的代号）。
function sealGlyphs(items) {
  var list = safeArray(items);
  var firsts = [], seen = {}, dup = {};
  var i;
  for (i = 0; i < list.length; i++) {
    var g = glyphOf(list[i] && list[i].name);
    firsts.push(g);
    if (seen[g]) dup[g] = 1; else seen[g] = 1;
  }
  var out = [];
  for (i = 0; i < list.length; i++) {
    var name = (list[i] && typeof list[i].name === 'string') ? list[i].name.trim() : '';
    var g1 = firsts[i];
    if (!dup[g1] || name.length < 2) { out.push(g1); continue; }
    out.push(name.slice(0, 2));
  }
  return out;
}

// ---- 主指标收敛：只留一个"我在变强"的数字 --------------------------------
// 现在 exp / 等级 / 完成率 / 连续天数 / 徽章 / 成就印并列，用户不知道看哪个。
// 这里给出唯一主数字：已点亮的技能数 + 总投入天数（打卡去重天数）。
function headStat(stats, nodes, checkins) {
  var s = stats || {};
  var lit = 0;
  var list = safeArray(nodes);
  for (var i = 0; i < list.length; i++) if (list[i] && list[i].isDone) lit++;
  var daySet = {}, days = 0;
  var cks = safeArray(checkins);
  for (var j = 0; j < cks.length; j++) {
    var d = cks[j] && cks[j].date;
    if (typeof d === 'string' && d && !daySet[d]) { daySet[d] = 1; days++; }
  }
  return {
    lit: lit,
    total: list.length,
    days: days,
    text: lit + ' / ' + list.length + ' 项已点亮',
    subText: days ? '累计练习 ' + days + ' 天' : (s.totalCheckins ? '' : '还没有练习记录')
  };
}

module.exports = {
  NAME_LIMIT: NAME_LIMIT,
  TRACE_DAYS: TRACE_DAYS,
  STATUS_MAP: STATUS_MAP,
  IDLE_DAYS: IDLE_DAYS,
  statusPresentation: statusPresentation,
  guardText: guardText,
  glyphOf: glyphOf,
  sealGlyphs: sealGlyphs,
  deriveNodes: deriveNodes,
  statusCounts: statusCounts,
  tabsWithCounts: tabsWithCounts,
  filterNodes: filterNodes,
  searchNodes: searchNodes,
  frequentNodes: frequentNodes,
  groupNodes: groupNodes,
  domainDistribution: domainDistribution,
  practiceRows: practiceRows,
  groupPractice: groupPractice,
  practiceSummary: practiceSummary,
  motifOf: motifOf,
  motifPath: motifPath,
  trace49: trace49,
  annotationsOf: annotationsOf,
  shiftDate: shiftDate,
  daysSince: daysSince,
  welcomeBack: welcomeBack,
  nextUnlock: nextUnlock,
  headStat: headStat,
  lastTraceDate: lastTraceDate
};
