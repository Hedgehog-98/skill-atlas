var store = require('../../utils/store.js');
var view = require('../../utils/atlas-view.js');
var rules = require('../../utils/rules.js');
var themeApply = require('../../utils/theme-apply.js');
var tpl = require('../../utils/templates.js');
var nav = require('../../utils/nav.js');

// 图标曾是 20 格 emoji 选择器里的一个值。现在界面不再让用户挑图标：
// 图谱上看器具、印谱上看首字，emoji 从未在成品页面上露过脸。
// 字段仍保留（老数据里有、motifOf 也吃它），只是不再由用户设置。
var DEFAULT_ICON = '⭐';

// 器具：图谱页「标本区」画什么。自动派生会撒谎（游泳→跑鞋），所以必须能改。
var MOTIFS = [
  { id: 'badminton', name: '羽毛球拍' },
  { id: 'pingpong', name: '乒乓球拍' },
  { id: 'tennis', name: '网球拍' },
  { id: 'pot', name: '砂锅' },
  { id: 'cleaver', name: '菜刀' },
  { id: 'brush', name: '画笔' },
  { id: 'shoe', name: '跑鞋' },
  { id: 'book', name: '书' },
  { id: 'brace', name: '代码' },
  { id: 'steps', name: '台阶' },
  { id: 'generic', name: '通用' }
];

Page({
  data: {
    id: '',
    isEdit: false,
    name: '',
    icon: DEFAULT_ICON,
    domain: 'frontend',
    domains: [],
    // 领域 25 个，单层下拉太长：改成「先选分组（9 个横滑 chip）→ 再选该组下的领域（1–6 个）」两级。
    // domains 仍是全量（搜索/校验/测试用）；groupDomains 是当前分组下的子集；domainIndex 是组内下标。
    groups: [],
    activeGroup: 'dev',
    groupDomains: [],
    commonTotal: 0,
    commonId: '',
    aliases: [],
    showCommon: false,
    commonGroup: 'all',
    commonList: [],
    levelGoal: '入门',
    levelGoals: ['入门', '进阶', '精通'],
    goal: '',
    whyLearn: '',
    motif: '',
    motifAuto: 'generic',
    motifAutoName: '通用',
    motifChosen: false,
    motifs: MOTIFS,
    // 选中的器具可能排在很后面（默认领域=前端 → 代码在第 9 个），自动滚到可见位置
    motifScrollTo: '',
    nameFocus: false,
    goalFocus: false,
    whyFocus: false,
    goalInputs: ['', '', ''],
    // 起步骨架：首次建技能的人不知道子目标该写几条、写到什么颗粒度。
    // 模板只填骨架，四条全能改——不是替用户想，是给一个能改的起点。
    templates: tpl.list(),
    tplId: '',
    tplSuggestId: '',
    tplSuggestName: '',
    tplSuggestWhy: '',
    prereqOptions: [],
    selectedPrereqs: [],
    domainIndex: 0,
    themeClass: 'theme-ink'
  },

  onShow: function () {
    themeApply.applyTo(this);
  },

  onLoad: function (options) {
    themeApply.applyTo(this);
    var state = store.getState().data;
    // 标题跟着场景走：新建和编辑不是一回事
    wx.setNavigationBarTitle({ title: options.id ? '编辑技能' : '新建技能' });
    var domains = state.domains;
    var groups = state.groups || store.GROUPS;
    // 常用技能库：带领域名，供弹层列表展示（数据全在本地，不联网）
    var commonSkills = state.commonSkills || store.COMMON_SKILLS || [];
    var commonAll = [];
    for (var ci = 0; ci < commonSkills.length; ci++) {
      var cs = commonSkills[ci];
      var cd = null;
      for (var cj = 0; cj < domains.length; cj++) if (domains[cj].id === cs.domain) cd = domains[cj];
      commonAll.push({
        id: cs.id, name: cs.name, domain: cs.domain, domainName: cd ? cd.name : '其他',
        levelGoal: cs.levelGoal, goal: cs.goal, goals: cs.goals.slice(), aliases: cs.aliases.slice()
      });
    }
    this._commonAll = commonAll;
    // 前置技能候选：所有非当前技能
    var id = options.id || '';
    var self = this;
    var prereqOptions = [];
    for (var i = 0; i < state.skills.length; i++) {
      var s = state.skills[i];
      if (s.id === id) continue;
      // 前置候选用领域色小方块标识，不用 emoji：这一页原来全靠 emoji 区分，
      // 而 emoji 的颜色和领域色毫无关系，反而多一层需要解释的信息。
      prereqOptions.push({ id: s.id, name: s.name, color: s.domainColor || '#7B7669', checked: false });
    }

    if (id) {
      var found = null;
      for (var j = 0; j < state.skills.length; j++) if (state.skills[j].id === id) found = state.skills[j];
      if (found) {
        var inputs = [];
        for (var g = 0; g < found.goals.length; g++) inputs.push(found.goals[g].text);
        if (inputs.length === 0) inputs = [''];
        var selected = [];
        for (var p = 0; p < found.prereqIds.length; p++) selected.push(found.prereqIds[p]);
        for (var k = 0; k < prereqOptions.length; k++) {
          if (selected.indexOf(prereqOptions[k].id) >= 0) prereqOptions[k].checked = true;
        }
        var located = this.locateDomain(domains, groups, found.domain);
        this.setData({
          id: id, isEdit: true, name: found.name, icon: found.icon,
          domain: found.domain, domainIndex: located.index, activeGroup: located.group,
          groupDomains: located.list, groups: groups,
          levelGoal: found.levelGoal,
          goal: found.goal, whyLearn: found.whyLearn || '', goalInputs: inputs, prereqOptions: prereqOptions,
          selectedPrereqs: selected, domains: domains,
          motif: found.motif || '', motifChosen: !!found.motif,
          motifAuto: found.motif || view.motifOf(found),
          motifAutoName: this.motifName(found.motif || view.motifOf(found)),
          motifScrollTo: 'm-' + (found.motif || view.motifOf(found))
        });
        return;
      }
    }
    var auto = view.motifOf({ name: '', icon: this.data.icon, domain: this.data.domain });
    var loc = this.locateDomain(domains, groups, this.data.domain);
    this.setData({
      domains: domains, prereqOptions: prereqOptions,
      groups: groups, activeGroup: loc.group, groupDomains: loc.list, domainIndex: loc.index,
      commonTotal: commonAll.length,
      motifAuto: auto, motifAutoName: this.motifName(auto), motifScrollTo: 'm-' + auto
    });
    // 只"推荐"，不自动套用：自动套用等于替用户写了他的目标，
    // 而且会让"我已经填了内容"这件事变得真假不明。
    this.syncTplSuggest();
    // 从目录「常用技能库」点进来：带 ?common=id，直接把那条的骨架填进表单
    if (options.common) {
      var picked = null;
      for (var pi2 = 0; pi2 < commonAll.length; pi2++) if (commonAll[pi2].id === options.common) picked = commonAll[pi2];
      if (picked) this.applyCommon(picked);
    }
  },

  // 推荐位随「名字 + 领域」一起变。名字命中的关键词比领域准得多，所以名字优先。
  // 有依据就把依据说出来（"名字里有「煲汤」"），没有依据就只说推荐、不编理由。
  syncTplSuggest: function (patch) {
    var name = (patch && patch.name !== undefined) ? patch.name : this.data.name;
    var domain = (patch && patch.domain !== undefined) ? patch.domain : this.data.domain;
    var d = tpl.suggestDetail(domain, name);
    var why = '';
    if (d && d.from === 'name') why = '名字里有「' + d.keyword + '」';
    else if (d) why = '按「' + this.domainName(domain) + '」领域猜的';
    this.setData({
      tplSuggestId: d ? d.id : '',
      tplSuggestName: d ? (tpl.findById(d.id) || {}).name || '' : '',
      tplSuggestWhy: why
    });
  },

  domainName: function (id) {
    var list = this.data.domains || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i].name;
    return '当前';
  },

  // 器具 id → 中文名，界面上不出现英文 id
  motifName: function (id) {
    for (var i = 0; i < MOTIFS.length; i++) if (MOTIFS[i].id === id) return MOTIFS[i].name;
    return '通用';
  },

  // 名称/图标/领域变了，重新算一次"系统会给你派什么"
  syncAutoMotif: function (patch) {
    var draft = {
      name: (patch.name !== undefined ? patch.name : this.data.name),
      icon: (patch.icon !== undefined ? patch.icon : this.data.icon),
      domain: (patch.domain !== undefined ? patch.domain : this.data.domain)
    };
    var auto = view.motifOf(draft);
    this.setData({ motifAuto: auto, motifAutoName: this.motifName(auto), motifScrollTo: 'm-' + (this.data.motifChosen ? this.data.motif : auto) });
  },

  onMotifTap: function (e) {
    var id = e.currentTarget.dataset.id;
    var same = this.data.motif === id;
    // 再点一次取消：回到自动派生
    this.setData({ motif: same ? '' : id, motifChosen: !same, motifScrollTo: 'm-' + (same ? this.data.motifAuto : id) });
  },

  onNameInput: function (e) {
    this.setData({ name: e.detail.value });
    this.syncAutoMotif({ name: e.detail.value });
    this.syncTplSuggest({ name: e.detail.value });
  },
  onNameFocus: function () { this.setData({ nameFocus: true }); },
  onNameBlur: function () { this.setData({ nameFocus: false }); },
  onGoalFocus: function () { this.setData({ goalFocus: true }); },
  onGoalBlur: function () { this.setData({ goalFocus: false }); },
  onWhyFocus: function () { this.setData({ whyFocus: true }); },
  onWhyBlur: function () { this.setData({ whyFocus: false }); },
  onGoalInput: function (e) { this.setData({ goal: e.detail.value }); },
  onWhyLearnInput: function (e) { this.setData({ whyLearn: e.detail.value }); },



  // 给定领域 id，算出它属于哪个分组、在组内排第几（两级选择用）
  locateDomain: function (domains, groups, domainId) {
    var list = domains || [];
    var gs = groups || [];
    var target = null;
    for (var i = 0; i < list.length; i++) if (list[i].id === domainId) target = list[i];
    var gid = target ? target.group : (gs[0] ? gs[0].id : 'dev');
    var sub = [];
    for (var j = 0; j < list.length; j++) if (list[j].group === gid) sub.push(list[j]);
    var idx = 0;
    for (var k = 0; k < sub.length; k++) if (sub[k].id === domainId) idx = k;
    return { group: gid, list: sub, index: idx };
  },

  // 第一级：切分组。当前领域若不在新组里，自动落到该组第一个领域。
  onGroupTap: function (e) {
    var gid = e.currentTarget.dataset.id;
    if (!gid || gid === this.data.activeGroup) return;
    var sub = [];
    var list = this.data.domains || [];
    for (var i = 0; i < list.length; i++) if (list[i].group === gid) sub.push(list[i]);
    if (!sub.length) return;
    var keep = -1;
    for (var k = 0; k < sub.length; k++) if (sub[k].id === this.data.domain) keep = k;
    var idx = keep >= 0 ? keep : 0;
    var d = sub[idx].id;
    this.setData({ activeGroup: gid, groupDomains: sub, domainIndex: idx, domain: d });
    this.syncTplSuggest({ domain: d });
    this.syncAutoMotif({ domain: d });
  },

  // 第二级：组内选领域（value 是 groupDomains 的下标）
  onDomainChange: function (e) {
    var idx = e.detail.value;
    var sub = this.data.groupDomains || [];
    if (!sub[idx]) return;
    var d = sub[idx].id;
    this.setData({ domainIndex: idx, domain: d });
    // 推荐位跟着领域走；已经选过模板的，选择本身不改（那是用户的选择，不是推荐）
    this.syncTplSuggest({ domain: d });
    this.syncAutoMotif({ domain: d });
  },

  // 直接按领域 id 选（常用库带入、测试与外部调用用）：自动定位分组与组内下标
  onDomainPick: function (domainId) {
    var list = this.data.domains || [];
    var hit = false;
    for (var i = 0; i < list.length; i++) if (list[i].id === domainId) hit = true;
    if (!hit) return;
    var loc = this.locateDomain(list, this.data.groups, domainId);
    this.setData({ activeGroup: loc.group, groupDomains: loc.list, domainIndex: loc.index, domain: domainId });
    this.syncTplSuggest({ domain: domainId });
    this.syncAutoMotif({ domain: domainId });
  },

  // ── 常用技能库 ───────────────────────────────────────────────
  noop: function () {},

  openCommon: function () {
    this.setData({ showCommon: true, commonGroup: 'all', commonList: this.filterCommon('all') });
  },

  closeCommon: function () { this.setData({ showCommon: false }); },

  filterCommon: function (group) {
    var all = this._commonAll || [];
    if (group === 'all') return all.slice();
    var out = [];
    for (var i = 0; i < all.length; i++) {
      var d = this.domainOf(all[i].domain);
      if (d && d.group === group) out.push(all[i]);
    }
    return out;
  },

  domainOf: function (domainId) {
    var list = this.data.domains || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === domainId) return list[i];
    return null;
  },

  onCommonGroupTap: function (e) {
    var gid = e.currentTarget.dataset.id || 'all';
    this.setData({ commonGroup: gid, commonList: this.filterCommon(gid) });
  },

  onCommonPick: function (e) {
    var id = e.currentTarget.dataset.id;
    var all = this._commonAll || [];
    var item = null;
    for (var i = 0; i < all.length; i++) if (all[i].id === id) item = all[i];
    if (!item) return;
    var self = this;
    if (this.hasOwnContent() || this.data.name.trim()) {
      wx.showModal({
        title: '套用这条常用技能？',
        content: '会替换已填的名称、领域、学习目标与子目标，其他字段不动。',
        confirmText: '替换',
        success: function (res) { if (res.confirm) self.applyCommon(item); }
      });
      return;
    }
    this.applyCommon(item);
  },

  // 带入一条常用技能：名称、领域、目标等级、学习目标、子目标骨架。
  // 器具不写死（留给自动派生，用户可再改）；别名与来源记下来，搜索能命中「剪映」「PS」这类说法。
  applyCommon: function (item) {
    var loc = this.locateDomain(this.data.domains, this.data.groups, item.domain);
    this.setData({
      name: item.name,
      domain: item.domain,
      activeGroup: loc.group,
      groupDomains: loc.list,
      domainIndex: loc.index,
      levelGoal: item.levelGoal,
      goal: item.goal,
      goalInputs: item.goals.slice(),
      tplId: '',
      commonId: item.id,
      aliases: item.aliases.slice(),
      showCommon: false
    });
    this.syncTplSuggest({ name: item.name, domain: item.domain });
    this.syncAutoMotif({ name: item.name, domain: item.domain });
  },

  onLevelTap: function (e) { this.setData({ levelGoal: e.currentTarget.dataset.level }); },

  // 用户已经手写了内容，再套模板就是覆盖。先问一句，别把人写的东西默默冲掉。
  // 但"当前内容就是上一步模板原样"不算手写——那样在四个骨架之间来回比，
  // 每点一次都要确认一次，等于把探索成本抬到没人愿意试。
  hasOwnContent: function () {
    if (this.data.tplId) {
      var cur = tpl.build(this.data.tplId);
      if (cur && cur.goal === (this.data.goal || '').trim() &&
          JSON.stringify(cur.goals) === JSON.stringify(this.data.goalInputs)) {
        return false;
      }
    }
    if ((this.data.goal || '').trim()) return true;
    for (var i = 0; i < this.data.goalInputs.length; i++) {
      if ((this.data.goalInputs[i] || '').trim()) return true;
    }
    return false;
  },

  applyTemplate: function (id) {
    var built = tpl.build(id);
    if (!built) return;
    this.setData({
      tplId: id,
      goal: built.goal,
      levelGoal: built.levelGoal,
      // 模板给的每一行都进输入框，用户逐条改；不直接落库，保存前还能删。
      goalInputs: built.goals
    });
  },

  onTplTap: function (e) {
    var id = e.currentTarget.dataset.id;
    var self = this;
    if (!this.hasOwnContent()) { this.applyTemplate(id); return; }
    wx.showModal({
      title: '套用这个骨架？',
      content: '会替换已填的学习目标和子目标，其他字段不动。',
      confirmText: '替换',
      success: function (res) { if (res.confirm) self.applyTemplate(id); }
    });
  },

  onGoalTextInput: function (e) {
    var idx = e.currentTarget.dataset.index;
    var inputs = this.data.goalInputs.slice();
    inputs[idx] = e.detail.value;
    this.setData({ goalInputs: inputs });
  },

  addGoalInput: function () {
    if (this.data.goalInputs.length >= 12) {
      wx.showToast({ title: '最多 12 个子目标', icon: 'none' });
      return;
    }
    this.setData({ goalInputs: this.data.goalInputs.concat(['']) });
  },

  removeGoalInput: function (e) {
    var idx = e.currentTarget.dataset.index;
    var inputs = this.data.goalInputs.slice();
    inputs.splice(idx, 1);
    if (inputs.length === 0) inputs = [''];
    this.setData({ goalInputs: inputs });
  },

  togglePrereq: function (e) {
    var idx = e.currentTarget.dataset.index;
    var opts = this.data.prereqOptions.slice();
    var id = opts[idx].id;
    var selected = this.data.selectedPrereqs.slice();
    if (opts[idx].checked) {
      opts[idx].checked = false;
      selected = selected.filter(function (x) { return x !== id; });
    } else {
      opts[idx].checked = true;
      selected.push(id);
    }
    this.setData({ prereqOptions: opts, selectedPrereqs: selected });
  },

  validate: function () {
    if (!this.data.name.trim()) { wx.showToast({ title: '请输入技能名称', icon: 'none' }); return false; }
    return true;
  },

  onSave: function () {
    var self = this;
    // 防重入：Toast 有 600ms 才返回，这期间页面还在，按钮也还能点。
    // 连点两次会建出两条同名技能（编辑态则是连写两次，虽不出错但白跑一遍）。
    if (this._saving) return;
    if (!this.validate()) return;
    this._saving = true;
    var goals = [];
    for (var i = 0; i < this.data.goalInputs.length; i++) {
      var t = self.data.goalInputs[i].trim();
      if (t) goals.push(t);
    }
    var payload = {
      name: this.data.name.trim(),
      icon: this.data.icon,
      domain: this.data.domain,
      levelGoal: this.data.levelGoal,
      goal: this.data.goal.trim(),
      whyLearn: (this.data.whyLearn || '').trim(),
      motif: this.data.motif || '',
      goals: goals,
      commonId: this.data.commonId || '',
      aliases: this.data.aliases || [],
      prereqIds: this.data.selectedPrereqs
    };
    var res;
    if (this.data.isEdit) res = store.updateSkill(this.data.id, payload);
    else res = store.addSkill(payload);

    if (res.error) {
      this._saving = false;  // 失败要放开，否则用户改完再点还是没反应
      wx.showToast({ title: rules.errorText(res.error), icon: 'none' });
      return;
    }
    wx.showToast({ title: this.data.isEdit ? '已保存' : '技能已创建', icon: 'none' });
    // 兜底：直达进入（栈里只有这一页）时 navigateBack 静默失败，
    // 保存成功却退不出去，用户会以为没存上并再点一次。
    nav.backLater('pages/index/index');
  }
});
