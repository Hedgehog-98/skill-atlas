// 练习记录全屏页：看全部历史 + 新增记录。
// 数据全部走 store.checkin / atlas-view 的纯函数——
// 详情页的「最近 5 条」和这里的「全部」读的是同一份 checkins，
// 不另建实体，否则两页的数字迟早对不上。
var store = require('../../utils/store.js');
var view = require('../../utils/atlas-view.js');
var rules = require('../../utils/rules.js');
var themeApply = require('../../utils/theme-apply.js');

Page({
  data: {
    themeClass: 'theme-ink',
    // 'all' = 全部技能；否则是某个技能的 id
    skillId: 'all',
    skillName: '全部技能',
    // 技能切换 chip（第一个是全部）
    skillTabs: [],
    groups: [],
    summary: null,
    totalCount: 0,
    // 长列表分页：记录多了不能一次性渲染几百上千行（小程序长列表会卡）。
    // 首屏只渲染 30 条，点「再看 30 条」累加；汇总始终基于全量，不受截断影响。
    visibleCount: 30,
    pageSize: 30,
    hasMore: false,

    // 新增/编辑记录弹层
    showAdd: false,
    // FR-24：editingId 非空 = 编辑已有记录；空 = 新增
    editingId: '',
    sheetTitle: '记一笔练习',
    sheetSub: '练了什么留下来，痕迹才会长出来 · +5 经验',
    confirmLabel: '记下来',
    formSkillIndex: 0,
    formSkillIds: [],
    formSkillNames: [],
    formGoals: [],
    formGoalLabel: '不关联子目标',
    formGoalId: '',
    formContent: '',
    formDuration: '',
    formNote: '',
    // FR-24：练习日期，默认今天；可补记以前，不能填未来
    formDate: '',
    today: '',
    formFocus: false,
    contentFocus: false,
    noteFocus: false,

    // 筛选：有心得 / 关联子目标
    activeFilter: 'all'
  },

  onLoad: function (options) {
    var id = (options && options.id) || 'all';
    this.setData({ skillId: id });
  },

  onShow: function () {
    themeApply.applyTo(this);
    this.refresh();
  },

  refresh: function () {
    var d = store.getState().data;
    var skills = d.skills || [];
    var self = this;

    // 技能 chip：全部 + 每个技能（与目录页同源的 store 数据）
    var tabs = [{ id: 'all', name: '全部' }];
    var ids = [''];
    var names = ['全部技能'];
    for (var i = 0; i < skills.length; i++) {
      tabs.push({ id: skills[i].id, name: skills[i].name });
      ids.push(skills[i].id);
      names.push(skills[i].name);
    }

    // 当前技能名（用于标题与空态文案）
    var currentName = '全部技能';
    var currentSkill = null;
    for (var k = 0; k < skills.length; k++) {
      if (skills[k].id === this.data.skillId) { currentSkill = skills[k]; currentName = skills[k].name; break; }
    }

    var want = this.data.skillId === 'all' ? '' : this.data.skillId;
    var rows = view.practiceRows(d.checkins, skills, want);

    // 二次筛选：有心得 / 关联子目标。筛选只影响列表，不影响汇总——
    // 汇总讲"我一共练了多少"，不应该因为当前在看你而有变化。
    var filtered = rows;
    var f = this.data.activeFilter;
    if (f === 'note') {
      filtered = rows.filter(function (r) { return !!r.note; });
    } else if (f === 'goal') {
      filtered = rows.filter(function (r) { return !!r.goalText; });
    }

    // 只把前 visibleCount 条送进渲染；日期分组基于截断后的行，
    // 这样"再看 30 条"追加时，跨日的组会自然续上，不会出现半组跳变。
    var visible = filtered.slice(0, this.data.visibleCount);
    var groups = view.groupPractice(visible, store.todayStr());
    // 汇总文案：0 分钟时显示"未计时"比"0 总分钟"诚实——后者像是数据缺失，
    // 前者说明这些练习本来就没填时长（时长是选填的）。
    var summary = view.practiceSummary(rows);
    summary.minutesLabel = summary.minutes > 0 ? '总分钟' : '未计时';
    this.setData({
      skillTabs: tabs,
      formSkillIds: ids,
      formSkillNames: names,
      skillName: currentName,
      groups: groups,
      hasMore: filtered.length > visible.length,
      summary: summary,
      totalCount: filtered.length
    });
  },

  onSkillTap: function (e) {
    // 换技能是换了一个视图，必须把可见条数归位，否则会停在第 60 条处很奇怪
    this.setData({ skillId: e.currentTarget.dataset.id, activeFilter: 'all', visibleCount: this.data.pageSize }, this.refresh);
  },

  onFilter: function (e) {
    this.setData({ activeFilter: e.currentTarget.dataset.id, visibleCount: this.data.pageSize }, this.refresh);
  },

  loadMore: function () {
    this.setData({ visibleCount: this.data.visibleCount + this.data.pageSize }, this.refresh);
  },

  // 新增记录：弹层打开时把技能预选到当前正在看的那个（FR-24：日期默认今天）
  openAdd: function () {
    // 标志位归位：上次提交成功后它留在 true 防退场连点，重新打开弹层是新的一次意图
    this._adding = false;
    this._deleting = false;
    var idx = 0;
    for (var i = 0; i < this.data.formSkillIds.length; i++) {
      if (this.data.formSkillIds[i] === this.data.skillId) { idx = i; break; }
    }
    var today = store.todayStr();
    this.setData({
      showAdd: true,
      editingId: '',
      sheetTitle: '记一笔练习',
      sheetSub: '练了什么留下来，痕迹才会长出来 · +5 经验',
      confirmLabel: '记下来',
      formSkillIndex: idx,
      formGoals: [],
      formGoalId: '',
      formGoalLabel: '不关联子目标',
      formContent: '',
      formDuration: '',
      formNote: '',
      formDate: today,
      today: today,
      formFocus: false,
      contentFocus: false,
      noteFocus: false
    });
    // 预选技能后补上它的子目标选项
    this.syncGoals(idx);
  },

  // FR-24：打开编辑弹层，把该条记录现有内容灌进去（技能不可改：记录归属固定）
  openEdit: function (e) {
    var id = e.currentTarget.dataset.id;
    var d = store.getState().data;
    var rec = null;
    for (var i = 0; i < (d.checkins || []).length; i++) {
      if (d.checkins[i] && d.checkins[i].id === id) { rec = d.checkins[i]; break; }
    }
    if (!rec) { wx.showToast({ title: '这条记录不在了', icon: 'none' }); return; }
    this._adding = false;
    this._deleting = false;
    var idx = 0;
    for (var j = 0; j < this.data.formSkillIds.length; j++) {
      if (this.data.formSkillIds[j] === rec.skillId) { idx = j; break; }
    }
    var today = store.todayStr();
    var date = (typeof rec.date === 'string' && rec.date) ? rec.date : today;
    // 日期不晚于今天：旧数据若异常晚于今天，回落到今天，避免确认时被拒
    if (date > today) date = today;
    this.setData({
      showAdd: true,
      editingId: id,
      sheetTitle: '改这条练习',
      sheetSub: '改完只刷新这一条的修改时间，其他记录不动',
      confirmLabel: '保存修改',
      formSkillIndex: idx,
      formGoalId: rec.goalId || '',
      formContent: rec.content || '',
      formDuration: rec.duration ? String(rec.duration) : '',
      formNote: rec.note || '',
      formDate: date,
      today: today,
      formFocus: false,
      contentFocus: false,
      noteFocus: false
    });
    this.syncGoals(idx);
    // 回填子目标显示文本（syncGoals 刚把选项刷成该技能的）
    var opts = [{ id: '', text: '不关联子目标' }].concat(this.data.formGoals || []);
    var picked = opts[0];
    for (var k = 0; k < opts.length; k++) if (opts[k].id === (rec.goalId || '')) { picked = opts[k]; break; }
    this.setData({ formGoalLabel: picked.id ? picked.text : '不关联子目标', formGoalId: picked.id || '' });
  },

  // FR-25：删除一条练习记录（软删，可从时间线看到「删除练习记录」留痕）
  onDeleteRecord: function (e) {
    var id = e.currentTarget.dataset.id;
    if (!id) return;
    if (this._deleting) return;
    this._deleting = true;
    var self = this;
    wx.showModal({
      title: '删除练习记录',
      content: '删除后会从记录、汇总和痕迹里消失，确认删除？',
      confirmColor: themeApply.confirmColor(),
      success: function (r) {
        if (!r.confirm) { self._deleting = false; return; }
        var res = store.removeCheckin(id);
        if (res.error) {
          self._deleting = false;
          wx.showToast({ title: rules.errorText(res.error), icon: 'none' });
          return;
        }
        self.refresh();
        wx.showToast({ title: '已删除', icon: 'none' });
        self._deleting = false;
      },
      fail: function () { self._deleting = false; }
    });
  },

  onFormDateChange: function (e) {
    this.setData({ formDate: e.detail.value });
  },

  closeAdd: function () { this.setData({ showAdd: false }); },

  // 弹层内部空手势落点：catchtap="" 拦不住冒泡，点标题就关弹层
  noop: function () {},

  // 换技能时联动子目标：子目标属于技能，不属于记录
  onFormSkillChange: function (e) {
    var idx = parseInt(e.detail.value, 10);
    if (isNaN(idx) || idx < 0) idx = 0;
    this.setData({ formSkillIndex: idx, formGoalId: '', formGoalLabel: '不关联子目标' });
    this.syncGoals(idx);
  },

  syncGoals: function (idx) {
    var d = store.getState().data;
    var sid = this.data.formSkillIds[idx];
    var goals = [];
    if (sid) {
      for (var i = 0; i < d.skills.length; i++) {
        if (d.skills[i].id !== sid) continue;
        var gs = d.skills[i].goals || [];
        for (var j = 0; j < gs.length; j++) {
          goals.push({ id: gs[j].id, text: gs[j].text || '（未填写）' });
        }
        break;
      }
    }
    this.setData({ formGoals: goals });
  },

  onFormGoal: function (e) {
    var idx = parseInt(e.detail.value, 10);
    var opts = [{ id: '', text: '不关联子目标' }].concat(this.data.formGoals || []);
    var picked = opts[idx] || opts[0];
    this.setData({ formGoalId: picked.id || '', formGoalLabel: picked.id ? picked.text : '不关联子目标' });
  },

  onFormContent: function (e) { this.setData({ formContent: e.detail.value }); },
  onFormDuration: function (e) { this.setData({ formDuration: e.detail.value }); },
  onFormNote: function (e) { this.setData({ formNote: e.detail.value }); },
  onContentFocus: function () { this.setData({ contentFocus: true }); },
  onContentBlur: function () { this.setData({ contentFocus: false }); },
  onFormFocus: function () { this.setData({ formFocus: true }); },
  onFormBlur: function () { this.setData({ formFocus: false }); },
  onNoteFocus: function () { this.setData({ noteFocus: true }); },
  onNoteBlur: function () { this.setData({ noteFocus: false }); },

  confirmAdd: function () {
    // 防重入：Toast 600ms 期间按钮仍可点，连点两次会落两条一样的记录
    if (this._adding) return;
    var payload = this.buildRecordPayload();
    if (!payload) return;
    var wasEditing = !!this.data.editingId;
    this._adding = true;
    var res = wasEditing
      ? store.updateCheckin(this.data.editingId, payload)
      : store.checkin(payload.skillId, payload);
    this.setData({ showAdd: false });
    // 成功不放开标志位：setData 关弹层是异步的，退场动画里还能点到按钮；
    // 下次 openAdd 打开弹层时再归位。
    if (res.error) {
      this._adding = false;
      wx.showToast({ title: rules.errorText(res.error), icon: 'none' });
      return;
    }
    this.refresh();
    wx.showToast({ title: wasEditing ? '已保存修改' : '已记录 · +5经验', icon: 'none' });
  },

  // 表单 → 记录 payload。校验不通过时就地提示并返回 null（与新增/编辑共用同一套规则）。
  buildRecordPayload: function () {
    var sid = this.data.formSkillIds[this.data.formSkillIndex];
    if (!sid) { wx.showToast({ title: '先选一项技能', icon: 'none' }); return null; }
    var wroteContent = this.data.formContent.trim();
    var wroteNote = this.data.formNote.trim();
    if (!wroteContent && !wroteNote) { wx.showToast({ title: '写一句练了什么', icon: 'none' }); return null; }
    var minutes = parseInt(this.data.formDuration, 10);
    if (isNaN(minutes) || minutes < 0) minutes = 0;
    var date = this.data.formDate || store.todayStr();
    if (date > store.todayStr()) { wx.showToast({ title: '不能记到未来的日期', icon: 'none' }); return null; }
    // 只写了心得时把它提升成内容：否则列表主文案会显示成"完成一次练习"，
    // 用户写的那句话反而退成副文案。有内容时心得独立保留。
    return {
      skillId: sid,
      content: wroteContent || wroteNote,
      note: wroteContent ? wroteNote : '',
      duration: minutes,
      goalId: this.data.formGoalId,
      date: date
    };
  },

  goDetail: function (e) {
    wx.navigateTo({ url: '/pages/skill-detail/skill-detail?id=' + e.currentTarget.dataset.id });
  }
});
