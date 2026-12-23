// 技能图谱 · 本地数据层
// 所有方法返回 { data, error }，不 reject，便于页面统一处理。
// 规则层（状态机/环检测/证据/迁移/容量）为纯函数，见 utils/rules.js。

var rules = require('./rules.js');
var concepts = require('./concepts.js');
var SCHEMA_VERSION = rules.SCHEMA_VERSION;
var STORAGE_KEY = 'skill_atlas_state_v1';

// 领域聚合分组（9 组）：分组持有颜色，领域只继承所属分组色（见 docs/设计系统规范.md 1.3）。
// 顶层分组不再增加：25 个领域聚成 9 类，已是「一眼扫得完」的上限。
var GROUPS = [
  { id: 'dev', name: '编程开发', color: '#52697A' },
  { id: 'data', name: '数据与 AI', color: '#6B5F96' },
  { id: 'design', name: '设计·影像', color: '#9C6249' },
  { id: 'language', name: '语言', color: '#5E7357' },
  { id: 'softskill', name: '职场与商业', color: '#8A743D' },
  { id: 'life', name: '生活', color: '#A8622B' },
  { id: 'sports', name: '运动', color: '#3F6E6B' },
  { id: 'art', name: '艺术', color: '#8A5A6B' },
  { id: 'other', name: '其他', color: '#7B7669' }
];

// 领域配置：25 个。旧 9 个 id 一个不改（改了要迁移用户数据、旧备份失配），
// 新增 16 个只用于新选择。color 不手写——由 group 派生（同组同色、组间色唯一），
// 这样扩领域零配色成本，改色只改 GROUPS 一处。
// 注意：手作领域 id 用 handcraft，避开练法模板 id 'craft'（两者 id 空间不重叠，有测试守着）。
var DOMAIN_DEFS = [
  { id: 'frontend', name: '前端开发', icon: '🎨', group: 'dev' },
  { id: 'backend', name: '后端开发', icon: '⚙️', group: 'dev' },
  { id: 'mobile', name: '移动开发', icon: '📱', group: 'dev' },
  { id: 'data', name: '数据分析', icon: '📊', group: 'data' },
  { id: 'ai', name: '人工智能', icon: '🤖', group: 'data' },
  { id: 'design', name: '设计', icon: '✏️', group: 'design' },
  { id: 'photo', name: '摄影影像', icon: '📷', group: 'design' },
  { id: 'video', name: '视频剪辑', icon: '🎬', group: 'design' },
  { id: 'language', name: '语言', icon: '🌍', group: 'language' },
  { id: 'writing', name: '写作表达', icon: '✍️', group: 'language' },
  { id: 'softskill', name: '职场技能', icon: '💡', group: 'softskill' },
  { id: 'mgmt', name: '管理领导力', icon: '🧭', group: 'softskill' },
  { id: 'biz', name: '商业理财', icon: '💰', group: 'softskill' },
  { id: 'life', name: '生活', icon: '🏠', group: 'life' },
  { id: 'cooking', name: '烹饪烘焙', icon: '🍳', group: 'life' },
  { id: 'home', name: '居家收纳', icon: '🧺', group: 'life' },
  { id: 'health', name: '健康养生', icon: '🌿', group: 'life' },
  { id: 'garden', name: '园艺花艺', icon: '🌱', group: 'life' },
  { id: 'pet', name: '宠物养护', icon: '🐾', group: 'life' },
  { id: 'sports', name: '运动', icon: '🏃', group: 'sports' },
  { id: 'fitness', name: '健身训练', icon: '💪', group: 'sports' },
  { id: 'art', name: '艺术', icon: '🎭', group: 'art' },
  { id: 'music', name: '音乐', icon: '🎵', group: 'art' },
  { id: 'handcraft', name: '手作', icon: '🧶', group: 'art' },
  { id: 'other', name: '其他', icon: '✨', group: 'other' }
];

function findGroup(id) {
  for (var gi = 0; gi < GROUPS.length; gi++) if (GROUPS[gi].id === id) return GROUPS[gi];
  return null;
}

// 领域色 = 所属分组色。派生而不是手写：9 色唯一、同组同色。
var DOMAINS = [];
for (var di = 0; di < DOMAIN_DEFS.length; di++) {
  var dd = DOMAIN_DEFS[di];
  var gg = findGroup(dd.group) || GROUPS[GROUPS.length - 1];
  DOMAINS.push({ id: dd.id, name: dd.name, color: gg.color, icon: dd.icon, group: dd.group });
}

function groupOfDomain(domainId) {
  for (var i = 0; i < DOMAINS.length; i++) if (DOMAINS[i].id === domainId) return DOMAINS[i].group;
  return 'other';
}

// 常用技能库（内置精选，本地 JSON，不联网）：解决「面对空表单不知道填什么」。
// 字段：id / name / domain / levelGoal / goal / goals（3–4 步预设子目标）/ aliases（别名，供搜索）。
// 领域 id 必须存在于 DOMAINS；goals 是可改的起点，不是标准答案。
// 「常用」不是领域也不是标签：它是入口（新建页顶部选一条，一键带入名称、领域、练法骨架），
// 检索侧由 aliases 承接跨领域搜索（如 PS→设计、剪映→视频剪辑、整理师→居家收纳）。
var COMMON_SKILLS = [
  // ── 编程开发 dev ─────────────────────────────────────────────
  { id: 'c_react', name: 'React 开发', domain: 'frontend', levelGoal: '进阶',
    goal: '能用 React 独立开发交互页面',
    goals: ['理解组件与 JSX', '掌握状态与副作用', '完成一个多页面小项目', '写出可复用的自定义 Hook'],
    aliases: ['react', 'reactjs', '前端框架'] },
  { id: 'c_typescript', name: 'TypeScript 入门', domain: 'frontend', levelGoal: '入门',
    goal: '能给现有 JS 项目加上可靠类型',
    goals: ['掌握基础类型与接口', '会用泛型与类型收窄', '把一个小项目迁到 TS', '能读懂并写出类型声明'],
    aliases: ['ts', '类型', 'javascript'] },
  { id: 'c_node', name: 'Node.js 服务端', domain: 'backend', levelGoal: '进阶',
    goal: '能独立写一个带接口与数据库的服务',
    goals: ['掌握模块与异步 I/O', '用 Express 或 Koa 写接口', '接上数据库完成增删改查', '部署并跑通一次请求'],
    aliases: ['node', 'nodejs', '后端', '接口'] },
  { id: 'c_sql', name: 'SQL 数据库', domain: 'backend', levelGoal: '入门',
    goal: '能独立设计表并写出常用查询',
    goals: ['掌握建表与主外键', '写清 JOIN 与聚合查询', '理解索引与慢查询', '完成一个小型数据建模'],
    aliases: ['mysql', '数据库', '查询'] },
  { id: 'c_miniprogram', name: '微信小程序开发', domain: 'mobile', levelGoal: '入门',
    goal: '能独立上线一个可用的小程序',
    goals: ['掌握 WXML、WXSS 与页面生命周期', '会用 setData 与事件', '接入本地存储与页面跳转', '完成一次预览上传'],
    aliases: ['小程序', 'wechat', 'mp'] },
  { id: 'c_flutter', name: 'Flutter 跨端开发', domain: 'mobile', levelGoal: '进阶',
    goal: '能用一套代码做出可运行的 App',
    goals: ['掌握 Widget 与布局', '理解状态管理', '完成列表与表单页面', '打包出安装包'],
    aliases: ['跨端', 'dart', 'app'] },

  // ── 数据与 AI data ───────────────────────────────────────────
  { id: 'c_excel', name: 'Excel 数据分析', domain: 'data', levelGoal: '入门',
    goal: '能用函数与透视表完成日常分析',
    goals: ['掌握常用函数与引用', '会用数据透视表', '做出两张可读的图表', '完成一次真实报表'],
    aliases: ['excel', '表格', '透视表'] },
  { id: 'c_sql_analysis', name: 'SQL 数据分析', domain: 'data', levelGoal: '入门',
    goal: '能用 SQL 回答业务问题',
    goals: ['掌握 SELECT 与过滤', '会用分组聚合', '写窗口函数做排名', '独立完成一份分析结论'],
    aliases: ['数据分析', '取数', 'sql'] },
  { id: 'c_python_data', name: 'Python 数据分析', domain: 'data', levelGoal: '进阶',
    goal: '能用 pandas 完成清洗与分析',
    goals: ['掌握 pandas 读写', '会做缺失值与异常处理', '完成分组聚合与可视化', '输出一份分析报告'],
    aliases: ['python', 'pandas', '数据处理'] },
  { id: 'c_prompt', name: '提示词工程', domain: 'ai', levelGoal: '入门',
    goal: '能稳定写出可复用的高质量提示词',
    goals: ['掌握角色与任务拆解', '会给示例与约束', '建立自己的提示词库', '用同一任务对比三版效果'],
    aliases: ['prompt', 'ai 提示词', 'chatgpt'] },
  { id: 'c_ml', name: '机器学习入门', domain: 'ai', levelGoal: '进阶',
    goal: '能跑通从数据到模型评估的完整流程',
    goals: ['掌握监督与无监督的区别', '跑通一次分类任务', '会看准确率与混淆矩阵', '完成一个小项目并讲清楚'],
    aliases: ['ml', '机器学习', '模型'] },

  // ── 设计·影像 design ─────────────────────────────────────────
  { id: 'c_figma', name: 'Figma 界面设计', domain: 'design', levelGoal: '入门',
    goal: '能独立完成一套页面设计稿',
    goals: ['掌握画框与自动布局', '建立组件与样式', '完成 5 屏高保真稿', '交付可点击原型'],
    aliases: ['figma', 'ui', '界面'] },
  { id: 'c_graphic', name: '平面设计基础', domain: 'design', levelGoal: '入门',
    goal: '能做出符合基本规范的平面作品',
    goals: ['掌握版式与对齐', '理解色彩与字体搭配', '临摹 3 张优秀海报', '独立完成一张海报'],
    aliases: ['ps', 'photoshop', '海报'] },
  { id: 'c_brand', name: '品牌视觉', domain: 'design', levelGoal: '进阶',
    goal: '能为一件事物搭出完整视觉识别',
    goals: ['拆解 3 个品牌案例', '定出标志与主色', '做出应用物料', '整理成品牌手册'],
    aliases: ['vi', '品牌', 'logo'] },
  { id: 'c_phone_photo', name: '手机摄影', domain: 'photo', levelGoal: '入门',
    goal: '能用手机拍出构图干净、曝光正常的照片',
    goals: ['掌握构图三分与留白', '会看光线方向', '拍完一组 9 张主题照片', '做一次挑选与修图'],
    aliases: ['摄影', '拍照', '手机摄影'] },
  { id: 'c_lightroom', name: 'Lightroom 调色', domain: 'photo', levelGoal: '进阶',
    goal: '能调出统一风格的一组照片',
    goals: ['理解曝光与白平衡', '掌握曲线与 HSL', '完成一套预设', '输出一组统一风格成片'],
    aliases: ['lr', '调色', '修图'] },
  { id: 'c_capcut', name: '剪映短视频剪辑', domain: 'video', levelGoal: '入门',
    goal: '能独立剪出一条节奏顺畅的短视频',
    goals: ['掌握粗剪与删废片', '会加字幕与配乐', '处理转场与音量', '导出适合平台的参数'],
    aliases: ['剪映', '剪辑', '短视频'] },
  { id: 'c_premiere', name: 'Premiere 剪辑', domain: 'video', levelGoal: '进阶',
    goal: '能用 PR 完成一条完整的成片',
    goals: ['熟悉时间线与轨道', '掌握剪辑节奏', '完成调色与混音', '导出一版可交付成片'],
    aliases: ['pr', 'premiere', '剪辑'] },
  { id: 'c_colorgrade', name: '视频调色', domain: 'video', levelGoal: '进阶',
    goal: '能调出统一影调的成片',
    goals: ['理解一级校色', '掌握二级调色', '建立自己的 LUT', '完成一支短片调色'],
    aliases: ['调色', 'lut', '达芬奇'] },

  // ── 语言 language ────────────────────────────────────────────
  { id: 'c_spoken_en', name: '英语口语', domain: 'language', levelGoal: '入门',
    goal: '能完成 5 分钟日常话题对话',
    goals: ['掌握 300 个高频表达', '跟读纠正发音', '每天录音 3 分钟', '完成一次真实对话'],
    aliases: ['英语', '口语', 'english'] },
  { id: 'c_jp', name: '日语入门', domain: 'language', levelGoal: '入门',
    goal: '掌握五十音并能做简单自我介绍',
    goals: ['背熟五十音', '掌握 200 个基础词', '会基础句型', '完成一段自我介绍'],
    aliases: ['日语', '五十音', 'jlpt'] },
  { id: 'c_listening_en', name: '英语听力', domain: 'language', levelGoal: '进阶',
    goal: '能听懂常速日常对话与播客',
    goals: ['精听一段 2 分钟材料', '掌握连读弱读', '泛听积累 30 小时', '复述一段听到的内容'],
    aliases: ['听力', '英语', 'podcast'] },
  { id: 'c_wechat_writing', name: '公众号写作', domain: 'writing', levelGoal: '入门',
    goal: '能稳定写出结构清晰、有人愿意读完的文章',
    goals: ['拆 5 篇同领域爆款', '学会标题与开头', '写出一篇完整初稿', '发布并收集反馈'],
    aliases: ['写作', '公众号', '文章'] },
  { id: 'c_doc_writing', name: '公文写作', domain: 'writing', levelGoal: '入门',
    goal: '能写出格式规范、逻辑清楚的公文',
    goals: ['掌握常用文种', '学会总分结构', '完成一篇通知或总结', '请人改一版'],
    aliases: ['公文', '报告', '总结'] },
  { id: 'c_note_taking', name: '读书笔记', domain: 'writing', levelGoal: '入门',
    goal: '能把一本书读成自己的笔记',
    goals: ['掌握划重点与摘录', '用自己的话复述', '整理成结构化笔记', '讲给一个人听'],
    aliases: ['笔记', '读书', '摘录'] },

  // ── 职场与商业 softskill ─────────────────────────────────────
  { id: 'c_time_mgmt', name: '时间管理', domain: 'softskill', levelGoal: '入门',
    goal: '能稳定把重要的事放进日程并完成',
    goals: ['记录一周时间去向', '列出三件要事', '用日程块安排一天', '周末复盘一次'],
    aliases: ['时间', '效率', '日程'] },
  { id: 'c_communication', name: '高效沟通', domain: 'softskill', levelGoal: '入门',
    goal: '能在工作场景把话说清楚、拿到结果',
    goals: ['学会结论先行', '掌握提问与复述', '完成一次难沟通', '请对方给反馈'],
    aliases: ['沟通', '表达', '汇报'] },
  { id: 'c_ppt', name: '工作汇报 PPT', domain: 'softskill', levelGoal: '入门',
    goal: '能做出结构清楚、重点突出的汇报材料',
    goals: ['先列结论与骨架', '掌握一页一观点', '完成一份 10 页汇报', '试讲一遍并修改'],
    aliases: ['ppt', '汇报', '幻灯片'] },
  { id: 'c_team_mgmt', name: '团队管理', domain: 'mgmt', levelGoal: '进阶',
    goal: '能带 3–5 人小团队稳定交付',
    goals: ['明确目标与分工', '建立例会与同步', '做一次一对一沟通', '完成一次复盘'],
    aliases: ['管理', '带团队', 'leader'] },
  { id: 'c_project_mgmt', name: '项目管理', domain: 'mgmt', levelGoal: '进阶',
    goal: '能推动一个项目按时按质交付',
    goals: ['拆解任务与里程碑', '识别关键路径与风险', '建立进度同步机制', '完成项目复盘'],
    aliases: ['项目', 'pm', '排期'] },
  { id: 'c_retro', name: '复盘方法', domain: 'mgmt', levelGoal: '入门',
    goal: '能把一件事复盘成可复用的经验',
    goals: ['按事实还原过程', '找出关键原因', '定出改进动作', '下次验证是否有效'],
    aliases: ['复盘', '总结', '改进'] },
  { id: 'c_fund', name: '基金定投入门', domain: 'biz', levelGoal: '入门',
    goal: '建立一套能长期执行的定投计划',
    goals: ['理解指数与费率', '定出每月金额', '设置自动定投', '每季度复盘一次'],
    aliases: ['基金', '理财', '定投'] },
  { id: 'c_bookkeeping', name: '个人记账', domain: 'biz', levelGoal: '入门',
    goal: '能坚持记账并看懂自己的钱花在哪',
    goals: ['选一个记账工具', '建立收支分类', '坚持记满 30 天', '做一次月度复盘'],
    aliases: ['记账', '理财', '预算'] },
  { id: 'c_bmc', name: '商业模式画布', domain: 'biz', levelGoal: '进阶',
    goal: '能用画布讲清一门生意怎么赚钱',
    goals: ['理解九宫格要素', '拆解一个熟悉的产品', '画出自己的方案', '找人挑战并修改'],
    aliases: ['商业', '画布', '创业'] },

  // ── 生活 life ────────────────────────────────────────────────
  { id: 'c_dinner_plan', name: '一周晚餐规划', domain: 'life', levelGoal: '入门',
    goal: '能提前安排一周晚餐并落地执行',
    goals: ['列出一周菜单', '按菜单采购', '按计划做 3 天', '周末复盘调整'],
    aliases: ['生活', '菜单', '规划'] },
  { id: 'c_declutter', name: '断舍离练习', domain: 'life', levelGoal: '入门',
    goal: '用一套标准处理家里不再需要的物品',
    goals: ['定出取舍标准', '从一个抽屉开始', '完成一个房间', '记录处理结果'],
    aliases: ['断舍离', '整理', '收纳'] },
  { id: 'c_home_cooking', name: '家常烹饪', domain: 'cooking', levelGoal: '入门',
    goal: '掌握几道家常菜，能独立安排一周晚餐',
    goals: ['学会三道家常菜', '掌握火候与调味', '独立完成一餐', '招待一次朋友'],
    aliases: ['做饭', '做菜', '家常菜', '烹饪'] },
  { id: 'c_soup', name: '老火例汤', domain: 'cooking', levelGoal: '入门',
    goal: '掌握煲汤火候与下料顺序，汤清不浑',
    goals: ['冷水下料，焯水去浮沫', '小火 2.5 小时不沸', '盐最后放，不早调', '换两种食材各煲一次'],
    aliases: ['煲汤', '汤', '例汤'] },
  { id: 'c_baking', name: '烘焙入门', domain: 'cooking', levelGoal: '入门',
    goal: '能独立烤出一炉稳定的面包或蛋糕',
    goals: ['掌握称量与配方比例', '学会揉面与发酵', '烤出一炉稳定成品', '换配方复现一次'],
    aliases: ['烘焙', '面包', '蛋糕'] },
  { id: 'c_coffee', name: '手冲咖啡', domain: 'cooking', levelGoal: '入门',
    goal: '能稳定冲出一杯干净好喝的手冲',
    goals: ['认识豆种与烘焙度', '掌握研磨与水温', '稳定冲煮参数', '盲测对比调整'],
    aliases: ['咖啡', '手冲', '拉花'] },
  { id: 'c_closet', name: '衣橱收纳', domain: 'home', levelGoal: '入门',
    goal: '把衣橱整理成一眼找得到、拿得顺手的样子',
    goals: ['清空并分类衣物', '定出悬挂与折叠规则', '按频率分区摆放', '维持一个月不反弹'],
    aliases: ['收纳', '衣橱', '整理'] },
  { id: 'c_kitchen', name: '厨房收纳', domain: 'home', levelGoal: '入门',
    goal: '让厨房台面清爽、常用物伸手可及',
    goals: ['清点并丢弃过期品', '按使用频率分区', '给调料与小工具定位', '完成一次复查'],
    aliases: ['厨房', '收纳', '整理'] },
  { id: 'c_whole_home', name: '全屋整理', domain: 'home', levelGoal: '进阶',
    goal: '能按空间规划完成一次全屋整理',
    goals: ['画出空间与动线', '定出各区域用途', '分区整理并归位', '建立维持机制'],
    aliases: ['整理师', '全屋', '收纳'] },
  { id: 'c_moving', name: '搬家打包', domain: 'home', levelGoal: '入门',
    goal: '能有序打包并在新家一次归位',
    goals: ['提前分类与断舍离', '按区域编号打包', '标注易碎与常用', '新家按清单归位'],
    aliases: ['搬家', '打包', '收纳'] },
  { id: 'c_early_sleep', name: '早睡早起', domain: 'health', levelGoal: '入门',
    goal: '把作息稳定到 23 点前入睡',
    goals: ['定出固定起床时间', '睡前 1 小时不看屏', '连续 7 天做到', '稳定到 21 天'],
    aliases: ['早睡', '作息', '睡眠'] },
  { id: 'c_meditation', name: '冥想', domain: 'health', levelGoal: '入门',
    goal: '每天 10 分钟，能觉察走神并拉回',
    goals: ['找到一个安静坐姿', '从 3 分钟开始', '连续 7 天练习', '延长到 10 分钟'],
    aliases: ['冥想', '正念', '放松'] },
  { id: 'c_healthy_diet', name: '健康饮食', domain: 'health', levelGoal: '入门',
    goal: '能搭配出营养均衡的一日三餐',
    goals: ['了解三大营养素', '学会看配料表', '按餐盘法吃一周', '记录并调整'],
    aliases: ['饮食', '营养', '健康'] },
  { id: 'c_balcony_garden', name: '阳台种菜', domain: 'garden', levelGoal: '入门',
    goal: '能在阳台种出可以上桌的一茬菜',
    goals: ['选对光照与容器', '学会播种与间苗', '日常浇水施肥', '收获并记录'],
    aliases: ['种菜', '阳台', '种植'] },
  { id: 'c_houseplant', name: '室内绿植养护', domain: 'garden', levelGoal: '入门',
    goal: '让家里的绿植稳定长好不黄叶',
    goals: ['认识常见品种习性', '掌握浇水与光照', '处理黄叶与虫害', '记录养护周期'],
    aliases: ['绿植', '植物', '养花'] },
  { id: 'c_flower', name: '插花', domain: 'garden', levelGoal: '入门',
    goal: '能独立完成一件有主次的插花作品',
    goals: ['认识花材与工具', '掌握基本构图', '完成一件瓶插', '拍照复盘'],
    aliases: ['花艺', '插花', '花'] },
  { id: 'c_dog_training', name: '狗狗基础训练', domain: 'pet', levelGoal: '入门',
    goal: '教会狗狗坐下、等待与召回',
    goals: ['建立奖励与口令', '教会坐下与等待', '练成召回', '在户外复现'],
    aliases: ['训犬', '狗', '宠物'] },
  { id: 'c_cat_care', name: '猫咪养护', domain: 'pet', levelGoal: '入门',
    goal: '掌握猫咪日常喂养与健康观察',
    goals: ['了解饮食与饮水', '建立铲屎与清洁节奏', '学会观察异常', '完成一次体检记录'],
    aliases: ['养猫', '猫', '宠物'] },
  { id: 'c_pet_nutrition', name: '宠物营养配餐', domain: 'pet', levelGoal: '进阶',
    goal: '能按体重与年龄配出合理的一餐',
    goals: ['了解蛋白与热量需求', '学会看粮袋成分', '配出一周食谱', '观察体态调整'],
    aliases: ['宠物', '营养', '配餐'] },

  // ── 运动 sports ──────────────────────────────────────────────
  { id: 'c_badminton', name: '羽毛球正手高远球', domain: 'sports', levelGoal: '入门',
    goal: '把球稳定打到对方后场底线',
    goals: ['击球点在右肩前上方', '拍面触球瞬间正对', '连续对拉 20 拍不失误', '在实战里用出来'],
    aliases: ['羽毛球', '高远球', '杀球'] },
  { id: 'c_pingpong', name: '乒乓球搓球', domain: 'sports', levelGoal: '入门',
    goal: '能控制搓球落点与旋转，接住对方下旋',
    goals: ['拍面后仰约 45 度', '触球中下部向前下方摩擦', '连续搓 20 板不失误', '实战接住下旋'],
    aliases: ['乒乓球', '搓球', '乒乓'] },
  { id: 'c_tennis', name: '网球发球上旋', domain: 'sports', levelGoal: '进阶',
    goal: '发出稳定上旋，二发不双误',
    goals: ['抛球稍偏左前上方', '刷球由下向上包住球', '连续 20 个二发进区', '发球局保发一次'],
    aliases: ['网球', '发球', '上旋'] },
  { id: 'c_run5k', name: '5 公里跑步', domain: 'sports', levelGoal: '入门',
    goal: '能不停歇跑完 5 公里',
    goals: ['定出每周三次', '从快走加慢跑开始', '跑完第一个 3 公里', '完成一次 5 公里'],
    aliases: ['跑步', '慢跑', '5公里'] },
  { id: 'c_strength', name: '力量训练入门', domain: 'fitness', levelGoal: '入门',
    goal: '掌握深蹲、硬拉、卧推的标准动作',
    goals: ['学会动作标准', '从空杆开始练', '定出每周计划', '记录重量进步'],
    aliases: ['健身', '力量', '撸铁'] },
  { id: 'c_stretch', name: '拉伸放松', domain: 'fitness', levelGoal: '入门',
    goal: '用一套 10 分钟拉伸缓解久坐僵硬',
    goals: ['认识主要肌群', '掌握 8 个动作', '每天练 10 分钟', '连续坚持两周'],
    aliases: ['拉伸', '放松', '瑜伽'] },
  { id: 'c_core', name: '核心训练', domain: 'fitness', levelGoal: '入门',
    goal: '能稳定完成平板支撑 2 分钟',
    goals: ['掌握呼吸与收紧', '从 30 秒开始', '练满 2 分钟', '加入动态动作'],
    aliases: ['核心', '腹肌', '平板支撑'] },

  // ── 艺术 art ─────────────────────────────────────────────────
  { id: 'c_sketch', name: '素描基础', domain: 'art', levelGoal: '入门',
    goal: '掌握线条与明暗，能完成一幅静物素描',
    goals: ['练习线条与构图', '理解明暗关系', '完成一幅静物', '请人点评改一版'],
    aliases: ['素描', '画画', '绘画'] },
  { id: 'c_watercolor', name: '水彩入门', domain: 'art', levelGoal: '入门',
    goal: '能独立完成一幅小幅水彩',
    goals: ['认识颜料与纸', '掌握水分控制', '临摹一幅小画', '独立画一幅'],
    aliases: ['水彩', '画画', '绘画'] },
  { id: 'c_calligraphy', name: '书法入门', domain: 'art', levelGoal: '入门',
    goal: '能写出结构端正的楷书作品',
    goals: ['选帖并读帖', '掌握基本笔画', '每天临写一页', '完成一幅完整作品'],
    aliases: ['书法', '楷书', '练字'] },
  { id: 'c_guitar', name: '吉他弹唱', domain: 'music', levelGoal: '入门',
    goal: '能完整弹唱一首歌',
    goals: ['掌握常用和弦', '练会右手节奏型', '完成换和弦不卡', '完整弹唱一首'],
    aliases: ['吉他', '弹唱', '乐器'] },
  { id: 'c_ukulele', name: '尤克里里', domain: 'music', levelGoal: '入门',
    goal: '能弹唱 3 首简单的歌',
    goals: ['认识持琴与调音', '学会四个基础和弦', '练会一个扫弦节奏', '完整弹唱一首'],
    aliases: ['尤克里里', '乐器', '弹唱'] },
  { id: 'c_music_theory', name: '乐理基础', domain: 'music', levelGoal: '入门',
    goal: '能看懂简谱并读懂基本节奏',
    goals: ['认识音名与唱名', '掌握节拍与节奏型', '学会简单识谱', '分析一首喜欢的歌'],
    aliases: ['乐理', '简谱', '音乐'] },
  { id: 'c_crochet', name: '钩织入门', domain: 'handcraft', levelGoal: '入门',
    goal: '能独立钩出一个杯垫或小挂件',
    goals: ['掌握起针与基本针法', '跟着图解钩一块', '独立钩出成品', '换颜色做第二个'],
    aliases: ['钩织', '编织', '毛线'] },
  { id: 'c_perler', name: '拼豆手作', domain: 'handcraft', levelGoal: '入门',
    goal: '能独立完成一件拼豆作品',
    goals: ['认识豆子与模板', '学会排豆与摆图', '掌握熨烫定型', '完成一个立体作品'],
    aliases: ['拼豆', '手作', 'diy'] },
  { id: 'c_leather', name: '皮具制作', domain: 'handcraft', levelGoal: '入门',
    goal: '能独立做一个能用的皮夹或卡包',
    goals: ['认识皮料与工具', '学会打孔与缝线', '完成一个卡包', '封边打磨到平整'],
    aliases: ['皮具', '手工', 'diy'] },

  // ── 其他 other ───────────────────────────────────────────────
  { id: 'c_rubik', name: '魔方还原', domain: 'other', levelGoal: '入门',
    goal: '能在 2 分钟内还原三阶魔方',
    goals: ['理解结构与配色', '学会底层十字', '掌握层先法', '稳定在 2 分钟内'],
    aliases: ['魔方', '三阶', '还原'] }
];

// 按 id 取一条（新建页从常用库带入时用）；不存在返回 null
function commonSkillById(id) {
  for (var ci = 0; ci < COMMON_SKILLS.length; ci++) if (COMMON_SKILLS[ci].id === id) return COMMON_SKILLS[ci];
  return null;
}

// 等级体系：按累计经验划分
var LEVELS = [
  { min: 0, name: '初学者', icon: '🌱' },
  { min: 100, name: '见习者', icon: '🌿' },
  { min: 300, name: '实践者', icon: '🌳' },
  { min: 600, name: '进阶者', icon: '🔥' },
  { min: 1000, name: '精通者', icon: '⚡' },
  { min: 1600, name: '大师', icon: '👑' }
];

// 成就印定义（规则在数据层计算 earned，首次达成写入 state.awards[].earnedAt）。
// 两个正交维度，别混：tier = 稀有度（多难得），category = 印类别（哪一类成就）。
// 类别取值见 concepts.ACH_CATEGORIES：light 点亮 / depth 精进 / persist 坚持 / start 起步。
var ACHIEVEMENTS = [
  { id: 'first_light', name: '初次点亮', icon: '🌟', tier: '青铜', category: 'start', desc: '完成第一个技能', rule: 'doneSkills >= 1' },
  { id: 'five_skills', name: '小有成就', icon: '🏅', tier: '白银', category: 'light', desc: '完成 5 个技能', rule: 'doneSkills >= 5' },
  { id: 'ten_skills', name: '技能达人', icon: '🏆', tier: '黄金', category: 'light', desc: '完成 10 个技能', rule: 'doneSkills >= 10' },
  { id: 'all_round', name: '全面开花', icon: '🌈', tier: '黄金', category: 'light', desc: '点亮 3 个不同领域', rule: 'domainLitCount >= 3' },
  { id: 'streak_7', name: '七日不辍', icon: '🔥', tier: '白银', category: 'persist', desc: '连续打卡 7 天', rule: 'streak >= 7' },
  { id: 'checkin_50', name: '持之以恒', icon: '💪', tier: '黄金', category: 'persist', desc: '累计打卡 50 次', rule: 'totalCheckins >= 50' },
  { id: 'goal_master', name: '目标大师', icon: '🎯', tier: '钻石', category: 'depth', desc: '完成 30 个子目标', rule: 'doneGoals >= 30' },
  { id: 'planner', name: '谋定后动', icon: '📋', tier: '青铜', category: 'depth', desc: '制定 3 个学习计划', rule: 'totalPlans >= 3' }
];

function uid(prefix) {
  return (prefix || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function todayStr() {
  return formatDate(new Date());
}

function formatDate(d) {
  var y = d.getFullYear();
  var m = (d.getMonth() + 1) < 10 ? '0' + (d.getMonth() + 1) : '' + (d.getMonth() + 1);
  var day = d.getDate() < 10 ? '0' + d.getDate() : '' + d.getDate();
  return y + '-' + m + '-' + day;
}

function addDays(dateStr, n) {
  var parts = dateStr.split('-');
  var d = new Date(parts[0], parts[1] - 1, parts[2]);
  d.setDate(d.getDate() + n);
  return formatDate(d);
}

function daysBetween(a, b) {
  var pa = a.split('-'), pb = b.split('-');
  var da = new Date(pa[0], pa[1] - 1, pa[2]);
  var db = new Date(pb[0], pb[1] - 1, pb[2]);
  return Math.round((db - da) / 86400000);
}

// ---- 文件系统镜像 ----
// 为什么需要：wx.setStorageSync 的数据会被「微信 设置→通用→存储空间 清理缓存」清掉，
// 而 wx.env.USER_DATA_PATH 下的文件不会。用户最常见的"清理缓存"实际是静默删库。
// 所以每次写入同时落一份文件，Storage 读空时从文件恢复，用户无感。
// 边界要说清：救得了清缓存，救不了删小程序 / 换手机 / 卸载微信 —— 那种只能靠导出 JSON。
var MIRROR_FILE = 'state-mirror.json';
var mirrorAvailable = null; // 三态：null 未探测 / true 可用 / false 不可用（测试环境无文件系统）

function mirrorPath() {
  try {
    if (typeof wx === 'undefined' || !wx.env || !wx.env.USER_DATA_PATH) return '';
    return wx.env.USER_DATA_PATH + '/' + MIRROR_FILE;
  } catch (e) {
    return '';
  }
}

function fsReady() {
  if (mirrorAvailable !== null) return mirrorAvailable;
  mirrorAvailable = false;
  try {
    mirrorAvailable = !!(typeof wx !== 'undefined' && wx.getFileSystemManager && mirrorPath());
  } catch (e) {
    mirrorAvailable = false;
  }
  return mirrorAvailable;
}

function writeMirror(state) {
  if (!fsReady()) return;
  try {
    wx.getFileSystemManager().writeFileSync(mirrorPath(), JSON.stringify(state), 'utf8');
  } catch (e) {
    // 镜像失败不能影响主流程：Storage 写成功就算成功
  }
}

// 返回解析后的 state 或 null。文件不存在、内容损坏都当没有。
function readMirror() {
  if (!fsReady()) return null;
  try {
    var text = wx.getFileSystemManager().readFileSync(mirrorPath(), 'utf8');
    if (typeof text !== 'string' || !text) return null;
    var obj = JSON.parse(text);
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return null;
    return obj;
  } catch (e) {
    return null;
  }
}

// 成就首次达成写 earnedAt；已落库的不改（断签/倒退也不抹除历史印章）。
// 返回是否有新增——供只读路径判断是否需要补写一次。
function syncAwards(state, stats) {
  if (!state.awards || typeof state.awards !== 'object' || Array.isArray(state.awards)) state.awards = {};
  var added = false;
  for (var k = 0; k < ACHIEVEMENTS.length; k++) {
    var a = ACHIEVEMENTS[k];
    if (state.awards[a.id]) continue; // 已获得，历史不抹除
    var ok = false;
    try { ok = evalRule(a.rule, stats); } catch (e) { ok = false; }
    if (ok) { state.awards[a.id] = todayStr(); added = true; }
  }
  return added;
}

function readState() {
  var raw = null;
  var fromMirror = false;
  try { raw = wx.getStorageSync(STORAGE_KEY); } catch (e) { raw = null; }
  // 容错：被截断或被写成字符串的缓存，尝试解析；仍非法则视为无缓存
  if (typeof raw === 'string') {
    try { raw = JSON.parse(raw); } catch (e) { raw = null; }
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    // Storage 空了（多半是被清缓存）：试着从文件镜像恢复，并回填 Storage
    raw = readMirror();
    fromMirror = !!raw;
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  var migrated = rules.migrateState(raw);
  // 迁移产生变更、或刚从镜像恢复，都写回，保证后续读取一致
  if (migrated.changed || fromMirror) {
    try { wx.setStorageSync(STORAGE_KEY, migrated.state); } catch (e) {}
  }
  // 老版本升级上来的用户只有 Storage、没有镜像：读成功时补写一次，
  // 否则"兜底已开启"这句话要等到用户下次写操作才成立——那就等于没开。
  if (!fromMirror && !hasMirror()) writeMirror(migrated.state);
  return migrated.state;
}

function writeState(state) {
  // 所有写路径统一固化成就：达成即记 earnedAt，之后断签也不抹除。
  // 放在写盘前一步，保证 awards 和触发它的练习/点亮在同一次写入里落盘。
  syncAwards(state, computeStats(state));
  // FR-22 R2：每次成功写入 rev +1；写失败要回滚，不把失败算作一版（R3 只读路径不调这里）
  var prevRev = (typeof state.rev === 'number' && isFinite(state.rev) && state.rev >= 0) ? Math.floor(state.rev) : 0;
  state.rev = prevRev + 1;
  try {
    wx.setStorageSync(STORAGE_KEY, state);
  } catch (e) {
    state.rev = prevRev;
    return { data: null, error: 'CLIENT_EXCEPTION' };
  }
  // Storage 成功后再落镜像：两条腿都写，少一条就是单点故障
  writeMirror(state);
  return { data: state, error: null };
}

// 是否有镜像可用：给「我的」页展示"上次自动恢复过吗"这类诚实提示留的钩子
function hasMirror() {
  if (!fsReady()) return false;
  try {
    wx.getFileSystemManager().accessSync(mirrorPath());
    return true;
  } catch (e) {
    return false;
  }
}

function buildSeed() {
  var t = todayStr();
  var skills = [
    {
      id: 'sk_html', name: 'HTML 语义化', icon: '🏗️', domain: 'frontend', levelGoal: '入门',
      goal: '掌握常用语义标签，能独立搭建页面结构', prereqIds: [], goals: [
        { id: 'g1', text: '熟悉 HTML5 常用标签', done: true },
        { id: 'g2', text: '理解语义化与 SEO', done: true },
        { id: 'g3', text: '完成一个静态页面', done: true }
      ], status: 'done', createdAt: addDays(t, -30), completedAt: addDays(t, -20), color: '#52697A'
    },
    {
      id: 'sk_css', name: 'CSS 布局', icon: '🎨', domain: 'frontend', levelGoal: '进阶',
      goal: '熟练使用 Flex 与 Grid 完成响应式布局', prereqIds: ['sk_html'], goals: [
        { id: 'g1', text: '掌握 Flexbox', done: true },
        { id: 'g2', text: '掌握 Grid 布局', done: false },
        { id: 'g3', text: '响应式适配实战', done: false }
      ], status: 'active', createdAt: addDays(t, -18), completedAt: '', color: '#52697A'
    },
    {
      id: 'sk_js', name: 'JavaScript 核心', icon: '🟨', domain: 'frontend', levelGoal: '进阶',
      goal: '理解作用域、异步与 DOM，能写交互逻辑', prereqIds: ['sk_css'], goals: [
        { id: 'g1', text: '变量与作用域', done: false },
        { id: 'g2', text: '异步与 Promise', done: false },
        { id: 'g3', text: 'DOM 事件实战', done: false }
      ], status: 'todo', createdAt: addDays(t, -10), completedAt: '', color: '#52697A'
    },
    {
      id: 'sk_vue', name: 'Vue 3 组合式 API', icon: '🟢', domain: 'frontend', levelGoal: '精通',
      goal: '能用 Composition API 开发组件与状态管理', prereqIds: ['sk_js'], goals: [
        { id: 'g1', text: 'ref 与 reactive', done: false },
        { id: 'g2', text: 'computed 与 watch', done: false }
      ], status: 'todo', createdAt: addDays(t, -5), completedAt: '', color: '#52697A'
    },
    {
      id: 'sk_git', name: 'Git 协作', icon: '🌳', domain: 'softskill', levelGoal: '入门',
      goal: '掌握分支管理与团队协作流程', prereqIds: [], goals: [
        { id: 'g1', text: '常用命令', done: true },
        { id: 'g2', text: '分支策略', done: true }
      ], status: 'done', createdAt: addDays(t, -28), completedAt: addDays(t, -12), color: '#8A743D'
    },
    {
      id: 'sk_english', name: '技术英语阅读', icon: '📖', domain: 'language', levelGoal: '进阶',
      goal: '能流畅阅读英文技术文档', prereqIds: [], goals: [
        { id: 'g1', text: '每日精读一篇文档', done: false }
      ], status: 'active', createdAt: addDays(t, -7), completedAt: '', color: '#5E7357'
    },
    {
      id: 'sk_cook', name: '家常烹饪', icon: '🍳', domain: 'life', levelGoal: '入门',
      goal: '掌握几道家常菜，能独立安排一周晚餐', prereqIds: [], goals: [
        { id: 'g1', text: '学会三道家常菜', done: true },
        { id: 'g2', text: '独立完成一餐', done: false }
      ], status: 'active', createdAt: addDays(t, -6), completedAt: '', color: '#A8622B'
    },
    {
      id: 'sk_run', name: '规律跑步', icon: '🏃', domain: 'sports', levelGoal: '入门',
      goal: '养成规律运动习惯，能连续完成 5 公里', prereqIds: [], goals: [
        { id: 'g1', text: '每周跑步三次', done: false },
        { id: 'g2', text: '完成一次 5 公里', done: false }
      ], status: 'active', createdAt: addDays(t, -4), completedAt: '', color: '#3F6E6B'
    },
    {
      id: 'sk_sketch', name: '素描基础', icon: '🎭', domain: 'art', levelGoal: '入门',
      goal: '掌握线条与明暗，能完成一幅静物素描', prereqIds: [], goals: [
        { id: 'g1', text: '练习线条与构图', done: false },
        { id: 'g2', text: '完成一幅静物', done: false }
      ], status: 'active', createdAt: addDays(t, -2), completedAt: '', color: '#8A5A6B'
    },
    {
      id: 'sk_badminton', name: '正手高远球', icon: '🏸', domain: 'sports', levelGoal: '入门',
      goal: '把球稳定打到对方后场底线', prereqIds: [], goals: [
        { id: 'g1', text: '击球点在右肩前上方', done: true },
        { id: 'g2', text: '拍面触球瞬间正对', done: false },
        { id: 'g3', text: '连续对拉 20 拍不失误', done: false }
      ], status: 'active', createdAt: addDays(t, -16), completedAt: '', color: '#3F6E6B'
    },
    {
      id: 'sk_pingpong', name: '搓球', icon: '🏓', domain: 'sports', levelGoal: '入门',
      goal: '能控制搓球落点与旋转，接住对方下旋', prereqIds: [], goals: [
        { id: 'g1', text: '拍面后仰约 45 度', done: true },
        { id: 'g2', text: '触球中下部向前下方摩擦', done: false }
      ], status: 'active', createdAt: addDays(t, -12), completedAt: '', color: '#3F6E6B'
    },
    {
      id: 'sk_tennis', name: '发球上旋', icon: '🎾', domain: 'sports', levelGoal: '进阶',
      goal: '发出稳定上旋，二发不双误', prereqIds: [], goals: [
        { id: 'g1', text: '抛球稍偏左前上方', done: true },
        { id: 'g2', text: '刷球由下向上包住球', done: false },
        { id: 'g3', text: '连续 20 个二发进区', done: false }
      ], status: 'active', createdAt: addDays(t, -9), completedAt: '', color: '#3F6E6B'
    },
    {
      id: 'sk_soup', name: '老火例汤', icon: '🍲', domain: 'life', levelGoal: '入门',
      goal: '掌握煲汤火候与下料顺序，汤清不浑', prereqIds: [], goals: [
        { id: 'g1', text: '冷水下料，焯水去浮沫', done: true },
        { id: 'g2', text: '小火 2.5 小时不沸', done: false },
        { id: 'g3', text: '盐最后放，不早调', done: false }
      ], status: 'active', createdAt: addDays(t, -7), completedAt: '', color: '#A8622B'
    }
  ];
  var events = [
    { id: uid('ev'), skillId: 'sk_html', type: 'complete', text: '点亮徽章「HTML 语义化」', date: addDays(t, -20), time: '20:10' },
    { id: uid('ev'), skillId: 'sk_git', type: 'complete', text: '点亮徽章「Git 协作」', date: addDays(t, -12), time: '09:30' },
    { id: uid('ev'), skillId: 'sk_css', type: 'goal', text: '完成子目标：掌握 Flexbox', date: addDays(t, -3), time: '21:15' },
    { id: uid('ev'), skillId: 'sk_english', type: 'checkin', text: '打卡：精读 MDN 文档', date: addDays(t, -1), time: '08:00' }
  ];
  return {
    schemaVersion: SCHEMA_VERSION,
    profile: { name: '学习者', title: '持续精进，每天进步一点点' },
    skills: skills,
    events: events,
    checkins: [
      { id: uid('ck'), skillId: 'sk_css', date: addDays(t, -3) },
      { id: uid('ck'), skillId: 'sk_english', date: addDays(t, -1) },
      { id: uid('ck'), skillId: 'sk_badminton', date: addDays(t, -1) },
      { id: uid('ck'), skillId: 'sk_badminton', date: addDays(t, -3) },
      { id: uid('ck'), skillId: 'sk_badminton', date: addDays(t, -6) },
      { id: uid('ck'), skillId: 'sk_badminton', date: addDays(t, -8) },
      { id: uid('ck'), skillId: 'sk_badminton', date: addDays(t, -12) },
      { id: uid('ck'), skillId: 'sk_badminton', date: addDays(t, -15) },
      { id: uid('ck'), skillId: 'sk_soup', date: addDays(t, -2) },
      { id: uid('ck'), skillId: 'sk_soup', date: addDays(t, -9) },
      { id: uid('ck'), skillId: 'sk_tennis', date: addDays(t, -4) },
      { id: uid('ck'), skillId: 'sk_pingpong', date: addDays(t, -5) },
      { id: uid('ck'), skillId: 'sk_pingpong', date: addDays(t, -11) }
    ],
    plans: [
      { id: uid('pl'), skillId: 'sk_css', title: '完成 Grid 布局子目标', date: t, done: false },
      { id: uid('pl'), skillId: 'sk_js', title: '学习 JavaScript 作用域', date: addDays(t, 1), done: false }
    ],
    createdAt: t,
    // 新装默认没看过引导。buildSeed 只在"完全没有数据"时执行，
    // 所以这个字段天然等价于"这是第一次打开"。
    onboarded: false,
    // 导出备份次数（M3 备份意识指标的计数来源）。导出是本地行为，改完写盘 + 镜像同步。
    exportCount: 0
  };
}

// 旧技能上持久化的 skill.color 可能是改色前的旧值（如后端 #6B6252、生活 #A0525D→#A8622B）。
// 领域色现在由分组派生，读取时把不一致的旧色统一回新分组色；返回是否有改动。
function normalizeSkillColors(state) {
  var changed = false;
  var skills = state.skills || [];
  for (var i = 0; i < skills.length; i++) {
    var s = skills[i];
    if (!s || typeof s !== 'object') continue;
    var d = findDomain(s.domain);
    if (d && s.color !== d.color) { s.color = d.color; changed = true; }
  }
  return changed;
}

function ensureState() {
  var state = readState();
  if (!state) {
    // 新种子也走一次迁移，统一补齐 badge/whyLearn/schemaVersion，避免新旧数据形态分叉
    state = rules.migrateState(buildSeed()).state;
    normalizeSkillColors(state);
    writeState(state);
  } else {
    // 旧数据升级后首次读取：把已达成的成就固化一次，之后断签也不丢；
    // 旧领域色也在这里统一到分组色。只在真的变更时写盘，避免每次读取都写存储。
    var changed = syncAwards(state, computeStats(state));
    if (normalizeSkillColors(state)) changed = true;
    if (changed) writeState(state);
  }
  return state;
}

// 派生统计数据
function computeStats(state) {
  // FR-21 R6：统计只看未软删记录
  var skills = rules.aliveList(state.skills);
  var doneSkills = 0, activeSkills = 0, doneGoals = 0, totalGoals = 0, exp = 0;
  var domainSet = {};
  var i, j;
  for (i = 0; i < skills.length; i++) {
    var s = skills[i];
    var gs = rules.aliveList(s.goals);
    for (j = 0; j < gs.length; j++) {
      totalGoals++;
      if (gs[j].done) { doneGoals++; exp += 10; }
    }
    if (s.status === 'done') { doneSkills++; exp += 50; domainSet[s.domain] = 1; }
    else { activeSkills++; }
  }
  var checkins = rules.aliveList(state.checkins);
  exp += checkins.length * 5;

  // 连续打卡天数
  var dateSet = {};
  for (i = 0; i < checkins.length; i++) dateSet[checkins[i].date] = 1;
  var streak = 0;
  var cursor = todayStr();
  if (!dateSet[cursor]) cursor = addDays(cursor, -1); // 今天没打卡则从昨天起算
  while (dateSet[cursor]) { streak++; cursor = addDays(cursor, -1); }

  var levelIndex = 0;
  for (i = 0; i < LEVELS.length; i++) { if (exp >= LEVELS[i].min) levelIndex = i; }
  var nextMin = levelIndex + 1 < LEVELS.length ? LEVELS[levelIndex + 1].min : LEVELS[levelIndex].min;
  var curMin = LEVELS[levelIndex].min;
  var levelProgress = nextMin > curMin ? Math.min(100, Math.round((exp - curMin) / (nextMin - curMin) * 100)) : 100;

  return {
    totalSkills: skills.length,
    doneSkills: doneSkills,
    activeSkills: activeSkills,
    totalGoals: totalGoals,
    doneGoals: doneGoals,
    completionRate: skills.length ? Math.round(doneSkills / skills.length * 100) : 0,
    streak: streak,
    totalCheckins: checkins.length,
    totalPlans: rules.aliveList(state.plans).length,
    exp: exp,
    levelIndex: levelIndex,
    level: LEVELS[levelIndex],
    nextLevel: levelIndex + 1 < LEVELS.length ? LEVELS[levelIndex + 1] : null,
    levelProgress: levelProgress,
    domainLitCount: Object.keys(domainSet).length,
    // M2 活跃周数（PRD 2.3 口径）：近 30 天内有练习记录的自然周数，周一为一周起点
    activeWeeks: rules.activeWeeks(checkins, todayStr()),
    // M3 备份意识：导出备份累计次数（由 exportData 自增，随状态持久化）
    exportCount: (typeof state.exportCount === 'number' && isFinite(state.exportCount) && state.exportCount > 0) ? Math.floor(state.exportCount) : 0
  };
}

// 技能视图状态：done / locked / active
function decorateSkill(skill, state) {
  var prereqs = skill.prereqIds || [];
  var allMet = true;
  for (var i = 0; i < prereqs.length; i++) {
    var p = findById(state.skills, prereqs[i]);
    if (!p || p.status !== 'done' || !rules.isAlive(p)) { allMet = false; break; }
  }
  var viewStatus = 'active';
  if (skill.status === 'done') viewStatus = 'done';
  else if (!allMet) viewStatus = 'locked';
  var doneCount = 0;
  // FR-21 R6：子目标也过滤软删（删掉的子目标不算条数、不算完成）
  var gs = rules.aliveList(skill.goals);
  for (var j = 0; j < gs.length; j++) if (gs[j].done) doneCount++;
  var domain = findDomain(skill.domain);
  return {
    id: skill.id, name: skill.name, icon: skill.icon, domain: skill.domain,
    group: groupOfDomain(skill.domain),
    domainName: domain ? domain.name : '其他', domainColor: domain ? domain.color : skill.color || '#8C8474',
    levelGoal: skill.levelGoal, goal: skill.goal, prereqIds: prereqs,
    whyLearn: typeof skill.whyLearn === 'string' ? skill.whyLearn : '',
    // 别名：从常用库带入的用自己存的；手写或旧技能按同名常用条目补（PS→平面设计基础），
    // 只做只读派生，不写回存储——用户没建过常用库里的技能就自然没有别名
    aliases: (Array.isArray(skill.aliases) && skill.aliases.length)
      ? skill.aliases
      : (function () {
          var hit = null;
          for (var ai = 0; ai < COMMON_SKILLS.length; ai++) {
            if (COMMON_SKILLS[ai].name === skill.name) { hit = COMMON_SKILLS[ai]; break; }
          }
          return hit ? hit.aliases.slice() : [];
        })(),
    commonId: typeof skill.commonId === 'string' ? skill.commonId : '',
    motif: typeof skill.motif === 'string' ? skill.motif : '',
    badge: skill.badge || null,
    badgeHistory: Array.isArray(skill.badgeHistory) ? skill.badgeHistory : [],
    wasLit: (skill.status === 'done') || (Array.isArray(skill.badgeHistory) && skill.badgeHistory.length > 0),
    goals: gs, status: skill.status, viewStatus: viewStatus,
    goalTotal: gs.length, goalDone: doneCount,
    completedAt: typeof skill.completedAt === 'string' ? skill.completedAt : '',
    goalProgress: gs.length ? Math.round(doneCount / gs.length * 100) : 0,
    isLocked: viewStatus === 'locked',
    isDone: viewStatus === 'done',
    prereqNames: (function () {
      var names = [];
      for (var k = 0; k < prereqs.length; k++) {
        var p = findById(state.skills, prereqs[k]);
        if (p && p.status !== 'done') names.push(p.name);
      }
      return names;
    })()
  };
}

function findById(list, id) {
  list = list || [];
  for (var i = 0; i < list.length; i++) {
    var r = list[i];
    if (r && r.id === id && rules.isAlive(r)) return r;
  }
  return null;
}

function findDomain(id) {
  for (var i = 0; i < DOMAINS.length; i++) if (DOMAINS[i].id === id) return DOMAINS[i];
  return null;
}

function pushEvent(state, skillId, type, text) {
  var d = new Date();
  var hh = d.getHours() < 10 ? '0' + d.getHours() : '' + d.getHours();
  var mm = d.getMinutes() < 10 ? '0' + d.getMinutes() : '' + d.getMinutes();
  state.events.unshift({ id: uid('ev'), skillId: skillId, type: type, text: text, date: todayStr(), time: hh + ':' + mm });
}

// ---------------- 对外 API ----------------

function init() {
  var state = ensureState();
  return { data: decorateState(state), error: null };
}

function decorateState(state) {
  // FR-21 R6：对外一律只暴露未软删记录（rawSkills 也过滤，页面不用各自判断）
  var aliveSkills = rules.aliveList(state.skills);
  var decorated = [];
  for (var i = 0; i < aliveSkills.length; i++) decorated.push(decorateSkill(aliveSkills[i], state));
  var stats = computeStats(state);
  var badges = computeBadges(state, stats);
  return {
    schemaVersion: state.schemaVersion || SCHEMA_VERSION,
    profile: state.profile,
    skills: decorated,
    rawSkills: aliveSkills,
    events: state.events || [],
    plans: rules.aliveList(state.plans),
    checkins: rules.aliveList(state.checkins),
    stats: stats,
    badges: badges,
    domains: DOMAINS,
    groups: GROUPS,
    commonSkills: COMMON_SKILLS,
    levels: LEVELS,
    theme: require('./theme.js').normalize(state.theme),
    createdAt: state.createdAt,
    // FR-22：版本与设备标识对外可读（不展示给用户，仅排障/同步用）
    rev: (typeof state.rev === 'number' && isFinite(state.rev) && state.rev >= 0) ? Math.floor(state.rev) : 0,
    deviceId: typeof state.deviceId === 'string' ? state.deviceId : ''
  };
}

function computeBadges(state, stats) {
  var earnedMap = {};
  // 技能徽章：完成的技能即点亮（FR-21：软删的不算）
  var skills = rules.aliveList(state.skills);
  for (var i = 0; i < skills.length; i++) {
    if (skills[i].status === 'done') earnedMap['skill_' + skills[i].id] = 1;
  }
  var result = [];
  for (var k = 0; k < ACHIEVEMENTS.length; k++) {
    var a = ACHIEVEMENTS[k];
    // earned 以 awards 为准：一旦达成即落库，断签或数据倒退都不抹除。
    // 只读路径不会写 awards，所以这里也认"当前条件满足"（兼容升级后首次读取）。
    var earnedAt = state.awards && typeof state.awards === 'object' ? state.awards[a.id] : '';
    var current = false;
    try { current = evalRule(a.rule, stats); } catch (e) { current = false; }
    // 进度：把 "doneSkills >= 5" 拆成 当前值/目标值，未达成时才需要给人看还差多少。
    // 放在数据层算，是因为只有这里知道 rule 的字段名，页面不该再解一遍字符串。
    var prog = ruleProgress(a.rule, stats);
    result.push({
      id: a.id, name: a.name, icon: a.icon, tier: a.tier, category: a.category,
      categoryName: concepts.categoryName(a.category), desc: a.desc,
      kind: 'achievement', earned: !!(earnedAt || current),
      earnedAt: typeof earnedAt === 'string' ? earnedAt : '',
      metric: prog.metric, current: prog.current, target: prog.target,
      progress: prog.target ? Math.min(100, Math.round(prog.current / prog.target * 100)) : 0
    });
  }
  return result;
}

// "doneSkills >= 5" → { metric:'doneSkills', current: 3, target: 5 }
// 解析失败一律返回 0/0，页面据此不显示进度条——宁可不说，也不显示一个编出来的百分比。
function ruleProgress(rule, ctx) {
  var m = typeof rule === 'string' ? rule.match(/^(\w+)\s*>=\s*(\d+)$/) : null;
  if (!m) return { metric: '', current: 0, target: 0 };
  var c = ctx && typeof ctx[m[1]] === 'number' ? ctx[m[1]] : 0;
  return { metric: m[1], current: Math.max(0, c), target: parseInt(m[2], 10) };
}

function evalRule(rule, ctx) {
  // 仅支持预定义规则的安全求值，避免直接 eval 任意输入
  var m;
  m = rule.match(/^(\w+)\s*>=\s*(\d+)$/);
  if (m) return (ctx[m[1]] || 0) >= parseInt(m[2], 10);
  return false;
}

function getState() {
  var state = ensureState();
  return { data: decorateState(state), error: null };
}

function updateProfile(profile) {
  var state = ensureState();
  state.profile = Object.assign({}, state.profile, profile);
  var r = writeState(state);
  return r.error ? r : { data: decorateState(state), error: null };
}

// 主题：存在 state.theme 里（随导出/导入一起走，换手机不丢偏好）
function setTheme(id) {
  var theme = require('./theme.js');
  if (!theme.isValid(id)) return { data: null, error: 'INVALID_PAYLOAD' };
  var state = ensureState();
  state.theme = id;
  var r = writeState(state);
  return r.error ? r : { data: decorateState(state), error: null };
}

// 别名清洗：只留字符串、去空、去重、截断 20 字、最多 8 个。
// 别名只用于搜索匹配，不进任何展示文案，脏数据不会露脸。
function cleanAliases(list) {
  var out = [];
  if (!Array.isArray(list)) return out;
  for (var i = 0; i < list.length && out.length < 8; i++) {
    var a = rules.sanitizeText(list[i] || '', 20).toLowerCase();
    if (a && out.indexOf(a) < 0) out.push(a);
  }
  return out;
}

function addSkill(payload) {
  var state = ensureState();
  if (!payload.name) return { data: null, error: 'INVALID_PAYLOAD' };
  var name = rules.sanitizeText(payload.name, 40);
  if (!name) return { data: null, error: 'INVALID_PAYLOAD' };
  // 依赖图无环：预演新增后的依赖是否成环（新增技能不会造成环，但校验前置引用合法性）
  var pre = payload.prereqIds || [];
  for (var pi = 0; pi < pre.length; pi++) {
    if (!findById(state.skills, pre[pi])) return { data: null, error: 'INVALID_PREREQ' };
  }
  var domain = findDomain(payload.domain) || DOMAINS[DOMAINS.length - 1];
  var nowIso = rules.isoNow();
  var goals = [];
  var rawGoals = payload.goals || [];
  for (var i = 0; i < rawGoals.length; i++) {
    if (rawGoals[i]) goals.push({ id: uid('g'), text: rules.sanitizeText(rawGoals[i], 60), done: false, updatedAt: nowIso, deletedAt: '' });
  }
  var skill = {
    id: uid('sk'), name: name, icon: payload.icon || '⭐', domain: domain.id,
    levelGoal: payload.levelGoal || '入门', goal: rules.sanitizeText(payload.goal || '', 120),
    whyLearn: rules.sanitizeText(payload.whyLearn || '', 120),
    motif: rules.sanitizeText(payload.motif || '', 20),
    // 从常用技能库带入时记下来源与别名（搜索用；手写技能这两个字段为空）
    commonId: rules.sanitizeText(payload.commonId || '', 40),
    aliases: cleanAliases(payload.aliases),
    prereqIds: pre, goals: goals, status: 'active', badge: null,
    createdAt: todayStr(), completedAt: '', color: domain.color,
    updatedAt: nowIso, deletedAt: ''
  };
  state.skills.push(skill);
  pushEvent(state, skill.id, 'create', '创建技能「' + skill.name + '」');
  var r = writeState(state);
  return r.error ? r : { data: decorateState(state), error: null };
}

function updateSkill(id, payload) {
  var state = ensureState();
  var skill = findById(state.skills, id);
  if (!skill) return { data: null, error: 'NOT_FOUND_OR_FORBIDDEN' };
  var nowIso = rules.isoNow();
  var dirty = false;
  // 依赖图无环：预演修改后的前置关系
  if (payload.prereqIds !== undefined) {
    var pre = payload.prereqIds || [];
    for (var pi = 0; pi < pre.length; pi++) {
      if (pre[pi] === id) return { data: null, error: 'CYCLE_DETECTED' };
      if (!findById(state.skills, pre[pi])) return { data: null, error: 'INVALID_PREREQ' };
    }
    if (rules.wouldCreateCycle(state.skills, id, pre)) return { data: null, error: 'CYCLE_DETECTED' };
    if (JSON.stringify(skill.prereqIds || []) !== JSON.stringify(pre)) dirty = true;
    skill.prereqIds = pre;
  }
  if (payload.name !== undefined) { var nn = rules.sanitizeText(payload.name, 40) || skill.name; if (nn !== skill.name) dirty = true; skill.name = nn; }
  if (payload.icon !== undefined) { if (payload.icon !== skill.icon) dirty = true; skill.icon = payload.icon; }
  if (payload.domain !== undefined) {
    var d = findDomain(payload.domain);
    if (skill.domain !== payload.domain) dirty = true;
    skill.domain = payload.domain; skill.color = d ? d.color : skill.color;
  }
  if (payload.levelGoal !== undefined) { if (payload.levelGoal !== skill.levelGoal) dirty = true; skill.levelGoal = payload.levelGoal; }
  if (payload.goal !== undefined) { var ng0 = rules.sanitizeText(payload.goal, 120); if (ng0 !== skill.goal) dirty = true; skill.goal = ng0; }
  if (payload.whyLearn !== undefined) { var nw0 = rules.sanitizeText(payload.whyLearn, 120); if (nw0 !== (skill.whyLearn || '')) dirty = true; skill.whyLearn = nw0; }
  if (payload.motif !== undefined) { var nm0 = rules.sanitizeText(payload.motif, 20); if (nm0 !== (skill.motif || '')) dirty = true; skill.motif = nm0; }
  if (payload.aliases !== undefined) { skill.aliases = cleanAliases(payload.aliases); dirty = true; }
  if (payload.commonId !== undefined) { var nc0 = rules.sanitizeText(payload.commonId, 40); if (nc0 !== (skill.commonId || '')) dirty = true; skill.commonId = nc0; }
  if (payload.goals !== undefined) {
    var existing = skill.goals || [];
    var ng = [];
    var dirtyGoals = false;
    var seenIds = {};
    for (var i = 0; i < payload.goals.length; i++) {
      var g = payload.goals[i];
      if (typeof g === 'string') {
        ng.push({ id: uid('g'), text: rules.sanitizeText(g, 60), done: false, updatedAt: nowIso, deletedAt: '' });
        dirtyGoals = true;
      } else {
        var prev = null;
        for (var ei = 0; ei < existing.length; ei++) {
          if (existing[ei] && existing[ei].id === g.id && rules.isAlive(existing[ei])) { prev = existing[ei]; break; }
        }
        if (prev) {
          var nt = rules.sanitizeText(g.text, 60);
          if (prev.text !== nt) { prev.text = nt; prev.updatedAt = nowIso; dirtyGoals = true; }
          seenIds[prev.id] = 1;
          ng.push(prev);
        } else {
          var fresh = { id: g.id || uid('g'), text: rules.sanitizeText(g.text, 60), done: false, updatedAt: nowIso, deletedAt: '' };
          seenIds[fresh.id] = 1;
          ng.push(fresh);
          dirtyGoals = true;
        }
      }
    }
    // FR-21 R4：删掉的子目标不物理移除，标记 deletedAt 后留在数组尾部（对外不可见）
    for (var ei2 = 0; ei2 < existing.length; ei2++) {
      var it = existing[ei2];
      if (!it || typeof it !== 'object') continue;
      if (!rules.isAlive(it)) { ng.push(it); continue; }
      if (!seenIds[it.id]) { rules.softDelete(it, nowIso); ng.push(it); dirtyGoals = true; }
    }
    if (dirtyGoals) dirty = true;
    skill.goals = ng;
    // 子目标可能被删掉或被换成新 id：清掉练习记录里指向已消失目标的 goalId，
    // 否则详情页"关联子目标"会显示成空白，也不知道空白是从哪来的。
    var aliveIds = {};
    for (var gj = 0; gj < ng.length; gj++) if (rules.isAlive(ng[gj])) aliveIds[ng[gj].id] = 1;
    for (var cj = 0; cj < (state.checkins || []).length; cj++) {
      var ck = state.checkins[cj];
      if (!ck || ck.skillId !== id) continue;
      if (ck.goalId && !aliveIds[ck.goalId]) ck.goalId = '';
    }
  }
  // FR-21 R3：只刷新被改记录的 updatedAt；没有任何字段变化就不动它
  if (dirty) skill.updatedAt = nowIso;
  var r = writeState(state);
  return r.error ? r : { data: decorateState(state), error: null };
}

function removeSkill(id) {
  var state = ensureState();
  var skill = findById(state.skills, id);
  if (!skill) return { data: null, error: 'NOT_FOUND_OR_FORBIDDEN' };
  var name = skill.name;
  var nowIso = rules.isoNow();
  // FR-21 R5：删除 = 软删除（打 deletedAt），对外效果与物理删除一致：
  // 列表/统计/派生全部过滤掉它；「删除技能」事件照旧保留（历史不可抹除）。
  rules.softDelete(skill, nowIso);
  var removedCheckins = 0;
  for (var ci = 0; ci < (state.checkins || []).length; ci++) {
    var ck = state.checkins[ci];
    if (ck && ck.skillId === id && rules.isAlive(ck)) { rules.softDelete(ck, nowIso); removedCheckins++; }
  }
  for (var pi = 0; pi < (state.plans || []).length; pi++) {
    var pl = state.plans[pi];
    if (pl && pl.skillId === id && rules.isAlive(pl)) rules.softDelete(pl, nowIso);
  }
  // 清理其他技能对该技能的依赖引用（前置被删，引用也要断，否则会永远 locked）
  // FR-26：记下被清掉引用的技能 id，恢复时能原样接回去
  var cutRefs = [];
  for (var j = 0; j < state.skills.length; j++) {
    var s = state.skills[j];
    if (!s || !rules.isAlive(s)) continue;
    var before = s.prereqIds || [];
    var after = before.filter(function (x) { return x !== id; });
    if (after.length !== before.length) { s.prereqIds = after; s.updatedAt = nowIso; cutRefs.push(s.id); }
  }
  skill.deletedPrereqRefs = cutRefs;
  pushEvent(state, id, 'remove', '删除技能「' + name + '」' + (removedCheckins ? '，同时清理 ' + removedCheckins + ' 条练习记录' : ''));
  var r = writeState(state);
  return r.error ? r : { data: decorateState(state), error: null };
}

// FR-26：恢复一次删除。同一批删除的级联记录以 deletedAt 时间戳为准（removeSkill 用同一个 nowIso）。
// 恢复后：技能回到列表、同批软删的练习与计划恢复、被断掉的前置引用接回去（目标已不在的技能跳过）。
function restoreSkill(skillId) {
  var state = ensureState();
  var target = null;
  for (var i = 0; i < state.skills.length; i++) {
    var s = state.skills[i];
    if (s && s.id === skillId && !rules.isAlive(s)) { target = s; break; }
  }
  if (!target) return { data: null, error: 'NOT_FOUND_OR_FORBIDDEN' };
  var batch = target.deletedAt;
  var nowIso = rules.isoNow();
  target.deletedAt = '';
  target.updatedAt = nowIso;
  var restoredCheckins = 0;
  for (var ci = 0; ci < (state.checkins || []).length; ci++) {
    var ck = state.checkins[ci];
    if (ck && ck.skillId === skillId && ck.deletedAt === batch) { ck.deletedAt = ''; ck.updatedAt = nowIso; restoredCheckins++; }
  }
  for (var pi = 0; pi < (state.plans || []).length; pi++) {
    var pl = state.plans[pi];
    if (pl && pl.skillId === skillId && pl.deletedAt === batch) { pl.deletedAt = ''; pl.updatedAt = nowIso; }
  }
  var refs = Array.isArray(target.deletedPrereqRefs) ? target.deletedPrereqRefs : [];
  for (var ri = 0; ri < refs.length; ri++) {
    var host = findById(state.skills, refs[ri]);
    if (!host) continue;
    var pre = host.prereqIds || [];
    if (pre.indexOf(skillId) < 0) { pre.push(skillId); host.prereqIds = pre; host.updatedAt = nowIso; }
  }
  target.deletedPrereqRefs = [];
  pushEvent(state, skillId, 'restore', '恢复技能「' + target.name + '」' + (restoredCheckins ? '，连带恢复 ' + restoredCheckins + ' 条练习记录' : ''));
  var r = writeState(state);
  return r.error ? r : { data: decorateState(state), error: null };
}

// FR-26：可恢复的已删除技能清单（回收站）。只读，不改状态。
function listDeletedSkills() {
  var state = ensureState();
  var out = [];
  var list = state.skills || [];
  for (var i = 0; i < list.length; i++) {
    var s = list[i];
    if (!s || rules.isAlive(s)) continue;
    out.push({
      id: s.id, name: s.name || '未命名技能',
      deletedAt: typeof s.deletedAt === 'string' ? s.deletedAt : '',
      deletedLabel: (typeof s.deletedAt === 'string' && s.deletedAt.length >= 10) ? s.deletedAt.slice(0, 10) : ''
    });
  }
  out.sort(function (a, b) { return a.deletedAt < b.deletedAt ? 1 : (a.deletedAt > b.deletedAt ? -1 : 0); });
  return { data: out, error: null };
}

function toggleGoal(skillId, goalId) {
  var state = ensureState();
  var skill = findById(state.skills, skillId);
  if (!skill) return { data: null, error: 'NOT_FOUND' };
  var g = findById(skill.goals, goalId);
  if (!g) return { data: null, error: 'NOT_FOUND' };
  // 已点亮：子目标冻结（证据快照不被改写）；未解锁：同样不允许动
  if (skill.status === 'done') return { data: decorateState(state), error: 'ALREADY_DONE' };
  if (rules.viewState(skill, state.skills) === 'locked') return { data: null, error: 'LOCKED' };
  g.done = !g.done;
  g.updatedAt = rules.isoNow();
  // 独立事件类型 goal：完成子目标 ≠ 练习打卡，时间线单独一类
  if (g.done) pushEvent(state, skillId, 'goal', '完成子目标：' + g.text);
  var r = writeState(state);
  return r.error ? r : { data: decorateState(state), error: null };
}

function completeSkill(skillId) {
  var state = ensureState();
  var skill = findById(state.skills, skillId);
  var guard = rules.guardTransition(skill, 'complete', state.skills);
  if (!guard.ok) return { data: decorateState(state), error: guard.code };
  var nowIso = rules.isoNow();
  skill.status = guard.to;
  skill.completedAt = todayStr();
  skill.updatedAt = nowIso;
  // 所有子目标一并标记完成，随后固化证据快照（FR-21：只动未软删的子目标）
  for (var i = 0; i < skill.goals.length; i++) {
    if (rules.isAlive(skill.goals[i])) { skill.goals[i].done = true; skill.goals[i].updatedAt = nowIso; }
  }
  skill.badge = rules.buildBadgeEvidence(skill, state.skills, todayStr());
  if (!Array.isArray(skill.badgeHistory)) skill.badgeHistory = [];
  skill.badgeHistory.push(skill.badge); // 每次点亮留一枚历史印章
  pushEvent(state, skillId, 'complete', '点亮徽章「' + skill.name + '」');
  var r = writeState(state);
  return r.error ? r : { data: decorateState(state), error: null };
}

function reopenSkill(skillId) {
  var state = ensureState();
  var skill = findById(state.skills, skillId);
  var guard = rules.guardTransition(skill, 'reopen', state.skills);
  if (!guard.ok) return { data: decorateState(state), error: guard.code };
  skill.status = guard.to;
  skill.completedAt = '';
  skill.updatedAt = rules.isoNow();
  // 历史印章保留：重开不抹掉过去的掌握记录。把这一枚收进 badgeHistory，
  // 徽章页据此显示「曾点亮」。再次点亮时 append 新印章，形成连续历史。
  if (skill.badge && typeof skill.badge === 'object') {
    if (!Array.isArray(skill.badgeHistory)) skill.badgeHistory = [];
    var dup = false;
    for (var h = 0; h < skill.badgeHistory.length; h++) {
      if (skill.badgeHistory[h] && skill.badgeHistory[h].litAt === skill.badge.litAt) { dup = true; break; }
    }
    if (!dup) skill.badgeHistory.push(skill.badge);
  }
  skill.badge = null; // 当前印章清空（当前状态不再是已点亮），但历史已留存
  pushEvent(state, skillId, 'reopen', '重新开启技能「' + skill.name + '」');
  var r = writeState(state);
  return r.error ? r : { data: decorateState(state), error: null };
}

// 练习记录：第二参数兼容旧调用（字符串当 note），也接受完整 payload。
// payload: { content, duration, note, goalId, date } —— content 是练了什么，note 是心得。
// FR-24：date 可选（补记昨天/前几天），缺省为今天；格式 YYYY-MM-DD 且不得晚于今天。
function checkin(skillId, payload) {
  var state = ensureState();
  var skill = findById(state.skills, skillId);
  // 技能必须存在：否则会写入孤儿打卡记录，污染统计与痕迹
  if (!skill) return { data: null, error: 'NOT_FOUND' };
  var p = (payload && typeof payload === 'object') ? payload : { note: payload };
  var content = rules.sanitizeText(p.content, 80);
  var note = rules.sanitizeText(p.note, 120);
  var duration = (typeof p.duration === 'number' && isFinite(p.duration) && p.duration >= 0) ? Math.round(p.duration) : 0;
  var goalId = typeof p.goalId === 'string' ? p.goalId : '';
  // goalId 必须属于该技能，否则是孤儿关联（FR-21：已软删的子目标不算）
  if (goalId && (!skill.goals || !findById(skill.goals, goalId))) goalId = '';
  // FR-24：日期校验 —— 缺省今天；非法格式或晚于今天一律拒绝（不静默改日期，避免"记到未来"）
  var date = typeof p.date === 'string' && p.date ? p.date : todayStr();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date > todayStr()) return { data: null, error: 'INVALID_PAYLOAD' };
  state.checkins.push({
    id: uid('ck'), skillId: skillId, date: date,
    content: content, note: note, duration: duration, goalId: goalId,
    updatedAt: rules.isoNow(), deletedAt: ''
  });
  var label = content || note || skill.name;
  pushEvent(state, skillId, 'checkin', '练习：' + rules.sanitizeText(label, 50));
  var r = writeState(state);
  return r.error ? r : { data: decorateState(state), error: null };
}

// FR-24：编辑一条练习记录（内容/时长/心得/关联子目标/日期）。
// 只刷新这条记录的 updatedAt，其他记录不动（与 FR-21 R3 同口径）。
function updateCheckin(checkinId, payload) {
  var state = ensureState();
  var ck = findById(state.checkins, checkinId);
  if (!ck) return { data: null, error: 'NOT_FOUND_OR_FORBIDDEN' };
  var p = payload || {};
  var skill = findById(state.skills, ck.skillId);
  var content = p.content !== undefined ? rules.sanitizeText(p.content, 80) : (ck.content || '');
  var note = p.note !== undefined ? rules.sanitizeText(p.note, 120) : (ck.note || '');
  // 内容与心得不能同时为空：否则列表里只剩一条"完成一次练习"的空壳
  if (!content && !note) return { data: null, error: 'INVALID_PAYLOAD' };
  if (p.date !== undefined) {
    var date = typeof p.date === 'string' ? p.date : '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date > todayStr()) return { data: null, error: 'INVALID_PAYLOAD' };
    ck.date = date;
  }
  if (p.goalId !== undefined) {
    var goalId = typeof p.goalId === 'string' ? p.goalId : '';
    if (goalId && (!skill || !skill.goals || !findById(skill.goals, goalId))) goalId = '';
    ck.goalId = goalId;
  }
  if (p.duration !== undefined) {
    var d = (typeof p.duration === 'number' && isFinite(p.duration) && p.duration >= 0) ? Math.round(p.duration) : 0;
    ck.duration = d;
  }
  ck.content = content;
  ck.note = note;
  rules.touch(ck, rules.isoNow());
  var r = writeState(state);
  return r.error ? r : { data: decorateState(state), error: null };
}

// FR-25：删除一条练习记录（软删）。痕迹、汇总、常用派生都会因为过滤而同步变化。
function removeCheckin(checkinId) {
  var state = ensureState();
  var ck = findById(state.checkins, checkinId);
  if (!ck) return { data: null, error: 'NOT_FOUND_OR_FORBIDDEN' };
  var label = ck.content || ck.note || '一次练习';
  rules.softDelete(ck, rules.isoNow());
  pushEvent(state, ck.skillId, 'remove', '删除练习记录：' + rules.sanitizeText(label, 50));
  var r = writeState(state);
  return r.error ? r : { data: decorateState(state), error: null };
}

function addPlan(payload) {
  var state = ensureState();
  if (!payload || typeof payload !== 'object') return { data: null, error: 'INVALID_PAYLOAD' };
  var title = rules.sanitizeText(payload.title, 40);
  if (!title) return { data: null, error: 'INVALID_PAYLOAD' };
  // 关联技能可留空（通用计划），但不能指向不存在的技能
  var skillId = payload.skillId || '';
  if (skillId && !findById(state.skills, skillId)) return { data: null, error: 'INVALID_PREREQ' };
  state.plans.push({
    id: uid('pl'), skillId: skillId, title: title,
    date: payload.date || todayStr(), done: false,
    updatedAt: rules.isoNow(), deletedAt: ''
  });
  pushEvent(state, skillId, 'plan', '制定计划：' + title);
  var r = writeState(state);
  return r.error ? r : { data: decorateState(state), error: null };
}

function togglePlan(planId) {
  var state = ensureState();
  var p = findById(state.plans, planId);
  if (!p) return { data: null, error: 'NOT_FOUND_OR_FORBIDDEN' };
  p.done = !p.done;
  p.updatedAt = rules.isoNow();
  // 完成计划也要留痕：原来只有「制定计划」进流水，做完的那一下没有记录，
  // 时间线上就变成"排了很多事但从没做成过一件"。
  if (p.done) pushEvent(state, p.skillId, 'plan', '完成计划：' + p.title);
  var r = writeState(state);
  return r.error ? r : { data: decorateState(state), error: null };
}

// 延期：把计划顺延 N 天（默认 1 天）。蓝图 4.2 要求「支持修改、延期和取消」，
// 原来只能删——今天做不完就只剩"删掉"一条路，那等于逼用户丢掉自己的安排。
// 已经过期的计划从"今天"起算，而不是从它原本的日期起算：
// 昨天没做的顺延一次应该落在明天，不是落回昨天。
function delayPlan(planId, days) {
  var state = ensureState();
  var p = findById(state.plans, planId);
  if (!p) return { data: null, error: 'NOT_FOUND_OR_FORBIDDEN' };
  var n = (typeof days === 'number' && isFinite(days) && days > 0) ? Math.round(days) : 1;
  var today = todayStr();
  var from = (typeof p.date === 'string' && p.date > today) ? p.date : today;
  p.date = addDays(from, n);
  // 顺延意味着它还是待办：原来勾了完成又后悔，顺延后应该是未完成
  p.done = false;
  p.updatedAt = rules.isoNow();
  pushEvent(state, p.skillId, 'plan', '顺延计划：' + p.title + '（到 ' + p.date + '）');
  var r = writeState(state);
  return r.error ? r : { data: decorateState(state), error: null };
}

// 编辑计划：蓝图 4.2 要求「支持修改、延期和取消」，原来只有新增/顺延/删除，
// 写错日期或改主意只能删了重建（流水会多出一条"制定计划"，历史也不好看了）。
// 规则与 addPlan 同一套：标题必填且限长、关联技能必须存在或为空（通用）、
// 日期必须是 YYYY-MM-DD；编辑不产生新的"制定计划"流水，也不动 done 状态。
function updatePlan(planId, payload) {
  var state = ensureState();
  var p = findById(state.plans, planId);
  if (!p) return { data: null, error: 'NOT_FOUND_OR_FORBIDDEN' };
  if (!payload || typeof payload !== 'object') return { data: null, error: 'INVALID_PAYLOAD' };
  if (payload.title !== undefined) {
    var title = rules.sanitizeText(payload.title, 40);
    if (!title) return { data: null, error: 'INVALID_PAYLOAD' };
    p.title = title;
  }
  if (payload.skillId !== undefined) {
    var skillId = payload.skillId || '';
    if (skillId && !findById(state.skills, skillId)) return { data: null, error: 'INVALID_PREREQ' };
    p.skillId = skillId;
  }
  if (payload.date !== undefined) {
    var date = rules.sanitizeText(payload.date, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { data: null, error: 'INVALID_PAYLOAD' };
    p.date = date;
  }
  p.updatedAt = rules.isoNow();
  var r = writeState(state);
  return r.error ? r : { data: decorateState(state), error: null };
}

function removePlan(planId) {
  var state = ensureState();
  var p = findById(state.plans, planId);
  if (!p) return { data: null, error: 'NOT_FOUND_OR_FORBIDDEN' };
  // FR-21 R5：计划删除同样是软删除
  rules.softDelete(p, rules.isoNow());
  var r = writeState(state);
  return r.error ? r : { data: decorateState(state), error: null };
}

// FR-23：导出载荷带壳 —— 自描述（何时导出、什么格式、什么 schema、数据本体）。
// 只读：不增 rev、不增 exportCount（后者仍由 recordExport 在复制成功后计）。
var BACKUP_FORMAT = 'skill-atlas-backup';
function exportData() {
  var state = ensureState();
  var payload = {
    format: BACKUP_FORMAT,
    exportedAt: rules.isoNow(),
    schemaVersion: state.schemaVersion || SCHEMA_VERSION,
    data: state
  };
  return { data: JSON.stringify(payload, null, 2), error: null };
}

// 记一次导出备份（M3「备份意识」指标的计数来源）。
// 不由 exportData 自增：导出函数必须保持只读——round-trip 校验、测试与"看一眼备份内容"
// 都会调它，给读取加副作用会让"导一次就 +1"变成假数据。只有用户真的把备份复制出去才记。
function recordExport() {
  var state = ensureState();
  state.exportCount = (typeof state.exportCount === 'number' && isFinite(state.exportCount) ? state.exportCount : 0) + 1;
  var r = writeState(state);
  return r.error ? r : { data: state.exportCount, error: null };
}

// FR-27：导入前差异预览（只读，不改状态）。
// 返回：备份自身概况（导出时间、格式、技能/记录/计划数量） + 当前本机同口径数量 + 是否会覆盖。
function previewImport(jsonStr) {
  var parsed;
  try { parsed = JSON.parse(jsonStr); } catch (e) { return { data: null, error: 'INVALID_JSON' }; }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return { data: null, error: 'INVALID_FORMAT' };
  var stateObj = parsed;
  var exportedAt = '';
  var isWrapped = false;
  if (parsed.format === BACKUP_FORMAT || (parsed.data && typeof parsed.data === 'object' && !Array.isArray(parsed.data))) {
    if (!parsed.data || typeof parsed.data !== 'object' || Array.isArray(parsed.data) || !Array.isArray(parsed.data.skills)) {
      return { data: null, error: 'INVALID_FORMAT' };
    }
    stateObj = parsed.data;
    isWrapped = true;
    exportedAt = typeof parsed.exportedAt === 'string' ? parsed.exportedAt : '';
  } else if (!Array.isArray(parsed.skills)) {
    return { data: null, error: 'INVALID_FORMAT' };
  }
  var migrated = rules.migrateState(stateObj);
  var st = migrated.state;
  var backup = {
    skills: rules.aliveList(st.skills).length,
    checkins: rules.aliveList(st.checkins).length,
    plans: rules.aliveList(st.plans).length
  };
  var cur = ensureState();
  var current = {
    skills: rules.aliveList(cur.skills).length,
    checkins: rules.aliveList(cur.checkins).length,
    plans: rules.aliveList(cur.plans).length
  };
  return {
    data: {
      exportedAt: exportedAt,
      exportedDate: exportedAt.length >= 10 ? exportedAt.slice(0, 10) : '',
      isWrapped: isWrapped,
      backup: backup,
      current: current,
      willOverwrite: current.skills > 0 || current.checkins > 0 || current.plans > 0
    },
    error: null
  };
}

// FR-23：导入双格式兼容 —— 带壳载荷（{format, exportedAt, schemaVersion, data}）与旧版裸 state 都能导。
// 带壳时取 data 作为状态，exportedAt/format 丢弃不写入 state（否则 round-trip 逐字段断言会破）。
function importData(jsonStr) {
  var parsed;
  try { parsed = JSON.parse(jsonStr); } catch (e) { return { data: null, error: 'INVALID_JSON' }; }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return { data: null, error: 'INVALID_FORMAT' };
  var stateObj = parsed;
  if (parsed.format === BACKUP_FORMAT || (parsed.data && typeof parsed.data === 'object' && !Array.isArray(parsed.data))) {
    // 带壳载荷：必须有 data 对象且 data.skills 为数组
    if (!parsed.data || typeof parsed.data !== 'object' || Array.isArray(parsed.data) || !Array.isArray(parsed.data.skills)) {
      return { data: null, error: 'INVALID_FORMAT' };
    }
    stateObj = parsed.data;
  } else if (!Array.isArray(parsed.skills)) {
    return { data: null, error: 'INVALID_FORMAT' };
  }
  // 导入后统一走 schema 迁移，旧版本备份也能读入
  var migrated = rules.migrateState(stateObj);
  var prev = ensureState() || {};
  // FR-22 R6：导入不倒退 —— rev 取「导入前 rev 与备份 rev 的较大值」再 +1（writeState 里 +1）
  var curRev = (typeof prev.rev === 'number' && isFinite(prev.rev) && prev.rev >= 0) ? Math.floor(prev.rev) : 0;
  var inRev = (typeof migrated.state.rev === 'number' && isFinite(migrated.state.rev) && migrated.state.rev >= 0) ? Math.floor(migrated.state.rev) : 0;
  migrated.state.rev = Math.max(curRev, inRev);
  // 设备标识是「这台设备是谁」，不是内容：导入后保留本机 deviceId
  if (typeof prev.deviceId === 'string' && prev.deviceId) migrated.state.deviceId = prev.deviceId;
  var r = writeState(migrated.state);
  return r.error ? r : { data: decorateState(migrated.state), error: null };
}

function resetToSeed() {
  var state = buildSeed();
  // 恢复示例只换内容，不该把用户的主题偏好一起冲掉
  var prev = ensureState() || {};
  state.theme = require('./theme.js').normalize(prev.theme);
  // 「恢复示例」不是第一次打开：别让用户刚清完数据又被引导教一遍
  state.onboarded = prev.onboarded !== false;
  // 导出次数是用户行为记录，不是内容：恢复示例不该把"我记得备份过几次"抹掉
  state.exportCount = (typeof prev.exportCount === 'number' && prev.exportCount > 0) ? prev.exportCount : 0;
  // FR-22 R5（已拍板）：不清 deviceId、rev 不清零；resetToSeed 按一次成功写入计（writeState 里 +1）
  state.deviceId = (typeof prev.deviceId === 'string' && prev.deviceId) ? prev.deviceId : rules.genDeviceId();
  state.rev = (typeof prev.rev === 'number' && isFinite(prev.rev) && prev.rev >= 0) ? Math.floor(prev.rev) : 0;
  var r = writeState(state);
  return r.error ? r : { data: decorateState(state), error: null };
}

function clearAll() {
  var prev = ensureState() || {};
  var state = {
    schemaVersion: SCHEMA_VERSION, profile: { name: '学习者', title: '持续精进，每天进步一点点' },
    skills: [], events: [], checkins: [], plans: [], createdAt: todayStr(),
    // 清空是清内容，不是清偏好：主题留着，否则用户会以为"清空把我设置也搞没了"
    theme: require('./theme.js').normalize(prev.theme),
    // 清空也不是第一次打开：用户已经知道这个产品怎么用了
    onboarded: prev.onboarded !== false,
    // 导出次数同样是行为记录，不随内容清空——否则 M3 指标会被一次误清归零
    exportCount: (typeof prev.exportCount === 'number' && prev.exportCount > 0) ? prev.exportCount : 0,
    // FR-22 R5（已拍板）：清空不清 deviceId，rev 不清零；clearAll 按一次成功写入计（writeState 里 +1）
    deviceId: (typeof prev.deviceId === 'string' && prev.deviceId) ? prev.deviceId : rules.genDeviceId(),
    rev: (typeof prev.rev === 'number' && isFinite(prev.rev) && prev.rev >= 0) ? Math.floor(prev.rev) : 0
  };
  var r = writeState(state);
  return r.error ? r : { data: decorateState(state), error: null };
}

// 查询点亮依据。
// 已点亮的技能查当前快照；重开过的技能查最后一枚历史印章——
// 否则"曾落印"的印章点进去是一片空白，那等于把历史记录成了一句标语。
// 返回 { data, index, total }：index/total 让页面能说"这是第 2 次落印，共 2 次"。
function getBadgeEvidence(skillId) {
  var state = ensureState();
  var skill = findById(state.skills, skillId);
  if (!skill) return { data: null, error: 'NOT_FOUND' };
  var history = Array.isArray(skill.badgeHistory) ? skill.badgeHistory : [];
  if (skill.status === 'done' && skill.badge) {
    return { data: skill.badge, index: history.length, total: history.length, error: null };
  }
  if (history.length) {
    return { data: history[history.length - 1], index: history.length, total: history.length, error: null };
  }
  return { data: null, error: 'NO_EVIDENCE' };
}

// 历次落印列表：供详情页在重开后回看"一共点亮过几次"。
// 新到旧排，页面直接渲染，不用自己倒序。
function getBadgeHistory(skillId) {
  var state = ensureState();
  var skill = findById(state.skills, skillId);
  if (!skill) return { data: [], error: 'NOT_FOUND' };
  var history = Array.isArray(skill.badgeHistory) ? skill.badgeHistory.slice() : [];
  history.reverse();
  return { data: history, error: null };
}

// 首次引导：只在新装（无任何数据）时跑一次。
// 三页讲清「这是干什么的 / 一条技能怎么长 / 数据只在本机」，
// 不用插图讲情怀——三步之后直接落到「建第一项技能」。
function isOnboarded() {
  var state = ensureState();
  return state.onboarded !== false;
}

function setOnboarded(v) {
  var state = ensureState();
  state.onboarded = v !== false;
  var r = writeState(state);
  return r.error ? r : { data: state.onboarded, error: null };
}

// ══ V2.0 增量（FR-29~35）：全部为 schema v4 可选字段，不改既有 id/统计口径 ══

// FR-32：收起上手进度条（只改展示开关，进度仍从现有状态派生，不清零）
function setQuestSkipped(v) {
  var state = ensureState();
  if (!state.profile || typeof state.profile !== 'object') state.profile = {};
  state.profile.questSkipped = v !== false;
  var r = writeState(state);
  return r.error ? r : { data: state.profile.questSkipped, error: null };
}

// FR-31/Q2：试练单独存放在 state.trials，绝不写进 checkins——
// 这样统计、49 格痕迹、时间线、练习记录全部零污染；加入图谱后调用 convertTrial 转正。
function addTrial(payload) {
  var state = ensureState();
  var p = (payload && typeof payload === 'object') ? payload : {};
  var commonId = rules.sanitizeText(p.commonId || '', 40);
  if (!commonId || !commonSkillById(commonId)) return { data: null, error: 'INVALID_PAYLOAD' };
  var date = typeof p.date === 'string' && p.date ? p.date : todayStr();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date > todayStr()) return { data: null, error: 'INVALID_PAYLOAD' };
  var duration = (typeof p.duration === 'number' && isFinite(p.duration) && p.duration >= 0) ? Math.round(p.duration) : 0;
  if (!Array.isArray(state.trials)) state.trials = [];
  var trial = {
    id: uid('tr'), commonId: commonId, date: date,
    content: rules.sanitizeText(p.content || '', 80), duration: duration,
    createdAt: rules.isoNow(), deletedAt: ''
  };
  state.trials.push(trial);
  var r = writeState(state);
  return r.error ? r : { data: trial, error: null };
}

function getTrials() {
  var state = ensureState();
  return { data: rules.aliveList(state.trials), error: null };
}

// 试练转正：把这一笔转为正式练习记录（写入 checkins 与流水），并移除对应试练条目。
function convertTrial(trialId, skillId) {
  var state = ensureState();
  var trial = findById(state.trials || [], trialId);
  if (!trial) return { data: null, error: 'NOT_FOUND' };
  var r = checkin(skillId, { content: trial.content, duration: trial.duration, date: trial.date });
  if (r.error) return r;
  state = ensureState();
  var t = findById(state.trials || [], trialId);
  if (t) t.deletedAt = rules.isoNow();
  var w = writeState(state);
  return w.error ? w : { data: decorateState(state), error: null };
}

// Q3：成长卡片与技能配方——仅本地生成纯文本，由用户自行复制发送，不含心得与隐私字段
function buildGrowthCard() {
  var state = ensureState();
  var stats = computeStats(state);
  var skills = rules.aliveList(state.skills);
  var lit = [];
  for (var i = 0; i < skills.length; i++) if (skills[i].status === 'done') lit.push(skills[i].name);
  var lines = [
    '【技能图谱 · 成长卡片】',
    '已点亮 ' + stats.doneSkills + '/' + stats.totalSkills + ' 项技能',
    '累计练习 ' + stats.totalCheckins + ' 次 · 连续 ' + stats.streak + ' 天',
    '点亮：' + (lit.length ? lit.join('、') : '还没有点亮的技能')
  ];
  return { data: lines.join('\n'), error: null };
}

function buildRecipe(skillId) {
  var state = ensureState();
  var skill = findById(state.skills, skillId);
  if (!skill) return { data: null, error: 'NOT_FOUND' };
  var dom = findDomain(skill.domain);
  var lines = ['【技能配方】' + skill.name, '领域：' + (dom ? dom.name : '其他') + ' · ' + (skill.levelGoal || '入门')];
  if (skill.goal) lines.push('目标：' + skill.goal);
  var gs = rules.aliveList(skill.goals);
  for (var i = 0; i < gs.length; i++) lines.push((i + 1) + '. ' + gs[i].text);
  if (skill.prereqIds && skill.prereqIds.length) {
    var pre = [];
    for (var j = 0; j < skill.prereqIds.length; j++) {
      var p = findById(state.skills, skill.prereqIds[j]);
      if (p) pre.push(p.name);
    }
    if (pre.length) lines.push('前置：' + pre.join('、'));
  }
  return { data: lines.join('\n'), error: null };
}

// 容量测量：对照微信单 key 1MB / 总 10MB 上限，接近阈值时预警
function getStorageInfo() {
  var state = ensureState();
  return { data: rules.measureStorage(state), error: null };
}

module.exports = {
  STORAGE_KEY: STORAGE_KEY,
  DOMAINS: DOMAINS,
  GROUPS: GROUPS,
  COMMON_SKILLS: COMMON_SKILLS,
  commonSkillById: commonSkillById,
  LEVELS: LEVELS,
  ACHIEVEMENTS: ACHIEVEMENTS,
  CONCEPTS: concepts.CONCEPTS,
  ACH_CATEGORIES: concepts.ACH_CATEGORIES,
  init: init,
  getState: getState,
  SCHEMA_VERSION: SCHEMA_VERSION,
  getBadgeEvidence: getBadgeEvidence,
  getBadgeHistory: getBadgeHistory,
  getStorageInfo: getStorageInfo,
  updateProfile: updateProfile,
  addSkill: addSkill,
  updateSkill: updateSkill,
  removeSkill: removeSkill,
  restoreSkill: restoreSkill,
  listDeletedSkills: listDeletedSkills,
  toggleGoal: toggleGoal,
  completeSkill: completeSkill,
  reopenSkill: reopenSkill,
  checkin: checkin,
  updateCheckin: updateCheckin,
  removeCheckin: removeCheckin,
  addPlan: addPlan,
  togglePlan: togglePlan,
  delayPlan: delayPlan,
  updatePlan: updatePlan,
  removePlan: removePlan,
  exportData: exportData,
  recordExport: recordExport,
  previewImport: previewImport,
  importData: importData,
  resetToSeed: resetToSeed,
  clearAll: clearAll,
  setTheme: setTheme,
  hasMirror: hasMirror,
  isOnboarded: isOnboarded,
  setOnboarded: setOnboarded,
  setQuestSkipped: setQuestSkipped,
  addTrial: addTrial,
  getTrials: getTrials,
  convertTrial: convertTrial,
  buildGrowthCard: buildGrowthCard,
  buildRecipe: buildRecipe,
  todayStr: todayStr,
  formatDate: formatDate,
  addDays: addDays
};
