// FR-31 首练行动卡：先练一次，不用先建档。
// ?common=<常用库 id> → 试练（写 state.trials，不污染正式痕迹）
// ?skill=<技能 id>     → 对已有技能直接记一次正式练习
var store = require('../../utils/store.js');
var themeApply = require('../../utils/theme-apply.js');
var rules = require('../../utils/rules.js');

function pad(n) { return n < 10 ? '0' + n : '' + n; }

Page({
  data: {
    themeClass: 'theme-ink',
    commonId: '',
    skillId: '',
    skillName: '',
    domainName: '',
    levelGoal: '',
    actionTitle: '',
    actionHint: '',
    content: '',
    duration: 5,
    timerLeft: 300,
    timerText: '05:00',
    timerRunning: false,
    today: '',
    isTrial: true,
    recording: false
  },

  onLoad: function (options) {
    themeApply.applyTo(this);
    var d = store.getState().data;
    var today = store.todayStr();
    var opt = options || {};
    var commonId = opt.common || '';
    var skillId = opt.skill || '';
    var name = '', domainName = '', levelGoal = '', action = '', hint = '', isTrial = true;

    if (skillId) {
      var skills = d.skills || [];
      for (var i = 0; i < skills.length; i++) {
        if (skills[i].id === skillId && !skills[i].deletedAt) {
          name = skills[i].name;
          domainName = skills[i].domainName || '';
          levelGoal = skills[i].levelGoal || '';
          var goals = skills[i].goals || [];
          for (var j = 0; j < goals.length; j++) {
            if (!goals[j].done && !goals[j].deletedAt) { action = goals[j].text; break; }
          }
          isTrial = false;
          break;
        }
      }
      skillId = name ? skillId : '';
    }
    if (!skillId) {
      var cs = store.commonSkillById(commonId) || store.commonSkillById('c_home_cooking');
      commonId = cs.id;
      name = cs.name;
      for (var k = 0; k < store.DOMAINS.length; k++) {
        if (store.DOMAINS[k].id === cs.domain) { domainName = store.DOMAINS[k].name; break; }
      }
      levelGoal = cs.levelGoal || '入门';
      action = (cs.goals && cs.goals[0]) || cs.goal || '';
      hint = '今天只做一小步：先练「' + action + '」';
      isTrial = true;
    } else {
      hint = '今天只做一小步，做完就算一次';
    }

    this.setData({
      commonId: isTrial ? commonId : '',
      skillId: skillId,
      skillName: name,
      domainName: domainName,
      levelGoal: levelGoal,
      actionTitle: action,
      actionHint: hint,
      content: action,
      today: today,
      isTrial: isTrial,
      timerLeft: 300,
      timerText: '05:00'
    });
  },

  onUnload: function () { this.stopTimer(); },
  onHide: function () { this.stopTimer(); },

  stopTimer: function () {
    if (this._interval) { clearInterval(this._interval); this._interval = null; }
    this._timerRunning = false;
  },

  // 5/10/15 分钟档位，切换即重置计时
  onDurationTap: function (e) {
    var m = parseInt(e.currentTarget.dataset.min, 10);
    if (!m || m === this.data.duration) return;
    this.stopTimer();
    this.setData({ duration: m, timerLeft: m * 60, timerText: pad(m) + ':00', timerRunning: false });
  },

  onTimerToggle: function () {
    var self = this;
    if (this._timerRunning) {
      this.stopTimer();
      this.setData({ timerRunning: false });
      return;
    }
    this._timerRunning = true;
    this.setData({ timerRunning: true });
    this._interval = setInterval(function () {
      var left = self.data.timerLeft - 1;
      if (left <= 0) {
        self.stopTimer();
        self.setData({ timerLeft: 0, timerText: '00:00', timerRunning: false });
        wx.showToast({ title: '时间到，记一笔吧', icon: 'none' });
        return;
      }
      self.setData({ timerLeft: left, timerText: pad(Math.floor(left / 60)) + ':' + pad(left % 60) });
    }, 1000);
  },

  onTimerReset: function () {
    this.stopTimer();
    this.setData({ timerLeft: this.data.duration * 60, timerText: pad(this.data.duration) + ':00', timerRunning: false });
  },

  onContentInput: function (e) {
    this.setData({ content: e.detail.value });
  },

  // 防重入：Toast 期间连点会写出两条记录
  onRecord: function () {
    var self = this;
    if (this._recording) return;
    this._recording = true;
    var content = (this.data.content || '').trim() || this.data.actionTitle || ('练一次' + this.data.skillName);
    var duration = this.data.duration;
    var date = this.data.today || store.todayStr();
    var res;
    if (this.data.isTrial) {
      res = store.addTrial({ commonId: this.data.commonId, content: content, duration: duration, date: date });
    } else {
      res = store.checkin(this.data.skillId, { content: content, duration: duration, date: date });
    }
    this.stopTimer();
    this._recording = false;
    if (res.error) { wx.showToast({ title: rules.errorText(res.error), icon: 'none' }); return; }
    var q = this.data.isTrial ? ('trial=' + res.data.id + '&common=' + this.data.commonId)
      : ('skill=' + this.data.skillId);
    wx.navigateTo({ url: '/pages/feedback/feedback?' + q });
  },

  onClose: function () {
    this.stopTimer();
    var pages = (typeof getCurrentPages === 'function') ? getCurrentPages() : [];
    if (pages.length > 1) wx.navigateBack();
    else wx.switchTab({ url: '/pages/catalog/catalog' });
  }
});
