var store = require('../../utils/store.js');
var view = require('../../utils/atlas-view.js');
var themeApply = require('../../utils/theme-apply.js');

// FR-32「7 天点亮第一枚印」：全部从现有状态派生，不新增字段、不改 schema v4。
// 每一步都是用户已经做成的一件具体事；跳过只收起入口，不清零进度。
var QUEST_STEPS = [
  { name: '打开图谱', hint: '看清今天从哪开始' },
  { name: '建第一项技能', hint: '给想学的事立一份档案' },
  { name: '勾掉一条子目标', hint: '把大目标拆成能做完的一步' },
  { name: '记下一次练习', hint: '留下一格真实痕迹' },
  { name: '连着练两天', hint: '让痕迹连成一小段' },
  { name: '排一个计划', hint: '给下一次练习定个时间' },
  { name: '点亮第一项技能', hint: '落一枚属于你的印' }
];

function buildQuest(d, stats) {
  var skills = (d && d.skills) || [];
  var done = [
    store.isOnboarded() || skills.length > 0,
    skills.length > 0,
    (stats && stats.doneGoals || 0) >= 1,
    (stats && stats.totalCheckins || 0) >= 1,
    (stats && stats.streak || 0) >= 2,
    (stats && stats.totalPlans || 0) >= 1,
    (stats && stats.doneSkills || 0) >= 1
  ];
  var count = 0;
  for (var i = 0; i < done.length; i++) if (done[i]) count++;
  var next = -1;
  for (var j = 0; j < done.length; j++) if (!done[j]) { next = j; break; }
  var cells = [];
  for (var k = 0; k < QUEST_STEPS.length; k++) cells.push({ on: done[k], name: QUEST_STEPS[k].name });
  return {
    count: count,
    total: QUEST_STEPS.length,
    cells: cells,
    nextText: next >= 0 ? ('下一步：' + QUEST_STEPS[next].name) : '7 天任务已完成',
    skipped: !!(d && d.profile && d.profile.questSkipped)
  };
}

// FR-30「今日一练」：从现有技能/子目标/常用库确定性派生候选，一次只呈现一条。
// 选不出来时不硬塞假动作，返回 null 回退到原「接上次 / 下一步」提示。
function buildTodayOptions(nodes, welcome, nextStep, d) {
  var out = [];
  var seen = {};
  function push(item) {
    var key = (item.skillId || '') + '|' + (item.commonId || '') + '|' + item.title;
    if (seen[key]) return;
    seen[key] = 1;
    out.push(item);
  }
  function firstOpenGoal(node) {
    var gs = (node && node.goals) || [];
    for (var i = 0; i < gs.length; i++) if (!gs[i].done && !gs[i].deletedAt) return gs[i].text;
    return '';
  }
  if (welcome && welcome.node) {
    var w = welcome.node;
    push({ title: firstOpenGoal(w) || ('练 5 分钟：' + w.name),
      reason: w.name + ' · 接上次', skillId: w.id, commonId: '' });
  }
  if (nextStep && nextStep.node) {
    var n = nextStep.node;
    push({ title: firstOpenGoal(n) || ('复习 ' + n.name),
      reason: n.name + ' · 下一步可解锁', skillId: n.id, commonId: '' });
  }
  for (var i = 0; i < nodes.length && out.length < 6; i++) {
    var node = nodes[i];
    if (node.isDone || node.isLocked) continue;
    var g = firstOpenGoal(node);
    if (g) push({ title: g, reason: node.name + ' · 未完成子目标', skillId: node.id, commonId: '' });
  }
  if (!nodes.length) {
    var commons = (d && d.commonSkills) || store.COMMON_SKILLS || [];
    for (var c = 0; c < commons.length && out.length < 3; c++) {
      var cs = commons[c];
      if (cs.id !== 'c_home_cooking' && cs.id !== 'c_react' && cs.id !== 'c_excel') continue;
      push({ title: (cs.goals && cs.goals[0]) || cs.goal, reason: cs.name + ' · 内置精选 · 不用先建档',
        skillId: '', commonId: cs.id });
    }
  }
  return out;
}

Page({
  data: {
    profile: {},
    stats: {},
    level: {},
    nextLevel: null,
    skills: [],
    filtered: [],
    domains: [],
    activeDomain: 'all',
    activeStatus: 'all',
    // FR-28：首页目录搜索（与目录页同一套 searchNodes 口径：名称/目标/领域/别名）
    keyword: '',
    focus: null,
    focusTrace: [],
    statusTabs: [
      { id: 'all', name: '全部' },
      { id: 'active', name: '学习中' },
      { id: 'done', name: '已点亮' },
      { id: 'locked', name: '未解锁' }
    ],
    statusCounts: { all: 0, active: 0, done: 0, locked: 0 },
    head: null,
    welcome: null,
    nextStep: null,
    nextAction: null,
    // V2.0：上手进度条与今日一练（纯派生，不改 schema）
    quest: null,
    todayOptions: [],
    todayIndex: 0,
    todayAction: null,
    // 首次引导：三步。只在新装（没有数据）时出现一次，看完写 onboarded=true。
    // 不做插图讲情怀——三步之后直接落到"建第一项技能"，所以最后一屏就是入口。
    showOnboard: false,
    onboardStep: 0,
    onboardSteps: [
      {
        kicker: '第一步',
        title: '这里是你的技能档案',
        text: '不是待办清单，也不是打卡游戏。每一项技能都是一份独立档案：有目标、有练习、有痕迹，练到你自己满意了才落印。',
        note: '一个技能配一件器具——器具就是这个技能在纸上的样子。'
      },
      {
        kicker: '第二步',
        title: '一条技能这样长出来',
        text: '建档案 → 拆子目标 → 安排计划 → 记下每次练了什么 → 达到自己的标准 → 主动确认点亮，落一枚印。',
        note: '中断不清零，49 格痕迹只记录，不评判。'
      },
      {
        kicker: '第三步',
        title: '数据只在这台手机上',
        text: '不注册、不上云、不排行。换手机前请先在「我的」里导出备份——这是目前唯一会丢数据的场景。',
        note: '准备好就建第一项技能，器具和痕迹会自己长出来。'
      }
    ],
    themeClass: 'theme-ink'
  },

  // 弹层内部空手势的落点：必须是有名字的函数，catchtap="" 拦不住冒泡
  noop: function () {},

  onShow: function () {
    themeApply.applyTo(this);
    this.refresh();
    // 只在真正的新装环境弹一次：有数据就不打扰（老用户升级上来不该被教一遍）
    if (!store.isOnboarded() && !this._onboardShown) {
      this._onboardShown = true;
      this.setData({ showOnboard: true, onboardStep: 0 });
    }
  },

  onOnboardNext: function () {
    var next = this.data.onboardStep + 1;
    if (next >= this.data.onboardSteps.length) { this.finishOnboard(); return; }
    this.setData({ onboardStep: next });
  },

  // 跳过只是关掉，不该顺手把你推进新建页——
  // 用户点「跳过」表达的是"别教我了"，不是"我要马上建技能"。
  onOnboardSkip: function () { this.finishOnboard(false); },

  // 看完三步 → 直接进「新建技能」，不留一个空首页让用户自己找按钮
  finishOnboard: function (goForm) {
    store.setOnboarded(true);
    this.setData({ showOnboard: false });
    if (goForm !== false) this.goForm();
  },

  // 最后一屏的主动作：记下已看，再去建技能
  onOnboardStart: function () { this.finishOnboard(true); },

  refresh: function () {
    var res = store.getState();
    var d = res.data;
    if (!d) {
      this.setData({ filtered: [], focus: null, statusCounts: { all: 0, active: 0, done: 0, locked: 0 } });
      return;
    }

    // 坏数据容错：统一走纯函数派生，字段缺失不白屏
    var nodes = view.deriveNodes(d.skills);
    var counts = view.statusCounts(nodes);
    var filtered = view.filterNodes(nodes, this.data.activeDomain, this.data.activeStatus);
    // FR-28：搜索只过滤列表，不影响状态/领域计数（计数讲全部技能分布）
    if (this.data.keyword) filtered = view.searchNodes(filtered, this.data.keyword);

    // 练习痕迹：把打卡记录按技能归并，再算 49 格
    var bySkill = this.groupCheckins(d.checkins);
    var today = this.todayStr();
    for (var i = 0; i < nodes.length; i++) {
      var dates = bySkill[nodes[i].id] || [];
      nodes[i].trace = view.trace49(dates, today);
      nodes[i].traceCount = dates.length;
      // 目录行的元信息：领域 · 等级（· 练过 N 次）。
      // 「练过 0 次」不写——目录里一半是没开始练的技能，每行都挂一个 0
      // 等于把"你什么都没做"重复十三遍。零就是没有，不显示。
      nodes[i].rowMeta = nodes[i].domainName + ' · ' + nodes[i].levelGoal +
        (dates.length ? ' · 练过 ' + dates.length + ' 次' : '');
    }

    // filterNodes 返回的是同一批对象引用，上面补的痕迹字段对 filtered 同样生效

    var focus = this.pickFocus(nodes, filtered);
    var welcome = view.welcomeBack(nodes, today);
    var nextStep = view.nextUnlock(nodes);
    var todayOptions = buildTodayOptions(nodes, welcome, nextStep, d);
    var todayAction = todayOptions.length
      ? todayOptions[this.data.todayIndex % todayOptions.length] : null;

    this.setData({
      quest: buildQuest(d, d.stats || {}),
      todayOptions: todayOptions,
      todayAction: todayAction,
      profile: d.profile || {},
      stats: d.stats || {},
      level: (d.stats && d.stats.level) || {},
      nextLevel: d.stats ? d.stats.nextLevel : null,
      skills: nodes,
      domains: d.domains || [],
      filtered: filtered,
      focus: focus,
      focusTrace: focus ? focus.trace : [],
      // 主指标收敛成一个：「几项已点亮 / 共几项」+ 累计练习天数。
      // 原来 exp、等级、完成率、连续天数、徽章同时出现，用户不知道看哪个。
      head: view.headStat(d.stats || {}, nodes, d.checkins),
      // 断档之后要有台阶，否则诚实呈现断档就变成了纯粹的挫败。
      welcome: welcome,
      // 图谱类产品最大的浪费是"画了图却不指路"：给出最快能解锁的那一项。
      nextStep: nextStep,
      // 一屏只留一个动作：接上次优先于下一步（断档的人更需要台阶），两者不并列。
      nextAction: this.pickAction(welcome, nextStep),
      statusTabs: view.tabsWithCounts(this.data.statusTabs, counts)
    });
  },

  // 只留一个动作。优先级：接上次 > 下一步。
  // 理由：已经断档的人，第一步是"回来"而不是"解锁新东西"；同时给两个入口等于让用户做选择。
  pickAction: function (welcome, nextStep) {
    if (welcome) {
      return { kind: 'welcome', kicker: '接上次', text: welcome.text, id: welcome.node.id };
    }
    if (nextStep) {
      return {
        kind: 'next', kicker: '下一步',
        text: nextStep.node.name + ' · ' + nextStep.text,
        id: nextStep.node.id
      };
    }
    return null;
  },

  // 打开就落在最值得看的那一项：先看最近一次打卡，同一天再比练习次数
  pickFocus: function (nodes, filtered) {
    if (!filtered || !filtered.length) return null;
    var best = null, bestDate = '', bestCount = -1;
    for (var i = 0; i < filtered.length; i++) {
      var dates = [];
      var trace = filtered[i].trace || [];
      for (var t = 0; t < trace.length; t++) if (trace[t].on) dates.push(trace[t].date);
      var last = dates.length ? dates[dates.length - 1] : '';
      var count = filtered[i].traceCount || 0;
      if (last > bestDate || (last === bestDate && last && count > bestCount)) {
        bestDate = last; bestCount = count; best = filtered[i];
      }
    }
    if (best) return this.decorateFocus(best, bestDate);

    // 一条记录都没有：取第一个未完成的，给个"还没开始"的诚实说法
    for (var j = 0; j < filtered.length; j++) {
      if (!filtered[j].isDone) return this.decorateFocus(filtered[j], '');
    }
    return this.decorateFocus(filtered[0], '');
  },

  decorateFocus: function (node, lastDate) {
    var parts = [];
    if (node.traceCount) parts.push('练了 ' + node.traceCount + ' 次');
    if (lastDate) parts.push('上次 ' + lastDate.slice(5).replace('-', '/'));
    if (!node.isDone && node.goalTotal) {
      var left = node.goalTotal - node.goalDone;
      parts.push(left > 0 ? ('还差 ' + left + ' 项子目标') : '子目标已全部完成');
    }
    if (node.isLocked && node.prereqCount) parts.push('需先完成 ' + node.prereqCount + ' 项前置');

    var out = {};
    for (var k in node) { if (node.hasOwnProperty(k)) out[k] = node[k]; }
    out.leadText = parts.length ? parts.join('　·　') : '还没有练习记录';
    out.traceDone = node.trace ? node.trace.filter(function (c) { return c.on; }).length : 0;
    return out;
  },

  groupCheckins: function (checkins) {
    var map = {};
    var list = Array.isArray(checkins) ? checkins : [];
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (!c || !c.skillId || typeof c.date !== 'string') continue;
      if (!map[c.skillId]) map[c.skillId] = [];
      map[c.skillId].push(c.date);
    }
    return map;
  },

  todayStr: function () {
    var d = new Date();
    var m = d.getMonth() + 1, dd = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' + m : m) + '-' + (dd < 10 ? '0' + dd : dd);
  },

  onDomainTap: function (e) {
    this.setData({ activeDomain: e.currentTarget.dataset.id }, this.refresh);
  },

  // FR-28：目录搜索输入 / 清空
  onSearch: function (e) {
    this.setData({ keyword: (e.detail && e.detail.value) || '' }, this.refresh);
  },

  onClearSearch: function () {
    this.setData({ keyword: '' }, this.refresh);
  },

  // 筛选无结果时的出口：清掉领域/状态/关键词回到全量
  onResetFilter: function () {
    this.setData({ activeDomain: 'all', activeStatus: 'all', keyword: '' }, this.refresh);
  },

  onStatusTap: function (e) {
    this.setData({ activeStatus: e.currentTarget.dataset.id }, this.refresh);
  },

  goDetail: function (e) {
    wx.navigateTo({ url: '/pages/skill-detail/skill-detail?id=' + e.currentTarget.dataset.id });
  },

  goFocus: function () {
    if (!this.data.focus) return;
    wx.navigateTo({ url: '/pages/skill-detail/skill-detail?id=' + this.data.focus.id });
  },

  goForm: function () {
    wx.navigateTo({ url: '/pages/skill-form/skill-form' });
  },

  // 目录独立页：全技能检索 + 领域分组，5 个 tab 结构不变
  goCatalog: function () {
    wx.navigateTo({ url: '/pages/catalog/catalog' });
  },

  // 断档台阶 / 下一步：都进详情页，打卡与前置说明都在那里
  goNextAction: function () {
    var a = this.data.nextAction;
    if (!a || !a.id) return;
    wx.navigateTo({ url: '/pages/skill-detail/skill-detail?id=' + a.id });
  },

  // FR-32：收起上手进度条（不清零已完成步数）
  onQuestSkip: function () {
    store.setQuestSkipped(true);
    this.refresh();
  },

  // FR-30：「换一个」在确定性候选里轮转，不随机抖动
  onTodayShuffle: function () {
    if (!this.data.todayOptions.length) return;
    this.setData({ todayIndex: (this.data.todayIndex + 1) % this.data.todayOptions.length }, this.refresh);
  },

  // FR-30/31：「开始练」进首练行动卡；已有技能带上技能 id，无技能带常用库 id
  onTodayStart: function () {
    var a = this.data.todayAction;
    if (!a) return;
    var q = a.skillId ? ('skill=' + a.skillId) : (a.commonId ? ('common=' + a.commonId) : '');
    wx.navigateTo({ url: '/pages/trial/trial' + (q ? ('?' + q) : '') });
  },

  // 空态可以直接载入示例：入口就在眼前，不用先去「我的」找
  onLoadSeed: function () {
    var self = this;
    wx.showModal({
      title: '载入示例',
      content: '会用 13 个示例技能（羽毛球、煲汤、跑步等）替换当前内容。',
      confirmText: '载入',
      confirmColor: themeApply.confirmColor(),
      success: function (r) {
        if (!r.confirm) return;
        var res = store.resetToSeed();
        if (res.error) { wx.showToast({ title: '载入失败', icon: 'none' }); return; }
        self.refresh();
        wx.showToast({ title: '已载入示例', icon: 'none' });
      }
    });
  },

  goBadges: function () {
    wx.switchTab({ url: '/pages/badges/badges' });
  }
});
