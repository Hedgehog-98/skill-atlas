// 表单页「起步骨架」交互测试：用最小 Page/wx 桩子跑真实 onTplTap / applyTemplate
// 重点验证两件容易出错的事：套模板不会冲掉用户已写的内容；模板填进去的能真的存下来。
var pass = 0, fail = 0;
function ok(n, c) { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n); } }

var mem = {};
var files = {};
var toasts = [];
var modalAnswer = true;
var modalCalls = 0;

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
  showToast: function (o) { toasts.push(o.title); },
  showModal: function (o) { modalCalls++; if (o.success) o.success({ confirm: modalAnswer, cancel: !modalAnswer }); },
  navigateTo: function () {}, navigateBack: function () {},
  setNavigationBarTitle: function () {},
  setTabBarStyle: function () {}, setTabBarItem: function () {}
};

var store = require('../utils/store.js');
store.init();

function loadForm() {
  var captured = null;
  global.Page = function (cfg) { captured = cfg; };
  delete require.cache[require.resolve('../pages/skill-form/skill-form.js')];
  require('../pages/skill-form/skill-form.js');
  var inst = Object.create(captured);
  inst.data = JSON.parse(JSON.stringify(captured.data || {}));
  inst.setData = function (patch) { for (var k in patch) if (patch.hasOwnProperty(k)) this.data[k] = patch[k]; };
  return inst;
}

function tap(id) { return { currentTarget: { dataset: { id: id } } }; }

// ---- 新建场景：默认不预填，只给推荐 ----
var f = loadForm();
f.onLoad({});
ok('新建时表单是空的（不替用户写目标）', f.data.goal === '');
ok('新建时子目标是 3 个空行', f.data.goalInputs.length === 3 && f.data.goalInputs.every(function (x) { return x === ''; }));
ok('新建时有四个骨架可选', f.data.templates.length === 4);
ok('默认领域（前端）推荐「概念到产出」', f.data.tplSuggestId === 'concept');
ok('默认没有选中任何模板', f.data.tplId === '');

// ---- 空表单点模板：直接填，不弹确认（没东西可覆盖就不该问） ----
modalCalls = 0;
f.onTplTap(tap('craft'));
ok('空表单套模板不弹确认框', modalCalls === 0);
ok('套模板后 tplId 被记下', f.data.tplId === 'craft');
ok('套模板后学习目标被填上', !!f.data.goal && f.data.goal.length > 0);
ok('套模板后子目标变成模板的四条', f.data.goalInputs.length === 4);
ok('子目标里没有空行', f.data.goalInputs.every(function (x) { return !!x.trim(); }));
ok('套模板后目标等级跟着模板走', f.data.levelGoal === '入门');

// ---- 模板之间来回比：内容还是模板原样，不该每次都弹确认 ----
var before = f.data.goalInputs.slice();
modalAnswer = false;
modalCalls = 0;
f.onTplTap(tap('habit'));
ok('内容仍是上一个模板原样时，换模板不弹确认', modalCalls === 0);
ok('换模板后确实切过去了', f.data.tplId === 'habit');
ok('换模板后子目标换成了习惯养成的四条', f.data.goalInputs.length === 4 && /门槛/.test(f.data.goalInputs[0]));
ok('换模板后内容与上一个模板不同', JSON.stringify(f.data.goalInputs) !== JSON.stringify(before));

// ---- 手改过之后再套：必须确认，拒绝就不动 ----
f.onGoalTextInput({ currentTarget: { dataset: { index: 0 } }, detail: { value: '我自己改的门槛' } });
var edited = f.data.goalInputs.slice();
modalAnswer = false;
modalCalls = 0;
f.onTplTap(tap('craft'));
ok('手改过内容后套模板会弹确认', modalCalls === 1);
ok('用户取消后手改内容完全没变', JSON.stringify(f.data.goalInputs) === JSON.stringify(edited));
ok('用户取消后 tplId 不变', f.data.tplId === 'habit');

modalAnswer = true;
f.onTplTap(tap('craft'));
ok('用户确认后换成了新模板', f.data.tplId === 'craft');
ok('用户确认后在模板间切换成功', /示范|拆成 3 步/.test(f.data.goalInputs[0]));

// ---- 手写内容也算"已有内容"（只填了目标没填子目标）----
var g = loadForm();
g.onLoad({});
g.onGoalInput({ detail: { value: '我自己写的目标' } });
modalCalls = 0;
modalAnswer = false;
g.onTplTap(tap('work'));
ok('只填了学习目标也算已有内容', modalCalls === 1);
ok('拒绝后手写目标保留', g.data.goal === '我自己写的目标');

// ---- 手工改过的子目标要能存进库，模板不能变成只读演示 ----
var h = loadForm();
h.onLoad({});
h.onTplTap(tap('concept'));
h.onGoalTextInput({ currentTarget: { dataset: { index: 0 } }, detail: { value: '我改过的第一条' } });
h.setData({ name: '测试骨架技能' });
h.onSave();
var saved = null;
var st = store.getState().data;
for (var i = 0; i < st.skills.length; i++) if (st.skills[i].name === '测试骨架技能') saved = st.skills[i];
ok('套模板后的技能能保存', !!saved);
ok('保存的子目标包含用户改过的那条', !!saved && saved.goals.some(function (x) { return x.text === '我改过的第一条'; }));
ok('保存的子目标条数为 4', !!saved && saved.goals.length === 4);
ok('保存的子目标初始都未完成', !!saved && saved.goals.every(function (x) { return x.done === false; }));
ok('保存的学习目标来自模板', !!saved && saved.goal.length > 0);

// ---- 领域切换：推荐位跟着走，但不改用户已选的模板 ----
var k = loadForm();
k.onLoad({});
k.onTplTap(tap('craft'));
// 领域选择改成两级：先切分组（onGroupTap），再在组内选（onDomainChange）。
// 直接按 id 选走 onDomainPick（常用库带入也走它）。
k.onDomainPick('life');
ok('切到生活领域后推荐位变成习惯养成', k.data.tplSuggestId === 'habit');
ok('切领域不覆盖用户已选的模板', k.data.tplId === 'craft');
ok('选生活领域后分组自动定位到 life', k.data.activeGroup === 'life');
k.onDomainPick('design');
ok('切到设计领域后推荐位变成作品交付', k.data.tplSuggestId === 'work');

// 两级选择：点分组只切分组（当前领域不在该组时落到组内第一个），再点组内领域才改 domain
var t = loadForm();
t.onLoad({});
ok('默认停在编程开发组', t.data.activeGroup === 'dev' && t.data.groupDomains.length === 3);
t.onGroupTap(tap('life'));
ok('点生活分组后组内是 6 个领域', t.data.activeGroup === 'life' && t.data.groupDomains.length === 6);
ok('点分组后领域落到组内第一个（生活）', t.data.domain === t.data.groupDomains[0].id);
var cookIdx = -1;
for (var q2 = 0; q2 < t.data.groupDomains.length; q2++) if (t.data.groupDomains[q2].id === 'cooking') cookIdx = q2;
t.onDomainChange({ detail: { value: cookIdx } });
ok('组内选烹饪烘焙后 domain 与推荐位都变', t.data.domain === 'cooking' && t.data.tplSuggestId === 'craft');
ok('组内选领域后分组不变', t.data.activeGroup === 'life');

// ---- 推荐随名字变：名字比领域准 ----
var n = loadForm();
n.onLoad({});
ok('空名字时按领域推荐，并说明是按领域猜的', n.data.tplSuggestId === 'concept' && /前端开发/.test(n.data.tplSuggestWhy));
n.onNameInput({ detail: { value: '学做粤菜' } });
ok('输入「学做粤菜」后推荐变成技法练习', n.data.tplSuggestId === 'craft');
ok('推荐依据改成关键词', /粤菜/.test(n.data.tplSuggestWhy));
ok('推荐名与推荐 id 一致', n.data.tplSuggestName === '技法练习');
n.onNameInput({ detail: { value: '背单词' } });
ok('改成「背单词」后推荐变成习惯养成', n.data.tplSuggestId === 'habit');
n.onNameInput({ detail: { value: '天文观测' } });
ok('名字没命中关键词时退回领域默认', n.data.tplSuggestId === 'concept');
ok('退回领域默认时依据也换回按领域猜', /前端开发/.test(n.data.tplSuggestWhy));

// 名字和领域一起看：领域改错时名字优先
n.onNameInput({ detail: { value: '海报设计' } });
n.onDomainPick('life');
ok('名字命中时领域改动不会把推荐带偏', n.data.tplSuggestId === 'work');

// 已经挑过骨架后，不再显示「推荐」标（避免两个高亮抢主次）
var q = loadForm();
q.onLoad({});
q.onTplTap(tap('craft'));
ok('选过骨架后仍保留推荐 id（供界面判断，但不再显示徽标）', !!q.data.tplSuggestId);
ok('选过骨架后 tplId 与推荐不同（说明选择被尊重）', q.data.tplId === 'craft');

// ---- 非法 id 不能崩 ----
var p = loadForm();
p.onLoad({});
p.applyTemplate('不存在的模板');
ok('套用非法模板 id 不抛错、不改内容', p.data.goal === '' && p.data.tplId === '');

// ---- 编辑已有技能：不预选模板、不自动改内容 ----
var targetId = st.skills[0].id;
var e = loadForm();
e.onLoad({ id: targetId });
ok('编辑场景不预选模板', e.data.tplId === '');
ok('编辑场景保留原目标', e.data.goal === st.skills[0].goal);
ok('编辑场景保留原子目标条数', e.data.goalInputs.length === st.skills[0].goals.length);

// ---- 底部保存条必须盖住内容 ----
// 现象：滚到中段时，输入框里的文字「压」在保存按钮上（用户截图里能直接看到
// 「发出稳定上旋，二发不双误」横在保存条中间）。原因是 input/textarea 在
// 部分基础库上是原生组件，不从普通文档流里参与层级比较，fixed 的保存条
// 如果不显式写 z-index，就会被画到文字层下面。
// 这类缺陷只在真机/模拟器滚到特定位置才出现，纯逻辑测试抓不到，
// 所以改为直接校验样式契约。
var fs = require('fs');
var path = require('path');
var formWxss = fs.readFileSync(path.join(__dirname, '../pages/skill-form/skill-form.wxss'), 'utf8');
var saveBarRule = (formWxss.match(/\.save-bar\s*\{[^}]*\}/) || [''])[0];
ok('保存条是 fixed 定位', /position:\s*fixed/.test(saveBarRule));
ok('保存条显式声明了 z-index', /z-index:\s*\d+/.test(saveBarRule));
ok('保存条层级为正数', (function () {
  var m = saveBarRule.match(/z-index:\s*(\d+)/);
  return !!m && parseInt(m[1], 10) > 0;
})());
// 必须低于遮罩（100），否则弹窗会被保存条盖住
ok('保存条层级低于遮罩', (function () {
  var m = saveBarRule.match(/z-index:\s*(\d+)/);
  return !!m && parseInt(m[1], 10) < 100;
})());
// 底部留白必须够：保存条 = 92 按钮 + 上下 18 内边距 + 安全区，200rpx 是实测值
ok('底部留白 ≥ 保存条高度', (function () {
  var m = formWxss.match(/\.bottom-space\s*\{\s*height:\s*(\d+)rpx/);
  return !!m && parseInt(m[1], 10) >= 180;
})());

// ---- 保存必须防重入 ----
// Toast 有 600ms 才返回，这期间按钮还在、还能点。连点两次 = 建出两条同名技能。
// 这里模拟「点一次，趁着还没返回再点一次」，断言存储里只多一条。
(function () {
  var before = store.getState().data.skills.length;
  var f = loadForm();
  f.data.name = '防重入验证技能';
  f.data.domain = 'other';
  f.data.levelGoal = '入门';
  f.data.goal = '';
  f.onSave();
  var midFlag = f._saving;
  f.onSave();   // 第二次点：应被标志位挡住
  var after = store.getState().data.skills.length;
  ok('保存时置了 _saving 标志', midFlag === true);
  ok('连点两次只创建一条', after === before + 1);
  ok('第二次点击不改标志位', f._saving === true);

  // 校验失败必须放开标志位，否则用户改完名字再点还是没反应
  var g = loadForm();
  g.data.name = '';
  var v = g.validate();
  ok('空名字校验不通过', v === false);
  ok('校验失败不置标志位', !g._saving);

  // 清理这次创建的技能，避免影响后续用例
  var list = store.getState().data.skills;
  for (var i = 0; i < list.length; i++) {
    if (list[i].name === '防重入验证技能') store.removeSkill(list[i].id);
  }
})();

console.log('\n=== 表单骨架交互测试: ' + pass + ' passed, ' + fail + ' failed ===');
process.exit(fail === 0 ? 0 : 1);
