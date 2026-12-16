var store = require('../../utils/store.js');
var rules = require('../../utils/rules.js');
var themeApply = require('../../utils/theme-apply.js');

Page({
  data: {
    plans: [],
    todayPlans: [],
    upcomingPlans: [],
    donePlans: [],
    skills: [],
    stats: {},
    showAdd: false,
    // 编辑态：复用新增弹层，editingId 为空 = 新增，非空 = 修改这条计划
    editingId: '',
    planTitle: '',
    planSkillIndex: -1,
    planSkillIds: [],
    planSkillNames: [],
    planDate: '',
    todayLabel: '',
    weekCount: 0,
    titleFocus: false,
    themeClass: 'theme-ink'
  },

  onShow: function () { themeApply.applyTo(this); this.refresh(); },

  refresh: function () {
    var d = store.getState().data;
    var today = store.todayStr();
    var plans = d.plans || [];
    var todayArr = [], upcoming = [], done = [];
    var skillMap = {};
    for (var i = 0; i < d.skills.length; i++) skillMap[d.skills[i].id] = d.skills[i];
    for (var j = 0; j < plans.length; j++) {
      var p = plans[j];
      p.skillName = skillMap[p.skillId] ? skillMap[p.skillId].name : '通用';
      p.skillIcon = skillMap[p.skillId] ? skillMap[p.skillId].icon : '📌';
      // 元信息行原来带技能 emoji：一行里两种渲染、三种字号，很吵。
      // 改成领域色小方块 —— 只标识"属于哪一类"，不抢标题。
      p.skillColor = skillMap[p.skillId] ? (skillMap[p.skillId].domainColor || '#7B7669') : '#7B7669';
      p.isToday = p.date === today;
      p.dateLabel = this.formatDate(p.date);
      if (p.done) done.push(p);
      else if (p.date <= today) todayArr.push(p);
      else upcoming.push(p);
    }
    var names = ['通用'];
    var ids = [''];
    for (var k = 0; k < d.skills.length; k++) { ids.push(d.skills[k].id); names.push(d.skills[k].name); }

    // 台账第三列原来是「连续打卡」——那是打卡的指标，摆在计划页上是串台：
    // 用户看计划时想知道"这周排了多少"，而不是"我打卡断了没"。
    // 改成本周计划数（周一起算），数字与这一页的内容对得上。
    // 口径是"本周排了几件事"，所以要把周末之前的也算进来（含还没到的日子），
    // 否则周一看只有 1 条，会让人以为漏了后面几天的计划。
    var weekStart = this.weekStart(today);
    var weekEnd = store.addDays(weekStart, 6);
    var weekCount = 0;
    for (var w = 0; w < plans.length; w++) {
      if (plans[w].date >= weekStart && plans[w].date <= weekEnd) weekCount++;
    }

    this.setData({
      plans: plans, todayPlans: todayArr, upcomingPlans: upcoming, donePlans: done,
      weekCount: weekCount,
      skills: d.skills, stats: d.stats,
      planSkillIds: ids, planSkillNames: names,
      todayLabel: today.slice(5).replace('-', ' 月 ') + ' 日'
    });
  },

  formatDate: function (dateStr) {
    var t = store.todayStr();
    if (dateStr === t) return '今天';
    if (dateStr === store.addDays(t, -1)) return '昨天';
    if (dateStr === store.addDays(t, 1)) return '明天';
    var p = dateStr.split('-');
    return parseInt(p[1], 10) + '/' + parseInt(p[2], 10);
  },

  // 本周一（周一为一周起点，符合国内习惯）
  weekStart: function (todayStr) {
    var parts = String(todayStr || '').split('-');
    if (parts.length !== 3) return todayStr;
    var d = new Date(+parts[0], +parts[1] - 1, +parts[2]);
    var dow = d.getDay(); // 0 = 周日
    var back = dow === 0 ? 6 : dow - 1;
    return store.addDays(todayStr, -back);
  },

  // 勾掉计划 → 立刻给「顺手记一笔练习」的入口（蓝图 4.2：完成计划后允许进入练习记录）。
  // 只在「勾完成」时问，取消勾选不问；计划没关联技能就问不了，因为没有落点。
  // 不做成强制：计划完成 ≠ 练习记录，两件事本来就不是一回事。
  onTogglePlan: function (e) {
    var self = this;
    var planId = e.currentTarget.dataset.id;
    var before = null;
    var plans = this.data.plans || [];
    for (var i = 0; i < plans.length; i++) if (plans[i].id === planId) before = plans[i];
    var wasDone = !!(before && before.done);
    var skillId = (before && before.skillId) || '';
    var title = (before && before.title) || '';

    var res = store.togglePlan(planId);
    if (res.error) { wx.showToast({ title: rules.errorText(res.error), icon: 'none' }); return; }
    this.applyResult(res);

    // 只在「刚勾上完成」且关联了技能时才引导
    if (wasDone || !skillId) return;
    wx.showModal({
      title: '记一笔练习？',
      content: '「' + title + '」做完了。去记下这次练了什么，练习痕迹才会留下。',
      confirmText: '去记录',
      cancelText: '不用了',
      confirmColor: themeApply.confirmColor(),
      success: function (r) {
        // open=checkin：详情页收到后直接把练习记录弹层打开，
        // 否则用户点「去记录」落地后还得再点一次打卡，链路断了一截。
        if (r.confirm) wx.navigateTo({ url: '/pages/skill-detail/skill-detail?id=' + skillId + '&open=checkin' });
      }
    });
  },

  // 延期一天：今天做不完不必删掉重写。蓝图 4.2 要求「支持修改、延期和取消」，
  // 原来只有"删"一条路，那等于逼用户丢掉自己的安排。
  onDelayPlan: function (e) {
    var planId = e.currentTarget.dataset.id;
    var res = store.delayPlan(planId, 1);
    this.applyResult(res, function () {
      wx.showToast({ title: '已顺延到明天', icon: 'none' });
    });
  },

  onDeletePlan: function (e) {
    var self = this;
    // dataset 必须在同步阶段取出：异步回调里 e.currentTarget 可能已被回收
    var planId = e.currentTarget.dataset.id;
    wx.showModal({
      title: '删除计划', content: '确认删除这条计划？', confirmColor: themeApply.confirmColor(),
      success: function (r) { if (r.confirm) self.applyResult(store.removePlan(planId)); }
    });
  },

  openAdd: function () {
    this._adding = false;  // 上次提交成功的标志位归位：新的一次添加意图
    this.setData({ showAdd: true, editingId: '', planTitle: '', planSkillIndex: 0, planDate: store.todayStr(), titleFocus: false });
  },
  closeAdd: function () { this.setData({ showAdd: false, editingId: '' }); },

  // 编辑：把已有计划的内容摊回弹层里改。原来写错日期或改主意只能删掉重建，
  // 历史里会多出一条"制定计划"的流水，也不像"修改"这件事。
  onEditPlan: function (e) {
    this._adding = false;  // 编辑是新的提交意图
    var planId = e.currentTarget.dataset.id;
    var plans = this.data.plans || [];
    var target = null;
    for (var i = 0; i < plans.length; i++) if (plans[i].id === planId) target = plans[i];
    if (!target) { wx.showToast({ title: rules.errorText('NOT_FOUND_OR_FORBIDDEN'), icon: 'none' }); return; }
    var idx = 0;
    for (var k = 0; k < this.data.planSkillIds.length; k++) {
      if (this.data.planSkillIds[k] === (target.skillId || '')) { idx = k; break; }
    }
    this.setData({
      showAdd: true, editingId: planId,
      planTitle: target.title || '',
      planSkillIndex: idx,
      planDate: target.date || store.todayStr(),
      titleFocus: false
    });
  },
  // 弹层内部空手势的落点。必须用真实函数名挡住冒泡：
  // 之前写 catchtap=""（空字符串），实测点了标题/输入框区域弹层就被关掉——
  // 空处理器在这次运行里没起到 catch 的作用，点击照样冒到遮罩的 closeAdd 上。
  // 结果就是「想填内容，一点就没了」。
  noop: function () {},
  onPlanTitle: function (e) { this.setData({ planTitle: e.detail.value }); },
  onTitleFocus: function () { this.setData({ titleFocus: true }); },
  onTitleBlur: function () { this.setData({ titleFocus: false }); },
  onPlanSkillChange: function (e) { this.setData({ planSkillIndex: e.detail.value }); },
  onPlanDateChange: function (e) { this.setData({ planDate: e.detail.value }); },

  confirmAdd: function () {
    // 防重入：Toast 600ms 期间按钮仍可点，连点两次能建出两条同样的计划
    if (this._adding) return;
    var title = this.data.planTitle.trim();
    if (!title) { wx.showToast({ title: '请输入计划内容', icon: 'none' }); return; }
    this._adding = true;
    var skillId = this.data.planSkillIds[this.data.planSkillIndex];
    var editing = this.data.editingId;
    var res = editing
      ? store.updatePlan(editing, { title: title, skillId: skillId, date: this.data.planDate })
      : store.addPlan({ title: title, skillId: skillId, date: this.data.planDate });
    // 成功不放开标志位：setData 关弹层是异步的，退场动画里还能点到按钮；
    // 失败放开（弹层还开着，用户改完可以再点）；下次打开弹层时在 openAdd 归位。
    if (res.error) {
      this._adding = false;
      wx.showToast({ title: rules.errorText(res.error), icon: 'none' });
      return;
    }
    this.setData({ showAdd: false, editingId: '' });
    this.applyResult(res, function () {
      wx.showToast({ title: editing ? '已修改' : '计划已添加', icon: 'none' });
    });
  },

  applyResult: function (res, cb) {
    if (res.error) { wx.showToast({ title: rules.errorText(res.error), icon: 'none' }); return; }
    this.refresh();
    if (cb) cb();
  }
});
