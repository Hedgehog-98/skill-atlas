var store = require('../../utils/store.js');
var view = require('../../utils/atlas-view.js');
var themeApply = require('../../utils/theme-apply.js');

Page({
  data: {
    stats: {},
    skillBadges: [],
    achievements: [],
    litCount: 0,
    skillTotal: 0,
    litPercent: 0,
    achLitCount: 0,
    achTotal: 0,
    streakDays: 0,
    activeTab: 'skill',
    // 成就印详情：未达成的也要能点开，否则「还差 3 个」这句话没处说。
    showAch: false,
    achDetail: null,
    themeClass: 'theme-ink'
  },

  onShow: function () { themeApply.applyTo(this); this.refresh(); },

  refresh: function () {
    var d = store.getState().data;
    var skillBadges = [];
    var lit = 0;
    for (var i = 0; i < d.skills.length; i++) {
      var s = d.skills[i];
      // 历史印章保留：重开过的技能曾有落印，仍算 earned，但标记 reopened 以便区分
      var history = s.badgeHistory || [];
      var lastLit = history.length ? history[history.length - 1] : null;
      var earned = s.isDone || lastLit != null;
      if (earned) lit++;
      var sealDate = s.status === 'done' ? s.completedAt : (lastLit ? lastLit.litAt : '');
      skillBadges.push({
        id: s.id, name: s.name, icon: s.icon, color: s.domainColor,
        domainName: s.domainName, earned: earned,
        reopened: !s.isDone && lastLit != null,
        // 落印日期用中文写法；completedAt 可能是兜底文案，先判格式再决定要不要后缀
        date: this.fmtSealDate(sealDate)
      });
    }
    var achEarned = 0;
    for (var j = 0; j < d.badges.length; j++) if (d.badges[j].earned) achEarned++;

    // 印面字：一个字，撞字退两字。emoji 印面已废弃（见 utils/atlas-view.js）
    var skillGlyphs = view.sealGlyphs(skillBadges);
    for (var g = 0; g < skillBadges.length; g++) skillBadges[g].glyph = skillGlyphs[g];
    var achievements = d.badges || [];
    var achGlyphs = view.sealGlyphs(achievements);
    var achList = [];
    for (var a = 0; a < achievements.length; a++) {
      var item = {};
      for (var k in achievements[a]) if (achievements[a].hasOwnProperty(k)) item[k] = achievements[a][k];
      item.glyph = achGlyphs[a];
      // 成就印落库了 earnedAt，达成时显示「11-20 获得」
      item.dateLabel = (achievements[a].earned && achievements[a].earnedAt)
        ? this.fmtSealDate(achievements[a].earnedAt) + ' 获得' : '';
      achList.push(item);
    }

    // 近 7 周打卡天数（去重，一天算一次）
    var seen = {}, days = 0, checkins = d.checkins || [];
    for (var c = 0; c < checkins.length; c++) {
      var dt = checkins[c] && checkins[c].date;
      if (typeof dt === 'string' && !seen[dt]) { seen[dt] = 1; days++; }
    }
    this.setData({
      stats: d.stats,
      skillBadges: skillBadges,
      achievements: achList,
      litCount: lit,
      skillTotal: skillBadges.length,
      // 百分比在 JS 侧取整，避免 WXML 内联浮点运算产生 33.33333333333336%
      litPercent: skillBadges.length ? Math.round(lit * 100 / skillBadges.length) : 0,
      achLitCount: achEarned,
      achTotal: achList.length,
      streakDays: days
    });
  },

  // 把 2026-11-20 压成 11-20；不是日期就原样返回（"已完成"这类兜底文案不加工）
  fmtSealDate: function (v) {
    var s = typeof v === 'string' ? v : '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s.slice(5);
    return s;
  },

  onTab: function (e) { this.setData({ activeTab: e.currentTarget.dataset.tab }); },

  noop: function () {},

  // 成就印详情：把「还差多少」和「获得日期」说清楚。
  // 之前成就印只能看，点不动——筛选栏写着「成就印 8」，8 枚里达成几枚、
  // 差的那几枚差在哪儿，全靠用户自己翻。这是「只做视觉不做业务」的典型。
  openAch: function (e) {
    var id = e.currentTarget.dataset.id;
    var list = this.data.achievements || [];
    var found = null;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) found = list[i];
    if (!found) return;
    this.setData({
      showAch: true,
      achDetail: {
        id: found.id, name: found.name, tier: found.tier, desc: found.desc,
        // 稀有度(tier)与印类别(category)是两个正交维度，分别展示——
        // 「黄金·坚持类」和「黄金·点亮类」不是一回事，别再混成一行。
        categoryName: found.categoryName || '',
        glyph: found.glyph, earned: found.earned, earnedAt: found.earnedAt || '',
        dateLabel: found.dateLabel || '',
        current: found.current || 0, target: found.target || 0,
        progress: found.progress || 0,
        remain: Math.max(0, (found.target || 0) - (found.current || 0)),
        // 指标名说人话：doneSkills → 点亮技能
        metricText: this.metricText(found.metric)
      }
    });
  },

  closeAch: function () { this.setData({ showAch: false }); },

  metricText: function (metric) {
    var map = {
      doneSkills: '已点亮技能',
      domainLitCount: '点亮领域数',
      streak: '连续打卡天数',
      totalCheckins: '累计打卡次数',
      doneGoals: '完成子目标数',
      totalPlans: '学习计划数'
    };
    return map[metric] || '当前进度';
  },

  goDetail: function (e) {
    wx.navigateTo({ url: '/pages/skill-detail/skill-detail?id=' + e.currentTarget.dataset.id });
  }
});
