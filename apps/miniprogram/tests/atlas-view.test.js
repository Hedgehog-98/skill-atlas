// 图谱页视图派生纯函数测试
// 运行：node tests/atlas-view.test.js
var assert = require('assert');
var view = require('../utils/atlas-view.js');

var pass = 0, fail = 0;
function ok(name, cond) {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name); }
}

// ---- statusPresentation：三态必须有文字 + 可区分的形状类，不只靠颜色 ----
// v1.2 起图标不再用 emoji/几何字符（一行里三种观感），改由 .state-chip::before
// 用 CSS 方块绘制，靠形状区分状态。因此不变式从"有 icon 字符串"变成
// "有 label + 有互不相同的 kind（kind 决定方块形状与填充）"。
var done = view.statusPresentation('done');
ok('done 有文字标签', done && done.label === '已点亮');
ok('done 有形状类', done && done.kind === 'done');

var active = view.statusPresentation('active');
ok('active 有文字标签', active && active.label === '学习中');
ok('active 有形状类', active && active.kind === 'active');

var locked = view.statusPresentation('locked');
ok('locked 有文字标签', locked && locked.label === '未解锁');
ok('locked 有形状类', locked && locked.kind === 'locked');

ok('三态文字互不相同', done.label !== active.label && active.label !== locked.label && done.label !== locked.label);
ok('三态形状类互不相同（不靠颜色也能分辨）',
  done.kind !== active.kind && active.kind !== locked.kind && done.kind !== locked.kind);
ok('不再依赖 emoji 图标', !done.icon && !active.icon && !locked.icon);
ok('未知状态安全兜底为 active', view.statusPresentation('weird').label === '学习中');

// ---- guardText：未解锁必须展示完整前置链，不只第一个 ----
var nodeLocked = {
  viewStatus: 'locked', prereqNames: ['HTML 语义化', 'CSS 布局', 'JavaScript 核心'],
  goalDone: 0, goalTotal: 3, completedAt: ''
};
var gt = view.guardText(nodeLocked);
ok('locked 文案含全部三个前置', gt.indexOf('HTML 语义化') >= 0 && gt.indexOf('CSS 布局') >= 0 && gt.indexOf('JavaScript 核心') >= 0);
ok('locked 文案有解锁提示', gt.indexOf('先完成') >= 0);

var nodeActive = { viewStatus: 'active', prereqNames: [], goalDone: 1, goalTotal: 4, completedAt: '' };
ok('active 文案显示目标进度', view.guardText(nodeActive).indexOf('1/4') >= 0);

var nodeDone = { viewStatus: 'done', prereqNames: [], goalDone: 3, goalTotal: 3, completedAt: '2026-12-01' };
ok('done 文案显示完成日期', view.guardText(nodeDone).indexOf('2026-12-01') >= 0);

// ---- 边界与异常：坏数据不白屏 ----
ok('空数组输入返回空', view.deriveNodes([]).length === 0);
ok('null 输入返回空', view.deriveNodes(null).length === 0);
ok('非数组输入返回空', view.deriveNodes({ bad: 1 }).length === 0);

var messy = [
  null,
  { id: 'a', name: '正常技能', viewStatus: 'active', goals: [], prereqNames: [], domain: 'frontend' },
  { id: 'b', name: '', viewStatus: 'unknown-status', goals: null, prereqNames: null, domain: 'no-such-domain' },
  { id: 'c', name: '超长'.repeat(100), viewStatus: 'locked', prereqIds: ['x'], prereqNames: ['不存在的前置'], goals: undefined }
];
var derived = view.deriveNodes(messy);
ok('坏数据条目被保留不丢', derived.length === 4);
ok('空名称有兜底', derived[1].name.length > 0 || derived[1].name === '');
ok('未知状态被规范化', derived[2].viewStatus === 'active');
ok('空 goals 被规范化为数组', Array.isArray(derived[2].goals));
ok('超长名称被截断', derived[3].name.length <= view.NAME_LIMIT);
ok('不存在的领域有兜底色', !!derived[2].domainColor);
ok('每条都有状态呈现', derived.every(function (n) { return n.presentation && n.presentation.label; }));
ok('每条都有守卫文案', derived.every(function (n) { return typeof n.guardText === 'string' && n.guardText.length > 0; }));

// ---- 状态筛选计数 ----
var counts = view.statusCounts(derived);
ok('计数含 all', counts.all === 4);
ok('计数含 active/locked/done 分区', counts.active + counts.locked + counts.done === 4);

var tabs = view.tabsWithCounts([{ id: 'all', name: '全部' }, { id: 'done', name: '已点亮' }], counts);
ok('tab 合并计数', tabs[0].count === 4 && tabs[1].count === counts.done);
ok('tab 计数缺省为 0', view.tabsWithCounts([{ id: 'x', name: 'X' }], {})[0].count === 0);


// ---- 器具图形派生（第二套语言）----
ok('球类技能选到对应器具', view.motifOf({ name: '正手高远球', domain: 'sports', icon: '🏸' }) === 'badminton');
ok('煲汤选到砂锅', view.motifOf({ name: '老火汤', domain: 'life', icon: '🍲' }) === 'pot');
ok('切丝选到菜刀', view.motifOf({ name: '刀工 · 切丝', domain: 'life', icon: '🔪' }) === 'cleaver');
ok('乒乓球选到拍', view.motifOf({ name: '搓球', domain: 'sports', icon: '🏓' }) === 'pingpong');
ok('网球选到拍', view.motifOf({ name: '发球上旋', domain: 'sports', icon: '🎾' }) === 'tennis');
ok('跑步选到鞋', view.motifOf({ name: '规律跑步', domain: 'sports', icon: '🏃' }) === 'shoe');
ok('素描选到笔', view.motifOf({ name: '素描基础', domain: 'art', icon: '🎭' }) === 'brush');
ok('技术类走代码符号', view.motifOf({ name: 'React 状态管理', domain: 'frontend', icon: '⚛️' }) === 'brace');
ok('语言类走书', view.motifOf({ name: '技术英语阅读', domain: 'language', icon: '📖' }) === 'book');
ok('软技能走台阶', view.motifOf({ name: '技术演讲', domain: 'softskill', icon: '💡' }) === 'steps');
ok('无匹配走兜底', view.motifOf({ name: '某种莫名其妙的东西', domain: 'other', icon: '✨' }) === 'generic');
ok('坏输入不崩', view.motifOf(null) === 'generic' && view.motifOf({}) === 'generic');
ok('motifPath 拼得对', view.motifPath('pot') === '/assets/motifs/pot.png');

// ---- 器具派生优先级：名称 > 领域 > icon ----
// icon 曾经排第一（因为它是用户手选的），但那个 emoji 选择器已经删了，
// 剩下的 icon 全是种子数据里的历史值：「CSS 布局」带 🎨 就被画成画笔。
ok('领域优先于历史 icon（CSS 布局在前端领域画代码符，不画画笔）',
  view.motifOf({ name: 'CSS 布局', domain: 'frontend', icon: '🎨' }) === 'brace');
ok('名称关键词优先于领域（刀工属生活领域，但画菜刀不画砂锅）',
  view.motifOf({ name: '刀工 · 切丝', domain: 'life' }) === 'cleaver');
ok('名称优先于历史 icon（老火汤带 🍳 也画砂锅）',
  view.motifOf({ name: '老火汤', domain: 'life', icon: '🍳' }) === 'pot');
ok('领域不认识时 icon 才兜底',
  view.motifOf({ name: '陶艺拉坯', domain: 'other', icon: '🏸' }) === 'badminton');
ok('三样都没有就 generic',
  view.motifOf({ name: '某样东西', domain: 'other', icon: '✨' }) === 'generic');

// ---- 49 格练习痕迹 ----
var tr = view.trace49(['2026-12-11', '2026-12-09', '2026-12-02'], '2026-12-14');
ok('痕迹固定 49 格', tr.length === 49);
ok('打过的格被标记', tr.filter(function (c) { return c.on; }).length === 3);
ok('最后一格是今天（日期正确）', tr[48].date === '2026-12-14');
ok('今天没打卡就是灭的', tr[48].on === false);
ok('12-11 那格亮着', tr.filter(function (c) { return c.date === '2026-12-11'; })[0].on === true);
ok('坏日期不崩', view.trace49(null, null).length === 49);
ok('空数组全灭', view.trace49([], '2026-12-14').filter(function (c) { return c.on; }).length === 0);
ok('超出 49 天的被丢', view.trace49(['2026-01-01'], '2026-12-14').filter(function (c) { return c.on; }).length === 0);

// ---- 注解收敛：最多 3 条 ----
var ann = view.annotationsOf({ name: '老火汤', goals: [{ text: '冷水下料', done: true }, { text: '小火 2.5h 不沸', done: true }, { text: '盐最后放', done: false }], guardText: '2/3 目标进行中' });
ok('注解最多 3 条', ann.length <= 3);
ok('注解文案来自真实子目标', ann[0].text.indexOf('冷水下料') >= 0);
ok('缺子目标时有兜底注解', view.annotationsOf({ name: 'X', goals: [] }).length >= 1);


// ---- 器具可被用户覆盖（自动派生会撒谎时要能纠正）----
var overridden = view.deriveNodes([{
  id: 'x', name: '游泳', domain: 'sports', icon: '🏊', viewStatus: 'active', motif: 'generic'
}]);
ok('用户选的器具优先于派生', overridden[0].motif === 'generic');
var derived = view.deriveNodes([{
  id: 'y', name: '游泳', domain: 'sports', icon: '🏊', viewStatus: 'active', motif: ''
}]);
ok('没选就自动派生', derived[0].motif === 'shoe');
ok('空字符串不覆盖派生', derived[0].motif !== '');

// ---- 断档之后的台阶：welcomeBack ----
var TODAY = '2026-12-15';
function mkNode(id, hasTrace, idle, opts) {
  var o = opts || {};
  var trace = [];
  for (var k = 48; k >= 0; k--) {
    trace.push({ date: view.shiftDate(TODAY, -k), on: !!(hasTrace && k === idle) });
  }
  return {
    id: id, name: o.name || id, trace: trace, traceCount: hasTrace ? 1 : 0,
    isDone: !!o.isDone, isLocked: !!o.isLocked,
    prereqNames: o.prereqNames || [], domainName: '运动', levelGoal: '入门'
  };
}
var wb = view.welcomeBack([
  mkNode('a', true, 10),
  mkNode('b', true, 1),
  mkNode('c', false, 0),
  mkNode('d', true, 200),
  mkNode('e', true, 0, { isDone: true }),
  mkNode('f', true, 20, { isLocked: true })
], TODAY);
ok('welcomeBack 选中断档最久且未超 90 天的', wb && wb.node.id === 'a');
ok('welcomeBack 算出正确断档天数', wb && wb.idleDays === 10);
ok('welcomeBack 文案含天数', wb && wb.text.indexOf('10 天') >= 0);
ok('welcomeBack 跳过只断 1 天的（不算真断）', wb && wb.node.id !== 'b');
ok('welcomeBack 跳过从没练过的', wb && wb.node.id !== 'c');
ok('welcomeBack 跳过断太久的（半年让人放弃）', wb && wb.node.id !== 'd');
ok('welcomeBack 跳过已点亮与未解锁', wb && wb.node.id !== 'e' && wb.node.id !== 'f');
ok('welcomeBack 空数组返回 null', view.welcomeBack([], TODAY) === null);
ok('welcomeBack 坏输入不崩', view.welcomeBack(null, null) === null);
ok('welcomeBack 全都没断档时返回 null', view.welcomeBack([mkNode('z', true, 1)], TODAY) === null);

// ---- 下一步做什么：nextUnlock ----
var nu = view.nextUnlock([
  mkNode('x', true, 0, { isLocked: true, prereqNames: ['a', 'b', 'c'] }),
  mkNode('y', true, 0, { isLocked: true, prereqNames: ['a'] }),
  mkNode('z', true, 0, { isLocked: true, prereqNames: [] }),
  mkNode('w', true, 0)
]);
ok('nextUnlock 选前置缺口最少的', nu && nu.node.id === 'z');
ok('nextUnlock 报告缺口数', nu && nu.gap === 0);
ok('nextUnlock 缺口为 0 时说明可以点亮', nu && nu.text.indexOf('可以点亮') >= 0);
var nu2 = view.nextUnlock([
  mkNode('p', true, 0, { isLocked: true, prereqNames: ['a', 'b'] }),
  mkNode('q', true, 0, { isLocked: true, prereqNames: ['a'] })
]);
ok('nextUnlock 缺口相同时取更靠前的', nu2 && nu2.node.id === 'q');
ok('nextUnlock 文案列出缺的前置', nu2 && nu2.text.indexOf('a') >= 0);
ok('nextUnlock 没有锁定项返回 null', view.nextUnlock([mkNode('ok', true, 0)]) === null);
ok('nextUnlock 空数组返回 null', view.nextUnlock([]) === null);
ok('nextUnlock 坏输入不崩', view.nextUnlock(undefined) === null);

// ---- 主指标收敛：headStat ----
var hs = view.headStat({ totalCheckins: 3 }, [{ isDone: true }, { isDone: false }], [
  { date: '2026-12-01' }, { date: '2026-12-01' }, { date: '2026-12-02' }
]);
ok('headStat 统计点亮数', hs.lit === 1);
ok('headStat 统计总数', hs.total === 2);
ok('headStat 打卡按天去重', hs.days === 2);
ok('headStat 主文案是点亮比', hs.text === '1 / 2 项已点亮');
ok('headStat 副文案说累计天数', hs.subText.indexOf('2 天') >= 0);
ok('headStat 零打卡时说不谎的话', view.headStat({}, [{ isDone: false }], []).subText.indexOf('还没有') >= 0);
ok('headStat 坏输入不崩', view.headStat(null, null, null).total === 0);

// ---- 天数差 ----
ok('daysSince 正常计算', view.daysSince('2026-12-10', '2026-12-15') === 5);
ok('daysSince 同一天为 0', view.daysSince('2026-12-15', '2026-12-15') === 0);
ok('daysSince 坏日期返回 -1', view.daysSince('bad', '2026-12-15') === -1);
ok('daysSince 空值返回 -1', view.daysSince(null, undefined) === -1);

// ---- 印面字：emoji 换成「一个字」 ----
// 印谱原来用 emoji 当印面，落在朱砂实底上既不像印也不像字。
// 新规则：中文取首字、拉丁取首字母大写，撞字退两字。
ok('中文取首字', view.glyphOf('正手高远球') === '正');
ok('拉丁取首字母并大写', view.glyphOf('html 语义化') === 'H');
ok('大写开头保持大写', view.glyphOf('CSS 布局') === 'C');
ok('拉丁里带空格也能取到字母', view.glyphOf('  Vue 3 组合式') === 'V');
ok('纯数字可作印面', view.glyphOf('3D 建模') === '3');
ok('空名字有兜底字', view.glyphOf('') === '·');
ok('null 不崩', view.glyphOf(null) === '·');
ok('印面永远只有一个字（中文）', view.glyphOf('老火汤').length === 1);
ok('印面不用 emoji', !/[\u{1F300}-\u{1FAFF}]/u.test(view.glyphOf('🏸 羽毛球')));

var glyphs = view.sealGlyphs([
  { name: 'HTML 语义化' },
  { name: 'CSS 布局' },
  { name: 'JavaScript 核心' },
  { name: 'Vue 3 组合式' },
  { name: 'Express 接口' }
]);
ok('印面字数量与条目一致', glyphs.length === 5);
ok('印面字互不相同（名字首字母本来不同）', new Set(glyphs).size === 5);
var dupGlyphs = view.sealGlyphs([{ name: '初次点亮' }, { name: '初学乍练' }, { name: '持之以恒' }]);
ok('撞字时退到两字', dupGlyphs[0] === '初次' && dupGlyphs[1] === '初学');
ok('没撞字的仍是一字', dupGlyphs[2] === '持');
ok('sealGlyphs 坏输入不崩', view.sealGlyphs(null).length === 0);
ok('sealGlyphs 容忍空条目', view.sealGlyphs([null, { name: '跑步' }]).length === 2);

// ---- 注解长度：图谱页截断、详情页不截断 ----
// 图谱页注解栏只有 126rpx 宽，必须压到 12 字；
// 详情页参数列表占满整行，同一句话截断反而成了信息缺失。
var longGoal = { name: 'X', goals: [{ text: '连续对拉二十拍不失误并且落点稳定在双打后场', done: false }] };
var annShort = view.annotationsOf(longGoal);
var annFull = view.annotationsOf(longGoal, 0);
ok('默认（图谱页）注解被压到 12 字内', annShort[0].text.length <= 12);
ok('默认注解带省略号，明确是截断', /…$/.test(annShort[0].text));
ok('limit=0 时不截断', annFull[0].text === '连续对拉二十拍不失误并且落点稳定在双打后场');
ok('不截断时不带省略号', annFull[0].text.indexOf('…') === -1);

console.log('\n=== 图谱页视图测试: ' + pass + ' passed, ' + fail + ' failed ===');
process.exit(fail > 0 ? 1 : 0);
