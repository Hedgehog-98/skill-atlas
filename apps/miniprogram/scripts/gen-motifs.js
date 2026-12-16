// 器具图形生成器：把 SVG 细墨线光栅化为 PNG，供小程序 <image> 引用
// 小程序 WXML 不支持内联 SVG，只能用图片；跑一次生成，改线宽/颜色重跑即可。
// 用法：node scripts/gen-motifs.js

var sharp = require('sharp');
var fs = require('fs');
var path = require('path');

var OUT = path.join(__dirname, '..', 'assets', 'motifs');
// SVG 母版单独放 _svg/，与 PNG 分开。母版是设计真源，PNG 只是光栅化产物；
// 二者由同一个 MOTIFS 定义生成，不会因为手工改 PNG 而漂移。
var SVG_OUT = path.join(OUT, '_svg');
var INK = '#26241F';
var SEAL = '#9E3D2F';
var SIZE = 480;        // 3x，对应界面里 160px（320rpx）的显示尺寸
var SW = 2.6;          // 线宽 @480，等效 ~1.7px @320rpx 显示

if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });
if (!fs.existsSync(SVG_OUT)) fs.mkdirSync(SVG_OUT, { recursive: true });

// 统一的 SVG 外壳
function wrap(inner) {
  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + SIZE + '" height="' + SIZE +
    '" viewBox="0 0 160 160" fill="none" stroke="' + INK + '" stroke-width="' + SW +
    '" stroke-linecap="round" stroke-linejoin="round">' + inner + '</svg>';
}

var MOTIFS = {
  // 羽毛球拍：水滴形拍头（上宽下窄）+ 稀疏网线 + 细杆
  badminton: function () {
    var s = [];
    // 水滴：上方大圆弧，下方收窄成尖
    s.push('<path d="M80 12 C104 12 118 32 118 56 C118 78 100 98 80 106 C60 98 42 78 42 56 C42 32 56 12 80 12 Z"/>');
    s.push('<g stroke-width="' + (SW * 0.38) + '" stroke="#B5AC98">');
    s.push('<line x1="50" y1="44" x2="110" y2="44"/>');
    s.push('<line x1="46" y1="60" x2="114" y2="60"/>');
    s.push('<line x1="56" y1="76" x2="104" y2="76"/>');
    s.push('<line x1="66" y1="90" x2="94" y2="90"/>');
    s.push('<line x1="64" y1="20" x2="60" y2="98"/>');
    s.push('<line x1="80" y1="12" x2="80" y2="106"/>');
    s.push('<line x1="96" y1="20" x2="100" y2="98"/>');
    s.push('</g>');
    s.push('<line x1="80" y1="106" x2="80" y2="148"/>');
    s.push('<line x1="76.5" y1="114" x2="76.5" y2="142" stroke-width="' + (SW * 0.45) + '" stroke="#B5AC98"/>');
    return wrap(s.join(''));
  },

  // 乒乓球拍：圆面 + 收窄短柄
  pingpong: function () {
    var s = [];
    s.push('<circle cx="80" cy="62" r="36"/>');
    s.push('<path d="M50 46 C64 34 96 34 110 46" stroke-width="' + (SW * 0.45) + '" stroke="#B5AC98"/>');
    s.push('<path d="M50 78 C64 90 96 90 110 78" stroke-width="' + (SW * 0.45) + '" stroke="#B5AC98"/>');
    // 柄：从圆下缘收窄
    s.push('<path d="M70 94 C70 104 68 112 66 120 A5 5 0 0 0 71 125 L89 125 A5 5 0 0 0 94 120 C92 112 90 104 90 94"/>');
    s.push('<line x1="68" y1="108" x2="92" y2="108" stroke-width="' + (SW * 0.4) + '" stroke="#B5AC98"/>');
    return wrap(s.join(''));
  },

  // 网球拍：正圆拍头 + 密网 + 粗杆
  tennis: function () {
    var s = [];
    s.push('<circle cx="80" cy="58" r="38" stroke-width="' + (SW * 1.15) + '"/>');
    s.push('<g stroke-width="' + (SW * 0.34) + '" stroke="#B5AC98">');
    var g;
    for (g = 0; g < 5; g++) {
      var yy = 32 + g * 13;
      var half = Math.sqrt(Math.max(0, 38 * 38 - (yy - 58) * (yy - 58)));
      s.push('<line x1="' + (80 - half) + '" y1="' + yy + '" x2="' + (80 + half) + '" y2="' + yy + '"/>');
    }
    for (g = 0; g < 5; g++) {
      var xx = 56 + g * 12;
      var half2 = Math.sqrt(Math.max(0, 38 * 38 - (xx - 80) * (xx - 80)));
      s.push('<line x1="' + xx + '" y1="' + (58 - half2) + '" x2="' + xx + '" y2="' + (58 + half2) + '"/>');
    }
    s.push('</g>');
    s.push('<line x1="80" y1="96" x2="80" y2="150" stroke-width="' + (SW * 1.2) + '"/>');
    // 拍喉三角
    s.push('<path d="M72 100 L80 112 L88 100" stroke-width="' + (SW * 0.5) + '"/>');
    return wrap(s.join(''));
  },

  // 砂锅 / 汤锅：剖面（锅体 + 锅盖 + 汤面 + 蒸汽）
  pot: function () {
    var s = [];
    s.push('<path d="M34 74 L34 112 A14 14 0 0 0 48 126 L112 126 A14 14 0 0 0 126 112 L126 74"/>');
    s.push('<path d="M28 74 L132 74"/>');
    s.push('<path d="M56 74 C56 58 68 50 80 50 C92 50 104 58 104 74" stroke-width="' + (SW * 0.7) + '"/>');
    s.push('<circle cx="80" cy="42" r="4" fill="' + INK + '" stroke="none"/>');
    s.push('<path d="M44 96 C58 90 102 90 116 96" stroke-width="' + (SW * 0.45) + '" stroke="#B5AC98"/>');
    s.push('<path d="M52 108 C64 103 96 103 108 108" stroke-width="' + (SW * 0.45) + '" stroke="#B5AC98"/>');
    s.push('<path d="M64 34 C60 26 68 22 64 14" stroke-width="' + (SW * 0.5) + '" stroke="#B5AC98"/>');
    s.push('<path d="M96 34 C92 26 100 22 96 14" stroke-width="' + (SW * 0.5) + '" stroke="#B5AC98"/>');
    return wrap(s.join(''));
  },

  // 菜刀：中式片刀（矩形刀身 + 刀背 + 木柄）
  cleaver: function () {
    var s = [];
    s.push('<path d="M24 54 L24 104 A6 6 0 0 0 30 110 L104 110 L104 54 Z"/>');
    s.push('<line x1="24" y1="54" x2="104" y2="54" stroke-width="' + (SW * 1.35) + '"/>');
    s.push('<line x1="104" y1="68" x2="140" y2="68"/>');
    s.push('<line x1="104" y1="96" x2="140" y2="96"/>');
    s.push('<line x1="140" y1="68" x2="140" y2="96"/>');
    s.push('<circle cx="122" cy="82" r="3.4" fill="' + INK + '" stroke="none"/>');
    s.push('<path d="M40 78 L92 78" stroke-width="' + (SW * 0.4) + '" stroke="#B5AC98"/>');
    return wrap(s.join(''));
  },

  // 画笔：笔杆 + 金属箍 + 笔尖 + 一滴颜料
  brush: function () {
    var s = [];
    s.push('<line x1="118" y1="28" x2="66" y2="88"/>');
    s.push('<line x1="124" y1="34" x2="72" y2="94" stroke-width="' + (SW * 0.35) + '" stroke="#B5AC98"/>');
    s.push('<path d="M66 88 L60 96 L72 94 Z" fill="' + INK + '"/>');
    s.push('<path d="M60 96 C48 104 44 118 48 130 C60 126 68 116 72 106 Z"/>');
    s.push('<circle cx="112" cy="120" r="7" stroke="' + SEAL + '" stroke-width="' + (SW * 0.8) + '"/>');
    return wrap(s.join(''));
  },

  // 跑鞋：侧面轮廓 + 鞋底纹 + 鞋带
  shoe: function () {
    var s = [];
    s.push('<path d="M22 116 C22 100 34 94 46 92 L64 78 C72 72 82 74 88 82 L104 96 C118 100 138 106 138 116"/>');
    s.push('<path d="M22 116 L138 116"/>');
    s.push('<path d="M20 126 L140 126" stroke-width="' + (SW * 1.3) + '"/>');
    s.push('<line x1="60" y1="86" x2="76" y2="98" stroke-width="' + (SW * 0.5) + '"/>');
    s.push('<line x1="72" y1="78" x2="88" y2="92" stroke-width="' + (SW * 0.5) + '"/>');
    s.push('<path d="M104 104 L104 116" stroke-width="' + (SW * 0.45) + '" stroke="#B5AC98"/>');
    s.push('<path d="M118 108 L118 116" stroke-width="' + (SW * 0.45) + '" stroke="#B5AC98"/>');
    return wrap(s.join(''));
  },

  // 书：翻开的两页 + 书脊 + 文字线
  book: function () {
    var s = [];
    s.push('<path d="M80 44 C64 34 44 34 30 40 L30 118 C44 112 64 112 80 122"/>');
    s.push('<path d="M80 44 C96 34 116 34 130 40 L130 118 C116 112 96 112 80 122"/>');
    s.push('<line x1="80" y1="44" x2="80" y2="122"/>');
    s.push('<g stroke-width="' + (SW * 0.4) + '" stroke="#B5AC98">');
    s.push('<line x1="42" y1="58" x2="70" y2="56"/>');
    s.push('<line x1="42" y1="72" x2="70" y2="70"/>');
    s.push('<line x1="42" y1="86" x2="70" y2="84"/>');
    s.push('<line x1="90" y1="56" x2="118" y2="58"/>');
    s.push('<line x1="90" y1="70" x2="118" y2="72"/>');
    s.push('<line x1="90" y1="84" x2="118" y2="86"/>');
    s.push('</g>');
    return wrap(s.join(''));
  },

  // 花括号：抽象/技术类没有器具，用代码结构符号
  brace: function () {
    var s = [];
    s.push('<path d="M62 34 C46 34 44 46 44 58 L44 68 C44 76 38 80 30 80 C38 80 44 84 44 92 L44 102 C44 114 46 126 62 126" stroke-width="' + (SW * 1.1) + '"/>');
    s.push('<path d="M98 34 C114 34 116 46 116 58 L116 68 C116 76 122 80 130 80 C122 80 116 84 116 92 L116 102 C116 114 114 126 98 126" stroke-width="' + (SW * 1.1) + '"/>');
    s.push('<line x1="68" y1="64" x2="92" y2="64" stroke-width="' + (SW * 0.45) + '" stroke="#B5AC98"/>');
    s.push('<line x1="68" y1="80" x2="86" y2="80" stroke-width="' + (SW * 0.45) + '" stroke="#B5AC98"/>');
    s.push('<line x1="68" y1="96" x2="92" y2="96" stroke-width="' + (SW * 0.45) + '" stroke="#B5AC98"/>');
    return wrap(s.join(''));
  },

  // 台阶：软技能/成长类，用递进台阶
  steps: function () {
    var s = [];
    s.push('<path d="M22 130 L22 104 L56 104 L56 84 L90 84 L90 62 L124 62 L124 40 L142 40"/>');
    s.push('<path d="M22 130 L142 130" stroke-width="' + (SW * 1.25) + '"/>');
    s.push('<circle cx="124" cy="40" r="5" fill="' + SEAL + '" stroke="none"/>');
    return wrap(s.join(''));
  },

  // 通用：无对应器具时用坐标靶（说明"这是一个待定义的东西"）
  generic: function () {
    var s = [];
    s.push('<circle cx="80" cy="80" r="42"/>');
    s.push('<circle cx="80" cy="80" r="20" stroke-width="' + (SW * 0.6) + '"/>');
    s.push('<line x1="80" y1="26" x2="80" y2="46"/>');
    s.push('<line x1="80" y1="114" x2="80" y2="134"/>');
    s.push('<line x1="26" y1="80" x2="46" y2="80"/>');
    s.push('<line x1="114" y1="80" x2="134" y2="80"/>');
    s.push('<circle cx="80" cy="80" r="3.5" fill="' + SEAL + '" stroke="none"/>');
    return wrap(s.join(''));
  }
};

async function main() {
  var names = Object.keys(MOTIFS);
  for (var i = 0; i < names.length; i++) {
    var n = names[i];
    var svgText = MOTIFS[n]();
    var svg = Buffer.from(svgText);
    // 先落母版：即使光栅化失败，母版仍在，下次能重出
    fs.writeFileSync(path.join(SVG_OUT, n + '.svg'), svgText, 'utf8');
    var file = path.join(OUT, n + '.png');
    await sharp(svg, { density: 288 })
      .resize(SIZE, SIZE, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png({ compressionLevel: 9 })
      .toFile(file);
    var st = fs.statSync(file);
    console.log('OK  ' + path.basename(file) + '  ' + (st.size / 1024).toFixed(1) + 'KB');
  }
  console.log('\n生成 ' + names.length + ' 个器具图形 → ' + OUT);
}

main().catch(function (e) { console.error(e); process.exit(1); });
