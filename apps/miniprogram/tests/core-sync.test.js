// packages/core 真源 与 apps/miniprogram/utils 副本 的一致性校验。
// 运行：node tests/core-sync.test.js
var fs = require('fs');
var path = require('path');
var pass = 0, fail = 0;
function ok(n, c) { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n); } }

var CORE = path.join(__dirname, '..', '..', '..', 'packages', 'core');
var UTILS = path.join(__dirname, '..', 'utils');
var FILES = ['rules.js', 'atlas-view.js', 'concepts.js', 'templates.js', 'theme.js'];

ok('packages/core 存在', fs.existsSync(CORE));
FILES.forEach(function (f) {
  var a = fs.readFileSync(path.join(CORE, f), 'utf8');
  var b = fs.readFileSync(path.join(UTILS, f), 'utf8');
  ok('core 与 utils 字节一致：' + f, a === b);
});

// 纯逻辑层不得引入 wx / 网络依赖：core 要能被 Node 与浏览器原样打包
function stripComments(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"])\/\/.*$/gm, '$1');
}
FILES.forEach(function (f) {
  var src = stripComments(fs.readFileSync(path.join(CORE, f), 'utf8'));
  ok('core 无 wx 依赖：' + f, !/\bwx\./.test(src));
  ok('core 无网络请求：' + f, !/fetch\(|XMLHttpRequest|WebSocket/.test(src));
});

// 同步脚本可运行，且 --check 在一致时返回 0
var cp = require('child_process');
var r = cp.spawnSync(process.execPath, [path.join(__dirname, '..', 'scripts', 'sync-core.js'), '--check'], { encoding: 'utf8' });
ok('sync-core --check 通过', r.status === 0);

console.log('\n' + pass + ' passed, ' + fail + ' failed');
if (fail) process.exit(1);
