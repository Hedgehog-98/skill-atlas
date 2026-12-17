var store = require('../../utils/store.js');
var view = require('../../utils/atlas-view.js');
var rules = require('../../utils/rules.js');
var themeApply = require('../../utils/theme-apply.js');
var nav = require('../../utils/nav.js');

Page({
  data: {
    skill: null,
    id: '',
    relatedEvents: [],
    trace: [],
    traceDone: 0,
    annotations: [],
    showNoteModal: false,
    noteValue: '',
    noteFocus: false,
    practiceContent: '',
    practiceDuration: '',
    practiceGoalId: '',
    practiceGoalLabel: '不关联子目标',
    practiceGoals: [],
    practiceList: [],
    practiceTotal: 0,
    // 点亮确认 + 落印：整个产品最重要的一个时刻，不走系统弹框。
    // 系统 modal 只能塞一段文字，摆不下「掌握标准 + 核对清单 + 练习证据」，
    // 而这三样正是「点亮」和「点个完成」的区别。
    showLight: false,
    lightPhase: 'confirm',       // confirm → sealed
    lightSummary: null,
    lightDate: '',
    lightSealGlyph: '',
    showEvidence: false,
    evidence: null,
    themeClass: 'theme-ink'
  },

  onLoad: function (options) {
    this.setData({ id: options.id || '' });
    // 从计划页「去记录」进来时带 open=checkin，落地就把练习弹层摊开——
    // 否则点「去记录」只是到了详情页，还要再点一次打卡，链路断一截。
    this._openCheckin = options && options.open === 'checkin';
  },

  onShow: function () {
    themeApply.applyTo(this);
    this.refresh();
    if (this._openCheckin) {
      this._openCheckin = false;   // 只自动开一次，返回时不要再弹
      if (this.data.skill && !this.data.skill.isLocked) this.onCheckin();
    }
  },

  // 落印相有一个 2.2 秒的定时器。页面被销毁时不清掉，
  // 回调里还会对已销毁的页面 setData——轻则告警，重则下一次进页面串场。
  onUnload: function () {
    if (this._lightTimer) { clearTimeout(this._lightTimer); this._lightTimer = null; }
  },

  onHide: function () {
    if (this._lightTimer) { clearTimeout(this._lightTimer); this._lightTimer = null; }
  },

  refresh: function () {
    var state = store.getState().data;
    var id = this.data.id;
    var found = null;
    for (var i = 0; i < state.skills.length; i++) {
      if (state.skills[i].id === id) { found = state.skills[i]; break; }
    }
    if (!found) {
      wx.showToast({ title: rules.errorText('NOT_FOUND'), icon: 'none' });
      return;
    }
    var related = [];
    var events = state.events || [];
    for (var j = 0; j < events.length && related.length < 5; j++) {
      if (events[j].skillId === id) related.push(events[j]);
    }

    // 练习痕迹：这个技能自己的 49 格
    var dates = [];
    var checkins = state.checkins || [];
    for (var c = 0; c < checkins.length; c++) {
      if (checkins[c] && checkins[c].skillId === id && typeof checkins[c].date === 'string') {
        dates.push(checkins[c].date);
      }
    }
    var trace = view.trace49(dates, this.todayStr());
    var done = 0;
    for (var t = 0; t < trace.length; t++) if (trace[t].on) done++;
    // 这个技能的总练习次数：下面只列最近 5 条，入口文案要用真实总数。
    // dates 只收了合法日期的练习，这里按 skillId 数全量，口径与全屏页一致。
    var practiceTotal = 0;
    for (var pt = 0; pt < checkins.length; pt++) {
      if (checkins[pt] && checkins[pt].skillId === id) practiceTotal++;
    }

    // 最近 5 条练习记录：让「痕迹可回看」真的能点开看内容，不只是格子。
    var practiceList = [];
    for (var pc = checkins.length - 1; pc >= 0 && practiceList.length < 5; pc--) {
      var ck = checkins[pc];
      if (!ck || ck.skillId !== id) continue;
      var gid = ck.goalId || '';
      var goalText = '';
      var gs = found.goals || [];
      for (var gg = 0; gg < gs.length; gg++) if (gs[gg].id === gid) goalText = gs[gg].text || '';
      practiceList.push({
        id: ck.id,
        date: ck.date,
        content: ck.content || '完成一次练习',
        note: ck.note || '',
        duration: ck.duration || 0,
        goalText: goalText
      });
    }

    // 器具：用户在表单里选过就尊重，否则自动派生
    var motif = (found.motif && typeof found.motif === 'string') ? found.motif : view.motifOf(found);

    var decorated = {};
    for (var k in found) { if (found.hasOwnProperty(k)) decorated[k] = found[k]; }
    decorated.motifSrc = view.motifPath(motif);
    // limit 传 0：详情页参数列表占满整行，子目标原文必须完整显示。
    // 图谱页注解栏只有 126rpx 宽，那里才需要压到 12 字。
    decorated.annotations = view.annotationsOf(found, 0);

    this.setData({
      skill: decorated,
      relatedEvents: related,
      trace: trace,
      traceDone: done,
      practiceList: practiceList,
      practiceTotal: practiceTotal,
      annotations: decorated.annotations
    });
  },

  todayStr: function () {
    var d = new Date();
    var m = d.getMonth() + 1, dd = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' + m : m) + '-' + (dd < 10 ? '0' + dd : dd);
  },

  onToggleGoal: function (e) {
    var goalId = e.currentTarget.dataset.gid;
    if (this.data.skill.isDone) {
      wx.showToast({ title: rules.errorText('ALREADY_DONE'), icon: 'none' });
      return;
    }
    var res = store.toggleGoal(this.data.id, goalId);
    this.applyResult(res);
  },

  // 点亮是产品最重要的一个视觉时刻（蓝图 5.5），所以不走系统 modal：
  // 1) 系统 modal 的 content 不渲染换行，摆不下「掌握标准 + 子目标清单 + 练习证据」；
  // 2) 倾印需要动画落点，modal 里做不了；
  // 3) 原来「没有子目标也能点亮」只用一句警告带过，等于把无证据的点亮正常化。
  // 现在的做法：把「凭什么点亮」摊开给用户核对，缺证据时明说缺什么，但不硬拦——
  // 硬拦会把「我练了很多但没写子目标」的人挡在门外，那是另一种撒谎。
  onComplete: function () {
    if (this.data.skill.isLocked) {
      wx.showToast({ title: rules.errorText('LOCKED'), icon: 'none' });
      return;
    }
    var d = store.getState().data;
    var id = this.data.id;
    var cks = d.checkins || [];
    var count = 0, lastDate = '', daySet = {}, days = 0;
    for (var i = 0; i < cks.length; i++) {
      var ck = cks[i];
      if (!ck || ck.skillId !== id) continue;
      count++;
      if (typeof ck.date === 'string' && ck.date) {
        if (!daySet[ck.date]) { daySet[ck.date] = 1; days++; }
        if (ck.date > lastDate) lastDate = ck.date;
      }
    }
    var goals = (this.data.skill && this.data.skill.goals) || [];
    var doneGoals = 0;
    for (var g = 0; g < goals.length; g++) if (goals[g].done) doneGoals++;
    this.setData({
      showLight: true,
      lightPhase: 'confirm',
      lightSealGlyph: view.glyphOf(this.data.skill.name),
      lightDate: store.todayStr(),
      lightSummary: {
        name: this.data.skill.name,
        goal: this.data.skill.goal || '',
        goalTotal: goals.length,
        goalDone: doneGoals,
        goals: goals,
        practiceCount: count,
        practiceDays: days,
        lastPractice: lastDate,
        // 证据判断：练过，或子目标勾了一部分。两者都没有就是「零证据点亮」
        hasEvidence: count > 0 || doneGoals > 0
      }
    });
  },

  // 倾印：落库后切到 sealed 相，停留约 2.2 秒，用户点任意处进入档案
  confirmLight: function () {
    var self = this;
    if (this._lighting) return;
    this._lighting = true;
    var res = store.completeSkill(this.data.id);
    if (res.error) {
      this._lighting = false;
      wx.showToast({ title: rules.errorText(res.error), icon: 'none' });
      return;
    }
    this.refresh();
    this.setData({ lightPhase: 'sealed' });
    // 2.2 秒足够看清印面，又不至于把人卡在这儿
    this._lightTimer = setTimeout(function () {
      if (self.data.showLight) self.closeLight();
    }, 2200);
  },

  closeLight: function () {
    if (this._lightTimer) { clearTimeout(this._lightTimer); this._lightTimer = null; }
    this._lighting = false;
    this.setData({ showLight: false, lightPhase: 'confirm' });
  },

  onReopen: function () {
    var self = this;
    wx.showModal({
      title: '重新开启',
      content: '将「' + this.data.skill.name + '」恢复为学习中？',
      confirmColor: themeApply.confirmColor(),
      success: function (r) {
        if (r.confirm) self.applyResult(store.reopenSkill(self.data.id));
      }
    });
  },

  onCheckin: function () {
    // 打开练习记录弹层：重置全部字段，子目标选项从当前技能取（未完成的排前面）
    // 标志位也在这里归位：上次提交成功后它留在 true，防止退场动画里的连点；
    // 重新打开弹层就是一次新的提交意图。
    this._checking = false;
    var goals = (this.data.skill && this.data.skill.goals) ? this.data.skill.goals : [];
    var options = [{ id: '', text: '不关联子目标' }];
    var i;
    for (i = 0; i < goals.length && !goals[i].done; i++) options.push({ id: goals[i].id, text: goals[i].text });
    for (i = 0; i < goals.length && goals[i].done; i++) options.push({ id: goals[i].id, text: goals[i].text + '（已完成）' });
    this.setData({
      showNoteModal: true, noteValue: '', noteFocus: false,
      practiceContent: '', practiceDuration: '', practiceGoalId: '',
      practiceGoalLabel: '不关联子目标', practiceGoals: options
    });
  },

  onNoteInput: function (e) {
    this.setData({ noteValue: e.detail.value });
  },

  onPracticeContent: function (e) { this.setData({ practiceContent: e.detail.value }); },
  onPracticeDuration: function (e) { this.setData({ practiceDuration: e.detail.value }); },

  onPracticeGoal: function (e) {
    var idx = parseInt(e.detail.value, 10);
    var opts = this.data.practiceGoals || [];
    var picked = opts[idx] || opts[0];
    this.setData({
      practiceGoalId: picked.id || '',
      practiceGoalLabel: picked.id ? picked.text : '不关联子目标'
    });
  },

  onNoteFocus: function () { this.setData({ noteFocus: true }); },
  onNoteBlur: function () { this.setData({ noteFocus: false }); },

  closeNote: function () {
    this.setData({ showNoteModal: false });
  },

  // 弹层内部空手势的落点。必须是有名字的函数：
  // catchtap="" 是空字符串，实测拦不住冒泡——点弹层标题或输入框空白处
  // 会直接冒到遮罩，弹层当场关掉，用户以为"点一下就没了"。
  noop: function () {},

  confirmCheckin: function () {
    // 防重入：Toast 有 600ms 才返回，这期间弹层按钮还点得动——连点两次会写两条一样的记录。
    if (this._checking) return;
    // 内容与心得至少写一样：两样都空时落库是一条什么也没有的空记录，
    // 列表里只能显示成"完成一次练习"，对回看毫无价值——和全屏页同口径，在这里就拦住。
    var wroteContent = this.data.practiceContent.trim();
    var wroteNote = this.data.noteValue.trim();
    if (!wroteContent && !wroteNote) {
      wx.showToast({ title: '写一句练了什么', icon: 'none' });
      return;
    }
    this._checking = true;
    var minutes = parseInt(this.data.practiceDuration, 10);
    if (isNaN(minutes) || minutes < 0) minutes = 0;
    // 只写了心得时把它提升成内容：否则列表主文案会显示成"完成一次练习"，
    // 用户写的那句话反而退成副文案。有内容时心得独立保留。
    var res = store.checkin(this.data.id, {
      content: wroteContent || wroteNote,
      note: wroteContent ? wroteNote : '',
      duration: minutes,
      goalId: this.data.practiceGoalId
    });
    if (res.error) {
      this._checking = false;
      wx.showToast({ title: rules.errorText(res.error), icon: 'none' });
      return;
    }
    this.setData({ showNoteModal: false });
    // 标志位不在这里放开：落库虽然同步，但 setData 关弹层是异步的，
    // 退场动画里按钮还能被点到，放开等于没防。等下次 onCheckin 打开弹层时重置。
    this.applyResult(res, function () {
      wx.showToast({ title: '已记录 · +5经验', icon: 'none' });
    });
  },

  // 点亮依据用自定义面板展示：system modal 的 content 不渲染换行，长文本会挤成一段。
  // 重开过的技能查的是最后一枚历史印章——否则"曾落印"点进去是一片空白。
  onViewEvidence: function () {
    var res = store.getBadgeEvidence(this.data.id);
    if (res.error) {
      wx.showToast({ title: rules.errorText('NO_EVIDENCE'), icon: 'none' });
      return;
    }
    var ev = res.data;
    var pre = [];
    var list = ev.prerequisites || [];
    for (var j = 0; j < list.length; j++) pre.push((list[j].name || list[j].id) + '（' + list[j].status + '）');
    // 多次落印时要标明"这是哪一次"，否则用户看到两个不同日期会以为是数据错乱
    var total = res.total || 0;
    var headline = total > 1 ? ('第 ' + res.index + ' 次落印 · 共 ' + total + ' 次') : '';
    this.setData({ showEvidence: true, evidence: {
      litAt: ev.litAt,
      whyLearn: ev.whyLearn || '',
      goals: ev.goals || [],
      prereqText: pre.join('、'),
      headline: headline,
      isHistory: !this.data.skill.isDone
    } });
  },

  closeEvidence: function () { this.setData({ showEvidence: false }); },

  onEdit: function () {
    wx.navigateTo({ url: '/pages/skill-form/skill-form?id=' + this.data.id });
  },

  // 完整练习历史进全屏页，带当前技能 id 预筛——
  // 从详情页点进去只看这一项，从「我的」进去看全部。
  goPractice: function () {
    wx.navigateTo({ url: '/pages/practice/practice?id=' + this.data.id });
  },

  onDelete: function () {
    var self = this;
    // 标志位必须在「弹框弹出前」就置上。
    // 只在 success 里置是不够的：确认框还没关时用户完全可以再点一次删除，
    // 于是叠出第二个框；两个框都点确定，第二条就在删空气（甚至删到别的技能）。
    if (this._deleting) return;
    this._deleting = true;
    wx.showModal({
      title: '删除技能',
      content: '确认删除「' + this.data.skill.name + '」？可在「我的 → 数据 → 已删除技能」恢复。',
      confirmColor: themeApply.confirmColor(),
      success: function (r) {
        if (!r.confirm) {
          self._deleting = false;  // 取消要放开，否则之后再也删不掉
          return;
        }
        var res = store.removeSkill(self.data.id);
        if (res.error) {
          self._deleting = false;
          wx.showToast({ title: rules.errorText(res.error), icon: 'none' });
          return;
        }
        wx.showToast({ title: '已删除', icon: 'none' });
        nav.backLater('pages/index/index');
      },
      // 弹框被系统收走（返回键/切后台）时也要放开，否则删除按钮永久失效
      fail: function () { self._deleting = false; }
    });
  },

  applyResult: function (res, cb) {
    if (res.error) {
      wx.showToast({ title: rules.errorText(res.error), icon: 'none' });
      return;
    }
    this.refresh();
    if (cb) cb();
  }
});
