// 把 packages/core 的纯逻辑真源同步到 apps/miniprogram/utils/。
// 为什么这样：小程序运行时不能跨出 miniprogramRoot 去 require 上层文件，
// 所以 utils 下必须保留同名副本；真源放 packages/core，由本脚本单向复制，
// 并让 tests/core-sync.test.js 校验两侧字节一致——手改 utils 会直接红灯。
//
// 用法：node scripts/sync-core.js        （覆盖写入）
//       node scripts/sync-core.js --check（只校验，不写）
var fs = require('fs');
var path = require('path');

var CORE_FILES = ['rules.js', 'atlas-view.js', 'concepts.js', 'templates.js', 'theme.js'];
var CORE_DIR = path.join(__dirname, '..', '..', '..', 'packages', 'core');
var UTILS_DIR = path.join(__dirname, '..', 'utils');

function readIf(p) {
  try { return fs.readFileSync(p, 'utf8'); } catch (e) { return null; }
}

function run(checkOnly) {
  var drifted = [];
  for (var i = 0; i < CORE_FILES.length; i++) {
    var name = CORE_FILES[i];
    var src = readIf(path.join(CORE_DIR, name));
    if (src === null) { drifted.push(name + ' (packages/core 缺文件)'); continue; }
    var dst = readIf(path.join(UTILS_DIR, name));
    if (dst === src) continue;
    drifted.push(name);
    if (!checkOnly) fs.writeFileSync(path.join(UTILS_DIR, name), src, 'utf8');
  }
  return drifted;
}

if (require.main === module) {
  var checkOnly = process.argv.indexOf('--check') >= 0;
  var drifted = run(checkOnly);
  if (!drifted.length) {
    console.log('core-sync: ' + CORE_FILES.length + ' 个纯逻辑文件与 packages/core 一致');
  } else if (checkOnly) {
    console.error('core-sync: 以下文件与 packages/core 不一致：' + drifted.join(', '));
    console.error('请运行 node scripts/sync-core.js 同步（或改 packages/core 真源）');
    process.exit(1);
  } else {
    console.log('core-sync: 已同步 ' + drifted.join(', '));
  }
}

module.exports = { CORE_FILES: CORE_FILES, run: run };
