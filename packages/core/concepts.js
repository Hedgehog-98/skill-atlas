// 技能图谱 · 四个正交概念的单一真源
//
// 为什么要有这个文件：代码里长期把四个不同的东西都含糊叫成"领域"或"分类"，
// 最典型的混用是——表单让用户选「领域」看到 9 项（domain），
// 图谱/目录筛选也叫「领域」却只有 8 项（group）。同一个词两个数字，用户困惑、改代码也容易改错。
//
// 这四个概念彼此正交，一个技能同时拥有其中三个属性，互不替代：
//   · 领域 domain   —— 技能「属于哪一行」，写进数据、跟着技能走、25 个
//   · 分组 group    —— 展示时把领域「聚合成几大类」，只是视图维度、9 个，可随产品调整
//   · 练法 method   —— 「怎么练」的起步骨架，模板的本质，4 种，与领域无关
//   · 印类别 category —— 成就印「属于哪类成就」，与稀有度 tier 正交；技能印的类别就是它的领域
//
// 命名约定（写注释、改 UI 文案、加字段时都按这个来）：
//   domain  → 领域（25 类，数据属性）
//   group   → 分组（9 类，展示聚合）—— 不要再写成"领域分组""聚合领域"
//   method  → 练法（四种，模板骨架）—— 不要再写成"模板分类"
//   category→ 印类别 —— 不要再和 tier（稀有度）混为一谈
//
// 本文件只放定义与命名，不放业务逻辑。改概念口径只改这里 + 对应的 store/templates 数据源。

var CONCEPTS = {
  domain: {
    key: 'domain',
    label: '领域',
    count: 25,
    field: 'domain',
    source: 'store.DOMAINS',
    nature: '数据属性',
    note: '技能属于哪一行，写进 skill.domain，跟着技能持久化。25 类（旧 9 个 id 保留，新增 16 个）；id 改了要迁移数据、旧备份会失配。'
  },
  group: {
    key: 'group',
    label: '分组',
    count: 9,
    field: 'group',
    source: 'store.GROUPS',
    nature: '展示维度',
    note: '把 25 个领域聚合成 9 类（编程开发 / 数据与 AI / 设计·影像 / 语言 / 职场与商业 / 生活 / 运动 / 艺术 / 其他）。分组持有颜色，领域继承所属分组色；只用于筛选与目录分区，不改数据本质。'
  },
  method: {
    key: 'method',
    label: '练法',
    count: 4,
    field: 'templateId',
    source: 'templates.TEMPLATES',
    nature: '起步骨架',
    note: '「怎么练」的骨架（技法/概念/作品/习惯），与领域正交。领域只用来推荐练法，不决定练法。'
  },
  category: {
    key: 'category',
    label: '印类别',
    count: 4,
    field: 'category',
    source: 'store.ACHIEVEMENTS',
    nature: '成就分类',
    note: '成就印属于哪类成就（点亮/精进/坚持/规划），与 tier 稀有度正交。技能印的类别即其领域，不另设字段。'
  }
};

// 成就印类别：4 类。tier（青铜/白银/黄金/钻石）是稀有度，回答"多难得"；
// category 回答"哪一类成就"，两者正交——一个「黄金·坚持类」和一个「黄金·点亮类」可以同时存在。
var ACH_CATEGORIES = [
  { id: 'light', name: '点亮', desc: '与点亮技能、拓宽广度有关' },
  { id: 'depth', name: '精进', desc: '与子目标、计划深度有关' },
  { id: 'persist', name: '坚持', desc: '与连续、累计投入有关' },
  { id: 'start', name: '起步', desc: '第一次完成某个动作' }
];

function of(key) {
  return CONCEPTS[key] || null;
}

function all() {
  return CONCEPTS;
}

function categoryName(id) {
  for (var i = 0; i < ACH_CATEGORIES.length; i++) {
    if (ACH_CATEGORIES[i].id === id) return ACH_CATEGORIES[i].name;
  }
  return '';
}

module.exports = {
  CONCEPTS: CONCEPTS,
  ACH_CATEGORIES: ACH_CATEGORIES,
  of: of,
  all: all,
  categoryName: categoryName
};
