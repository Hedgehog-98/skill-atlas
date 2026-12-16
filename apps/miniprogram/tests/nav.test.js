// 跳转兜底测试：直达进入（页面栈只有一层）时不能卡住
// 运行：node tests/nav.test.js
var pass = 0, fail = 0;
function ok(n, c) { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n); } }

// 造一个可控的页面栈 + 记录调用
var calls = [];
var stackDepth = 2;
function reset() {
  calls = [];
  stackDepth = 2;
  global.getCurrentPages = function () {
    var a = [];
    for (var i = 0; i < stackDepth; i++) a.push({ route: 'page' + i });
    return a;
  };
  global.wx = {
    navigateBack: function () { calls.push({ type: 'back' }); },
    switchTab: function (o) { calls.push({ type: 'switchTab', url: o.url }); }
  };
  delete require.cache[require.resolve('../utils/nav.js')];
}
reset();
var nav = require('../utils/nav.js');

// ---- 正常情形：有上一页就退回去 ----
reset();
nav = require('../utils/nav.js');
nav.back('pages/index/index');
ok('有上一页时调用 navigateBack', calls.length === 1 && calls[0].type === 'back');
ok('有上一页时不跳 tab', calls.filter(function (c) { return c.type === 'switchTab'; }).length === 0);

// ---- 直达情形：栈里只有这一页，必须转 tab 而不是静默失败 ----
reset();
nav = require('../utils/nav.js');
stackDepth = 1;
nav.back('pages/badges/badges');
ok('栈里只有一层时不调用 navigateBack', calls.filter(function (c) { return c.type === 'back'; }).length === 0);
ok('栈里只有一层时转 tab', calls.length === 1 && calls[0].type === 'switchTab');
ok('转 tab 的路径带前导斜杠', calls[0].url === '/pages/badges/badges');

// ---- 不传 fallback 时给默认落点，不能跳 undefined ----
reset();
nav = require('../utils/nav.js');
stackDepth = 1;
nav.back();
ok('缺省 fallback 也能跳', calls.length === 1 && /^\/pages\/[a-z]+\/[a-z]+$/.test(calls[0].url));

// ---- getCurrentPages 不可用（某些测试环境）不能崩 ----
reset();
nav = require('../utils/nav.js');
delete global.getCurrentPages;
var threw = false;
try { nav.back('pages/index/index'); } catch (e) { threw = true; }
ok('getCurrentPages 不可用时不抛异常', !threw);

// ---- backLater：延迟执行，且延迟期间不提前动 ----
reset();
nav = require('../utils/nav.js');
nav.backLater('pages/index/index', 10);
ok('backLater 不立即返回', calls.length === 0);
setTimeout(function () {
  ok('backLater 到点后执行返回', calls.length === 1 && calls[0].type === 'back');

  // ---- backLater 允许换落点 ----
  reset();
  nav = require('../utils/nav.js');
  stackDepth = 1;
  nav.backLater('pages/plan/plan', 10);
  setTimeout(function () {
    ok('backLater 带着 fallback 传给 back', calls.length === 1 && calls[0].url === '/pages/plan/plan');

    console.log('\n=== 跳转兜底测试: ' + pass + ' passed, ' + fail + ' failed ===');
    process.exit(fail === 0 ? 0 : 1);
  }, 40);
}, 40);
