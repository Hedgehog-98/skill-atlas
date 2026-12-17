// 新建技能的「起步骨架」= 四种练法（method）
//
// 概念定位（见 utils/concepts.js）：这里的 TEMPLATES 本质是「怎么练」的骨架，
// 共 4 种练法——技法/概念/作品/习惯。它与领域（domain，25 类）正交：
//   · 领域回答「这项技能属于哪一行」，写进 skill.domain，是数据属性
//   · 练法回答「这类事通常怎么练到位」，只是建技能时的起步建议，不写进数据
// 下面的 DOMAIN_DEFAULT 是「领域 → 推荐练法」的映射，不是「领域分类」——
// 不要把模板 id 当成领域的子类，两者是一对多的推荐关系，不是包含关系。
//
// 为什么需要：子目标输入框原来只有一个占位符「一条可勾掉的子目标」，
// 首次使用的人不知道要写几条、写到什么颗粒度、什么才算"可勾掉"。
// 但种子数据里 13 条技能其实已经隐含了同一种结构：
//   前两条 = 要点 / 方法（做的过程中要盯住什么）
//   最后一条 = 可验收的产出（当场能判断做没做到）
// 模板就是把这条隐含结构显式化——不是替用户想清楚，而是给一个能改的骨架。
//
// 设计约束：文案里不出现的「N 次」「20 拍」都写成可判断的具体量，
// 但避免为了显得专业而编造精确数字（如"连续 20 次不走形"对做菜毫无意义），
// 所以第三、四条一律落到"一整个完整流程"和"真实场景"，跨领域都成立。

var TEMPLATES = [
  {
    id: 'craft',
    name: '技法练习',
    hint: '球类、乐器、书法、手法、烹饪',
    goal: '动作稳定到不用想，能重复做出标准的样子',
    levelGoal: '入门',
    goals: [
      '找一个能照着练的标准示范',
      '拆成 3 步，每步单独练到能做对',
      '连起来做完整一遍，看得出标准在哪',
      '在真实场景里用出来一次'
    ]
  },
  {
    id: 'concept',
    name: '概念到产出',
    hint: '编程、语言、理论、工具',
    goal: '能用它独立做出一件小事，而不只是看懂',
    levelGoal: '进阶',
    goals: [
      '不看资料，说出 3 个核心概念',
      '照着教程做一遍最小例子',
      '脱离教程，独立做一个自己的',
      '讲给别人听一次，能答上追问'
    ]
  },
  {
    id: 'work',
    name: '作品交付',
    hint: '设计、写作、绘画、影像',
    goal: '能独立交出一件拿得出手的东西',
    levelGoal: '进阶',
    goals: [
      '拆 3 个同类好作品，说清好在哪',
      '复刻其中一件，做到大体像',
      '独立做一件，只留自己的判断',
      '给 3 个人看，收下反馈改一版'
    ]
  },
  {
    id: 'habit',
    name: '习惯养成',
    hint: '跑步、健身、冥想、背单词、早睡',
    goal: '把它变成不用下决心就会做的事',
    levelGoal: '入门',
    goals: [
      '定一个低到不会失败的门槛',
      '连续 7 天做到，断了当天补',
      '连续 21 天做到，至少 18 天达标',
      '门槛提高一档，仍然稳定做到'
    ]
  }
];

// 领域 → 最可能的骨架。猜错成本很低（点一下就能换），所以不做复杂推断。
var DOMAIN_DEFAULT = {
  frontend: 'concept',
  backend: 'concept',
  mobile: 'concept',
  data: 'concept',
  ai: 'concept',
  design: 'work',
  photo: 'work',
  video: 'work',
  language: 'concept',
  writing: 'work',
  softskill: 'concept',
  mgmt: 'concept',
  biz: 'concept',
  life: 'habit',
  cooking: 'craft',
  home: 'craft',
  health: 'habit',
  garden: 'habit',
  pet: 'habit',
  sports: 'craft',
  fitness: 'habit',
  art: 'craft',
  music: 'craft',
  handcraft: 'craft',
  other: 'concept'
};

// 名字里的关键词 → 骨架。
//
// 为什么需要：只按领域猜会错得很难看——「生活」领域建「学做粤菜」，领域给的是
// 习惯养成，但那件事的骨架明显是技法练习。技能名比领域信息量大得多，不用是浪费。
//
// 为什么只收 2 字以上的词：单字命中率太低（「球」会命中「地球仪」，「画」会命中
// 「画面设计」）。词越长越具体，命中就越可信，所以匹配时取**最长命中**而不是第一个命中。
//
// 为什么不做分词/同义词表：那是另一个会越写越大的东西。宁可漏判（漏了退回领域默认，
// 结果仍然合理），也不要误判（误判才需要用户动手改，才是真的成本）。
var NAME_HINTS = [
  {
    id: 'craft',
    words: [
      '发球', '挥拍', '击球', '搓球', '抽球', '高远球', '反手', '正手', '上旋', '下旋',
      '拉球', '投篮', '运球', '射门', '跑姿', '泳姿',
      '煲汤', '老火', '炒菜', '做菜', '烧菜', '做饭', '粤菜', '川菜', '家常菜', '烹饪',
      '厨艺', '刀工', '烘焙', '揉面', '面点', '烤肉', '火锅', '拉花', '手冲', '泡茶',
      '吉他', '钢琴', '尤克里里', '小提琴', '架子鼓', '书法', '硬笔', '素描', '水彩', '油画',
      '唱歌', '发声', '跳舞', '剪纸', '缝纫', '插花', '花艺', '收纳', '整理', '钩织', '编织',
      '皮具', '木工', '陶艺', '围棋', '魔方'
    ]
  },
  {
    id: 'concept',
    words: [
      '编程', '代码', '语法', '算法', '数据结构', '框架', '原理', '数据库', '网络', '协议',
      '系统设计', '英语', '日语', '韩语', '法语', '德语', '翻译', '口语', '阅读',
      '数学', '统计', '概率', '逻辑', '理论', '面试', '考证', '考试',
      '运营', '产品', '财务', '会计', '法律'
    ]
  },
  {
    id: 'work',
    words: [
      '作品集', '海报', '插画', '小说', '短篇', '散文', '文章', '剧本', '视频', '剪辑',
      '摄影', '拍照', '专辑', '品牌', '原型', '界面', '排版', '封面', '漫画', '动画',
      '修图', '调色', '写作', '文案', '报告', '公文'
    ]
  },
  {
    id: 'habit',
    words: [
      '习惯', '早睡', '早起', '冥想', '背单词', '单词', '健身', '跑步', '慢跑',
      '俯卧撑', '引体向上', '拉伸', '喝水', '记账', '日记', '复盘',
      '种菜', '园艺', '宠物', '训犬', '养猫', '养狗', '作息'
    ]
  }
];

function list() {
  return TEMPLATES;
}

function findById(id) {
  for (var i = 0; i < TEMPLATES.length; i++) {
    if (TEMPLATES[i].id === id) return TEMPLATES[i];
  }
  return null;
}

// 在技能名里找最具体的那个关键词。返回 { id, keyword } 或 null。
//
// 两条判定规则，都是为了贴近中文的构词直觉：
// 1) 长词优先：「瑜伽垫」不算命中，而「高远球」要压过「球」。
// 2) 同长时取位置靠后的：「阅读习惯」里「阅读」(概念) 与「习惯」(习惯养成) 都是两字，
//    中文复合词的修饰语在前、中心词在后，所以靠后的那个才是这句话真正在讲的东西。
//    按数组顺序取就会得到「概念到产出」，那明显是错的。
function matchName(name) {
  if (typeof name !== 'string') return null;
  var s = name.toLowerCase();
  if (!s.trim()) return null;
  var best = null;
  for (var i = 0; i < NAME_HINTS.length; i++) {
    var group = NAME_HINTS[i];
    for (var j = 0; j < group.words.length; j++) {
      var w = group.words[j];
      var at = s.indexOf(w.toLowerCase());
      if (at < 0) continue;
      var end = at + w.length;
      if (!best || w.length > best.keyword.length ||
          (w.length === best.keyword.length && end > best.end)) {
        best = { id: group.id, keyword: w, end: end };
      }
    }
  }
  return best ? { id: best.id, keyword: best.keyword } : null;
}

// 推荐的来源要说清楚：命中关键词时给出关键词，退回领域默认时 keyword 为空。
// 界面只在有关键词时显示依据——没有依据就不编一个依据。
function suggestDetail(domainId, name) {
  var hit = matchName(name);
  if (hit) return { id: hit.id, from: 'name', keyword: hit.keyword };
  var d = domainId ? DOMAIN_DEFAULT[domainId] : null;
  if (d) return { id: d, from: 'domain', keyword: '' };
  return null;
}

// 该领域（可选：结合技能名）默认推荐哪个模板；都没有就 null（界面不预选，避免瞎猜）
function suggestFor(domainId, name) {
  var d = suggestDetail(domainId, name);
  return d ? d.id : null;
}

// 把模板摊平成表单能直接吃的字段。
// 返回 null 而不是抛错：模板 id 非法时界面应当保持原样，不能把用户填的东西弄丢。
function build(id) {
  var t = findById(id);
  if (!t) return null;
  return {
    id: t.id,
    name: t.name,
    hint: t.hint,
    levelGoal: t.levelGoal,
    // goal 字段是整段放进"学习目标"输入框的，必须是能独立成句的一句话
    goal: t.goal,
    // goals 复制一份，避免调用方 push/splice 改到模板本体
    goals: t.goals.slice()
  };
}

module.exports = {
  list: list,
  findById: findById,
  matchName: matchName,
  suggestDetail: suggestDetail,
  suggestFor: suggestFor,
  build: build,
  // 导出仅用于测试做卫生检查（关键词表不能有重复、不能有单字词）
  NAME_HINTS: NAME_HINTS,
  DOMAIN_DEFAULT: DOMAIN_DEFAULT
};
