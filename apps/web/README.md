# apps/web · 网页版（待建）

目标：浏览器里访问「技能图谱」，界面按 Web 重写，纯逻辑复用 `packages/core`。

## 已拍板

1. **数据存哪**：**纯本地（localStorage / IndexedDB），不接后端**（2026-12-16 用户决定）。
   - 不设账号、不做云同步，与小程序定位一致（PRD Q5 / 4.2 不做清单）。
   - 与小程序、手机端**数据各自独立、互不相通**；跨端搬家靠「导出备份 JSON → 在另一端导入」。
   - 数据层按端各自实现 `StorageAdapter`（规则、视图派生共用 `packages/core`，存储不共用）。
2. **技术选型**：待拍板（原生 TS + Vite 还是框架；`packages/core` 现为 CommonJS，需处理 ESM 互操作或改 ESM）。
3. **复用范围**：视图层（WXML → HTML）重写，纯逻辑复用 `packages/core`。

## 本地存储要点

| 项 | 说明 |
|---|---|
| 容器 | localStorage（小体量足够）或 IndexedDB（记录多时更稳） |
| 容量 | 浏览器配额远大于小程序 1MB 单 key 上限，但容量预警逻辑仍复用 `rules.measureStorage` |
| 丢失场景 | 清浏览器数据、换浏览器、无痕模式关闭即失——比小程序更脆，需在页面明示并保留导出备份入口 |
| 交换格式 | 与小程序同一份 `exportData()` JSON（含 `schemaVersion`），导入走 `rules.migrateState` 迁移 |

当前状态：占位，无代码。
