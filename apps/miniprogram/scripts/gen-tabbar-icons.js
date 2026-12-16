// tabBar 图标生成器：SVG 线稿 -> 81x81 PNG
// 风格与「墨与纸」设计体系一致：细线、圆头端点、无填充、单色
// 运行：node scripts/gen-tabbar-icons.js
var fs = require('fs');
var path = require('path');
var sharp = require('sharp');

var OUT_DIR = path.join(__dirname, '..', 'assets', 'tabbar');
// SVG 母版单独放 _svg/，与 PNG 一一对应（3 个色变体各一份）。
var SVG_DIR = path.join(OUT_DIR, '_svg');
var NORMAL = '#8C8474';   // ink-3 未选中
var ACTIVE = '#9E3D2F';   // 朱砂主题选中
var ACTIVE_INDIGO = '#2F5A7A'; // 靛青主题选中（第二个主题）
var SIZE = 81;
var STROKE = 4.6;

// 图标定义：每个返回 path/line/circle 集合的字符串片段
var ICONS = {
  // 图谱：三节点技能树
  atlas: function () {
    return [
      '<circle cx="40.5" cy="21" r="8.5"/>',
      '<circle cx="20" cy="58" r="8.5"/>',
      '<circle cx="61" cy="58" r="8.5"/>',
      '<line x1="35" y1="28" x2="26" y2="50"/>',
      '<line x1="46" y1="28" x2="55" y2="50"/>',
      '<line x1="28.5" y1="58" x2="52.5" y2="58"/>'
    ].join('');
  },
  // 计划：日历 + 对勾
  plan: function () {
    return [
      '<rect x="13.5" y="19.5" width="54" height="49" rx="7"/>',
      '<line x1="27" y1="12" x2="27" y2="25"/>',
      '<line x1="54" y1="12" x2="54" y2="25"/>',
      '<line x1="13.5" y1="33.5" x2="67.5" y2="33.5"/>',
      '<polyline points="28,47 36.5,55.5 53,39"/>'
    ].join('');
  },
  // 徽章：奖章 + 绶带
  badges: function () {
    return [
      '<circle cx="40.5" cy="31" r="17"/>',
      '<polyline points="31,46 27,69 40.5,61 54,69 50,46"/>',
      '<polyline points="34.5,31 39,35.5 47,26.5"/>'
    ].join('');
  },
  // 时间线：成长折线 + 节点，贴合「成长轨迹」语义
  timeline: function () {
    return [
      '<polyline points="15,61 31,43 47,51 65,25"/>',
      '<circle cx="15" cy="61" r="4.5" fill="CURRENT" stroke="none"/>',
      '<circle cx="31" cy="43" r="4.5" fill="CURRENT" stroke="none"/>',
      '<circle cx="47" cy="51" r="4.5" fill="CURRENT" stroke="none"/>',
      '<circle cx="65" cy="25" r="4.5" fill="CURRENT" stroke="none"/>'
    ].join('');
  },
  // 我的：头肩剪影
  profile: function () {
    return [
      '<circle cx="40.5" cy="28" r="12"/>',
      '<path d="M17,69 C17,51.5 27.5,45 40.5,45 C53.5,45 64,51.5 64,69"/>'
    ].join('');
  }
};

function buildSvg(name, color) {
  var body = ICONS[name]().replace(/CURRENT/g, color);
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" width="' + SIZE + '" height="' + SIZE + '" viewBox="0 0 81 81">',
    '<g fill="none" stroke="' + color + '" stroke-width="' + STROKE + '" stroke-linecap="round" stroke-linejoin="round">',
    body,
    '</g></svg>'
  ].join('');
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(SVG_DIR, { recursive: true });
  var names = Object.keys(ICONS);
  for (var i = 0; i < names.length; i++) {
    var n = names[i];
    var variants = [
      { file: n + '.png', color: NORMAL },
      { file: n + '-active.png', color: ACTIVE },
      { file: n + '-active-indigo.png', color: ACTIVE_INDIGO }
    ];
    for (var j = 0; j < variants.length; j++) {
      var v = variants[j];
      var svgText = buildSvg(n, v.color);
      var svg = Buffer.from(svgText);
      // 母版先落盘：文件名去掉 .png 换 .svg，与 PNG 一一对应
      fs.writeFileSync(path.join(SVG_DIR, v.file.replace(/\.png$/, '.svg')), svgText, 'utf8');
      var out = path.join(OUT_DIR, v.file);
      // 用真彩 RGBA，不用 palette 索引色。
      // 备注：曾以为索引色导致 tabBar 图标渲染成破图，实测排查后确认那是
      // 开发者工具 3.18.x 的图标缓存问题（关掉项目窗口重开即恢复），与编码无关。
      // 仍保留 palette:false —— 索引色的 alpha 在不同工具版本上表现不一致，
      // 代价只有每个图标 0.7KB。
      await sharp(Buffer.from(svg), { density: 384 })
        .resize(SIZE, SIZE)
        .png({ compressionLevel: 9, palette: false, adaptiveFiltering: true })
        .toFile(out);
      var kb = (fs.statSync(out).size / 1024).toFixed(1);
      console.log('OK ' + v.file + '  ' + kb + ' KB');
    }
  }
  console.log('done: ' + OUT_DIR);
}

main().catch(function (e) { console.error('FAIL', e.message); process.exit(1); });
