// 生成 Pixso 设计稿：一套设计规范 + 7 页 393×852 画板
// 产物：pixso-v2/*.html（每屏一个独立自包含文件，供 code_to_design 逐屏导入）
var fs = require('fs');
var path = require('path');

var OUT = path.resolve(__dirname, '..', 'pixso-v2');
if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });

var CSS = [
  '*{margin:0;padding:0;box-sizing:border-box}',
  'body{width:393px;height:852px;background:#F4F1E9;font-family:"Noto Sans SC","PingFang SC","Helvetica Neue",sans-serif;color:#26241F;-webkit-font-smoothing:antialiased;position:relative;overflow:hidden;display:flex;flex-direction:column}',

  /* 状态栏 + 导航 */
  '.sb{height:44px;flex:none;display:flex;align-items:center;justify-content:space-between;padding:0 26px 0 28px;font-size:13px;font-weight:600;letter-spacing:.02em}',
  '.sb .r{display:flex;align-items:center;gap:6px}',
  '.bat{width:19px;height:9px;border:1px solid #26241F;border-radius:2px;position:relative;opacity:.9}',
  '.bat i{position:absolute;left:1.5px;top:1.5px;bottom:1.5px;width:12px;background:#26241F;border-radius:1px;display:block}',
  '.nav{height:44px;flex:none;display:flex;align-items:center;padding:0 20px;position:relative}',
  '.nav .t{position:absolute;left:60px;right:60px;text-align:center;font-size:16px;font-weight:700;letter-spacing:.01em}',
  '.nav .l{font-size:13px;color:#5F594D;z-index:2}',
  '.nav .rr{margin-left:auto;font-size:13px;font-weight:700;color:#9E3D2F;z-index:2}',

  /* 主体 */
  '.bd{flex:1;min-height:0;padding:0 20px;overflow:hidden;position:relative}',

  /* 底部导航 */
  '.tb{flex:none;height:72px;padding-bottom:20px;display:flex;background:#FCFAF5;border-top:1px solid #E6E0D2;position:relative}',
  '.tbi{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:9px;letter-spacing:.08em;color:#8A8478}',
  '.tbi.on{color:#9E3D2F;font-weight:700}',
  '.home{position:absolute;bottom:7px;left:50%;margin-left:-67px;width:134px;height:5px;border-radius:3px;background:#26241F;opacity:.22;z-index:3}',

  /* 排版 */
  '.k{font-size:9px;font-weight:700;letter-spacing:.2em;color:#6B6558}',
  '.k.a{color:#9E3D2F}',
  '.k.m{color:#5E7357}',
  '.h1{font-size:25px;font-weight:700;line-height:1.26;letter-spacing:-.01em;margin-top:5px}',
  '.h1 em{font-style:normal;color:#9E3D2F}',
  '.sub{font-size:11.5px;color:#5F594D;margin-top:6px;line-height:1.5}',
  '.note{font-size:10.5px;color:#6B6558;line-height:1.6}',

  /* 容器 */
  '.card{background:#FCFAF5;border:1px solid #E6E0D2;border-radius:10px;padding:16px}',
  '.card.flat{border-radius:0;border-width:1px 0 0 0;background:transparent;padding:14px 0 0}',
  '.sec{margin-top:16px}',
  '.sec-h{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:8px}',

  /* 提示条 */
  '.hint{margin-top:12px;display:flex;align-items:flex-start;gap:11px;background:#FCFAF5;border:1px solid #E6E0D2;border-left:2px solid #9E3D2F;border-radius:4px;padding:11px 13px}',
  '.hint .hk{font-size:8.5px;font-weight:700;letter-spacing:.2em;color:#9E3D2F;margin-bottom:3px}',
  '.hint .ht{font-size:12px;line-height:1.45}',
  '.hint .ar{margin-left:auto;color:#B5AC98;font-size:15px;line-height:1.2}',

  /* 状态胶囊 */
  '.chip{display:inline-flex;align-items:center;gap:5px;font-size:10px;font-weight:700;padding:3px 8px;border-radius:4px;border:1px solid transparent;letter-spacing:.02em}',
  '.chip i{width:6px;height:6px;border-radius:1px;display:block}',
  '.chip.done{background:#F0DFD9;border-color:#C9A99E;color:#7A2C22}',
  '.chip.done i{background:#7A2C22}',
  '.chip.active{background:#E7EBDC;border-color:#AFBE9D;color:#4A5D3A}',
  '.chip.active i{background:#4A5D3A;opacity:.55}',
  '.chip.locked{background:#EAE5D9;border-color:#DCD5C4;color:#4A463D}',
  '.chip.locked i{background:transparent;border:1px solid #4A463D;opacity:.5}',
  '.tag{font-size:9.5px;color:#5F594D;border:1px solid #E0DACA;border-radius:3px;padding:2px 7px;letter-spacing:.02em}',

  /* 分段 */
  '.seg{display:flex;gap:6px;margin-top:12px}',
  '.sg{flex:1;text-align:center;font-size:10.5px;color:#5F594D;background:#FCFAF5;border:1px solid #E0DACA;border-radius:5px;padding:6px 0;letter-spacing:.02em}',
  '.sg b{font-weight:700;color:#26241F;margin-left:3px}',
  '.sg.on{background:#26241F;border-color:#26241F;color:#FCFAF5}',
  '.sg.on b{color:#FCFAF5}'
].join('\n');

function page(opts) {
  return '<html><head><meta charset="utf-8"><style>' + CSS + '\n' + (opts.css || '') + '</style></head><body>' + opts.body + '</body></html>';
}

// ── 共用片段 ───────────────────────────────────────────────
var ICONS = {
  atlas: '<svg width="21" height="21" viewBox="0 0 22 22" fill="none"><circle cx="11" cy="4" r="2.2" stroke="C"/><circle cx="4" cy="17" r="2.2" stroke="C"/><circle cx="18" cy="17" r="2.2" stroke="C"/><line x1="9.4" y1="5.6" x2="5.4" y2="15.3" stroke="C"/><line x1="12.6" y1="5.6" x2="16.6" y2="15.3" stroke="C"/><line x1="6.2" y1="17" x2="15.8" y2="17" stroke="C"/></svg>',
  plan: '<svg width="21" height="21" viewBox="0 0 22 22" fill="none"><rect x="3" y="4" width="16" height="15" rx="2.5" stroke="C"/><line x1="6.5" y1="9" x2="10" y2="9" stroke="C"/><line x1="6.5" y1="13" x2="10" y2="13" stroke="C"/><line x1="12" y1="9" x2="16" y2="9" stroke="C"/><line x1="12" y1="13" x2="16" y2="13" stroke="C"/><line x1="7" y1="4" x2="7" y2="2" stroke="C"/><line x1="15" y1="4" x2="15" y2="2" stroke="C"/></svg>',
  badge: '<svg width="21" height="21" viewBox="0 0 22 22" fill="none"><rect x="3.5" y="3.5" width="15" height="15" rx="2.5" stroke="C"/><rect x="8" y="8" width="6" height="6" rx="1" stroke="C"/></svg>',
  time: '<svg width="21" height="21" viewBox="0 0 22 22" fill="none"><line x1="6" y1="3" x2="6" y2="19" stroke="C"/><circle cx="6" cy="7" r="1.8" fill="C"/><line x1="10" y1="7" x2="18" y2="7" stroke="C"/><circle cx="6" cy="13" r="1.8" fill="C" opacity=".45"/><line x1="10" y1="13" x2="16" y2="13" stroke="C"/><circle cx="6" cy="18.5" r="1.4" fill="C" opacity=".25"/></svg>',
  me: '<svg width="21" height="21" viewBox="0 0 22 22" fill="none"><circle cx="11" cy="7.5" r="3.4" stroke="C"/><rect x="4" y="14" width="14" height="6.5" rx="3.2" stroke="C"/></svg>'
};

function tabbar(active) {
  var items = [['atlas', '图谱'], ['plan', '计划'], ['badge', '徽章'], ['time', '时间线'], ['me', '我的']];
  var html = '<div class="tb">';
  for (var i = 0; i < items.length; i++) {
    var on = i === active;
    var color = on ? '#9E3D2F' : '#8A8478';
    var svg = ICONS[items[i][0]].split('stroke="C"').join('stroke="' + color + '"').split('fill="C"').join('fill="' + color + '"');
    html += '<div class="tbi' + (on ? ' on' : '') + '">' + svg + '<span>' + items[i][1] + '</span></div>';
  }
  return html + '<div class="home"></div></div>';
}

function statusbar(dark) {
  return '<div class="sb"><span>9:41</span><span class="r"><span style="font-size:11px;letter-spacing:.06em">5G</span><span class="bat"><i></i></span></span></div>';
}

function nav(title, right, left) {
  return '<div class="nav">' + (left ? '<span class="l">' + left + '</span>' : '') +
    '<span class="t">' + title + '</span>' +
    (right ? '<span class="rr">' + right + '</span>' : '') + '</div>';
}

// 49 格痕迹（7×7）
function trace49(onSet) {
  var cells = '';
  for (var i = 0; i < 49; i++) {
    cells += '<i' + (onSet.indexOf(i) >= 0 ? ' class="on"' : '') + '></i>';
  }
  return '<div class="tr49">' + cells + '</div>';
}

// ── 01 图谱页 ─────────────────────────────────────────────
var s01 = page({
  css: [
    '.spec{position:relative;height:120px;margin-top:2px}',
    '.anno{position:absolute;font-size:9px;line-height:1.5;color:#5F594D;width:126px;white-space:nowrap}',
    '.anno b{display:block;font-size:10px;color:#26241F;font-weight:700;margin-bottom:2px;letter-spacing:.02em}',
    '.ld{position:absolute;height:1px;background:#C9C2B0}',
    '.ld::before{content:"";position:absolute;width:3px;height:3px;border-radius:50%;background:#9E3D2F;left:-1px;top:-1px}',
    '.nm{font-size:21px;font-weight:700;letter-spacing:-.01em;margin-top:10px}',
    '.mg{display:flex;align-items:center;gap:7px;margin-top:7px;flex-wrap:wrap}',
    '.tr49{display:flex;flex-wrap:wrap;width:111px;margin-top:12px}',
    '.tr49 i{width:16px;height:16px;display:block;border:1px solid #E4DED0;background:#F7F4EC;margin:-1px 0 0 -1px}',
    '.tr49 i.on{background:#9E3D2F;border-color:#8E3327}',
    '.fig{font-size:32px;font-weight:700;letter-spacing:-.02em;line-height:1;color:#9E3D2F}',
    '.figc{font-size:9.5px;color:#6B6558;margin-top:4px;letter-spacing:.04em}',
    '.row{display:flex;align-items:center;gap:12px;padding:9px 0;border-bottom:1px solid #EAE5D9}',
    '.row:last-child{border-bottom:none}',
    '.rn{font-size:13.5px;font-weight:500;line-height:1.35}',
    '.rm{font-size:10px;color:#6B6558;margin-top:3px;letter-spacing:.02em}',
    '.ar{color:#B5AC98;font-size:14px;margin-left:auto}'
  ].join('\n'),
  body: statusbar() + nav('图谱') +
    '<div class="bd">' +
    '<div style="display:flex;align-items:flex-end;justify-content:space-between">' +
    '<div><div class="k a">第 7 周 · 12 月 15 日</div><div class="h1"><em>2</em> / 13 项已点亮</div></div>' +
    '<div style="text-align:right;padding-bottom:4px"><div style="font-size:11px;color:#5F594D">累计练习</div><div style="font-size:15px;font-weight:700;margin-top:2px">11 <span style="font-size:10px;font-weight:400;color:#6B6558">天</span></div></div>' +
    '</div>' +
    '<div class="hint"><div><div class="hk">接 上 次</div><div class="ht">5 天没练了，从「搓球」接着来</div></div><span class="ar">›</span></div>' +

    '<div class="card" style="margin-top:10px;padding:13px 16px 14px">' +
    '<div style="display:flex;justify-content:space-between;align-items:flex-start">' +
    '<div class="k">标 本 · 0 1</div><div class="k" style="color:#8A8478">运动 / 进阶</div></div>' +
    '<div class="spec">' +
    '<svg width="96" height="122" viewBox="0 0 96 146" style="position:absolute;left:0;top:-6px" fill="none" style="position:absolute;left:0;top:0">' +
    '<ellipse cx="46" cy="38" rx="27" ry="34" stroke="#26241F" stroke-width="1.3"/>' +
    '<ellipse cx="46" cy="38" rx="22" ry="29" stroke="#DCD5C4" stroke-width="1"/>' +
    '<line x1="46" y1="72" x2="46" y2="140" stroke="#26241F" stroke-width="1.5"/>' +
    '<line x1="41" y1="92" x2="51" y2="92" stroke="#26241F" stroke-width="1.2"/>' +
    '<line x1="41" y1="110" x2="51" y2="110" stroke="#26241F" stroke-width="1.2"/>' +
    '<line x1="41" y1="128" x2="51" y2="128" stroke="#26241F" stroke-width="1.2"/>' +
    '<g stroke="#DCD5C4" stroke-width="1">' +
    '<line x1="22" y1="22" x2="70" y2="22"/><line x1="19" y1="34" x2="73" y2="34"/>' +
    '<line x1="19" y1="46" x2="73" y2="46"/><line x1="22" y1="58" x2="70" y2="58"/>' +
    '<line x1="27" y1="8" x2="27" y2="68"/><line x1="37" y1="4" x2="37" y2="72"/>' +
    '<line x1="46" y1="4" x2="46" y2="72"/><line x1="55" y1="4" x2="55" y2="72"/>' +
    '<line x1="65" y1="8" x2="65" y2="68"/></g>' +
    '<circle cx="46" cy="38" r="2" fill="#9E3D2F"/>' +
    '</svg>' +
    '<div class="ld" style="left:78px;top:26px;width:12px"></div>' +
    '<div class="ld" style="left:78px;top:50px;width:12px"></div>' +
    '<div class="ld" style="left:54px;top:104px;width:26px"></div>' +
    '<div class="anno" style="left:96px;top:12px"><b>击球点</b>右肩前上方，别等球落下</div>' +
    '<div class="anno" style="left:96px;top:54px"><b>拍面</b>触球瞬间正对</div>' +
    '<div class="anno" style="left:96px;top:96px"><b>握把</b>虎口对窄面，不留空</div>' +
    '</div>' +
    '<div class="nm">正手高远球</div>' +
    '<div class="mg"><span class="chip active"><i></i>学习中</span><span class="tag">运动</span><span class="tag">进阶</span><span class="tag">羽毛球拍</span></div>' +
    '<div style="display:flex;align-items:flex-end;justify-content:space-between">' +
    '<div>' + trace49([3, 9, 15, 20, 26, 31, 37, 43, 46]) + '<div class="figc">近 7 周 · 一日一格</div></div>' +
    '<div style="text-align:right"><div class="fig">14</div><div class="figc">练过</div></div>' +
    '</div></div>' +

    '<div class="seg"><div class="sg on">全部<b>13</b></div><div class="sg">学习中<b>5</b></div><div class="sg">已点亮<b>2</b></div><div class="sg">未解锁<b>6</b></div></div>' +

    '<div style="margin-top:2px">' +
    '<div class="row"><div style="flex:1"><div class="rn">HTML 语义化</div><div class="rm">前端 · 入门 · 12 次</div></div><span class="chip done"><i></i>已点亮</span><span class="ar">›</span></div>' +
    '<div class="row"><div style="flex:1"><div class="rn">CSS 布局</div><div class="rm">前端 · 进阶 · 9 次</div></div><span class="chip active"><i></i>学习中</span><span class="ar">›</span></div>' +
    '<div class="row" style="border-bottom:none"><div style="flex:1"><div class="rn" style="color:#5F594D;font-size:12px">另外 9 项 · 查看全部</div></div><span class="ar">›</span></div>' +
    '</div></div>' + tabbar(0)
});

// ── 02 技能详情页 ─────────────────────────────────────────
var s02 = page({
  css: [
    '.hero{position:relative;height:150px;margin-top:4px}',
    '.anno{position:absolute;font-size:9px;line-height:1.45;color:#5F594D;width:120px;white-space:nowrap}',
    '.anno b{display:block;font-size:10px;color:#26241F;font-weight:700;margin-bottom:1px}',
    '.ld{position:absolute;height:1px;background:#C9C2B0}',
    '.ld::before{content:"";position:absolute;width:3px;height:3px;border-radius:50%;background:#9E3D2F;left:-1px;top:-1px}',
    '.nm{font-size:23px;font-weight:700;letter-spacing:-.015em}',
    '.mg{display:flex;align-items:center;gap:7px;margin-top:8px;flex-wrap:wrap}',
    '.quote{margin-top:12px;border-left:2px solid #DCD5C4;padding:2px 0 2px 12px;font-size:12px;line-height:1.6;color:#3D3A33}',
    '.goal{display:flex;align-items:flex-start;gap:9px;padding:7px 0;border-bottom:1px solid #EAE5D9}',
    '.goal:last-child{border-bottom:none}',
    '.bx{width:16px;height:16px;border:1.5px solid #B5AC98;border-radius:4px;flex:none;margin-top:1px}',
    '.bx.on{background:#9E3D2F;border-color:#9E3D2F;position:relative}',
    '.bx.on::after{content:"";position:absolute;left:4px;top:1px;width:5px;height:9px;border-right:1.5px solid #FCFAF5;border-bottom:1.5px solid #FCFAF5;transform:rotate(40deg)}',
    '.gt{font-size:12.5px;line-height:1.45;flex:1}',
    '.gt.off{color:#8A8478}',
    '.tr49{display:flex;flex-wrap:wrap;width:354px;margin-top:10px}',
    '.tr49 i{width:50px;height:20px;display:block;border:1px solid #E4DED0;background:#F7F4EC;margin:-1px 0 0 -1px}',
    '.tr49 i.on{background:#9E3D2F;border-color:#8E3327}',
    '.bar{flex:none;height:76px;padding:10px 20px 20px;display:flex;gap:8px;background:#FCFAF5;border-top:1px solid #E6E0D2}',
    '.btn{flex:1;height:42px;border:1px solid #DCD5C4;border-radius:6px;background:#FCFAF5;display:flex;align-items:center;justify-content:center;font-size:12.5px;color:#3D3A33;font-weight:600}',
    '.btn.pri{background:#9E3D2F;border-color:#9E3D2F;color:#FCFAF5}'
  ].join('\n'),
  body: statusbar() + nav('器材说明书', '', '‹ 图谱') +
    '<div class="bd">' +
    '<div class="hero">' +
    '<svg width="124" height="150" viewBox="0 0 150 180" fill="none" style="position:absolute;left:0;top:0">' +
    '<ellipse cx="74" cy="56" rx="44" ry="56" stroke="#26241F" stroke-width="1.4"/>' +
    '<ellipse cx="74" cy="56" rx="38" ry="49" stroke="#DCD5C4" stroke-width="1"/>' +
    '<line x1="74" y1="112" x2="74" y2="178" stroke="#26241F" stroke-width="1.6"/>' +
    '<line x1="68" y1="128" x2="80" y2="128" stroke="#26241F" stroke-width="1.2"/>' +
    '<line x1="68" y1="148" x2="80" y2="148" stroke="#26241F" stroke-width="1.2"/>' +
    '<g stroke="#DCD5C4" stroke-width="1">' +
    '<line x1="33" y1="30" x2="115" y2="30"/><line x1="29" y1="46" x2="119" y2="46"/>' +
    '<line x1="27" y1="62" x2="121" y2="62"/><line x1="29" y1="78" x2="119" y2="78"/>' +
    '<line x1="37" y1="82" x2="111" y2="82"/>' +
    '<line x1="40" y1="12" x2="40" y2="100"/><line x1="57" y1="4" x2="57" y2="108"/>' +
    '<line x1="74" y1="2" x2="74" y2="112"/><line x1="91" y1="4" x2="91" y2="108"/>' +
    '<line x1="108" y1="12" x2="108" y2="100"/></g>' +
    '<circle cx="74" cy="56" r="2.5" fill="#9E3D2F"/></svg>' +
    '<div class="ld" style="left:116px;top:30px;width:14px"></div>' +
    '<div class="ld" style="left:120px;top:68px;width:10px"></div>' +
    '<div class="anno" style="left:134px;top:18px"><b>甜区</b>正中偏上，触球最实</div>' +
    '<div class="anno" style="left:134px;top:56px"><b>中杆</b>硬一点，力量传得直</div>' +
    '<div class="anno" style="left:96px;top:100px"><b>手柄</b>G5 · 缠一层薄胶</div>' +
    '</div>' +
    '<div class="nm">正手高远球</div>' +
    '<div class="mg"><span class="chip active"><i></i>学习中</span><span class="tag">运动 · 羽毛球</span><span class="tag">进阶</span><span class="tag">第 7 周</span></div>' +
    '<div class="quote">想在后场把球顶到底线，不再被压着打。<br>—— 记于 11 月 3 日</div>' +

    '<div class="sec"><div class="sec-h"><span class="k">目 标</span><span class="k" style="color:#8A8478">进阶</span></div>' +
    '<div style="font-size:13px;line-height:1.55">连续对拉 20 拍不失误，落点稳定在双打后场</div></div>' +

    '<div class="sec"><div class="sec-h"><span class="k">子 目 标</span><span class="k" style="color:#8A8478">2 / 4</span></div>' +
    '<div class="goal"><span class="bx on"></span><span class="gt off">击球点在右肩前上方</span></div>' +
    '<div class="goal"><span class="bx on"></span><span class="gt off">拍面触球瞬间正对</span></div>' +
    '<div class="goal"><span class="bx"></span><span class="gt">步法到位，不等球落到身后</span></div>' +
    '<div class="goal"><span class="bx"></span><span class="gt">连续对拉 20 拍不失误</span></div></div>' +

    '<div class="sec"><div class="sec-h"><span class="k">练 习 痕 迹</span><span class="k" style="color:#8A8478">近 7 周 · 14 次</span></div>' +
    trace49([2, 5, 8, 11, 13, 16, 19, 22, 25, 28, 31, 35, 40, 45]) + '</div>' +
    '</div>' +
    '<div class="bar"><div class="btn">编辑</div><div class="btn">打卡</div><div class="btn pri">点亮</div></div>'
});

// ── 03 新建技能页 ─────────────────────────────────────────
var s03 = page({
  css: [
    '.field{margin-top:14px}',
    '.fl{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:7px}',
    '.fi{background:#FCFAF5;border:1px solid #DCD5C4;border-radius:8px;padding:11px 13px;font-size:14px;color:#26241F}',
    '.fp{background:#FCFAF5;border:1px solid #DCD5C4;border-radius:8px;padding:11px 13px;font-size:13px;color:#A39C8C}',
    '.motifs{display:flex;gap:8px;margin-top:7px;overflow:hidden}',
    '.mt{width:52px;height:52px;border:1px solid #E0DACA;border-radius:8px;background:#FCFAF5;display:flex;align-items:center;justify-content:center;flex:none}',
    '.mt.on{border-color:#9E3D2F;border-width:1.5px;background:#FBF4F0}',
    '.dm{display:flex;gap:6px;flex-wrap:wrap;margin-top:7px}',
    '.d{font-size:11px;padding:5px 11px;border-radius:14px;border:1px solid #E0DACA;color:#5F594D;background:#FCFAF5}',
    '.d.on{background:#26241F;border-color:#26241F;color:#FCFAF5;font-weight:600}',
    '.grid2{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}',
    '.tc{width:172px;background:#FCFAF5;border:1px solid #E0DACA;border-radius:8px;padding:10px 11px;position:relative}',
    '.tc.on{border-color:#9E3D2F;border-width:1.5px;background:#FBF4F0}',
    '.tn{font-size:12.5px;font-weight:700;letter-spacing:.01em}',
    '.td{font-size:9.5px;color:#6B6558;margin-top:3px;line-height:1.4;height:26px}',
    '.tn2{font-size:9px;color:#9E3D2F;margin-top:4px;letter-spacing:.04em;font-weight:600}',
    '.rec{position:absolute;right:8px;top:8px;font-size:8px;font-weight:700;letter-spacing:.1em;color:#FCFAF5;background:#9E3D2F;border-radius:2px;padding:2px 5px}'
  ].join('\n'),
  body: statusbar() + nav('新建技能', '保存') +
    '<div class="bd">' +
    '<div class="field" style="margin-top:0"><div class="fl"><span class="k">名 称</span><span class="k" style="color:#A39C8C">7/20</span></div>' +
    '<div class="fi">学做粤菜</div></div>' +

    '<div class="field"><div class="fl"><span class="k">图 谱 上 的 器 具</span><span class="k" style="color:#8A8478">自动 · 可改</span></div>' +
    '<div class="motifs">' +
    '<div class="mt"><svg width="34" height="34" viewBox="0 0 34 34" fill="none"><ellipse cx="17" cy="12" rx="10" ry="11" stroke="#26241F" stroke-width="1.1"/><line x1="17" y1="23" x2="17" y2="32" stroke="#26241F" stroke-width="1.2"/></svg></div>' +
    '<div class="mt"><svg width="34" height="34" viewBox="0 0 34 34" fill="none"><ellipse cx="17" cy="18" rx="13" ry="8" stroke="#26241F" stroke-width="1.1"/><line x1="17" y1="10" x2="17" y2="6" stroke="#9E3D2F" stroke-width="1.2"/><line x1="13" y1="14" x2="21" y2="14" stroke="#DCD5C4" stroke-width=".9"/></svg></div>' +
    '<div class="mt on"><svg width="34" height="34" viewBox="0 0 34 34" fill="none"><path d="M8 26 L26 8" stroke="#26241F" stroke-width="1.3"/><ellipse cx="22" cy="12" rx="7" ry="9" stroke="#26241F" stroke-width="1.1"/><line x1="6" y1="28" x2="10" y2="24" stroke="#26241F" stroke-width="1.3"/></svg></div>' +
    '<div class="mt"><svg width="34" height="34" viewBox="0 0 34 34" fill="none"><rect x="7" y="9" width="20" height="16" rx="3" stroke="#26241F" stroke-width="1.1"/><line x1="7" y1="15" x2="27" y2="15" stroke="#DCD5C4" stroke-width=".9"/></svg></div>' +
    '<div class="mt"><svg width="34" height="34" viewBox="0 0 34 34" fill="none"><rect x="12" y="6" width="10" height="22" rx="5" stroke="#26241F" stroke-width="1.1"/><line x1="14" y1="12" x2="20" y2="12" stroke="#DCD5C4" stroke-width=".9"/></svg></div>' +
    '</div></div>' +

    '<div class="field"><div class="fl"><span class="k">所 属 领 域</span></div>' +
    '<div class="dm"><span class="d">前端</span><span class="d">后端</span><span class="d">设计</span><span class="d">语言</span><span class="d on">生活</span><span class="d">运动</span><span class="d">艺术</span></div></div>' +

    '<div class="sec"><div class="sec-h"><span class="k a">从 骨 架 开 始</span><span class="k" style="color:#8A8478">4 条都能改</span></div>' +
    '<div style="font-size:10px;color:#6B6558;margin:-4px 0 0;line-height:1.5">不知道子目标写什么就先挑一个。推荐<b style="color:#9E3D2F">「技法练习」</b>· 名字里有「粤菜」</div>' +
    '<div class="grid2">' +
    '<div class="tc on"><span class="rec">推荐</span><div class="tn">技法练习</div><div class="td">球类、乐器、书法、烹饪</div><div class="tn2">4 条子目标</div></div>' +
    '<div class="tc"><div class="tn">作品交付</div><div class="td">设计、写作、绘画、影像</div><div class="tn2">4 条子目标</div></div>' +
    '<div class="tc"><div class="tn">概念到产出</div><div class="td">编程、语言、理论、工具</div><div class="tn2">4 条子目标</div></div>' +
    '<div class="tc"><div class="tn">习惯养成</div><div class="td">跑步、冥想、背单词</div><div class="tn2">4 条子目标</div></div>' +
    '</div></div>' +

    '<div class="field"><div class="fl"><span class="k">学 习 目 标</span><span class="k" style="color:#A39C8C">已由骨架填入</span></div>' +
    '<div class="fi" style="font-size:12.5px;line-height:1.5">动作稳定到不用想，能重复做出标准的样子</div></div>' +
    '</div>' + tabbar(0)
});

// ── 04 计划页 ─────────────────────────────────────────────
var s04 = page({
  css: [
    '.led{display:flex;margin-top:14px}',
    '.ls{flex:1;position:relative;padding-left:16px}',
    '.ls:first-child{padding-left:0}',
    '.ls:not(:last-child)::after{content:"";position:absolute;right:0;top:5px;bottom:3px;width:1px;background:#E6E0D2}',
    '.ln{display:block;font-size:27px;font-weight:700;line-height:1.05;letter-spacing:-.02em}',
    '.lc{display:block;font-size:10px;color:#5F594D;margin-top:4px;letter-spacing:.04em}',
    '.line{display:flex;align-items:flex-start;gap:12px;padding:12px 0;border-bottom:1px solid #EAE5D9}',
    '.line:last-child{border-bottom:none}',
    '.bx{width:18px;height:18px;border:1.5px solid #B5AC98;border-radius:5px;flex:none;margin-top:1px}',
    '.bx.on{background:#9E3D2F;border-color:#9E3D2F;position:relative}',
    '.bx.on::after{content:"";position:absolute;left:5px;top:1px;width:5px;height:10px;border-right:1.6px solid #FCFAF5;border-bottom:1.6px solid #FCFAF5;transform:rotate(40deg)}',
    '.lt{font-size:13.5px;line-height:1.4;flex:1}',
    '.lt.off{color:#A39C8C;text-decoration:line-through}',
    '.lm{display:flex;align-items:center;gap:6px;margin-top:5px}',
    '.dt{width:5px;height:5px;border-radius:50%;display:block}',
    '.lx{font-size:9.5px;color:#6B6558;letter-spacing:.02em}',
    '.add{display:inline-flex;align-items:center;gap:4px;font-size:10.5px;color:#5F594D;border:1px solid #DCD5C4;border-radius:5px;padding:4px 9px;background:#FCFAF5}'
  ].join('\n'),
  body: statusbar() + nav('计划') +
    '<div class="bd">' +
    '<div class="card" style="padding:14px 16px 15px"><div class="k m">台 账</div>' +
    '<div class="led"><div class="ls"><span class="ln">3</span><span class="lc">待办</span></div>' +
    '<div class="ls"><span class="ln">1</span><span class="lc">已完成</span></div>' +
    '<div class="ls"><span class="ln">4</span><span class="lc">本周计划</span></div></div></div>' +

    '<div class="sec-h" style="margin-top:16px"><span class="k">今 天 · 12/15</span><span class="add">＋ 加一条</span></div>' +
    '<div class="line"><span class="bx"></span><div style="flex:1"><div class="lt">完成 CSS 布局的第三个子目标</div><div class="lm"><span class="dt" style="background:#52697A"></span><span class="lx">CSS 布局 · 今天</span></div></div></div>' +
    '<div class="line"><span class="bx"></span><div style="flex:1"><div class="lt">对拉 20 拍，录一段看落点</div><div class="lm"><span class="dt" style="background:#3F6E6B"></span><span class="lx">正手高远球 · 今天</span></div></div></div>' +

    '<div class="sec-h" style="margin-top:18px"><span class="k">后 面</span><span class="k" style="color:#8A8478">2 条</span></div>' +
    '<div class="line"><span class="bx"></span><div style="flex:1"><div class="lt">练习 JavaScript 作用域</div><div class="lm"><span class="dt" style="background:#52697A"></span><span class="lx">JavaScript 核心 · 12/18</span></div></div></div>' +
    '<div class="line"><span class="bx"></span><div style="flex:1"><div class="lt">拍一次反手抽球视频</div><div class="lm"><span class="dt" style="background:#3F6E6B"></span><span class="lx">反手抽球 · 12/20</span></div></div></div>' +

    '<div class="sec-h" style="margin-top:18px"><span class="k">已 完 成</span><span class="k" style="color:#8A8478">1 条</span></div>' +
    '<div class="line"><span class="bx on"></span><div style="flex:1"><div class="lt off">整理 HTML 语义化笔记</div><div class="lm"><span class="dt" style="background:#52697A;opacity:.4"></span><span class="lx">HTML 语义化 · 12/12</span></div></div></div>' +
    '</div>' + tabbar(1)
});

// ── 05 徽章页 ─────────────────────────────────────────────
var s05 = page({
  css: [
    '.hero{display:flex;align-items:flex-end;gap:16px;margin-top:10px}',
    '.pct{font-size:46px;font-weight:700;line-height:.92;letter-spacing:-.03em;color:#9E3D2F}',
    '.pctu{font-size:18px;font-weight:700;color:#9E3D2F;margin-left:2px}',
    '.pc{font-size:9.5px;color:#6B6558;margin-top:7px;letter-spacing:.06em}',
    '.hr{margin-left:auto;text-align:right}',
    '.hr div{font-size:10px;color:#5F594D;line-height:1.9}',
    '.hr b{color:#26241F;font-weight:700}',
    '.sgrid{display:flex;flex-wrap:wrap;gap:12px 12px;margin-top:14px}',
    '.seal{width:80px;text-align:center}',
    '.fig{width:64px;height:64px;margin:0 auto;border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:700;letter-spacing:.02em}',
    '.fig.on{background:#9E3D2F;color:#FCFAF5;box-shadow:inset 0 0 0 2px #FCFAF5,inset 0 0 0 3px #8E3327}',
    '.fig.off{background:#F7F4EC;border:1px dashed #DCD5C4;color:#C3BCAA}',
    '.snm{font-size:9.5px;margin-top:7px;line-height:1.35;height:26px;overflow:hidden}',
    '.sdt{font-size:8.5px;color:#6B6558;margin-top:2px;letter-spacing:.04em}',
    '.off .snm{color:#9A9488}'
  ].join('\n'),
  body: statusbar() + nav('徽章') +
    '<div class="bd">' +
    '<div class="card" style="padding:15px 16px 16px"><div class="k a">印 谱</div>' +
    '<div class="hero"><div><span class="pct">15</span><span class="pctu">%</span><div class="pc">已 落 印 比 例</div></div>' +
    '<div class="hr"><div><b>2 / 13</b> 技能</div><div><b>1 / 8</b> 成就</div><div><b>11</b> 天</div></div></div>' +
    '<div class="seg" style="margin-top:14px"><div class="sg on">技能印谱<b>13</b></div><div class="sg">成就印<b>8</b></div></div></div>' +

    '<div class="sec-h" style="margin-top:16px"><span class="k">2 门 已 落 印</span><span class="k" style="color:#8A8478">11 门 待 落 印</span></div>' +
    '<div class="sgrid">' +
    sealOn('H', 'HTML 语义化', '11-20') +
    sealOn('{ }', 'CSS 布局', '12-08') +
    sealOff('J', 'JavaScript 核心') +
    sealOff('V', 'Vue 3 组合式') +
    sealOff('E', 'Express 接口') +
    sealOff('S', 'SQL 查询') +
    sealOff('R', 'React Hooks') +
    sealOff('D', 'Docker 部署') +
    sealOff('G', 'Git 协作') +
    '</div></div>' + tabbar(2)
});

function sealOn(t, n, d) {
  return '<div class="seal"><div class="fig on">' + t + '</div><div class="snm">' + n + '</div><div class="sdt">' + d + ' 落印</div></div>';
}
function sealOff(t, n) {
  return '<div class="seal off"><div class="fig off">' + t + '</div><div class="snm">' + n + '</div><div class="sdt">待落印</div></div>';
}

// ── 06 时间线 ─────────────────────────────────────────────
var s06 = page({
  css: [
    '.day{font-size:9px;font-weight:700;letter-spacing:.2em;color:#6B6558;margin:16px 0 4px;display:flex;align-items:center;gap:8px}',
    '.day::after{content:"";flex:1;height:1px;background:#E6E0D2}',
    '.ev{display:flex;gap:11px;padding:11px 0;border-bottom:1px solid #EAE5D9}',
    '.ev:last-child{border-bottom:none}',
    '.mk{flex:none;font-size:8.5px;font-weight:700;border:1px solid;border-radius:3px;padding:2px 6px;height:18px;line-height:12px;letter-spacing:.06em}',
    '.mk.ck{border-color:#AFBE9D;color:#4A5D3A}',
    '.mk.dn{border-color:#C9A99E;color:#7A2C22;background:#FBF4F0}',
    '.mk.pl{border-color:#C0AF86;color:#6E5C2E}',
    '.et{font-size:12.5px;line-height:1.4}',
    '.ed{font-size:9.5px;color:#6B6558;margin-top:3px}',
    '.tm{font-size:9px;color:#9A9488;margin-left:auto;flex:none;padding-top:2px;letter-spacing:.04em}'
  ].join('\n'),
  body: statusbar() + nav('时间线') +
    '<div class="bd">' +
    '<div class="card" style="padding:14px 16px"><div class="k a">流 水</div>' +
    '<div style="font-size:10.5px;color:#5F594D;line-height:1.6;margin-top:6px">打卡、点亮、重开都记在这。按日期倒序，最近的在最上面。</div>' +
    '<div class="seg"><div class="sg on">全部<b>18</b></div><div class="sg">点亮<b>2</b></div><div class="sg">打卡<b>13</b></div><div class="sg">计划<b>3</b></div></div></div>' +

    '<div class="day">今 天</div>' +
    '<div class="ev"><span class="mk ck">打卡</span><div style="flex:1"><div class="et">练习 CSS 布局</div><div class="ed">前端 · CSS 布局 · 连续第 3 天</div></div><span class="tm">20:14</span></div>' +
    '<div class="ev"><span class="mk pl">计划</span><div style="flex:1"><div class="et">加了一条：对拉 20 拍，录一段看落点</div><div class="ed">运动 · 正手高远球</div></div><span class="tm">09:02</span></div>' +

    '<div class="day">12 月 8 日</div>' +
    '<div class="ev"><span class="mk dn">点亮</span><div style="flex:1"><div class="et">点亮徽章「CSS 布局」</div><div class="ed">前端 · 4 个子目标全部勾完</div></div><span class="tm">21:30</span></div>' +
    '<div class="ev"><span class="mk ck">打卡</span><div style="flex:1"><div class="et">练习 CSS 布局</div><div class="ed">前端 · CSS 布局</div></div><span class="tm">19:52</span></div>' +

    '<div class="day">11 月 20 日</div>' +
    '<div class="ev"><span class="mk dn">点亮</span><div style="flex:1"><div class="et">点亮徽章「HTML 语义化」</div><div class="ed">前端 · 3 个子目标全部勾完</div></div><span class="tm">18:07</span></div>' +
    '</div>' + tabbar(3)
});

// ── 07 我的页 ─────────────────────────────────────────────
var s07 = page({
  css: [
    '.who{display:flex;align-items:center;gap:12px;margin-top:12px}',
    '.ava{width:46px;height:46px;background:#9E3D2F;color:#FCFAF5;display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:700;border-radius:4px;letter-spacing:.02em}',
    '.nm{font-size:17px;font-weight:700;letter-spacing:.01em}',
    '.tt{font-size:10.5px;color:#5F594D;margin-top:4px}',
    '.lvl{margin-top:14px;border-top:1px solid #E6E0D2;padding-top:10px}',
    '.lr{display:flex;align-items:center;justify-content:space-between;padding:4px 0}',
    '.lk{font-size:10.5px;color:#5F594D}',
    '.lv{font-size:12px;font-weight:700}',
    '.more{font-size:9.5px;color:#9E3D2F;letter-spacing:.02em}',
    '.bar{height:5px;background:#EAE5D9;border-radius:99px;margin-top:9px;overflow:hidden}',
    '.bar i{display:block;height:100%;width:86%;background:#9E3D2F;border-radius:99px}',
    '.big{display:flex;align-items:baseline;gap:6px;margin-top:4px}',
    '.big .n{font-size:30px;font-weight:700;letter-spacing:-.02em;color:#9E3D2F;line-height:1}',
    '.big .u{font-size:10.5px;color:#5F594D}',
    '.sr{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #EAE5D9;font-size:11px}',
    '.sr:last-child{border-bottom:none}',
    '.sr .a{color:#5F594D}',
    '.sr .b{font-weight:700}',
    '.th{display:flex;gap:9px;margin-top:9px}',
    '.tc{flex:1;border:1.5px solid #E0DACA;border-radius:7px;padding:9px;text-align:center;background:#FCFAF5}',
    '.tc.on{border-color:#9E3D2F;background:#FBF4F0}',
    '.sw{width:24px;height:24px;border-radius:4px;margin:0 auto 6px}',
    '.tcn{font-size:10.5px;font-weight:700}',
    '.tcd{font-size:8.5px;color:#6B6558;margin-top:2px}'
  ].join('\n'),
  body: statusbar() + nav('我的') +
    '<div class="bd">' +
    '<div class="card" style="padding:14px 16px 16px"><div class="k">版 权 页</div>' +
    '<div class="who"><div class="ava">菜</div><div><div class="nm">菜甫</div><div class="tt">持续精进，每天进步一点点</div></div></div>' +
    '<div class="lvl"><div class="lr"><span class="lk">等级</span><span class="lv">见习者 · 二级</span></div>' +
    '<div class="lr"><span class="lk">累计经验</span><span class="lv">275 / 300</span></div>' +
    '<div class="lr"><span class="lk">怎么升</span><span class="more">展开六级门槛 ›</span></div>' +
    '<div class="bar"><i></i></div></div></div>' +

    '<div class="sec"><div class="sec-h"><span class="k a">主 指 标</span><span class="k" style="color:#8A8478">只看这一个</span></div>' +
    '<div class="big"><span class="n">2</span><span class="u">/ 13 项已点亮</span></div>' +
    '<div style="font-size:10.5px;color:#6B6558;margin-top:5px">累计练习 11 天 · 完成子目标 11 / 31</div></div>' +

    '<div class="sec"><div class="sec-h"><span class="k">外 观</span><span class="k" style="color:#8A8478">跟着账号走</span></div>' +
    '<div class="th"><div class="tc on"><div class="sw" style="background:#9E3D2F"></div><div class="tcn">朱砂</div><div class="tcd">默认 · 暖</div></div>' +
    '<div class="tc"><div class="sw" style="background:#2F5A7A"></div><div class="tcn">靛青</div><div class="tcd">冷调 · 工具感</div></div></div></div>' +

    '<div class="sec"><div class="sec-h"><span class="k">数 据</span><span class="k" style="color:#8A8478">只在本机</span></div>' +
    '<div class="sr"><span class="a">导出备份</span><span class="b" style="color:#B5AC98;font-weight:400">›</span></div>' +
    '<div class="sr"><span class="a">导入备份</span><span class="b" style="color:#B5AC98;font-weight:400">›</span></div>' +
    '<div class="sr"><span class="a">恢复示例</span><span class="b" style="color:#B5AC98;font-weight:400">›</span></div>' +
    '<div class="sr"><span class="a" style="color:#9E3D2F">清空全部</span><span class="b" style="color:#B5AC98;font-weight:400">›</span></div>' +
    '</div>' +
    '<div style="margin-top:12px;font-size:9.5px;color:#6B6558;line-height:1.6">已开启本机兜底：清缓存不丢数据。换手机前先导出——兜底救不了换设备。</div>' +
    '</div>' + tabbar(4)
});

// ── 00 设计规范 ───────────────────────────────────────────
var swatches = function (list) {
  var h = '';
  for (var i = 0; i < list.length; i++) {
    h += '<div style="width:78px;margin-bottom:12px"><div style="height:44px;border-radius:6px;background:' + list[i][1] + ';border:1px solid rgba(38,36,31,.12)"></div>' +
      '<div style="font-size:9px;font-weight:700;margin-top:5px">' + list[i][0] + '</div>' +
      '<div style="font-size:8.5px;color:#8A8478;letter-spacing:.04em">' + list[i][1] + '</div></div>';
  }
  return '<div style="display:flex;flex-wrap:wrap;gap:8px 10px">' + h + '</div>';
};

var s00 = page({
  css: [
    'body{width:393px;height:1480px}',
    '.ttl{font-size:22px;font-weight:700;letter-spacing:-.01em}',
    '.rowx{display:flex;align-items:baseline;justify-content:space-between;padding:8px 0;border-bottom:1px solid #EAE5D9}',
    '.lab{font-size:9px;letter-spacing:.16em;color:#6B6558;font-weight:700;margin:20px 0 9px}'
  ].join('\n'),
  body:
    '<div style="padding:36px 20px 0">' +
    '<div class="k a">设 计 规 范 · V 2</div>' +
    '<div class="ttl" style="margin-top:5px">技能图谱 · 墨与纸</div>' +
    '<div style="font-size:10.5px;color:#5F594D;margin-top:7px;line-height:1.6">一套只服务「记录与证据」的视觉语言。拒绝渐变、发光、彩色 emoji，靠纸的层次、墨的粗细、朱砂的克制建立秩序。</div>' +

    '<div class="lab">色 板 · 纸 与 墨</div>' +
    swatches([['纸白', '#FCFAF5'], ['纸底', '#F4F1E9'], ['纸内嵌', '#F7F4EC'], ['墨', '#26241F'], ['墨二', '#3D3A33'], ['墨三', '#5F594D'], ['墨四', '#6B6558'], ['描边', '#DCD5C4'], ['细线', '#EAE5D9']]) +

    '<div class="lab">强 调 色 · 两 套 主 题（对纸 ≥ 6.3:1）</div>' +
    swatches([['朱砂', '#9E3D2F'], ['朱砂深', '#7A2C22'], ['朱砂底', '#F0DFD9'], ['靛青', '#2F5A7A'], ['靛青深', '#22455E'], ['靛青底', '#DCE7EE']]) +

    '<div class="lab">语 义 色 · 状 态 与 领 域</div>' +
    swatches([['苔绿', '#5E7357'], ['石板蓝', '#52697A'], ['芥黄', '#8A743D'], ['赭石', '#A8622B'], ['青灰', '#3F6E6B'], ['绛紫', '#8A5A6B']]) +

    '<div class="lab">字 号 阶 梯</div>' +
    '<div class="rowx"><span style="font-size:25px;font-weight:700">图谱 25</span><span style="font-size:9px;color:#8A8478">H1 · 页首唯一</span></div>' +
    '<div class="rowx"><span style="font-size:21px;font-weight:700">技能名 21</span><span style="font-size:9px;color:#8A8478">标本名</span></div>' +
    '<div class="rowx"><span style="font-size:16px;font-weight:700">导航 16</span><span style="font-size:9px;color:#8A8478">单项</span></div>' +
    '<div class="rowx"><span style="font-size:13px">正文 13</span><span style="font-size:9px;color:#8A8478">行高 1.5</span></div>' +
    '<div class="rowx"><span style="font-size:10.5px;color:#5F594D">辅助 10.5</span><span style="font-size:9px;color:#8A8478">说明</span></div>' +
    '<div class="rowx"><span style="font-size:9px;letter-spacing:.2em;font-weight:700">KICKER 9</span><span style="font-size:9px;color:#8A8478">字距 .2em</span></div>' +

    '<div class="lab">组 件</div>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">' +
    '<span class="chip done"><i></i>已点亮</span><span class="chip active"><i></i>学习中</span><span class="chip locked"><i></i>未解锁</span>' +
    '<span class="tag">运动</span><span class="tag">进阶</span></div>' +
    '<div class="seg"><div class="sg on">全部<b>13</b></div><div class="sg">学习中<b>5</b></div><div class="sg">已点亮<b>2</b></div></div>' +
    '<div style="display:flex;gap:8px;margin-top:12px"><div class="btn" style="flex:1;height:40px;border:1px solid #DCD5C4;border-radius:6px;background:#FCFAF5;display:flex;align-items:center;justify-content:center;font-size:12.5px;color:#3D3A33;font-weight:600">编辑</div>' +
    '<div style="flex:1;height:40px;border-radius:6px;background:#9E3D2F;display:flex;align-items:center;justify-content:center;font-size:12.5px;color:#FCFAF5;font-weight:600">点亮</div></div>' +

    '<div class="lab">49 格 痕 迹 · 一 日 一 格</div>' +
    '<div style="display:flex;align-items:flex-end;gap:16px">' + trace49([3, 9, 15, 20, 26, 31, 37, 43, 46]) +
    '<div style="font-size:10px;color:#6B6558;line-height:1.6;flex:1">近 7 周，不显示连续天数。<br>断档如实留着，不做归零羞辱。</div></div>' +
    '</div>'
});

// ── 写出 ─────────────────────────────────────────────────
var files = {
  '00-design-spec.html': s00,
  '01-atlas.html': s01,
  '02-detail.html': s02,
  '03-form.html': s03,
  '04-plan.html': s04,
  '05-badges.html': s05,
  '06-timeline.html': s06,
  '07-profile.html': s07
};

Object.keys(files).forEach(function (n) {
  fs.writeFileSync(path.join(OUT, n), files[n]);
  console.log(n, fs.statSync(path.join(OUT, n)).size, 'bytes');
});
