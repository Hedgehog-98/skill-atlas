# packages/core · 多端共用纯逻辑（已拆分）

5 个与 wx 解耦的纯函数文件是**真源**，网页版直接 require 它们；小程序运行时不能跨出 `miniprogramRoot`，所以 `apps/miniprogram/utils/` 保留同名副本，由 `apps/miniprogram/scripts/sync-core.js` 单向同步。

| 文件 | 说明 |
|---|---|
| `rules.js` | 状态机、环检测、证据链、schema 迁移、容量测量、`activeWeeks` |
| `atlas-view.js` | 节点派生、49 格痕迹、分组/领域分布、练习记录摊平与分组 |
| `concepts.js` | 四个正交概念（领域 9 / 分组 8 / 练法 4 / 印类别 4）单一真源 |
| `templates.js` | 4 个起步骨架（练法） |
| `theme.js` | 双主题令牌 |

## 约束

- 不含任何 `wx.*`、网络请求、账号或同步逻辑（`apps/miniprogram/tests/core-sync.test.js` 断言）；
- 只共享逻辑，不共享数据：三端各自本地存，跨端靠导出/导入 JSON（含 `schemaVersion`）。

## 同步与校验

```bash
node apps/miniprogram/scripts/sync-core.js          # 把 core 覆盖写入 miniprogram/utils
node apps/miniprogram/scripts/sync-core.js --check  # 只校验（不一致退出码 1）
```

- `apps/miniprogram/scripts/check.js` 第 19 类规则逐文件比对两侧字节，手改 `utils/` 副本会直接红灯；
- `apps/miniprogram/tests/core-sync.test.js` 17 条断言覆盖一致性、无 wx 依赖、无网络请求。

**改纯逻辑时只改 `packages/core/`**，然后跑一次 `sync-core.js`。

## 各端怎么用

```
packages/core/           # 真源（CommonJS，esbuild 可直接打包）
apps/miniprogram/utils/  # 同名副本（同步生成，勿手改）
apps/web/                # 直接 require 小程序页面与 utils；纯逻辑随之复用
apps/mobile/             # 走 H5 / PWA 复用 apps/web（待定）
```
