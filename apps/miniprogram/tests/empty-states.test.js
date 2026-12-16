// 空状态插画位：三张关键场景已入 assets/empty/，且只挂在「真没数据」的三个分支上
// 运行：node tests/empty-states.test.js
var pass = 0, fail = 0;
function ok(n, c) { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n); } }

var fs = require('fs');
var path = require('path');
var ROOT = path.join(__dirname, '..');

function read(rel) { return fs.readFileSync(path.join(ROOT, rel), 'utf8'); }
function exists(rel) { return fs.existsSync(path.join(ROOT, rel)); }

// ---- 1. 三张成品与母版一一对应 -------------------------------------------
var SCENES = ['empty-first-skill', 'empty-no-practice', 'empty-no-timeline'];
SCENES.forEach(function (s) {
  ok(s + ' PNG 存在', exists('assets/empty/' + s + '.png'));
  ok(s + ' SVG 母版存在', exists('assets/empty/_svg/' + s + '.svg'));
});

// ---- 2. 三页各挂一张，且路径正确 -----------------------------------------
var idx = read('pages/index/index.wxml');
var prac = read('pages/practice/practice.wxml');
var tml = read('pages/timeline/timeline.wxml');
ok('图谱页空态用 empty-first-skill', idx.indexOf('/assets/empty/empty-first-skill.png') >= 0);
ok('练习页空态用 empty-no-practice', prac.indexOf('/assets/empty/empty-no-practice.png') >= 0);
ok('时间线页空态用 empty-no-timeline', tml.indexOf('/assets/empty/empty-no-timeline.png') >= 0);
ok('图谱空态不再用 generic.png 充数', idx.indexOf('/assets/motifs/generic.png') < 0);
ok('三处插画都走全局类 empty-illu', (idx.match(/class="empty-illu"/g) || []).length === 1 &&
  (prac.match(/class="empty-illu"/g) || []).length === 1 &&
  (tml.match(/class="empty-illu"/g) || []).length === 1);

// ---- 3. 插画只在「一条都没有」分支；筛选无结果仍是纯文字 ------------------
// practice 里「这个筛选下没有记录」那个 empty-card 不能带插画
var filterBlock = prac.slice(prac.indexOf('这个筛选下没有记录') - 120, prac.indexOf('这个筛选下没有记录'));
ok('练习页「筛选无记录」分支不带插画', filterBlock.indexOf('empty-illu') < 0);
// 图谱页「这个筛选下没有技能」也不带
var idxFilter = idx.slice(idx.indexOf('这个筛选下没有技能') - 200, idx.indexOf('这个筛选下没有技能'));
ok('图谱页「筛选无结果」分支不带插画', idxFilter.indexOf('empty-illu') < 0);

// ---- 4. 全局类与包体积规则 ------------------------------------------------
var appCss = read('app.wxss');
ok('app.wxss 定义 .empty-illu', /\.empty-illu\s*\{/.test(appCss));
ok('empty-illu 宽 300rpx 高 225rpx（4:3）', /\.empty-illu\s*\{[^}]*width:\s*300rpx[^}]*height:\s*225rpx/.test(appCss));
var cfg = JSON.parse(read('project.config.json'));
var ignored = ((cfg.packOptions && cfg.packOptions.ignore) || []).map(function (x) { return x.value; });
ok('packOptions.ignore 含 assets/empty/_svg', ignored.indexOf('assets/empty/_svg') >= 0);

console.log('\n=== 空状态插画测试: ' + pass + ' passed, ' + fail + ' failed ===');
process.exit(fail ? 1 : 0);
