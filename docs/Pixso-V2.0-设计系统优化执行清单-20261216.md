# Pixso V2.0 设计系统优化执行清单

| 项 | 值 |
|---|---|
| 文档版本 | v1.0（2026-12-16） |
| 性质 | 设计系统治理执行清单（**只出方案，不改代码**，不改 Schema v3 与业务数据） |
| 产品决策依据 | 《技能图谱小程序-PRD-V1.0.md》（已评审通过，V1.0） |
| 验收底账 | 《文档/01-需求文档-PRD.md》（旧版 PRD，保留作 47 条功能明细底账） |
| 设计真源 | 《设计系统规范.md》V1.0 |
| 冲突台账 | 《设计稿与代码差异清单.md》 |
| 代码真源 | `apps/miniprogram/app.wxss` + `pages/*/*.wxss` + `utils/store.js` |
| 卡点说明 | Pixso MCP 写入未生效（见《Pixso-MCP写入尝试记录-20261216.md》）；本清单所有步骤按「人工在 Pixso 执行」编写，MCP 恢复后可批量跑 |

**本轮约束（逐条遵守）**：不新增页面和业务功能；不重新生成已有的 11 个器具图标与 15 个 TabBar 图标；不修改 Schema v3 与核心数据规则；不改动 9 个 domain、8 个 group、4 种练法、4 种印类别。

---

## 一、第一步：核对结论（实测当前仓库）

### 1.1 基线数字

| 项 | 用户确认 | 本机实测 | 结论 |
|---|---|---|---|
| `npm run verify` 静态检查 | 1427 项 | **1429 项，0 问题** | 以实测 1429 为准；1427 应为另一版本或不同运行状态 |
| 单测套数 / 断言 | 19 套 / 910 项 | **19 套 / 910 项** | 一致 |
| 页面 | 9 个 | 9 个（`app.json.pages`） | 一致 |
| 自定义组件目录 | 无 | `apps/miniprogram/components` 不存在 | 一致 |
| 器具素材 | 11 PNG + 11 SVG | `assets/motifs/*.png` 11、`_svg/` 11 | 一致 |
| TabBar 素材 | 15 PNG + 15 SVG | `assets/tabbar/*.png` 15、`_svg/` 15 | 一致 |
| 多端占位 | 仅 README | `apps/web`、`apps/mobile`、`packages/core` 各 1 个 README | 一致 |
| Git | — | `05fc143`，`main` 与 `origin/main` 同步，工作区干净 | — |

### 1.2 页面与公共样式实况

- 页面清单：`index`、`plan`、`badges`、`timeline`、`profile`、`catalog`、`practice`、`skill-form`、`skill-detail`。
- `app.wxss` 公共类（33 个）：`.page` `.sheet` `.colophon` `.sheet-head/-kicker/-tag/-note` `.section-note` `.empty-card/-title/-desc/-hint/-seed` `.bottom-space` `.pressed/-soft` `.chip-row/.chip/-active` `.seg-bar/-tab/-tab-on/-count` `.card` `.state-chip/.state-done/.state-active/.state-locked` `.mask` `.sheet-panel/-grip/-title/-sub/-actions/-btn` `.field*` `.pick-val-wrap`。
- 公共类在页面中的使用范围（实测 grep）：
  - `.state-chip`：3 页（index / catalog / skill-detail）
  - `.sheet` 系列：7 页（index / plan / badges / timeline / profile / practice / skill-detail）
  - `.chip-row`：4 页（index / catalog / practice / timeline）
  - `.seg-bar`：3 页（index / catalog / badges）
  - `.seal-mark`：仅 badges
  - `.trace-*`：2 页（index / skill-detail）
  - `.empty-card`：4 页（index / catalog / practice / timeline）
  - `.empty-seed`：3 页（index / catalog / timeline）
  - `.sheet-panel` 弹层：6 页共 **9 处**

### 1.3 核对中发现的 4 处「文档 / 代码不一致」（需在设计阶段一并收口）

| # | 问题 | 实测证据 | 处置建议 |
|---|---|---|---|
| A | **`.sheet` 左侧 8rpx 竖条没有几何定义，实际不渲染** | `app.wxss` 注释写「左侧 8rpx 竖条由各页指定颜色」，但只有 `.plate::before`（index）有 `content/position/width` 几何；`app.wxss` 无 `.sheet::before` 几何，5 个页面只写了 `background`。实测截图：徽章页、计划页、我的页顶部卡片**无竖条**；图谱页标本卡有（`.plate::before`）。 | 属代码侧遗漏，**不在本轮改**。Pixso 先建「无竖条」为 Sheet 主变体（与现状一致），另建「语义色竖条」变体作为待补项（见 2.3 T-06） |
| B | **成就印印文：规范与代码不一致** | 规范 4.4 写 `初 伍 拾 全 恒 久 专 谋`；代码 `glyphOf(名称首字)` 实算为 **`初 小 技 全 七 持 目 谋`**（`badges.js` → `atlas-view.sealGlyphs`） | 以代码为准（印文是运行时按名称首字算，不可硬编码）；规范 4.4 表格需改；Pixso 成就印组件只放「印面字」文本层，不写死字 |
| C | **卡片圆角代码内部不一致** | 规范 3 说「卡片圆角 12rpx 统一，不放宽」；`.sheet` 是 12rpx，但 `app.wxss` `.card` 是 **16rpx**（仅详情页的目标/痕迹/子目标等卡片使用） | 设计组件以 12rpx 为准；`.card` 的 16rpx 列为代码待修项（不改本轮） |
| D | **设计稿弹层数量已过时** | 差异清单 D-11 写「5 个弹层有码无稿」；当前实测 **9 处**（`skill-detail` 3、`profile` 2、`badges` 1、`index` 1、`plan` 1、`practice` 1） | 本清单按 9 个弹层出画板，差异清单 D-11 需更新 |

> 另：首次引导「3 张插画」在资产登记表列为待补，但规范 4.16 明确「**不用插图讲情怀**，这一屏要说清规则」——两者矛盾，见 4.3 裁决建议。

### 1.4 四个正交概念（设计不得改）

来自 `utils/concepts.js`（单一真源）：领域 **9**（`domain`，数据属性）/ 分组 **8**（`group`，展示维度）/ 练法 **4**（模板 id，与领域正交）/ 印类别 **4**（成就印 `category`，与稀有度 `tier` 正交）。
UI 纪律：目录页写「全部分组」不写「全部领域」；「我的」页写「分组分布」；成就印详情写「黄金 · 坚持类」；指标 `domainLitCount` 中文仍是「点亮领域数」（9 领域语义，**例外**）。

---

## 二、第二步：三类清单（变量 / 组件 / 图层调整）

### 2.1 变量清单（Pixso Variables，建议 1 个 Collection「墨与纸」+ 分组）

> 命名约定：`color/<组>/<名>`。主题色用 **1 组 2 值**（Via mode 或两套变量），其余单值。
> 现状：Pixso 文件 `0 variables / 0 components`（2026-12-16 盘点确认）。

#### A. 基础色（9）

| 变量名 | 值 | 对应 class | 使用处 |
|---|---|---|---|
| `color/base/paper` | `#FCFAF5` | `.sheet` `.sheet-panel` `.chip` | 卡片、弹层、tabBar 底 |
| `color/base/ground` | `#F4F1E9` | `page` | 页面底 / 导航栏 |
| `color/base/inset` | `#F7F4EC` | `.field-box` `.seal-mark` | 输入框、未落印 |
| `color/base/ink` | `#26241F` | `page` | 主文字 |
| `color/base/ink-2` | `#3D3A33` | `.notice-text` `.onboard-text` | 次主文字 |
| `color/base/ink-3` | `#5F594D` | `.chip` `.sheet-note` | 正文灰 |
| `color/base/ink-4` | `#6B6558` | `.sheet-kicker` `.sheet-tag` | 标签 / 眉标 |
| `color/base/line` | `#DCD5C4` | `.sheet` `.chip` | 主分隔线、描边 |
| `color/base/line-2` | `#EAE5D9` | `.dist` 等 | 次分隔线 |

#### B. 主题色（4 令牌 × 2 主题）

| 变量名 | 朱砂（ink，默认） | 靛青（indigo） | 代码 |
|---|---|---|---|
| `color/accent` | `#9E3D2F` | `#2F5A7A` | `var(--accent)` |
| `color/accent/deep` | `#7A2C22` | `#22455E` | `var(--accent-deep)` |
| `color/accent/tint` | `#F0DFD9` | `#DCE7EE` | `var(--accent-tint)` |
| `color/accent/line` | `#C9A99E` | `#A8BECD` | `var(--accent-line)` |

#### C. 状态色（3 态 × 3 槽位）

| 变量名 | 值 | 用途 |
|---|---|---|
| `color/state/active-bg` | `#E6ECD9` | 学习中底（**裁决 D-1 取代码值**） |
| `color/state/active-fg` | `#4A5D3A` | 学习中字 / 方块 |
| `color/state/active-line` | `#AFBE9D` | 学习中描边 |
| `color/state/locked-bg` | `#EAE5D9` | 未解锁底（**裁决 D-4**，唯一值） |
| `color/state/locked-fg` | `#4A463D` | 未解锁字 |
| `color/state/locked-line` | `#DCD5C4` | 未解锁描边 |
| （已点亮） | 复用 `color/accent/tint` / `accent/deep` / `accent/line` | 不另设变量 |

#### D. 辅助与事件语义色

| 变量名 | 值 | 用途 |
|---|---|---|
| `color/aux/moss` | `#5E7357` | 苔绿（打卡 / 完成） |
| `color/aux/slate` | `#52697A` | 石板蓝（信息类 / 创建） |
| `color/aux/ochre` | `#8A743D` | 芥黄（成就 / 计划） |
| `color/event/goal` | `#4A5D3A` | 完成子目标字（深苔绿） |
| `color/event/muted` | `#5F594D` | 重启字 |
| `color/event/slate-fg` | `#3E5666` | 创建字 |
| `color/event/slate-line` | `#A9BAC6` | 创建描边 |
| `color/event/ochre-fg` | `#6E5C2E` | 计划字 |
| `color/event/ochre-line` | `#C0AF86` | 计划描边 |

#### E. 领域色（9，不可增删改名）

`color/domain/frontend #52697A`、`backend #6B6252`、`design #9C6249`、`language #5E7357`、`softskill #8A743D`、`life #A0522D`、`sports #3F6E6B`、`art #8A5A6B`、`other #7B7669`。

#### F. 分组色（8）

`color/group/dev #52697A`、`design #9C6249`、`language #5E7357`、`softskill #8A743D`、`life #A0522D`、`sports #3F6E6B`、`art #8A5A6B`、`other #7B7669`。
（与领域色 6 个同名同值，建议在 Pixso 用 **alias** 指向领域色，避免两份真源。）

#### G. 组件细节色（易漏，逐条列）

| 变量名 | 值 | 来源 |
|---|---|---|
| `color/field/line` | `#E2DCCB` | `.field-box` 描边 |
| `color/field/placeholder` | `#857C6C` | `.field-ph` `.field-count` |
| `color/btn/ghost-bg` | `#F2EEE3` | `.sheet-btn.ghost` |
| `color/btn/danger-bg` | `#F7E4DE` | `.sheet-btn.danger` |
| `color/btn/danger-fg` | `#8E2F22` | `.sheet-btn.danger` |
| `color/btn/danger-line` | `#E0C3B9` | `.sheet-btn.danger` |
| `color/btn/disabled-bg` | `#EAE5D9` | `.sheet-btn.disabled` |
| `color/btn/disabled-fg` | `#7C7260` | `.sheet-btn.disabled` |
| `color/trace/off-bg` | `#F0EBDE` | 未练痕格（**裁决 D-3**） |
| `color/trace/off-line` | `#E4DED0` | 未练痕格描边（**裁决 D-3**） |
| `color/tabs/neutral` | `#8C8474` | tabBar 未选中（`theme.js.NEUTRAL`） |
| `color/empty/fg-muted` | `#A69E8E` | 空分组名 / 序号 |
| `color/dist/bar-bg` | `#EFEADC` | 分组分布底条 |
| `color/seal/inner` | `#FCFAF5`（内框 4rpx）+ `rgba(0,0,0,.18)`（6rpx） | 印章做旧 |
| `color/mask` | `rgba(38,36,31,.46)` | 弹层遮罩 |

#### H. 字阶、圆角、间距（Text / Radius / Space）

| 组 | 建议值 | 代码实测 |
|---|---|---|
| **字号** | `11`(=22rpx 基准) / 23 / 24 / 26 / 27 / 28 / 29 / 30 / 32 / 38 / 44 / 46 / 50 / 52 / 56 / 58 / 84 rpx | 实测 22/23/24/26/27/28/29/30/32/38/44/46/50/52/56/58/84，**有 4 种未入规范刻度**（23/29/46/50/56/58/84）→ 规范刻度表需补 |
| **大数字** | `ui/num/head 50`（图谱）`ui/num/trace 52`（痕迹计数）`ui/num/ledger 52`（台账）`ui/num/pr 56`（练习汇总）`ui/num/hs 58`（我的主指标）`ui/num/seal 84`（印谱百分比） | index:50 / plan:52 / practice:56 / profile:58 / badges:84；**规范写「44–52」已过时** |
| **圆角** | `radius/sheet 12`、`radius/field 10`、`radius/btn 10`、`radius/chip 8`、`radius/seal 8`、`radius/state 6`、`radius/mark 6`、`radius/panel-top 20`、`radius/card 16`（待裁决 C） | 见 1.3-C |
| **描边** | `stroke/block 2`、`stroke/hairline 1`、`stroke/field 2`、`stroke/seal 2`、`stroke/trace 1` | — |
| **间距** | `space/page 24`、`space/sheet 24 26 22`、`space/card 32`、`space/bottom 130` | app.wxss |

**变量总数**：颜色 9+4×2+6+9+9+8+15 ≈ **68 个**；字阶 17；圆角 9；描边 5；间距 4。

---

### 2.2 组件清单（Pixso Components / Variants，共 17 类）

| # | 组件 | 变体 | 尺寸（rpx） | 代码来源 | 使用页 | 验收标准 |
|---|---|---|---|---|---|---|
| C-01 | **BottomTabBar** | 5 图标 × 选中/未选中；选中色再分 ink/indigo | 图标 22×22pt（PNG 81×81） | `app.json.tabBar` + `assets/tabbar/` | 5 个 tab 页 | 5 个 tab 页画板**引用同一组件**，不是 5 份拷贝；未选中 `#8C8474`、选中 accent；共 10 个图形 + 2 主题 |
| C-02 | **Sheet 卡片** | 默认 / 带 8rpx 竖条（P2）/ 版权页 colophon | 圆角 12，描边 2，内距 24·26·22 | `app.wxss .sheet/.colophon` | 7 页 | 描边 `#DCD5C4`/2、圆角 12、纸底；眉标 22rpx 字距 6、说明 24rpx；**不画投影** |
| C-03 | **StateChip 状态标签** | 已点亮 / 学习中 / 未解锁 | 最小宽 112，高≈40 | `.state-chip` 系列 | index / catalog / skill-detail | 三态**形状编码**可分辨：实心方块 / 半空心 / 纯描边；色值取变量；不用 emoji |
| C-04 | **Seal 印章** | 技能印 落印/未落、成就印 落印/未落 | 122×122 / 96×96 | `badges.wxss .seal-mark/.ach-mark` | badges / 成就印详情 / 点亮落印相 | 落印：实底 + 双层内框（纸 4rpx + 墨 18% 6rpx）+ 白字 46/38rpx；未落：虚线空框**不放字**；印面只 1 个字形（撞字退 2 字） |
| C-05 | **Trace49 痕迹格** | 小号（图谱）/ 大号（详情） | 小 40×38，总 280；大 91×56，总 637 | `index.wxss` / `skill-detail.wxss .trace-*` | index / skill-detail | 7 列**零间隙**、固定宽（禁止百分比）；暗格 `#F0EBDE`+`#E4DED0`、亮格 accent；只有 1 个布尔变体（on/off），不做 49 个独立矩形 |
| C-06 | **TimelineMark 事件标记** | 7 种：点亮/打卡/完成/创建/计划/重启/删除 | 最小宽 84，圆角 6 | `timeline.js TYPE_META` + `timeline.wxss` | timeline | 7 个两字标签**等宽同高**；色值按 1.4 表；「重启」不写「重开」；无 emoji |
| C-07 | **DomainChip / DomainDot** | 领域筛选 chip（未选/选中）× 9；分组圆点 12×12 × 8 | chip 高≈66 | `store.js DOMAINS/GROUPS` + `.chip` + `.group-dot` | index / catalog / plan | 9 个领域、8 个分组**名称与色值一一对**；「全部」「全部分组」不叫「全部领域」；圆点 12rpx |
| C-08 | **EmptyState 空状态** | 7 类场景（见 4.1） | 居中，padding 90·40 | `.empty-card/-title/-desc/-hint/-seed` | 6 页 | 标题 30/700、描述 24/`#5F594D`、出口文案分情况（有技能→去练；无技能→去图谱） |
| C-09 | **Onboard 首次引导** | 3 步（档案是什么 / 怎么长 / 数据只在本机） | 面板底部抽屉 | `index.js onboardSteps` + `index.wxss .onboard-*` | index | 3 个步骤点 32×6（当前 accent）；**无插图**；第三步按钮进新建，跳过不跳转 |
| C-10 | **SheetPanel 弹层** | 表单类 / 确认类 / 两相类 | 顶圆角 20，拖拽条 72×6 | `.mask/.sheet-panel/-grip/-title/-sub/-actions` | 6 页 9 处 | 9 个弹层画板一套外壳；`sheet-panel` 有 `catchtap` 语义标注；`title` 32/800；`sub` 23 |
| C-11 | **Button** | solid / ghost / danger / disabled；尺寸 sheet 88、plate、act、inline（index-add） | 高 88 或 padding 22/24 | `.sheet-btn` `.plate-btn` `.act-btn` `.pr-add-btn` | 全站 | 4 态齐；高度 88 的两处一致；danger 不是红色实底；禁用态无强调色 |
| C-12 | **Field 输入框 / 选择器** | 输入 / 多行 / 选择器 / 聚焦 / 禁用 | 高 88，圆角 10 | `.field*` `.field-pick` | skill-form / plan / practice / profile / catalog | 输入与选择器**同高 88**；聚焦描边 accent；计数 22 |
| C-13 | **SegTabs 分段切换** | 状态 4 项 / 徽章 2 项 | 容器 padding 6 | `.seg-bar/.seg-tab` | index / catalog / badges | 选中 = accent-tint 底 + accent-deep 字；计数 22rpx |
| C-14 | **GroupDist 分组分布** | 8 行（含空组） | 条高 10，名 150 | `profile.wxss .dist-*` | profile | 8 组全显示（空组保留，字 `#A69E8E`、数值 `—`）；条长 = 该组点亮占比；标题「分组分布」 |
| C-15 | **AchDetail 成就印详情** | 已达成 / 未达成（带进度） | 印面 96 | `badges.wxml` 弹层 + `ach-*` | badges | 「稀有度 · 印类别类」如「黄金 · 坚持类」分开写；未达成才显示进度条；已达成不显示「还差 0」 |
| C-16 | **LightUp 点亮两相** | 确认相 / 落印相 | 印面 200×200，字 92 | `skill-detail.wxml showLight` + wxss | skill-detail | 确认相摊开掌握标准 + 证据数字 52；落印相印从上方落、**不弹跳**；零证据不硬拦（按钮文案「仍然点亮」） |
| C-17 | **Evidence 点亮依据** | 当前印章 / 历史印章（第 N 次落印） | — | `skill-detail.wxml showEvidence` | skill-detail | 快照不可编辑感；历史印章标明「第 N 次落印，共 M 次」 |

**组件化减负**：原 8 个技能印实例 → 1 组件 + 2 变体；98 个痕迹矩形 → 1 组件 2 尺寸；5 份底部导航 → 1 组件；5 张卡片规格一致 → 1 组件；每页状态标签 → 1 组件。

---

### 2.3 图层调整清单（T 系列，按优先级）

| # | 动作 | 对象 | 具体做法 | 验收标准 |
|---|---|---|---|---|
| T-01 | **批量改色（必做，最高优先）** | 7 个画板 | 按《pixso-改色前基线-20261216.md》269 处：D-1 `#E7EBDC→#E6ECD9`（6）、D-2 `#9E3D2E→#9E3D2F`（82）、D-3 `#F7F5ED→#F0EBDE`（80）+ `#E3DED1→#E4DED0`（73）、D-5 `#E6E0D2→#DCD5C4`（28） | 文档全文替换后，按基线表 5 组色值再扫一遍为 0 处 |
| T-02 | **去重 TabBar** | 5 份导航拷贝（`4:2190` 等） | 删 4 份，留 1 份转组件 C-01，画板改用实例 | 画板里 `.tabbar` 引用同一个 Component |
| T-03 | **印章转组件** | `4:1895`–`4:1929`（8 实例） | 建 C-04，8 处换实例；印面字改文本层（`H / {} / V…` 保留） | 改组件变体一次，8 处同步 |
| T-04 | **痕迹格转组件** | 98 矩形（`4:2108`–`4:2156`、`4:2226`–`4:2274`） | 建 C-05，两个尺寸各 1 实例 | 48 个实例消失为 2 个组件实例 |
| T-05 | **卡片归一** | 标本卡 / 印谱卡 / 台账卡 / 版权页卡 / 说明卡 | 统一为 C-02（圆角 12、描边 2 `#DCD5C4`） | 5 张卡规格一致 |
| T-06 | **Sheet 竖条（待补变体）** | 见 1.3-A | 建 C-02 `带竖条` 变体（8rpx，语义色），标注「代码待补几何，当前线上不渲染」 | 变体存在但不作为主变体 |
| T-07 | **状态标签归一** | `4:1488` `4:1651` `4:2174` `4:2186` `4:2169` | 建 C-03 三变体；**`4:2169` 白底未解锁改为灰底** | 全文件未解锁只有 `#EAE5D9` 一种 |
| T-08 | **时间线补 4 种标记** | 只有 3 种（`4:1982` `4:1988` `4:1995`） | 建 C-06 七变体：补 创建/完成/计划/删除；「重开」改「重启」 | 7 个标记等宽；文案两字 |
| T-09 | **领域 chip 补 2 个 + 9 色** | `4:1770`–`4:1782`（7 个，统一纸底） | 建 C-07；补「软技能」「其他」；按 1.3-E 着色 | 9 个 chip 名称 / 色值对应变量 |
| T-10 | **补 9 个弹层画板** | 全无 | 按 C-10 画 9 个：记录练习、点亮确认、落印、点亮依据、成就印详情、首次引导、计划表单、记一笔练习、编辑署名、导入备份（含「点亮两相」共 10 屏） | 9 弹层都有独立画板，标题与代码一一对（见附录 A） |
| T-11 | **补 2 个页面画板** | 练习记录全屏页、技能目录页 | 按现有 7 页规格补 393×852 画板（只有画板，不增功能） | 与小程序 `pages/practice`、`pages/catalog` 结构一致 |
| T-12 | **补空状态画板** | 6 页空态 | 按 C-08 画 7 类场景（见 4.1）；当前图谱空态用的是 `generic.png` 器具图 | 每类标「插画位」与「出口文案」 |
| T-13 | **成就印 8 枚实例** | 0 实例 | 按 C-04 建 8 个实例；印面字用代码实算值 `初 小 技 全 七 持 目 谋`（见 1.3-B）；标注「tier · category类」 | 8 枚在徽章页成就印 tab 可见 |
| T-14 | **字号刻度补 7 档** | 规范只写 10 档 | 变量表补 23/29/46/50/56/58/84；大数字按 1.4-H 分派 | 全部文字层绑定字号变量 |
| T-15 | **删除 3 个无 id 厨具** | `4:1757` 镬 / `4:1761` 砧 / `4:1765` 碗 | 从画板移除或移出「资产」区（代码无对应 id） | 素材区不含无 id 图形 |

---

## 三、第三步：9 个重点组件逐项检查与规格卡

### 3.1 TabBar

| 项 | 实测 |
|---|---|
| 代码 | `app.json.tabBar`（色 `#8C8474` / 选中 `#9E3D2F` / 底 `#FCFAF5`）+ `utils/theme-apply.js`（运行时切靛青 `#2F5A7A`）+ `assets/tabbar/` 15 PNG / 15 SVG |
| 规格 | 22×22pt（81×81 @3x），描边约 4.6px@81，圆头，无填充 |
| 现状 | 设计稿 5 份独立拷贝（`4:2190`、`4:2000`、`4:1406`、`4:2036`、`4:2072`），未选中色写死为朱砂页的 |
| **应做** | 建 C-01：5 图标 × 2 态（未选／选中）= 10 图形；再加 2 个「靛青选中」变体（共 12）；5 个 tab 页画板同一实例；**不画**第二套未选中 |
| **验收** | 未选中 `#8C8474`；选中（ink）`#9E3D2F` /（indigo）`#2F5A7A`；5 个 tab 页引用同一组件；底部高约 100rpx + 安全区 |

### 3.2 Sheet 卡片

| 项 | 实测 |
|---|---|
| 代码 | `app.wxss .sheet`：`#FCFAF5`、2rpx `#DCD5C4`、12rpx 圆角、内距 `24 26 22`；`.sheet-head` 两端对齐；`.sheet-kicker` 22rpx 字距 6、`.sheet-tag` 22rpx |
| 现状 | 设计稿 5 张卡统一 353×… 圆角 10、1pt `#E6E0D2`（与代码冲突，见 T-01/T-05） |
| **应做** | C-02 主变体（无竖条，圆角 12，描边 2）；次变体「带竖条」（8rpx，语义色）；colophon 变体（版权页）。**不要**在组件里画投影 |
| **验收** | 描边 `#DCD5C4` 2rpx；圆角 12；眉标字距 6；与代码 `app.wxss` 一致；不含 8rpx 竖条的主变体与线上一致 |
| 说明 | 左侧竖条缺口是代码 bug（1.3-A），Pixso 不背这个锅，单列待补 |

### 3.3 技能状态标签 StateChip

| 项 | 实测 |
|---|---|
| 代码 | `.state-chip`：`min-width 112rpx`、22rpx/700、`padding 5 12 5 8`、圆角 6、1rpx 描边；`::before` 10×10 圆角 2 方块 |
| 三态 | 已点亮：`accent-tint` 底 / `accent-deep` 字 / `accent-line` 描边 + 实心方块；学习中：`#E6ECD9` / `#4A5D3A` / `#AFBE9D` + 半透明方块；未解锁：`#EAE5D9` / `#4A463D` / `#DCD5C4` + 描边空方块 |
| 现状 | 设计稿三态尺寸不一致（60×19 / 66×19）；未解锁两种底（`4:2169` 白底、`4:2186` 灰底） |
| **应做** | C-03 三变体，统一最小宽 112rpx、同高；未解锁统一 `#EAE5D9` |
| **验收** | 三态宽度一致；去掉颜色也能分辨（方块三形态）；文字为「已点亮/学习中/未解锁」六字内 |

### 3.4 技能印章 Seal（含成就印）

| 项 | 实测 |
|---|---|
| 代码 | `.seal-mark` 122×122 圆角 8；未落 `#F7F4EC` 底 + 虚线 `#DCD5C4`；落印 `var(--accent)` 底 + 内框 `inset 0 0 0 4rpx #FCFAF5, inset 0 0 0 6rpx rgba(0,0,0,.18)`；`.seal-glyph` 46rpx/700 白 |
| 成就印 | `.ach-mark` 96×96，glyph 38rpx，同规则同色（印谱一册一色） |
| 印文 | `glyphOf(name)`：中文取首字、拉丁取首字母；冲突退 2 字；**代码实算：技能印 H C J V G 技 家 规 素 正 搓 发 老；成就印 初 小 技 全 七 持 目 谋** |
| 现状 | 设计稿 108×74 矩形印章、印面写全名 + 彩色图标（偏差 1）；成就印 0 实例 |
| **应做** | C-04：技能印（122）/ 成就印（96）两尺寸 × 落印/未落 2 态 = 4 变体；印面字为文本层；落印态加 4/6rpx 内框 |
| **验收** | 印面**只有一个字形**（不含 emoji、不含全名）；未落印框内**无字**；落印双层内框可见；成就印与技能印同色不同组；8 枚成就印实例按 `初小技全七持目谋` |

### 3.5 练习痕迹格 Trace49

| 项 | 实测 |
|---|---|
| 代码 | index：`.trace-grid` 宽 280rpx、`.trace-cell` 40×38；detail：宽 637rpx、cell 91×56；**零间隙**（相邻 1rpx 边框叠成一道线）；暗格 `#F0EBDE` + `#E4DED0`；亮格 `var(--accent)` + `accent-deep` 描边 |
| 现状 | 设计稿 13×13 / 20×20 两套 98 个矩形；亮格色 `#9E3D2E`（手误） |
| **应做** | C-05：小号（280 总宽）与大号（637 总宽）两变体；格为 on/off 布尔；**只画「1 格」母版 + 用自动布局复制**，不要 98 个独立矩形 |
| **验收** | 7 列 × 7 行、零间隙、无百分比宽度（防 6 列 × 8 行）；亮/暗色 = 变量；两尺寸比例正确 |

### 3.6 时间线事件标记 TimelineMark

| 项 | 实测 |
|---|---|
| 代码 | `TYPE_META` 7 种：`complete 点亮 accent`、`checkin 打卡 moss`、`goal 完成 goal`、`create 创建 slate`、`plan 计划 ochre`、`reopen 重启 muted`、`remove 删除 accent` |
| 样式 | `.log-mark`：`min-width 84rpx`、2rpx 描边、圆角 6、`padding 6 12`、字 20rpx/700；`.log-mark-txt` 两字 |
| 筛选 tab | 5 项（全部 / 点亮 / 打卡 / 完成 / 计划）——**没有 创建/重启/删除**（属功能，不改） |
| 现状 | 设计稿 3 种（打卡/点亮/重开），缺 4 种；「重开」命名未统一 |
| **应做** | C-06 七变体；统一「重启」；文案一律两字；色按 2.1-D；标记等宽 |
| **验收** | 7 个标记宽高一致；描边/字色 = 变量；无 emoji；画板上 4 条种子事件（打卡/完成/点亮×2）能套上 |

### 3.7 领域标识 DomainChip / DomainDot

| 项 | 实测 |
|---|---|
| 代码 | 9 领域（1.3-E）+ 8 分组（1.3-F）；目录页 `.group-dot` 12×12 圆形；计划页 `.line-dot` 12×12 圆角 3；图谱/目录/练习/时间线的筛选 chip 为纸底 + 描边，选中 accent 实底 |
| 现状 | 设计稿 7 个领域 chip 统一纸底无量色；「全部领域」曾误用于 8 分组（已统一为「全部分组」） |
| **应做** | C-07：领域 chip（未选/选中 × 9）、分组圆点（8）；领域页筛选 chip **9 个** + 「全部」；**不叫「全部领域」**（图谱页的 9 领域筛选叫「领域」，目录页 8 分组叫「分组」） |
| **验收** | 名称与色值一一对；无「8 领域」「9 分组」字样混用；圆点 12rpx；chip 未选纸底、选中 accent 实底 |
| 补充 | **图谱页领域 chip 当前只有文字、没有领域色点**（index.wxml `onDomainTap` 循环未渲染 `item.color`）——列为视觉优化建议（5.1） |

### 3.8 空状态 EmptyState

| 项 | 实测（7 类场景 / 6 页 / 9 处） |
|---|---|
| 代码 | `.empty-card` 居中 `padding 90rpx 40rpx`；`.empty-title` 30/700；`.empty-desc` 24/`#5F594D`；`.empty-hint` 24/居中；`.empty-seed` 24 下划线；图谱空态 `.empty-plate` 用 `generic.png` 200rpx（opacity .5） |
| 场景 | ① index 无技能（带 2 出口：建第一个 / 看示例）② index 筛选无结果 ③ catalog 无匹配（带「清除筛选」按钮）④ catalog 目录为空 ⑤ practice 无记录 / 筛选无记录 ⑥ plan 今日无待办（`.empty-inline`）⑦ badges 无技能（`.empty-hint`）⑧ timeline 无记录（分「有技能/无技能」两句 + 出口）⑨ skill-detail 无子目标（带「去补几条 ›」） |
| 现状 | 设计稿 0 个空状态画板 |
| **应做** | C-08：7 类画板（合并同类，见上）；**出口文案分情况**；插画位单独占位（见 4.3），文字已实现 |
| **验收** | 每类有空态标题 + 描述 + 出口；时间线两句文案分情况；`.empty-seed` 出口存在于 `app.wxss`（跨页可用） |

### 3.9 首次引导 Onboard

| 项 | 实测 |
|---|---|
| 代码 | `index.js onboardSteps` 三步：①「这里是你的技能档案」②「一条技能这样长出来」③「数据只在这台手机上」；每步 `kicker/title/text/note` 四层 |
| 样式 | `.onboard-dots` 3 个 32×6 圆条（当前 accent）；kicker 21rpx 字距 6 accent；title 38/800；text 26/`#3D3A33` 行高 1.68；note 22 上方 1rpx 分隔线 |
| 现状 | 设计稿 0 个引导画板；资产登记表却列「引导插画 3 张」待补 |
| **应做** | C-09 三步画板；**不画插图**（规范 4.16 明文：不用插图讲情怀）；只在 `note` 下方保留一条分隔线；第三步按钮为「建第一项技能」，左上「跳过」 |
| **验收** | 3 个画板一一对步骤；步骤点 32×6；无插图；跳过不跳转的交互标注 |

---

## 四、第四步：素材三分（已存在 / 只缺 Pixso 设计 / 确实需新增图片）

### 4.1 已经存在（代码已有，**不得重做**）

| 素材 | 数量 | 路径 | 说明 |
|---|---|---|---|
| 器具 motif PNG | 11 | `assets/motifs/*.png` 480×480 | badminton / pingpong / tennis / pot / cleaver / brush / shoe / book / brace / steps / generic |
| 器具 SVG 母版 | 11 | `assets/motifs/_svg/*.svg` | 与 PNG 同源（`scripts/gen-motifs.js`） |
| TabBar PNG | 15 | `assets/tabbar/*.png` 81×81 | 5 图标 × 3 变体（未选、朱砂选、靛青选） |
| TabBar SVG 母版 | 15 | `assets/tabbar/_svg/*.svg` | `scripts/gen-tabbar-icons.js` |
| 空态可用器具图 | 1 | `assets/motifs/generic.png` | 图谱空态当前用（200rpx, opacity .5） |

> **不要重画**：11 器具（代码已统一 160×160 viewBox、线宽 2.6、圆头）；15 TabBar 图标（已统一 81×81 @3x、单色）。

### 4.2 只缺 Pixso 设计（CSS 就能画，**不导出图片**）

| 类别 | 对应组件 | 现状 |
|---|---|---|
| 状态标签 | C-03 | 设计稿有，但要统一未解锁底色 + 转组件 |
| 技能印 / 成就印 | C-04 | 只有 8 个技能印实例、0 成就印；方案见 3.4 |
| 49 格痕迹 | C-05 | 98 个矩形待转组件 |
| 时间线标记 | C-06 | 仅 3 种，缺 4 种 |
| Sheet 卡片 / 弹层 | C-02 / C-10 | 卡片有 5 张，弹层 0 个 |
| 按钮 / 输入框 / 选择器 / 分段 | C-11 / C-12 / C-13 | 输入框设计稿有（44pt 高）；与代码 88rpx 折算一致 |
| 领域 chip / 分组点 | C-07 | 7 个无色 chip，缺 2 个 |
| 分组分布条 | C-14 | 0 |
| 空状态容器 | C-08 | 0（文字与出口代码已实现） |
| 首次引导 | C-09 | 0（三步文案代码已实现） |
| 点亮两相 / 成就印详情 / 点亮依据 | C-15 / C-16 / C-17 | 0（代码已实现） |
| 练习记录全屏页 / 技能目录页 | T-11 | 0 画板 |
| 变量 / 组件体系 | 2.1 / 2.2 | 0 变量 0 组件 |

### 4.3 确实需要新增图片（且只有这一项需拍板）

| 候选 | 数量 | 建议尺寸/格式 | 现状与矛盾 | 建议裁决 |
|---|---|---|---|---|
| **空状态插画** | 6–7 张（对应 7 类场景） | SVG 母版 → PNG 400×300 @3x | 规范 4.12 要求「居中插画」；但当前图谱空态用 `generic.png`（已有器具图）承担，其余 6 处**纯文字无图** | **建议：只补 3 张关键场景**（无技能 / 无练习记录 / 无时间线），其余继续纯文字 + 现有器具图。若坚持全补，按 7 类做 |
| **首次引导插画** | 0（原列 3） | — | 资产登记表列「3 张待补」，但规范 4.16 明文「不用插图讲情怀」 | **建议：撤销该条目**，首次引导不配图，避免与规范打架 |

> 结论：**真正需要新增图片的只有空状态插画（建议 3 张，最多 7 张）**。器具 11 + TabBar 15 均已存在，不需新增；引导插画取消。

---

## 五、第五步：三个重点页面的视觉优化建议（不改功能）

### 5.1 图谱页（`pages/index`）

**实测现状**：主指标 `2 / 13 项已点亮`（`.head-num` 50rpx accent）+ `累计练习 11 天`；提示条 `.notice`（接上次/欢迎，左竖线 2rpx）；标本卡 `.plate`（有 8rpx accent 竖条 + 器具 + 3 条注解 + 49 格 + 「6 天点亮」+ 双按钮）；领域 chip **只有文字无色点**；状态分段 4 项带计数；目录 `13 项` 行（小器具 88rpx + 名 + 状态标签 + 元信息 + 守卫文案）。

| # | 建议 | 对应组件 | 依据 | 验收 |
|---|---|---|---|---|
| 1 | **领域筛选 chip 加 12rpx 领域色点** | C-07 | 9 领域色已分配（1.3-E），但 index.wxml 的 chip 循环没渲染 `item.color`；目录页分组已有 `group-dot`，两处语言不统一 | chip 左侧出现 12rpx 圆点，色 = 该领域变量；选中态圆点转纸色 |
| 2 | **主指标与标本卡竖条视觉对齐** | C-02 | `.plate` 竖条是 8rpx 全高；`.sheet` 无竖条。规范未定义竖条，建议图谱页保持现状，其余页**先不加**，避免样式分裂 | 只图谱页有 8rpx 竖条；其余页不加 |
| 3 | **目录行元信息收成一行** | C-03 | `row-meta`（领域·等级·练过 N 次）与 `row-guard`（还差 N 项 / 已于 X 点亮）两行占高，12rpx 下略显挤；收紧为两行 11/10.5px | 目录 13 项在 393×852 首屏至少看到 4 项（当前 3 项） |
| 4 | **标本卡注解用「待达标」双态色** | C-03 | 注解目前 9pt 灰；「已达标」可借 `color/state/active-fg`，与状态标签同语言 | 已达标注解为苔绿字，待达标为 `#8A7F6A` |
| 5 | **提示条只留一条** | — | 代码已有合并逻辑（一屏只给一个动作），Pixso 画「接上次」与「欢迎」两态，不两个都画 | 每画板只有 1 条 `.notice` |

### 5.2 技能详情页（`pages/skill-detail`）

**实测现状**：器材卡 `.sheet`（无竖条，`domainName · levelGoal`；器具 320rpx；名称 44/800；状态标签；3 行参数 `✓ 已达标 / 待达标`）；目标卡；练习痕迹卡（49 格大号 637rpx + 改版后按日倒序的 5 条）；子目标卡（可勾选）；前置卡；最近动态卡；底部固定 4 钮（打卡/编辑/点亮/删除）+ 9 个弹层中的 3 个（记录练习、点亮两相、点亮依据）。

| # | 建议 | 对应组件 | 依据 | 验收 |
|---|---|---|---|---|
| 1 | **参数列表与子目标去重** | — | 器材卡 3 行参数 = 子目标 3 条（同数据两处展示，`.param-list` 与 `.goal-item` 重复） | 画板标注：器材卡保留「摘要 3 行」，子目标卡保留可勾选完整版；两处不再同排版 |
| 2 | **`.card` 圆角改 12 与 `.sheet` 一致** | C-02 | 代码 `.card` 16rpx vs `.sheet` 12rpx（1.3-C），视觉上首卡圆角比其下卡片圆 | 5 张卡圆角一致 12rpx（先改稿，代码待修） |
| 3 | **痕迹大格与水印感对齐** | C-05 | 详情 91×56 格 → 接近方形，图谱 40×38 接近方；都是 7×7；保持 | 7 列严格、零间隙、亮格 accent |
| 4 | **四钮层级标注清楚** | C-11 | 主操作实心（点亮/重新开启）；两幽灵（打卡/编辑）；删除退纯文字 | 画板标明主/次/静默三级 |
| 5 | **练习记录列表改「新在上」** | — | 上一轮代码已把 practiceList 改为日期倒序（12-15 在最上），但 PC 画板仍写 12-13 起；H5/PC 画板列表需同步为 `12-15、12-13、12-10、12-08、12-04` | 5 条日期顺序与代码一致 |

### 5.3 徽章印谱页（`pages/badges`）

**实测现状**：印谱统计卡 `.sheet`（84rpx 大数字 `15%` + `2/13 枚` + 竖分隔线 + 成就 `1/8` / 累计打卡天数 `11 天`）；分段切换 2 项（技能印 / 成就印）；3 列 × 44rpx 印格网格（122×122 落印实底 / 虚线空框）；技能名 24rpx 两行（高度固定 65rpx）；日期 20rpx；成就印详情弹层。

| # | 建议 | 对应组件 | 依据 | 验收 |
|---|---|---|---|---|
| 1 | **印谱统计大数字降一档** | 变量 `ui/num/seal` | 84rpx 是全站最大字号（比头图主指标 50 还大 68%），和「技能已点亮」说明不成比例；规范刻度最大 52。建议 72rpx，仍为全站最大 | 改用 72rpx 且不与 `2/13 枚` 抢视线 |
| 2 | **技能印网格改 4 列 × 紧凑** | C-04 | 当前 3 列 × 122rpx 印，13 个要 5 行；4 列 96rpx 印（与成就印同尺寸）可 4 行放下 13 个 | 13 个技能印在 393×852 一屏内完整可见（含成就印切换条） |
| 3 | **未落印加「空」的视觉减噪** | C-04 | 代码未落印框内无字（正确），但设计稿曾画灰色字；保持「空框无字」 | 未落印框内 0 字符 |
| 4 | **成就印与技能印同色、靠分组区分** | C-04 | 已有裁决：印谱一册一色（不用芥黄） | 两 tab 印色一致，仅分组标题区分 |
| 5 | **已落印内框做旧与主题一致** | C-04 | 内框 `#FCFAF5` 4rpx + 墨 18% 6rpx 在靛青主题下仍成立（白内框）+ 主题短两套 | 两主题下印面都能看清内框 |

---

## 六、执行顺序（建议）

| 顺序 | 事项 | 依据 | 预计动作 |
|---|---|---|---|
| 1 | T-01 269 处改色 | 基线已归档，纯替换 | 1 次全局替换 + 扫 0 残留 |
| 2 | 2.1 变量 + 2.2 组件 C-01…C-06 | 先立地基，后改页面 | 建 17 组件（先 6 个高频） |
| 3 | T-02…T-09 图层调整 | 去重 / 归一 | 5 份导航→1、8 印→1、98 格→1 |
| 4 | T-10/T-11/T-12 补画板 | 9 弹层 + 2 页 + 空态 | 照代码 1:1 反建 |
| 5 | T-13 成就印 8 实例；T-14 字阶；T-15 删 3 厨具 | 收尾 | — |
| 6 | 5.1–5.3 三页视觉优化 | 建议项 | 建议稿出图后再判是否改代码 |

## 七、验收清单（可勾选）

- [ ] 全文件 0 处 `#E7EBDC / #9E3D2E / #F7F5ED / #E3DED1 / #E6E0D2` 残留
- [ ] 全文件 0 个未解锁白底变体（统一 `#EAE5D9`）
- [ ] 变量 ≥ 60 个；组件 ≥ 12 个；两主题色 4 令牌均有 ink/indigo 两值
- [ ] 5 个 tab 页引用同一 TabBar 组件；底部导航不再有 5 份拷贝
- [ ] 印章为 1 组件 + 4 变体（122/96 × 落印/未落）
- [ ] 痕迹仅 2 个实例（280 / 637）
- [ ] 时间线 7 种标记齐；文案「重启」；等宽 84
- [ ] 领域 chip 9 个，分组点 8 个，名称与代码一一对
- [ ] 弹层 9 个画板齐全（含点亮两相 2 屏）
- [ ] 空态 7 类画板齐全；不出现「没有技能的给去练一次」这类错话
- [ ] 首次引导 3 步画板齐全 + **无插图**
- [ ] 成就印 8 枚实例齐，印面字 = `初 小 技 全 七 持 目 谋`
- [ ] 三页优化建议：图谱 chip 色点、详情圆角统一、印谱 4 列 / 大数字降档
- [ ] 无新增页面、无新增功能、未改 Schema v3、9-8-4-4 概念未动

---

## 附录 A：9 个弹层的真实清单（代码实测）

| # | 页面 | data 开关 | 标题 | 组件 | 对应画板 |
|---|---|---|---|---|---|
| 1 | skill-detail | `showNoteModal` | 记录这次练习 | C-10 | 弹层-记录练习 |
| 2 | skill-detail | `showLight`（`lightPhase='confirm'`） | 点亮确认 | C-16 确认相 | 弹层-点亮确认 |
| 3 | skill-detail | `showLight`（`lightPhase='stamp'`） | 落印 | C-16 落印相 | 弹层-落印 |
| 4 | skill-detail | `showEvidence` | 点亮依据 | C-17 | 弹层-点亮依据 |
| 5 | badges | `showAch` | 成就印详情 | C-15 | 弹层-成就印详情 |
| 6 | index | `showOnboard` | 首次引导（三步） | C-09 | 引导-第 1/2/3 步 |
| 7 | plan | `showAdd`（`editingId` 区分改/增） | 新增一条计划 / 修改计划 | C-10 + C-12 | 弹层-计划表单（2 态） |
| 8 | practice | `showAdd` | 记一笔练习 | C-10 + C-12 | 弹层-记一笔练习 |
| 9 | profile | `showEdit` / `showImport` | 编辑署名 / 导入备份 | C-10 + C-12 | 弹层-编辑署名、弹层-导入备份 |

## 附录 B：代码来源索引

| 规格 | 代码位置 |
|---|---|
| 基础色/主题/状态/按钮/输入框/弹层 | `apps/miniprogram/app.wxss` |
| 9 领域 8 分组色 | `utils/store.js` `DOMAINS` / `GROUPS` |
| 4 概念数量 | `utils/concepts.js` |
| 印文规则 | `utils/atlas-view.js` `glyphOf` / `sealGlyphs` |
| 时间线 7 类 | `pages/timeline/timeline.js` `TYPE_META` |
| 引导三步 | `pages/index/index.js` `onboardSteps` |
| 49 格尺寸 | `pages/index/index.wxss` `.trace-*`、`pages/skill-detail/skill-detail.wxss` `.trace-*` |
| 印章尺寸 | `pages/badges/badges.wxss` `.seal-mark/.ach-mark` |
| 分组分布 | `pages/profile/profile.wxss` `.dist-*` |
| TabBar | `app.json` `tabBar`、`utils/theme-apply.js`、`assets/tabbar/` |
| 器具 | `scripts/gen-motifs.js`、`assets/motifs/` |
| 改色基线 | 资料库《pixso-改色前基线-20261216.md》269 处 |
