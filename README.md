# 技能图谱（Skill Atlas）

记录技能学习过程的个人工具：练一次留一条痕迹，练到一定程度点亮一枚徽章，时间线串起整条路径。
底色是「墨与纸」编辑手账风——克制、有温度、有积累感。

## 仓库结构（多端 Monorepo）

```
skill-atlas/
├── apps/
│   └── miniprogram/     # 微信小程序（当前可运行版本，原生 WXML/WXSS）
├── packages/
│   └── core/            # 多端共用纯逻辑（规划中：领域/规则/视图派生，与 wx 解耦）
├── docs/                # PRD、设计系统规范、差异清单、交付说明
│   └── screenshots/     # 微信开发者工具模拟器实拍
├── design/              # 早期设计探索稿（HTML demo 与方向文档）
└── package.json         # npm workspaces 入口
```

**规划中的三端形态**：

| 端 | 目录 | 状态 |
|---|---|---|
| 微信小程序 | `apps/miniprogram` | ✅ 已实现，9 页 + 数据层 + 19 套单测 |
| 网页版 | `apps/web` | ⏳ 待建，复用 `packages/core` |
| 手机端（H5 / App） | `apps/mobile` | ⏳ 待建，复用 `packages/core` |

## 快速开始（小程序）

```bash
cd apps/miniprogram
npm install
npm run verify        # 静态检查 1400 项 + 19 套单测 870 项断言
```

用微信开发者工具打开 `apps/miniprogram` 即可预览（AppID 见 `project.config.json`，当前为他人归属的测试 AppID，真机预览前需换成本人 AppID）。

> **路径说明**：`docs/` 下部分历史文档写于 2026-12-14 迁仓前，其中的 `skill-atlas-miniprogram/` 指的就是现在的 `apps/miniprogram/`，原文保留未改（历史事实不篡改）。

## 核心文档

| 文档 | 内容 |
|---|---|
| [docs/技能图谱小程序-PRD-V1.0.md](docs/技能图谱小程序-PRD-V1.0.md) | 产品需求文档（15 段结构，已评审通过） |
| [docs/设计系统规范.md](docs/设计系统规范.md) | 色彩 / 字体 / 间距 / 组件规格 + 冲突裁决 |
| [docs/设计稿与代码差异清单.md](docs/设计稿与代码差异清单.md) | 设计稿与代码的差异与裁决状态 |
| [docs/资产登记表.md](docs/资产登记表.md) | 器具母版 / tabbar 图标 / 插画资产台账 |
| [docs/V2.0-升级交付说明.md](docs/V2.0-升级交付说明.md) | V2.0 全部代码改动与验证记录 |
| [docs/技能图谱小程序-产品设计说明.md](docs/技能图谱小程序-产品设计说明.md) | 早期产品设计说明（历史版本保留） |

## 约定

- **数据只存本机**：纯离线，无后端、无账号；换设备前用「我的 → 导出备份」手动备份。
- **不改领域 / 分组 id**：9 个 domain、8 个 group 的 id 已写进用户数据与备份，改 id 需迁移。
- **不自行创造素材**：插画类素材留给设计侧，代码只用几何线与现有器具母版。
- **打包体积防线**：`scripts/check.js` 第 17 类规则会拦根目录的设计/文档文件，并校验 `packOptions.ignore` 齐全。
