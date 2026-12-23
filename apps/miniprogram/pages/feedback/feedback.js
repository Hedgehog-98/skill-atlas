// FR-33 练完即时反馈：49 格 +1 / 连续天数 / 距点亮步数 / 试练转正。
// 口径诚实：试练未加入图谱前不写成「正式 +1 格」，只把今天那格标为预览格。
var store = require('../../utils/store.js');
var view = require('../../utils/atlas-view.js');
var themeApply = require('../../utils/theme-apply.js');
var rules = require('../../utils/rules.js');

Page({
  data: {
    themeClass: 'theme-ink',
    trialId: '',
    commonId: '',
    skillId: '',
    isTrial: false,
    skillName: '',
    headline: '',
    trace: [],
    traceDone: 0,
    streak: 0,
    goalDone: 0,
    goalTotal: 0,
    goalLeft: 0,
    nextBadge: null,
    converting: false
  },

  onLoad: function (options) {
    themeApply.applyTo(this);
    var opt = options || {};
    this.setData({
      trialId: opt.trial || '',
      commonId: opt.common || '',
      skillId: opt.skill || '',
      isTrial: !!(opt.trial || opt.common)
    });
    this.refresh();
  },

  refresh: function () {
    var d = store.getState().data;
    var stats = d.stats || {};
    var today = store.todayStr();
    var trial = null, common = null, skill = null;
    if (this.data.trialId) {
      var trials = store.getTrials().data || [];
      for (var i = 0; i < trials.length; i++) if (trials[i].id === this.data.trialId) trial = trials[i];
    }
    if (this.data.commonId) common = store.commonSkillById(this.data.commonId);
    if (this.data.skillId) {
      var skills = d.skills || [];
      for (var j = 0; j < skills.length; j++) if (skills[j].id === this.data.skillId && !skills[j].deletedAt) skill = skills[j];
    }

    var name = (trial || common) ? (common ? common.name : '试练') : (skill ? skill.name : '这次练习');
    var goals = (trial || common) ? ((common && common.goals) || []) : ((skill && skill.goals) || []);
    var goalDone = 0;
    for (var g = 0; g < goals.length; g++) if (goals[g].done) goalDone++;

    // 正式痕迹只来自 checkins；试练记在 state.trials，不参与这里
    var dates = [];
    var checkins = rules.aliveList(d.checkins);
    for (var c = 0; c < checkins.length; c++) {
      if (!skill || checkins[c].skillId === skill.id) dates.push(checkins[c].date);
    }
    var trace = view.trace49(dates, today);
    for (var t = 0; t < trace.length; t++) {
      if (trace[t].date === today) {
        trace[t].fresh = !trial;
        trace[t].preview = !!trial;
      }
    }
    var traceDone = 0;
    for (var k = 0; k < trace.length; k++) if (trace[k].on) traceDone++;

    var badges = d.badges || [];
    var nextBadge = null;
    for (var b = 0; b < badges.length; b++) {
      if (badges[b].kind === 'achievement' && !badges[b].earned) { nextBadge = badges[b]; break; }
    }

    this.setData({
      isTrial: !!(trial || this.data.commonId),
      skillName: name,
      headline: (trial || this.data.commonId) ? '试练已记下' : '今天又留下一格痕迹',
      trace: trace,
      traceDone: traceDone,
      streak: stats.streak || 0,
      goalDone: goalDone,
      goalTotal: goals.length,
      goalLeft: Math.max(0, goals.length - goalDone),
      nextBadge: nextBadge
    });
  },

  // Q2：试练转正——加入图谱并把同一笔练习转成正记录，不重复计数
  onConvert: function () {
    var self = this;
    if (this.data.converting) return;
    this._converting = true;
    var cs = store.commonSkillById(this.data.commonId);
    if (!cs) { this._converting = false; wx.showToast({ title: '这条精选不存在', icon: 'none' }); return; }
    var added = store.addSkill({
      name: cs.name, domain: cs.domain, levelGoal: cs.levelGoal, goal: cs.goal,
      goals: (cs.goals || []).slice(), commonId: cs.id, aliases: (cs.aliases || []).slice()
    });
    if (added.error) { this._converting = false; wx.showToast({ title: '加入失败', icon: 'none' }); return; }
    var newSkill = null;
    var st = store.getState().data.skills || [];
    for (var i = 0; i < st.length; i++) if (st[i].commonId === cs.id && !st[i].deletedAt) newSkill = st[i];
    var res = this.data.trialId ? store.convertTrial(this.data.trialId, newSkill.id) : { error: null };
    this._converting = false;
    if (res.error) { wx.showToast({ title: '转正失败', icon: 'none' }); return; }
    this.setData({ trialId: '', commonId: '', isTrial: false, skillId: newSkill.id }, this.refresh);
    wx.showToast({ title: '已加入并转正', icon: 'none' });
  },

  onAgain: function () {
    var pages = (typeof getCurrentPages === 'function') ? getCurrentPages() : [];
    if (pages.length > 1) wx.navigateBack();
    else wx.switchTab({ url: '/pages/index/index' });
  },

  onTimeline: function () {
    wx.switchTab({ url: '/pages/timeline/timeline' });
  },

  onBack: function () {
    var pages = (typeof getCurrentPages === 'function') ? getCurrentPages() : [];
    if (pages.length > 1) wx.navigateBack();
    else wx.switchTab({ url: '/pages/index/index' });
  }
});
