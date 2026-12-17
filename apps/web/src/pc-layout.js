// PC 布局编排：把小程序单列页面在桌面端重排成「主列 + 侧栏」的多栏布局，
// 对齐 design/h5-pc-20261216 的 pc-01…05 设计稿。只移动已有 DOM 节点，
// 不复制业务逻辑——所有数据都来自页面实例的 data。
const router = require('./router.js');

function el(tag, cls, html) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html !== undefined) n.innerHTML = html;
  return n;
}

function card(title, tag, bodyHtml) {
  return el('div', 'pc-card',
    '<div class="pc-card-kicker">' + title + (tag ? '<span class="pc-card-tag">' + tag + '</span>' : '') + '</div>' + (bodyHtml || ''));
}

function moveAll(parent, nodes) {
  nodes.forEach((n) => { if (n && n.parentNode) parent.appendChild(n); });
}

function childrenByClass(root, cls) {
  return Array.from(root.querySelectorAll(':scope > .' + cls));
}

function arrangeIndex(root, inst) {
  const kids = Array.from(root.children);
  const cols = el('div', 'pc-cols');
  const main = el('div', 'pc-col-main');
  const side = el('div', 'pc-col-side');

  const pick = (sel) => Array.from(root.querySelectorAll(':scope > ' + sel));
  const headLine = pick('.head-line')[0];
  const notice = pick('.notice')[0];
  const plate = pick('.plate')[0];
  const chipRow = pick('.chip-row')[0];
  const segBar = pick('.seg-bar')[0];
  const indexHead = pick('.index-head')[0];
  const listWrap = kids.filter((k) => k.className === 'wx-view' && k.querySelector && k.querySelector('.row'));
  const emptyCard = pick('.empty-card')[0];

  // 主列：主指标 + 提示 + 标本 + 目录
  const dirGrid = el('div', 'pc-row-grid');
  const rows = Array.from(root.querySelectorAll('.row'));
  rows.forEach((r) => dirGrid.appendChild(r));
  [headLine, notice, plate, indexHead, dirGrid, emptyCard].forEach((n) => { if (n) main.appendChild(n); });
  // 目录网格放在 index-head 后面
  if (indexHead && dirGrid) indexHead.after(dirGrid);

  // 侧栏：领域筛选 + 状态 + 快速统计
  const d = (inst && inst.data) || {};
  const st = d.stats || {};
  const statsCard = card('快速统计', '',
    '<div class="pc-stat2">' +
    '<div class="pc-stat-cell"><div class="pc-stat-l">技能总数</div><div class="pc-stat-v">' + (st.totalSkills || 0) + '</div></div>' +
    '<div class="pc-stat-cell"><div class="pc-stat-l">已点亮</div><div class="pc-stat-v">' + (st.doneSkills || 0) + '</div></div>' +
    '<div class="pc-stat-cell"><div class="pc-stat-l">累计练习</div><div class="pc-stat-v">' + (st.totalCheckins || 0) + '<small>次</small></div></div>' +
    '<div class="pc-stat-cell"><div class="pc-stat-l">活跃周数</div><div class="pc-stat-v">' + (st.activeWeeks || 0) + '<small>周</small></div></div>' +
    '</div>');
  if (chipRow) {
    chipRow.classList.add('pc-chip-grid');
    side.appendChild(card('领域筛选', '', ''));
    const wrap = side.lastChild;
    const grid = el('div', 'pc-chips');
    while (chipRow.firstChild) grid.appendChild(chipRow.firstChild);
    wrap.appendChild(grid);
  }
  if (segBar) {
    segBar.classList.add('pc-seg');
    const wrap = card('状态', '', '');
    wrap.appendChild(segBar);
    side.appendChild(wrap);
  }
  side.appendChild(statsCard);

  cols.appendChild(main);
  cols.appendChild(side);
  root.appendChild(cols);
}

function arrangeSkillDetail(root, inst, shell) {
  const kids = Array.from(root.children);
  const cols = el('div', 'pc-cols pc-cols-3');
  const left = el('div', 'pc-col-left');
  const main = el('div', 'pc-col-main');
  const right = el('div', 'pc-col-right');

  const sheet = kids.find((k) => k.classList.contains('sheet'));
  const cards = kids.filter((k) => k.classList.contains('card'));
  // cards 顺序：目标、痕迹、子目标、前置、最近
  const [goalCard, traceCard, goalListCard, prereqCard, recentCard] = cards;
  if (sheet) left.appendChild(sheet);
  if (goalCard) main.appendChild(goalCard);
  if (traceCard) main.appendChild(traceCard);
  [goalListCard, prereqCard, recentCard].forEach((c) => { if (c) right.appendChild(c); });

  // 底部操作栏 → 左栏静态按钮组
  const actionBar = shell.querySelector('.action-bar');
  if (actionBar) {
    actionBar.classList.add('pc-action-inline');
    left.appendChild(actionBar);
  }
  cols.appendChild(left);
  cols.appendChild(main);
  cols.appendChild(right);
  root.appendChild(cols);
}

function arrangePractice(root, inst, shell) {
  const kids = Array.from(root.children);
  const cols = el('div', 'pc-cols');
  const main = el('div', 'pc-col-main');
  const side = el('div', 'pc-col-side');
  const sheet = kids.find((k) => k.classList.contains('sheet'));
  const chipRow = kids.find((k) => k.classList.contains('chip-row'));
  const log = kids.find((k) => k.classList.contains('pr-log'));
  const empties = kids.filter((k) => k.classList.contains('empty-card'));
  [sheet, chipRow, log].forEach((n) => { if (n) main.appendChild(n); });
  empties.forEach((n) => main.appendChild(n));
  if (chipRow) chipRow.classList.add('pc-chip-row');

  const d = (inst && inst.data) || {};
  const sm = d.summary || {};
  side.appendChild(card('概览', '',
    '<div class="pc-kv"><span>练习次数</span><b>' + (sm.count || 0) + ' 次</b></div>' +
    '<div class="pc-kv"><span>有练习的天数</span><b>' + (sm.days || 0) + ' 天</b></div>' +
    '<div class="pc-kv"><span>累计时长</span><b>' + (sm.minutes > 0 ? sm.minutes + ' 分钟' : '未计时') + '</b></div>' +
    '<div class="pc-kv"><span>最近一次</span><b>' + (sm.lastDate || '—') + '</b></div>'));
  const addBar = shell.querySelector('.pr-add-bar');
  if (addBar) {
    addBar.classList.add('pc-inline-bar');
    side.appendChild(addBar);
  }
  cols.appendChild(main);
  cols.appendChild(side);
  root.appendChild(cols);
}

function arrangeBadges(root, inst) {
  const kids = Array.from(root.children);
  const cols = el('div', 'pc-cols');
  const main = el('div', 'pc-col-main');
  const side = el('div', 'pc-col-side');
  const sheet = kids.find((k) => k.classList.contains('sheet'));
  const seg = kids.find((k) => k.classList.contains('seg-bar'));
  const rest = kids.filter((k) => k !== sheet && k !== seg && !k.classList.contains('bottom-space'));
  [sheet, seg].forEach((n) => { if (n) main.appendChild(n); });
  rest.forEach((n) => main.appendChild(n));
  if (seg) seg.classList.add('pc-seg');
  const grids = main.querySelectorAll('.seal-grid');
  grids.forEach((g) => g.classList.add('pc-seal-grid'));

  side.appendChild(card('落印规则', '',
    '<div class="pc-side-text">印面一个字：中文取首字、拉丁取首字母，撞字退两字。<br>未点亮只留虚线空印，不放灰掉的图标。<br>成就印的「稀有度」与「印类别」分开标注，不合并成一个标签。</div>'));
  const links = card('下一步', '',
    '<div class="pc-link-row" data-go="/pages/index/index"><span>点亮下一项技能</span><span class="pc-ar">›</span></div>' +
    '<div class="pc-link-row" data-go="/pages/practice/practice"><span>完整练习记录</span><span class="pc-ar">›</span></div>' +
    '<div class="pc-link-row" data-go="/pages/timeline/timeline"><span>成长流水</span><span class="pc-ar">›</span></div>');
  links.querySelectorAll('.pc-link-row').forEach((r) => {
    r.onclick = () => {
      const url = r.getAttribute('data-go');
      if (url === '/pages/index/index' || url === '/pages/timeline/timeline') router.switchTab(url);
      else router.push(url);
    };
  });
  side.appendChild(links);
  cols.appendChild(main);
  cols.appendChild(side);
  root.appendChild(cols);
}

function arrangeProfile(root, inst) {
  const kids = Array.from(root.children);
  const cols = el('div', 'pc-cols');
  const main = el('div', 'pc-col-main');
  const side = el('div', 'pc-col-side');
  const blocks = kids.filter((k) => k.classList.contains('block'));
  const colophon = kids.find((k) => k.classList.contains('colophon'));
  const foot = kids.find((k) => k.classList.contains('colophon-foot'));
  if (colophon) main.appendChild(colophon);
  blocks.forEach((b) => {
    const t = b.querySelector('.block-title');
    const name = t ? t.textContent.trim() : '';
    if (name === '其他' || name === '外观' || name === '去别处看' || name === '数据') side.appendChild(b);
    else main.appendChild(b);
  });
  if (foot) side.appendChild(foot);
  // 侧栏的 block 样式：卡片化
  Array.from(side.children).forEach((c) => c.classList.add('pc-side-block'));
  cols.appendChild(main);
  cols.appendChild(side);
  root.appendChild(cols);
}

function arrangeSimple(root, inst, id) {
  // plan / timeline / catalog / skill-form：主列 + 侧栏说明卡
  const kids = Array.from(root.children);
  const cols = el('div', 'pc-cols pc-cols-wide');
  const main = el('div', 'pc-col-main');
  const side = el('div', 'pc-col-side');
  kids.forEach((k) => { if (!k.classList.contains('bottom-space')) main.appendChild(k); });

  const d = (inst && inst.data) || {};
  if (id === 'plan') {
    side.appendChild(card('这一页怎么用', '',
      '<div class="pc-side-text">写清楚「做什么」，比写「要努力」有用。<br>做完勾掉，顺手记一笔练习，痕迹才会留下。<br>做不完可以顺延，不必删掉重写。</div>'));
  } else if (id === 'timeline') {
    const tabs = (d.filterTabs || []).map((t) => '<div class="pc-kv"><span>' + t.name + '</span><b>' + t.count + ' 条</b></div>').join('');
    side.appendChild(card('记录构成', d.totalEvents ? d.totalEvents + ' 条' : '', tabs));
  } else if (id === 'catalog') {
    const isLib = d.activeQuick === 'lib';
    const secList = isLib ? (d.commonGroups || []) : (d.sections || []);
    const secs = secList.map((s) =>
      '<div class="pc-kv"><span><i class="pc-dot" style="background:' + s.color + '"></i>' + s.name + '</span><b>' + s.items.length + '</b></div>').join('');
    side.appendChild(card(isLib ? '常用技能库' : '分组', (isLib ? (d.commonCount || 0) : (d.totalCount || 0)) + ' 项', secs));
    const sections = Array.from(main.querySelectorAll('.group'));
    sections.forEach((s) => {
      const rows = Array.from(s.querySelectorAll('.row'));
      if (rows.length) {
        const grid = el('div', 'pc-row-grid pc-row-grid-2');
        rows.forEach((r) => grid.appendChild(r));
        s.appendChild(grid);
      }
      const commonRows = Array.from(s.querySelectorAll('.common-row'));
      if (commonRows.length) {
        const grid = el('div', 'pc-row-grid pc-row-grid-2');
        commonRows.forEach((r) => grid.appendChild(r));
        s.appendChild(grid);
      }
    });
  } else if (id === 'skill-form') {
    side.appendChild(card('填写建议', '',
      '<div class="pc-side-text">名称写具体动作或对象，自动器具才猜得准。<br>子目标每条都要能当场判断「做到了 / 没做到」。<br>最后一条建议是能拿给别人看的成品或表现。</div>'));
  }
  cols.appendChild(main);
  cols.appendChild(side);
  root.appendChild(cols);
}

function unwrap(root) {
  // 把上一次编排产生的 .pc-cols 拆掉，还原成单列（节点本身保留，重新参与编排）
  const cols = root.querySelector(':scope > .pc-cols');
  if (!cols) return;
  const colWraps = Array.from(cols.children);
  const pools = colWraps.map((c) => Array.from(c.children));
  // 按原顺序很难还原；改为把所有子节点统一收集后按类名重新分配
  const all = [];
  pools.forEach((list) => list.forEach((n) => all.push(n)));
  all.forEach((n) => {
    if (n.classList && (n.classList.contains('pc-card') || n.classList.contains('pc-col-main') || n.classList.contains('pc-col-side'))) {
      // 由本模块生成的容器直接丢弃
      return;
    }
    root.appendChild(n);
  });
  cols.remove();
  // 还原被改过 class 的节点
  root.querySelectorAll('.pc-chip-grid').forEach((n) => n.classList.remove('pc-chip-grid'));
  root.querySelectorAll('.pc-seg').forEach((n) => n.classList.remove('pc-seg'));
  root.querySelectorAll('.pc-row-grid').forEach((n) => { while (n.firstChild) n.parentNode.insertBefore(n.firstChild, n); n.remove(); });
  root.querySelectorAll('.pc-seal-grid').forEach((n) => n.classList.remove('pc-seal-grid'));
  root.querySelectorAll('.pc-inline-bar').forEach((n) => n.classList.remove('pc-inline-bar'));
  root.querySelectorAll('.pc-action-inline').forEach((n) => n.classList.remove('pc-action-inline'));
  root.querySelectorAll('.pc-side-block').forEach((n) => n.classList.remove('pc-side-block'));
  root.querySelectorAll('.pc-chip-row').forEach((n) => n.classList.remove('pc-chip-row'));
}

function arrange(page, metaItem, inst, shell) {
  const root = page.querySelector('.page');
  if (!root) return;
  root.classList.add('pc-arranged', 'pc-page-' + metaItem.id);
  const id = metaItem.id;
  if (id === 'index') arrangeIndex(root, inst);
  else if (id === 'skill-detail') arrangeSkillDetail(root, inst, shell);
  else if (id === 'practice') arrangePractice(root, inst, shell);
  else if (id === 'badges') arrangeBadges(root, inst);
  else if (id === 'profile') arrangeProfile(root, inst);
  else arrangeSimple(root, inst, id);
}

module.exports = { arrange };
