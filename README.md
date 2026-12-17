# 技能图谱（Skill Atlas）

记录技能学习过程的个人工具：练一次留一条痕迹，练到一定程度点亮一枚徽章，时间线串起整条路径。
底色是「墨与纸」编辑手账风——克制、有温度、有积累感。

## 仓库结构（多端 Monorepo）

```
skill-atlas/
├── apps/
│   ├── miniprogram/     # 微信小程序（原生 WXML/WXSS）
│   └── web/             # 网页版（H5 + PC，复用小程序页面与 packages/core，本地存储）
├── packages/
│   └── core/            # 多端共用纯逻辑真源（rules/atlas-view/concepts/templates/theme）
├── docs/                # PRD、设计系统规范、差异清单、交付说明
│   └── screenshots/     # 微信开发者工具模拟器实拍
├── design/              # 设计稿：早期探索稿（HTML demo）+ h5-pc-20261216/ H5（7 屏，美图设计室）与 PC 网页端（5 屏）设计稿
└── package.json         # npm workspaces 入口
```

**规划中的三端形态**：

| 端 | 目录 | 状态 |
|---|---|---|
| 微信小程序 | `apps/miniprogram` | ✅ 已实现，9 页 + 数据层 + 22 套单测 |
| 网页版 | `apps/web` | ✅ 已上线（H5 + PC 响应式），复用小程序页面与 `packages/core`，本地存储 |
| 手机端（H5 / App） | `apps/mobile` | ⏳ 待定，建议直接复用 `apps/web`（PWA） |

**网页版线上地址**：https://skill-atlas-34967.app.workbuddy.host/?sharecode=HSVOBCADLV
（手机宽度是 H5 单列，桌面宽度 ≥1080px 自动切 PC 左栏 + 多栏；数据存浏览器 localStorage，不接后端。）

**多端数据策略（2026-12-16 拍板）**：三端**各自本地存、不接后端**——没有账号、没有云同步。所以小程序、网页版、手机端的数据**互不相通**，跨端搬家靠「我的 → 导出备份」得到 JSON，在另一端导入。这不是临时限制，是定位的一部分（见 PRD 4.2 不做清单与 Q5）。

## 快速开始（网页版）

```bash
cd apps/web
npm run build         # 构建到 dist/（复用小程序页面 JS + WXML AST + WXSS rpx 转换）
npm run serve         # http://127.0.0.1:4173
node build/e2e.mjs    # 端到端冒烟：H5 + PC 各 20 条断言
```

纯逻辑改动只改 `packages/core/`，然后 `node apps/miniprogram/scripts/sync-core.js` 同步到小程序副本。

## 快速开始（小程序）

```bash
cd apps/miniprogram
npm install
npm run verify        # 静态检查 1569 项 + 22 套单测 992 项断言
```

用微信开发者工具打开 `apps/miniprogram` 即可预览。**小程序 AppID：`wxb69de3db1bb80dc0`**（用户 2026-12-14 提供，已写入 `apps/miniprogram/project.config.json` 的 `appid` 字段，从 `touristappid` 改来）。导入时需用该 AppID 对应的小程序管理员/开发者微信扫码登录，才可真机预览与上传；若上传返回 `41002 appid missing`，是当前登录账号下该 AppID 的主体/权限问题（详见 PRD 13.1 与 13.3）。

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
- **不改领域 / 分组 id**：25 个 domain、9 个 group 的 id 已写进用户数据与备份，改 id 需迁移（2026-12-17 由 9 领域 / 8 分组扩展而来，旧 id 保留）。
- **不自行创造素材**：插画类素材留给设计侧，代码只用几何线与现有器具母版。
- **打包体积防线**：`scripts/check.js` 第 17 类规则会拦根目录的设计/文档文件，并校验 `packOptions.ignore` 齐全。
