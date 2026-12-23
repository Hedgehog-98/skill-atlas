var store = require('../../utils/store.js');
var themeApply = require('../../utils/theme-apply.js');

// 事件类型：只留标签与语义色名，颜色交给 WXSS。
// 原来把 hex 写死在这里，内联样式不参与主题切换——切到靛青后
// 「点亮徽章」仍是朱砂，一眼就露馅。改成 class 后跟着 var(--accent) 走。
// emoji 字段一并删掉：这些图标从来没有被渲染过（标签只显示文字），是死代码。
//
// 标签一律两个字：这一列是"事件类型"，不是文案。原来「点亮徽章」四个字
// 把标签撑到比「打卡」宽 40%，一行里标签列参差不齐，正文起点跟着抖。
var TYPE_META = {
  complete: { label: '点亮', color: 'accent' },
  checkin: { label: '打卡', color: 'moss' },
  goal: { label: '完成', color: 'goal' },
  create: { label: '创建', color: 'slate' },
  plan: { label: '计划', color: 'ochre' },
  reopen: { label: '重启', color: 'muted' },
  remove: { label: '删除', color: 'accent' },
  restore: { label: '恢复', color: 'slate' }
};

Page({
  data: {
    groups: [],
    totalEvents: 0,
    totalSkills: 0,
    monthSummary: null,
    filterType: 'all',
    filterTabs: [
      { id: 'all', name: '全部' },
      { id: 'complete', name: '点亮' },
      { id: 'checkin', name: '打卡' },
      { id: 'goal', name: '完成' },
      { id: 'plan', name: '计划' }
    ],
    themeClass: 'theme-ink'
  },

  onShow: function () { themeApply.applyTo(this); this.refresh(); },

  refresh: function () {
    var d = store.getState().data;
    var events = d.events || [];
    var self = this;

    // 技能 id → 名称/领域。一条流水只说「打卡：精读 MDN 文档」，
    // 三个月后回看根本不知道是哪项技能的——补一行「语言 · 技术英语阅读」。
    var skillMap = {};
    for (var s = 0; s < (d.skills || []).length; s++) {
      skillMap[d.skills[s].id] = d.skills[s];
    }

    // 筛选条带上条数：四个 chip 里有三个可能是空的，不带计数就点进去才发现是空的
    var counts = { all: events.length };
    for (var c = 0; c < events.length; c++) {
      var t = events[c] && events[c].type;
      if (t) counts[t] = (counts[t] || 0) + 1;
    }
    var filterTabs = [];
    for (var f = 0; f < this.data.filterTabs.length; f++) {
      var tab = this.data.filterTabs[f];
      filterTabs.push({ id: tab.id, name: tab.name, count: counts[tab.id] || 0 });
    }

    var filtered = events.filter(function (e) {
      return self.data.filterType === 'all' || e.type === self.data.filterType;
    });
    // 按日期分组
    var groupMap = {};
    var order = [];
    for (var i = 0; i < filtered.length; i++) {
      var ev = filtered[i];
      var meta = TYPE_META[ev.type] || TYPE_META.create;
      var sk = skillMap[ev.skillId];
      // 上下文行：只在正文没提到这个技能名时才补。
      // 「点亮徽章「Git 协作」」+「软技能 · Git 协作」是同一句话说两遍；
      // 空着比重复好，所以宁可少一行。
      var ctx = '';
      if (sk && sk.name && String(ev.text || '').indexOf(sk.name) === -1) {
        ctx = (sk.domainName || '其他') + ' · ' + sk.name;
      }
      var item = {
        id: ev.id, text: ev.text, time: ev.time, type: ev.type,
        label: meta.label, colorName: meta.color,
        context: ctx
      };
      if (!groupMap[ev.date]) { groupMap[ev.date] = []; order.push(ev.date); }
      groupMap[ev.date].push(item);
    }
    var groups = [];
    // 流水必须新在上：按日期倒序，同一天内后发生的在前
    order.sort(function (a, b) { return a < b ? 1 : (a > b ? -1 : 0); });
    for (var j = 0; j < order.length; j++) {
      var items = groupMap[order[j]];
      items.sort(function (a, b) {
        var ta = a.time || '', tb = b.time || '';
        return ta < tb ? 1 : (ta > tb ? -1 : 0);
      });
      groups.push({ date: order[j], label: this.formatDateLabel(order[j]), items: items });
    }
    // 月度小结：只算本月真实事件，不编造练习天数
    var month = store.todayStr().slice(0, 7);
    var checkins = 0, lights = 0, monthEvents = 0;
    for (var m = 0; m < events.length; m++) {
      if (String(events[m].date || '').indexOf(month) !== 0) continue;
      monthEvents++;
      if (events[m].type === 'checkin') checkins++;
      if (events[m].type === 'complete') lights++;
    }
    var monthSummary = monthEvents > 0 ? {
      title: parseInt(month.split('-')[1], 10) + ' 月小结',
      text: '练习 ' + checkins + ' 次 · 点亮 ' + lights + ' 项技能 · 留下 ' + monthEvents + ' 条记录'
    } : null;

    this.setData({
      groups: groups, totalEvents: events.length, filterTabs: filterTabs,
      monthSummary: monthSummary,
      // 空态要分「没建技能」和「建了但没练」两种——说错话比不说更糟
      totalSkills: (d.skills || []).length
    });
  },

  formatDateLabel: function (dateStr) {
    var t = store.todayStr();
    var yest = store.addDays(t, -1);
    if (dateStr === t) return '今天';
    if (dateStr === yest) return '昨天';
    var parts = dateStr.split('-');
    return parseInt(parts[1], 10) + '月' + parseInt(parts[2], 10) + '日';
  },

  onFilter: function (e) {
    this.setData({ filterType: e.currentTarget.dataset.id }, this.refresh);
  },

  // 空态出口：没建技能时直接送到图谱页（tab，用 switchTab）
  goAtlas: function () {
    wx.switchTab({ url: '/pages/index/index' });
  }
});
