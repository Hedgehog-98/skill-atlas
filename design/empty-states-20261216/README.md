# 空状态插画 · 三张关键场景（预览稿，2026-12-16）

> 状态：**已入代码（2026-12-17）**。PNG 与 SVG 母版已复制到 `apps/miniprogram/assets/empty/`（母版在 `_svg/`），并挂在图谱 / 练习记录 / 成长流水三处空态；`packOptions.ignore` 已补 `assets/empty/_svg`。本目录保留为设计源与预览板。

## 为什么是这三张

按《Pixso V2.0 设计系统优化执行清单》4.3 的裁决建议：7 类空态里只补 3 个关键场景，其余 4 类保持纯文字。

| # | 场景 | 页面 | 文件 | 对应文案（代码现值） |
|---|---|---|---|---|
| 01 | 无技能 | 图谱页 `pages/index` 空标本卡 | `empty-first-skill.png` | 这里会长出你的技能 / 一个技能配一件器具。先建一个，练习痕迹会自己长出来。｜修订 2：**去掉底部痕迹格**，只留嫩芽 + 虚线器具位 |
| 02 | 无练习记录 | 练习记录页 `pages/practice` | `empty-no-practice.png` | 还没有练习记录 / 每次练完记一笔，这里会按日期攒起来。中断不清零。 |
| 03 | 无时间线记录 | 成长流水页 `pages/timeline` | `empty-no-timeline.png` | 还没有记录 / 先在图谱页建第一项技能，之后每一次练习都会落到这里｜修订 2：**虚线印框换成时间轴端点**（空心圆），刻度减为 3 根 |

不补的 4 类：图谱筛选无结果、目录无匹配/目录为空、计划今日无待办、徽章页无技能、详情页无子目标（均为纯文字 + 已有出口，不占插画位）。

## 规格

- 母版：`_svg/empty-{scene}.svg`，`viewBox 0 0 400 300`，与器具图同一条墨线语言
  - 主墨 `#26241F`，线宽 `5.2 @400`（≈1.3px @显示 300rpx 宽）
  - 辅助线 `#B5AC98`，分隔线 `#DCD5C4`；01 不再使用未点亮格 `#F0EBDE` / `#E4DED0`
  - **朱砂 `#9E3D2F` 每图只有一处**（芽尖 / 笔箍 / 起点圆点），与全站「一屏只有一个强调」一致
- 产物：`empty-{scene}.png`，**1200×900（400×300 @3x）**，透明底
- 界面尺寸建议：宽 `300rpx`（150px），居中放在 `.empty-card` 内，位于标题上方
- 首次引导**不配图**（规范 4.16：不用插图讲情怀），资产登记表的「引导插画 3 张」建议撤销

## 文件

| 文件 | 说明 |
|---|---|
| `_svg/*.svg` | 三张 SVG 母版（真源） |
| `*.png` | 1200×900 透明底成品 |
| `_preview.html` | 预览板源码：上方三张单图 + 下方三个手机空态还原 |
| `_预览-空状态三图-20261216.png` | 预览板渲染图 1560×1340 |

## 预览板怎么重出

```bash
cd design/empty-states-20261216
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu --no-sandbox \
  --hide-scrollbars --force-device-scale-factor=1 --window-size=1560,1340 \
  --screenshot="$(pwd)/_预览-空状态三图-20261216.png" "file://$(pwd)/_preview.html"
```

> 注意：必须用旧 `--headless`，`--headless=new` 在本机会 GPU 崩溃；`html,body` 要 `overflow:hidden` 固定窗口尺寸。
