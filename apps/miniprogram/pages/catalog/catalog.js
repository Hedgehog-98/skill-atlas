// 技能目录独立页：全技能检索 + 分组（9 类，展示维度）+ 状态筛选。
// 注意：这里的 group 是「分组」，不是技能表单里的「领域」(domain，25 类)。
// 数据全部复用 store/atlas-view 的纯函数，不复制图谱页逻辑。
var store = require('../../utils/store.js');
var view = require('../../utils/atlas-view.js');
var themeApply = require('../../utils/theme-apply.js');

Page({
  data: {
    themeClass: 'theme-ink',
    keyword: '',
    activeGroup: 'all',
    activeStatus: 'all',
    // 「常用」快捷筛选：不是领域也不是标签，是视图口径——
    //   mine：我的常用（本地派生，按练习次数倒序，只含练过的技能）
    //   lib ：常用技能库（内置 70 条精选，按分组浏览，供不知道建什么的人参考）
    activeQuick: '',
    frequentCount: 0,
    commonGroups: [],
    commonCount: 0,
    groups: [],
    statusTabs: [],
    sections: [],
    resultCount: 0,
    totalCount: 0,
    hasFilter: false
  },

  onLoad: function () { themeApply.applyTo(this); },

  onShow: function () {
    themeApply.applyTo(this);
    this.refresh();
  },

  // 所有派生纯函数集中在这里，输入只有 store 状态 + 筛选条件
  refresh: function () {
    var d = store.getState().data;
    var nodes = view.deriveNodes(d.skills);
    var groups = d.groups || store.GROUPS;
    var frequent = view.frequentNodes(nodes, d.checkins);

    // 常用技能库（内置 70 条）：按分组聚合成 { group, name, color, items }，空组不输出
    var commonRaw = [];
    var commonAll = d.commonSkills || store.COMMON_SKILLS || [];
    for (var c0 = 0; c0 < commonAll.length; c0++) {
      var cs = commonAll[c0];
      var dom = null;
      for (var dj = 0; dj < (d.domains || []).length; dj++) if (d.domains[dj].id === cs.domain) dom = d.domains[dj];
      commonRaw.push({
        id: cs.id, name: cs.name, domain: cs.domain, group: dom ? dom.group : 'other',
        domainName: dom ? dom.name : '其他', levelGoal: cs.levelGoal, goal: cs.goal
      });
    }
    var commonSections = view.groupNodes(commonRaw, groups);

    var keyword = this.data.keyword;
    var activeStatus = this.data.activeStatus;
    var activeGroup = this.data.activeGroup;
    var activeQuick = this.data.activeQuick;

    // 搜索结果：名称 / 目标 / 领域名 / 别名（PS→设计、剪映→视频剪辑、整理师→居家收纳）
    var searched = view.searchNodes(nodes, keyword);
    var statusFiltered = view.filterNodes(searched, 'all', activeStatus);
    var groupFiltered = [];
    for (var gi = 0; gi < statusFiltered.length; gi++) {
      var node = statusFiltered[gi];
      if (activeGroup === 'all' || node.group === activeGroup) groupFiltered.push(node);
    }
    var sections = view.groupNodes(groupFiltered, groups);
    var resultCount = groupFiltered.length;

    // 「我的常用」：把本地派生出的常用集合再过一遍同样的 搜索 → 状态 → 分组 筛选
    if (activeQuick === 'mine') {
      var freqSearched = view.searchNodes(frequent, keyword);
      var freqFiltered = view.filterNodes(freqSearched, 'all', activeStatus);
      var freqGrouped = [];
      for (var fi = 0; fi < freqFiltered.length; fi++) {
        if (activeGroup === 'all' || freqFiltered[fi].group === activeGroup) freqGrouped.push(freqFiltered[fi]);
      }
      sections = view.groupNodes(freqGrouped, groups);
      resultCount = freqGrouped.length;
    }

    var counts = view.statusCounts(nodes);
    var statusTabs = view.tabsWithCounts([
      { id: 'all', name: '全部' },
      { id: 'active', name: '学习中' },
      { id: 'done', name: '已点亮' },
      { id: 'locked', name: '未解锁' }
    ], counts);

    this.setData({
      groups: groups,
      statusTabs: statusTabs,
      sections: sections,
      frequentCount: frequent.length,
      commonGroups: commonSections,
      commonCount: commonRaw.length,
      resultCount: resultCount,
      totalCount: nodes.length,
      hasFilter: !!(keyword || activeGroup !== 'all' || activeStatus !== 'all' || activeQuick)
    });
  },

  onSearch: function (e) {
    this.setData({ keyword: (e.detail && e.detail.value) || '' }, this.refresh);
  },

  onClearSearch: function () {
    this.setData({ keyword: '' }, this.refresh);
  },

  onGroupTap: function (e) {
    this.setData({ activeGroup: e.currentTarget.dataset.id || 'all' }, this.refresh);
  },

  onStatusTap: function (e) {
    this.setData({ activeStatus: e.currentTarget.dataset.id || 'all' }, this.refresh);
  },

  // 常用快捷筛选：再点一次取消
  onQuickTap: function (e) {
    var id = e.currentTarget.dataset.id || '';
    this.setData({ activeQuick: this.data.activeQuick === id ? '' : id }, this.refresh);
  },

  onReset: function () {
    this.setData({ keyword: '', activeGroup: 'all', activeStatus: 'all', activeQuick: '' }, this.refresh);
  },

  // 常用库条目点进新建表单（预填常用技能 id，表单 onLoad 时带入骨架）
  goFormCommon: function (e) {
    var id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: '/pages/skill-form/skill-form?common=' + id });
  },

  goDetail: function (e) {
    var id = e.currentTarget.dataset.id;
    if (!id) return;
    wx.navigateTo({ url: '/pages/skill-detail/skill-detail?id=' + id });
  },

  goForm: function () {
    wx.navigateTo({ url: '/pages/skill-form/skill-form' });
  },

  goBack: function () {
    navBack();
  }
});

// 独立函数便于测试注入：栈深为 1 时回 tab 首页
function navBack() {
  var pages = (typeof getCurrentPages === 'function') ? getCurrentPages() : [];
  if (pages.length > 1) wx.navigateBack();
  else wx.switchTab({ url: '/pages/index/index' });
}
