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

  // 所有派生纯函数集中在这里，输入只有 store 状态 + 三个筛选条件
  refresh: function () {
    var d = store.getState().data;
    var nodes = view.deriveNodes(d.skills);
    var groups = d.groups || store.GROUPS;

    // 搜索 → 状态筛选 → 分组（用 9 类 group 作浏览维度；领域是 25 类数据属性，不在这层）
    var searched = view.searchNodes(nodes, this.data.keyword);
    var statusFiltered = view.filterNodes(searched, 'all', this.data.activeStatus);
    var activeGroup = this.data.activeGroup;
    var groupFiltered = [];
    for (var gi = 0; gi < statusFiltered.length; gi++) {
      var node = statusFiltered[gi];
      if (activeGroup === 'all' || node.group === activeGroup) groupFiltered.push(node);
    }
    var sections = view.groupNodes(groupFiltered, groups);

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
      resultCount: groupFiltered.length,
      totalCount: nodes.length,
      hasFilter: !!(this.data.keyword || this.data.activeGroup !== 'all' || this.data.activeStatus !== 'all')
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

  onReset: function () {
    this.setData({ keyword: '', activeGroup: 'all', activeStatus: 'all' }, this.refresh);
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
