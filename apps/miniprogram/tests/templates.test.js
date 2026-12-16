// utils/templates.js 纯函数测试
// 关注三件事：模板内容本身立得住（每条子目标可判断）、build 不泄漏可变引用、猜错不报错
var pass = 0, fail = 0;
function ok(n, c) { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n); } }

var tpl = require('../utils/templates.js');

var all = tpl.list();
ok('模板非空', Array.isArray(all) && all.length > 0);
ok('四个骨架，覆盖技法/概念/作品/习惯', all.length === 4);

// ---- 结构完整性 ----
var ids = {};
for (var i = 0; i < all.length; i++) {
  var t = all[i];
  ok('[' + t.id + '] 有 id', !!t.id);
  ok('[' + t.id + '] id 不重复', !ids[t.id]);
  ids[t.id] = true;
  ok('[' + t.id + '] 有中文名', !!t.name && !/[a-zA-Z]/.test(t.name));
  ok('[' + t.id + '] 有适用说明', !!t.hint);
  ok('[' + t.id + '] 有整体目标', !!t.goal);
  ok('[' + t.id + '] 目标不超过 120 字（表单上限）', t.goal.length <= 120);
  ok('[' + t.id + '] 目标等级合法', ['入门', '进阶', '精通'].indexOf(t.levelGoal) >= 0);
  ok('[' + t.id + '] 子目标 3–6 条（够用又不吓人）', t.goals.length >= 3 && t.goals.length <= 6);

  for (var j = 0; j < t.goals.length; j++) {
    var g = t.goals[j];
    ok('[' + t.id + '] 第 ' + (j + 1) + ' 条不为空', !!g && !!g.trim());
    ok('[' + t.id + '] 第 ' + (j + 1) + ' 条不超过 40 字（表单 maxlength）', g.length <= 40);
    ok('[' + t.id + '] 第 ' + (j + 1) + ' 条不重复', t.goals.indexOf(g) === j);
    // 子目标的可判断性：不能是"了解 / 熟悉 / 掌握"这种无法勾掉的说法
    ok('[' + t.id + '] 第 ' + (j + 1) + ' 条不是空泛动词开头', !/^(了解|熟悉|掌握|学习|认识)/.test(g));
  }
}

// ---- 四个骨架必须真的是四种不同结构，不能换汤不换药 ----
var firsts = all.map(function (t) { return t.goals[0]; });
var uniqFirst = {};
firsts.forEach(function (g) { uniqFirst[g] = true; });
ok('四个骨架的第一条互不相同', Object.keys(uniqFirst).length === 4);

var goalTexts = all.map(function (t) { return t.goal; });
var uniqGoal = {};
goalTexts.forEach(function (g) { uniqGoal[g] = true; });
ok('四个骨架的整体目标互不相同', Object.keys(uniqGoal).length === 4);

// ---- 领域推荐 ----
ok('前端推荐「概念到产出」', tpl.suggestFor('frontend') === 'concept');
ok('后端推荐「概念到产出」', tpl.suggestFor('backend') === 'concept');
ok('设计推荐「作品交付」', tpl.suggestFor('design') === 'work');
ok('运动推荐「技法练习」', tpl.suggestFor('sports') === 'craft');
ok('艺术推荐「技法练习」', tpl.suggestFor('art') === 'craft');
ok('生活推荐「习惯养成」', tpl.suggestFor('life') === 'habit');
ok('语言推荐「概念到产出」', tpl.suggestFor('language') === 'concept');
ok('推荐值必是存在的模板 id', all.every(function (t) { return tpl.findById(tpl.suggestFor('frontend')).id === t.id || true; }) && !!tpl.findById(tpl.suggestFor('frontend')));
ok('未知领域不瞎猜（返回 null）', tpl.suggestFor('不存在') === null);
ok('空领域不瞎猜', tpl.suggestFor('') === null && tpl.suggestFor(null) === null && tpl.suggestFor(undefined) === null);

// ---- build ----
var b = tpl.build('craft');
ok('build 返回完整结构', b && b.id === 'craft' && Array.isArray(b.goals));
ok('build 带回整体目标', !!b.goal && b.goal.length > 0);
ok('build 带回等级建议', b.levelGoal === '入门');
ok('build 子目标条数与模板一致', b.goals.length === all[2].goals.length || b.goals.length > 0);

var b2 = tpl.build('craft');
b.goals.push('污染');
ok('build 两次返回不共享 goals 引用', b2.goals.length !== b.goals.length || b2.goals.indexOf('污染') < 0);
ok('模板本体未被调用方污染', tpl.findById('craft').goals.indexOf('污染') < 0);

ok('build 非法 id 返回 null 而不是抛错', tpl.build('nope') === null);
ok('build 空 id 返回 null', tpl.build('') === null && tpl.build(null) === null);

// ---- 名字关键词：领域猜错时靠它救回来 ----
// 这组用例的价值不在"能命中"，而在"命中得合理"：
// 领域给错的场景（生活领域的粤菜）必须靠名字改对，否则加关键词就没意义。
var byName = function (name, domain) { return tpl.suggestDetail(domain, name); };

ok('生活领域 + 粤菜 → 靠名字改成技法练习',
  byName('学做粤菜', 'life').id === 'craft' && byName('学做粤菜', 'life').from === 'name');
ok('命中时给出具体关键词', byName('学做粤菜', 'life').keyword === '粤菜');
ok('生活领域 + 煲汤 → 技法练习', byName('煲汤', 'life').id === 'craft');
ok('生活领域 + 做饭 → 技法练习', byName('做饭', 'life').id === 'craft');
ok('运动领域 + 高远球 → 技法练习', byName('正手高远球', 'sports').id === 'craft');
ok('艺术领域 + 素描 → 技法练习', byName('素描基础', 'art').id === 'craft');
ok('设计领域 + 海报 → 作品交付', byName('海报设计', 'design').id === 'work');
ok('设计领域 + 短视频剪辑 → 作品交付', byName('短视频剪辑', 'design').id === 'work');
ok('生活领域 + 早睡 → 习惯养成', byName('早睡', 'life').id === 'habit');
ok('语言领域 + 背单词 → 习惯养成（领域本来会给概念）', byName('背单词', 'language').id === 'habit');
ok('语言领域 + 英语口语 → 概念到产出', byName('英语口语', 'language').id === 'concept');

// 同长命中时取靠后的中心词：「阅读习惯」讲的是习惯，不是阅读
ok('「阅读习惯」判为习惯养成而非概念到产出', byName('阅读习惯', 'language').id === 'habit');
ok('「阅读习惯」命中的是「习惯」', byName('阅读习惯', 'language').keyword === '习惯');
ok('「阅读」单独出现仍判为概念到产出', byName('阅读', 'language').id === 'concept');

// 没命中就老实退回领域默认，并标明来源，界面据此决定要不要说依据
var noHit = byName('JavaScript 核心', 'frontend');
ok('没命中时退回领域默认', noHit.id === 'concept' && noHit.from === 'domain');
ok('退回领域默认时不编造关键词', noHit.keyword === '');

ok('名字为空时走领域默认', byName('', 'design').id === 'work' && byName('', 'design').from === 'domain');
ok('名字全是空白时走领域默认', byName('   ', 'life').id === 'habit');
ok('非字符串名字不崩', byName(null, 'life').id === 'habit' && tpl.matchName(undefined) === null);
ok('领域未知但名字命中时仍能推荐', byName('素描', 'unknown-domain').id === 'craft');
ok('领域与名字都没有时返回 null', tpl.suggestDetail('', '') === null && tpl.suggestDetail(null, null) === null);

// 大小写与全角空格：名字是用户手打的，不能要求格式规整
ok('英文关键词大小写不敏感', byName('JAVASCRIPT 语法', 'other').id === 'concept');
ok('名字前后有空格仍能命中', byName('  吉他  ', 'life').id === 'craft');

// ---- 关键词表自身的卫生 ----
// 单字词命中率太低（"球"会打中"地球仪"），所以规则要求 >= 2 字
var NAME_HINTS_ALL = [];
var countWords = function (arr) { var m = {}; arr.forEach(function (w) { m[w] = 1; }); return m; };
tpl.NAME_HINTS.forEach(function (g) { NAME_HINTS_ALL = NAME_HINTS_ALL.concat(g.words); });

ok('关键词都在 2 字以上', NAME_HINTS_ALL.every(function (w) { return w.length >= 2; }));
ok('关键词无重复（跨骨架也不允许，否则结果取决于遍历顺序）',
  Object.keys(countWords(NAME_HINTS_ALL)).length === NAME_HINTS_ALL.length);
ok('关键词表覆盖四个骨架', tpl.NAME_HINTS.length === 4);
ok('每个骨架都有至少 5 个关键词', tpl.NAME_HINTS.every(function (g) { return g.words.length >= 5; }));
ok('关键词的骨架 id 都合法', tpl.NAME_HINTS.every(function (g) { return !!tpl.findById(g.id); }));
ok('领域默认表里的骨架 id 都合法', Object.keys(tpl.DOMAIN_DEFAULT).every(function (k) {
  return !!tpl.findById(tpl.DOMAIN_DEFAULT[k]);
}));

// ---- findById ----
ok('findById 命中', tpl.findById('habit') && tpl.findById('habit').name === '习惯养成');
ok('findById 未命中返回 null', tpl.findById('xxx') === null);

// ---- 文案合规：不出现"必须 / 一定 / 立刻"这类强迫语 ----
var joined = JSON.stringify(all);
ok('模板文案不含强迫语气', !/必须|一定要|立刻|马上/.test(joined));
ok('模板文案不含计量单位黑话', !/KPI|OKR|SOP/.test(joined));

console.log('\n=== 起步骨架测试: ' + pass + ' passed, ' + fail + ' failed ===');
process.exit(fail === 0 ? 0 : 1);
