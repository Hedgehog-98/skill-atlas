var store = require('../../utils/store.js');
var rules = require('../../utils/rules.js');
var view = require('../../utils/atlas-view.js');
var themeApply = require('../../utils/theme-apply.js');
var theme = require('../../utils/theme.js');

// 等级序数：六级封顶，写死比算「第 N 级」更省事，也避免出现「第 7 级」这种不存在的东西
var ORDINALS = ['一级', '二级', '三级', '四级', '五级', '六级'];

Page({
  data: {
    profile: {},
    stats: {},
    level: {},
    nextLevel: null,
    showEdit: false,
    editName: '',
    editTitle: '',
    showImport: false,
    importText: '',
    // FR-27：导入差异预览（粘贴后点预览才生成；未预览时 confirmImport 只提示先预览）
    importPreview: null,
    // FR-26：可恢复的已删除技能
    deletedSkills: [],
    version: '1.0',
    head: null,
    mirrorOn: false,
    themes: [],
    themeId: 'ink',
    showLevels: false,
    levelText: '',
    levelRows: [],
    expRules: [],
    domainDist: null,
    // V2.0：成就印概览 + 成长卡片 / 技能配方（Q3：仅本地生成文本）
    awardCount: 0,
    sealList: [],
    showRecipe: false,
    recipeSkillNames: [],
    recipeSkillIndex: 0,
    recipeText: '',
    // 容量：只在接近微信单 key 1MB 上限时才说。平时不显示——
    // "已用 3%" 是纯噪音，用户既不关心也无从行动。
    storage: null,
    nameFocus: false,
    titleFocus: false,
    importFocus: false,
    themeClass: 'theme-ink'
  },

  onShow: function () { themeApply.applyTo(this); this.refresh(); },

  refresh: function () {
    var d = store.getState().data;
    // 领域能力分布：技能只在 decorateState 里带 group，deriveNodes 才是页面通用形态。
    // 这里直接用 decorateSkill 的结果（d.skills 已带 group），省一次派生。
    var nodes = view.deriveNodes(d.skills);
    var badges = (d.badges || []).filter(function (b) { return b.kind === 'achievement'; });
    var awardCount = 0;
    for (var bi = 0; bi < badges.length; bi++) if (badges[bi].earned) awardCount++;
    function catEarned(cat) {
      for (var k = 0; k < badges.length; k++) if (badges[k].category === cat && badges[k].earned) return true;
      return false;
    }
    var sealList = [
      { glyph: '初', name: '起步', lit: catEarned('start') },
      { glyph: '恒', name: '坚持', lit: catEarned('persist') },
      { glyph: '伍', name: '点亮', lit: catEarned('light') },
      { glyph: '专', name: '精进', lit: catEarned('depth') }
    ];
    this.setData({
      profile: d.profile, stats: d.stats,
      awardCount: awardCount, sealList: sealList,
      level: d.stats.level, nextLevel: d.stats.nextLevel,
      // 等级行：不再渲染 emoji，改成「见习者 · 二级」
      levelText: this.levelLine(d.stats.level, d.stats.levelIndex || 0),
      // 主指标收敛：这里不再重复一遍所有数字，只给一个"我在变强"的答案
      head: view.headStat(d.stats, d.skills, d.checkins),
      // 分组分布：9 组摊开，空的那块也留着——它本身就是信息
      domainDist: view.domainDistribution(nodes, d.groups, d.checkins),
      // 镜像是否真的在：不打空头支票，能显示才说"已开启自动兜底"
      mirrorOn: store.hasMirror(),
      // 主题：两套强调色，切换即时生效
      themes: theme.THEMES,
      themeId: d.theme || theme.DEFAULT_THEME,
      // 等级：把"怎么升级"讲清楚，否则等级只是个看不懂的标签
      levelRows: this.buildLevelRows(d.levels, d.stats),
      // 容量预警：接近 80% 才提示，平时不占位置
      storage: this.storageWarn(),
      // FR-26：回收站清单（空列表时不渲染区块）
      deletedSkills: (store.listDeletedSkills().data || [])
    });
  },

  // 存储容量：微信单 key 上限 1MB，接近时提前说，别等到写入失败才报错。
  // 换算成人能理解的说法（KB / 已用百分比），而不是甩一串字节数。
  storageWarn: function () {
    var res = store.getStorageInfo();
    if (res.error || !res.data) return null;
    var s = res.data;
    if (!s.warn) return null;
    return {
      over: !!s.overLimit,
      usedKB: Math.round(s.bytes / 1024),
      limitKB: Math.round(s.limit / 1024),
      percent: Math.min(100, Math.round(s.bytes / s.limit * 100)),
      text: s.overLimit
        ? '数据已超出单个存储上限，新的记录可能存不进去。请先导出备份。'
        : '数据量已接近上限（' + Math.round(s.bytes / 1024) + 'KB / ' + Math.round(s.limit / 1024) + 'KB），建议导出备份。'
    };
  },

  // 等级表：每一级要多少经验、还差多少、当前在哪一级。
  // 经验规则也一并列出——用户看到"275"时应该能自己算出它怎么来的。
  // 图标不再渲染 emoji：六级用「一级…六级」的中文序数说话，
  // 它比 🌱🌿🌳 更准确（emoji 谁大谁小全靠猜），也符合「墨与纸」不用彩色图形的约定。
  buildLevelRows: function (levels, stats) {
    var list = Array.isArray(levels) ? levels : [];
    var exp = (stats && stats.exp) || 0;
    var curIdx = (stats && stats.levelIndex) || 0;
    var rows = [];
    for (var i = 0; i < list.length; i++) {
      var lv = list[i];
      var nextMin = i + 1 < list.length ? list[i + 1].min : null;
      rows.push({
        key: 'lv' + i,
        ordinal: ORDINALS[i] || (i + 1) + ' 级',
        name: lv.name,
        range: nextMin === null ? (lv.min + ' 经验以上') : (lv.min + ' – ' + (nextMin - 1) + ' 经验'),
        state: i < curIdx ? 'past' : (i === curIdx ? 'now' : 'next'),
        stateText: i < curIdx ? '已过' : (i === curIdx ? '当前' : '还差 ' + (lv.min - exp))
      });
    }
    return rows;
  },

  // 当前等级的一行文字：「见习者 · 二级」
  levelLine: function (level, idx) {
    var name = (level && level.name) || '初学者';
    return name + ' · ' + (ORDINALS[idx] || '一级');
  },

  // 经验规则：写死不如从代码里来，但规则本身是常量，这里明确列出便于用户理解
  buildExpRules: function () {
    return [
      { key: 'e1', text: '完成一个子目标', val: '+10' },
      { key: 'e2', text: '点亮一个技能', val: '+50' },
      { key: 'e3', text: '打卡一次', val: '+5' }
    ];
  },

  toggleLevels: function () {
    this.setData({ showLevels: !this.data.showLevels, expRules: this.buildExpRules() });
  },

  // 切主题：写库 + 立即同步 tabBar；失败要说人话而不是静默
  onThemeTap: function (e) {
    var id = e.currentTarget.dataset.id;
    if (id === this.data.themeId) return;
    var res = themeApply.switchTo(id);
    if (!res.ok) { wx.showToast({ title: '切换失败', icon: 'none' }); return; }
    themeApply.applyTo(this);
    this.setData({ themeId: res.theme });
  },

  openEdit: function () {
    this.setData({ showEdit: true, editName: this.data.profile.name || '', editTitle: this.data.profile.title || '', nameFocus: false, titleFocus: false });
  },
  closeEdit: function () { this.setData({ showEdit: false }); },
  // 弹层内部空手势的落点，也是 chip 的「点掉选中」入口之外唯一的空处理器。
  // 必须是有名字的函数：catchtap="" 是空字符串，实测拦不住冒泡，
  // 点弹层里的空白/文字就会直接关掉弹层。
  noop: function () {},
  onEditName: function (e) { this.setData({ editName: e.detail.value }); },
  onEditTitle: function (e) { this.setData({ editTitle: e.detail.value }); },
  onNameFocus: function () { this.setData({ nameFocus: true }); },
  onNameBlur: function () { this.setData({ nameFocus: false }); },
  onTitleFocus: function () { this.setData({ titleFocus: true }); },
  onTitleBlur: function () { this.setData({ titleFocus: false }); },
  onImportFocus: function () { this.setData({ importFocus: true }); },
  onImportBlur: function () { this.setData({ importFocus: false }); },
  saveProfile: function () {
    if (!this.data.editName.trim()) { wx.showToast({ title: '请输入昵称', icon: 'none' }); return; }
    store.updateProfile({ name: this.data.editName.trim(), title: this.data.editTitle.trim() });
    this.setData({ showEdit: false });
    this.refresh();
    wx.showToast({ title: '已保存', icon: 'none' });
  },

  // 导出备份：复制 JSON 到剪贴板。
  // 只有复制真的成功才记一次导出（M3 备份意识指标）——用户取消或复制失败不算备份过。
  onExport: function () {
    var res = store.exportData();
    wx.setClipboardData({
      data: res.data,
      success: function () {
        store.recordExport();
        wx.showModal({ title: '已复制备份数据', content: '备份内容已复制到剪贴板，请粘贴保存到备忘录或文件，以便日后恢复。', showCancel: false });
      }
    });
  },

  openImport: function () { this.setData({ showImport: true, importText: '', importPreview: null, importFocus: false }); },
  closeImport: function () { this.setData({ showImport: false, importPreview: null }); },
  onImportInput: function (e) { this.setData({ importText: e.detail.value, importPreview: null }); },
  // FR-27：粘贴后先预览差异，再决定是否覆盖导入
  onImportPreview: function () {
    var text = this.data.importText.trim();
    if (!text) { wx.showToast({ title: '请粘贴备份内容', icon: 'none' }); return; }
    var res = store.previewImport(text);
    if (res.error) { wx.showToast({ title: rules.errorText(res.error), icon: 'none' }); this.setData({ importPreview: null }); return; }
    this.setData({ importPreview: res.data });
  },
  confirmImport: function () {
    var self = this;
    if (!this.data.importText.trim()) { wx.showToast({ title: '请粘贴备份内容', icon: 'none' }); return; }
    if (!this.data.importPreview) { wx.showToast({ title: '先点「预览差异」看看会变什么', icon: 'none' }); return; }
    var pv = this.data.importPreview;
    wx.showModal({
      title: '覆盖导入',
      content: '将用备份覆盖当前全部数据（技能 ' + pv.current.skills + ' → ' + pv.backup.skills + '，练习 ' + pv.current.checkins + ' → ' + pv.backup.checkins + '），确认继续？',
      confirmText: '覆盖导入',
      confirmColor: themeApply.confirmColor(),
      success: function (r) {
        if (!r.confirm) return;
        var res = store.importData(self.data.importText);
        if (res.error) { wx.showToast({ title: rules.errorText(res.error), icon: 'none' }); return; }
        self.setData({ showImport: false, importPreview: null });
        self.refresh();
        wx.showToast({ title: '导入成功', icon: 'none' });
      }
    });
  },

  // FR-26：恢复已删除的技能（连带恢复同次级联删除的练习与计划）
  onRestoreSkill: function (e) {
    var id = e.currentTarget.dataset.id;
    if (!id) return;
    var res = store.restoreSkill(id);
    if (res.error) { wx.showToast({ title: rules.errorText(res.error), icon: 'none' }); return; }
    this.refresh();
    wx.showToast({ title: '已恢复', icon: 'none' });
  },

  onReset: function () {
    var self = this;
    wx.showModal({
      title: '恢复示例数据', content: '将清空当前数据并恢复为内置示例，确认继续？', confirmColor: themeApply.confirmColor(),
      success: function (r) { if (r.confirm) { store.resetToSeed(); self.refresh(); wx.showToast({ title: '已恢复示例', icon: 'none' }); } }
    });
  },

  onClear: function () {
    var self = this;
    wx.showModal({
      title: '清空所有数据', content: '此操作不可恢复，确认清空全部技能与记录？', confirmColor: themeApply.confirmColor(),
      success: function (r) { if (r.confirm) { store.clearAll(); self.refresh(); wx.showToast({ title: '已清空', icon: 'none' }); } }
    });
  },

  // Q3：成长卡片与配方仅本地生成纯文本（不含心得），由用户自行发送
  onGrowthCard: function () {
    var res = store.buildGrowthCard();
    if (res.error) { wx.showToast({ title: '生成失败', icon: 'none' }); return; }
    wx.setClipboardData({
      data: res.data,
      success: function () { wx.showToast({ title: '成长卡片已复制', icon: 'none' }); }
    });
  },

  openRecipe: function () {
    var nodes = view.deriveNodes(store.getState().data.skills);
    if (!nodes.length) { wx.showToast({ title: '还没有技能可导出配方', icon: 'none' }); return; }
    var names = [];
    for (var i = 0; i < nodes.length; i++) names.push(nodes[i].name);
    var first = store.buildRecipe(nodes[0].id);
    this.setData({
      showRecipe: true, recipeSkillNames: names, recipeSkillIndex: 0,
      recipeText: first.data || ''
    });
  },

  closeRecipe: function () { this.setData({ showRecipe: false }); },

  onRecipeSkillChange: function (e) {
    var idx = parseInt(e.detail.value, 10) || 0;
    var nodes = view.deriveNodes(store.getState().data.skills);
    var text = nodes[idx] ? (store.buildRecipe(nodes[idx].id).data || '') : '';
    this.setData({ recipeSkillIndex: idx, recipeText: text });
  },

  confirmRecipe: function () {
    var self = this;
    if (!this.data.recipeText) { wx.showToast({ title: '先选一项技能', icon: 'none' }); return; }
    wx.setClipboardData({
      data: this.data.recipeText,
      success: function () {
        self.setData({ showRecipe: false });
        wx.showToast({ title: '技能配方已复制', icon: 'none' });
      }
    });
  },

  goBadges: function () { wx.switchTab({ url: '/pages/badges/badges' }); },
  // 练习记录是全屏页（非 tab），从「我的」进去看全部技能的历史
  goPractice: function () { wx.navigateTo({ url: '/pages/practice/practice' }); },
  goTimeline: function () { wx.switchTab({ url: '/pages/timeline/timeline' }); }
});
