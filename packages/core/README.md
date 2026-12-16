# packages/core · 多端共用纯逻辑（规划中）

## 现状

目前「复用什么」还没拆出来——逻辑都在 `apps/miniprogram/utils/` 里，且已经是**与 wx 解耦的纯函数**（可 node 直接跑测试）：

| 文件 | 是否纯函数 | 说明 |
|---|---|---|
| `utils/rules.js` | ✅ | 状态机、环检测、证据链、schema 迁移、容量测量、`activeWeeks` |
| `utils/atlas-view.js` | ✅ | 节点派生、49 格痕迹、分组/领域分布、练习记录摊平与分组 |
| `utils/concepts.js` | ✅ | 四个正交概念（领域/分组/练法/印类别）单一真源 |
| `utils/templates.js` | ✅ | 4 个起步骨架（练法） |
| `utils/theme.js` | ✅ | 双主题令牌 |
| `utils/store.js` | ❌（wx 存储） | 数据层，依赖 `wx.getStorageSync / setStorageSync / 文件系统` |

## 后续拆分方向

**已拍板（2026-12-16）：三端数据各自本地存，不接后端。** 做网页版 / 手机端时，把上表 5 个纯函数文件提到 `packages/core/`，数据层按端各自实现 `StorageAdapter`（只共享逻辑，不共享数据；跨端靠导出/导入 JSON）：

```
packages/core/           # 纯逻辑：rules / atlas-view / concepts / templates / theme
apps/miniprogram/        # wx 适配：store.js 用 wx.setStorageSync + 文件镜像
apps/web/                # 浏览器适配：store.js 用 localStorage / IndexedDB（不接后端）
apps/mobile/             # 视方案：复用 web（PWA）或原生本地存储
```

**边界**：`packages/core` 不含任何网络请求、账号或同步逻辑——存储适配器只做本机读写；导出 JSON 是唯一的跨端通道。

**拆分时注意**：`apps/miniprogram/scripts/check.js` 与 19 套单测的 require 路径大量指向 `../utils/*`，提包时要同步改路径并保持 `npm run verify` 全绿。
