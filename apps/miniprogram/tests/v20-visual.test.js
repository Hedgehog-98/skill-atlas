// V2.0 视觉落地与增量行为验收：FR-29~33 + Q2 试练口径 + Q3 本地文本输出
// 运行：node tests/v20-visual.test.js
var pass = 0, fail = 0;
function ok(n, c) { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n); } }

var mem = {}, files = {}, navs = [], toasts = [], clips = [];
global.wx = {
  getStorageSync: function (k) { return mem[k]; },
  setStorageSync: function (k, v) { mem[k] = v; },
  env: { USER_DATA_PATH: 'wxfile://usr' },
  getFileSystemManager: function () {
    return {
      writeFileSync: function (p, d) { files[p] = d; },
      readFileSync: function (p) { if (!(p in files)) throw new Error('ENOENT'); return files[p]; },
      accessSync: function (p) { if (!(p in files)) throw new Error('ENOENT'); }
    };
  },
  navigateTo: function (o) { navs.push(o.url); },
  switchTab: function (o) { navs.push(o.url); },
  navigateBack: function () {},
  showToast: function (o) { toasts.push(o); },
  showModal: function (o) { if (o.success) o.success({ confirm: true, cancel: false }); },
  setClipboardData: function (o) { clips.push(o.data); if (o.success) o.success(); },
  setNavigationBarTitle: function () {}
};
function loadPage(path) {
  var captured = null;
  global.Page = function (cfg) { captured = cfg; };
  delete require.cache[require.resolve(path)];
  require(path);
  var inst = Object.create(captured);
  inst.data = JSON.parse(JSON.stringify(captured.data || {}));
  inst.setData = function (patch, cb) {
    for (var k in patch) if (patch.hasOwnProperty(k)) this.data[k] = patch[k];
    if (typeof cb === 'function') cb.call(this);
  };
  return inst;
}

var store = require('../utils/store.js');
store.init();

// ---- 1. FR-30/32 首页：上手进度条 + 今日一练 ----
var idx = loadPage('../pages/index/index.js');
idx.refresh();
ok('上手进度条从现有状态派生 7 格', idx.data.quest && idx.data.quest.cells.length === 7);
ok('上手进度条给出下一步或完成文案', /下一步|已完成/.test(idx.data.quest.nextText));
ok('今日一练有确定性动作', !!idx.data.todayAction && !!idx.data.todayAction.title);
var firstTitle = idx.data.todayAction.title;
idx.onTodayShuffle();
ok('换一个在候选池里轮转', idx.data.todayOptions.length > 1 && idx.data.todayAction.title !== firstTitle);
navs = [];
idx.onTodayStart();
ok('开始练进入首练行动卡页', navs.length === 1 && navs[0].indexOf('/pages/trial/trial') === 0);
idx.onQuestSkip();
ok('跳过上手进度条后收起', idx.data.quest.skipped === true);
ok('跳过不清零已完成步数', idx.data.quest.count > 0);

// ---- 2. FR-29 目录发现：两级筛选 + 子目标预览 + 加入图谱 ----
var cat = loadPage('../pages/catalog/catalog.js');
cat.refresh();
ok('发现技能默认选中生活组', cat.data.libGroup === 'life');
ok('组内领域列表非空', cat.data.libDomains.length > 0);
ok('卡片预览前两条子目标', cat.data.libCards.length > 0 && cat.data.libCards[0].goals.length <= 2);
var lifeCount = cat.data.libCards.length;
cat.onLibGroupTap({ currentTarget: { dataset: { id: 'dev' } } });
ok('切到编程开发组后卡片变化', cat.data.libGroup === 'dev' && cat.data.libCards.length !== lifeCount);
var devDomain = cat.data.libDomains[0].id;
cat.onLibDomainTap({ currentTarget: { dataset: { id: devDomain } } });
ok('组内领域筛选生效', cat.data.libCards.every(function (c) { return c.domain === devDomain; }));
cat.onSceneTap({ currentTarget: { dataset: { id: 'quick' } } });
ok('5 分钟上手场景只留入门', cat.data.libCards.every(function (c) { return c.levelGoal === '入门'; }));
cat.onDiscoverAll();
ok('查看全部回到 70 条精选', cat.data.activeQuick === 'lib' && cat.data.libCards.length === 70);

var beforeSkills = store.getState().data.skills.length;
cat.onCommonAdd({ currentTarget: { dataset: { id: 'c_rubik' } } });
ok('加入我的图谱后技能数 +1', store.getState().data.skills.length === beforeSkills + 1);
cat.onCommonAdd({ currentTarget: { dataset: { id: 'c_rubik' } } });
ok('重复加入被拦住', store.getState().data.skills.length === beforeSkills + 1);
navs = [];
cat.onCommonTrial({ currentTarget: { dataset: { id: 'c_home_cooking' } } });
ok('先试练进入 06 首练行动卡', navs[0] === '/pages/trial/trial?common=c_home_cooking');

// ---- 3. FR-31 / Q2 试练口径：单列不污染正式统计 ----
var statsBefore = store.getState().data.stats;
var checkinsBefore = store.getState().data.checkins.length;
var eventsBefore = store.getState().data.events.length;
var trial = loadPage('../pages/trial/trial.js');
trial.onLoad({ common: 'c_home_cooking' });
ok('试练页带入第一条子目标', trial.data.actionTitle.length > 0 && trial.data.isTrial === true);
ok('默认 5 分钟计时', trial.data.timerText === '05:00' && trial.data.duration === 5);
trial.onDurationTap({ currentTarget: { dataset: { min: '10' } } });
ok('切换时长重置计时显示', trial.data.timerText === '10:00' && trial.data.duration === 10);
navs = [];
trial.onRecord();
ok('记一笔进入 07 反馈页', navs.length === 1 && navs[0].indexOf('/pages/feedback/feedback?trial=') === 0);
ok('试练不写入 checkins', store.getState().data.checkins.length === checkinsBefore);
ok('试练不写入时间线事件', store.getState().data.events.length === eventsBefore);
ok('试练不改变正式统计', store.getState().data.stats.totalCheckins === statsBefore.totalCheckins);
ok('试练存放在 state.trials', store.getTrials().data.length === 1);

// ---- 4. FR-33 / Q2 转正 ----
var trialId = store.getTrials().data[0].id;
var fb = loadPage('../pages/feedback/feedback.js');
fb.onLoad({ trial: trialId, common: 'c_home_cooking' });
ok('反馈页识别试练态', fb.data.isTrial === true && fb.data.headline === '试练已记下');
ok('反馈页 49 格完整', fb.data.trace.length === 49);
ok('试练今天那格标为预览不计入正式', fb.data.trace[48].preview === true && !fb.data.trace[48].on);
var skillsBeforeConvert = store.getState().data.skills.length;
fb.onConvert();
ok('转正后新建技能并写入正式练习', store.getState().data.skills.length === skillsBeforeConvert + 1);
ok('转正后 checkin +1', store.getState().data.checkins.length === checkinsBefore + 1);
ok('转正后试练条目清空', store.getTrials().data.length === 0);
ok('转正后反馈页切为正式态', fb.data.isTrial === false);

// ---- 5. Q3 成长卡片与技能配方（不含心得）----
var pf = loadPage('../pages/profile/profile.js');
pf.onShow();
ok('我的页有成就印概览四枚', pf.data.sealList.length === 4);
ok('我的页带出成就印枚数', typeof pf.data.awardCount === 'number');
clips = [];
pf.onGrowthCard();
ok('成长卡片已复制到剪贴板', clips.length === 1 && /成长卡片/.test(clips[0]));
ok('成长卡片不含心得字样', !/心得/.test(clips[0]));
pf.openRecipe();
ok('配方弹层带出技能列表', pf.data.showRecipe === true && pf.data.recipeSkillNames.length > 0);
clips = [];
pf.confirmRecipe();
ok('技能配方已复制到剪贴板', clips.length === 1 && /技能配方/.test(clips[0]));
ok('技能配方不含心得字样', !/心得/.test(clips[0]));
ok('复制后配方弹层关闭', pf.data.showRecipe === false);

// ---- 6. 时间线月度小结 ----
var tl = loadPage('../pages/timeline/timeline.js');
tl.onShow();
ok('时间线有当月小结', !!tl.data.monthSummary && /月小结/.test(tl.data.monthSummary.title));
ok('当月小结给出真实事件数', /留下 \d+ 条记录/.test(tl.data.monthSummary.text));

// ---- 7. 新装后前几步：进度条显示 3/7 与下一步 ----
store.clearAll();
var added = store.addSkill({ name: '试练技能', domain: 'cooking', goal: '会做一道菜', goals: ['练一次火候'] });
store.checkin(added.data.skills ? added.data.skills[0].id : added.data.id || '', { content: '第一次练' });
idx.refresh();
ok('新装仅建技能+练一次时进度为 3/7', idx.data.quest.count === 3 && idx.data.quest.total === 7);
ok('未完成时给出下一步', /下一步/.test(idx.data.quest.nextText));
store.resetToSeed();

console.log('\n=== V2.0 视觉落地验收: ' + pass + ' passed, ' + fail + ' failed ===');
process.exit(fail > 0 ? 1 : 0);
