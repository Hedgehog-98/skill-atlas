# apps/web · 网页版（待建）

目标：浏览器里访问同一份「技能图谱」数据与视图，与小程序共享 `packages/core`。

## 待定事项（建仓前需拍板）

1. **数据从哪来**：纯本地（localStorage / IndexedDB）还是接后端同步？——涉及 PRD Q5「本期不做云同步」，做网页版前需重新评估。
2. **技术选型**：原生 TS + Vite 还是框架？（`packages/core` 是 CommonJS，需处理 ESM 互操作或改 ESM）
3. **复用范围**：视图层（WXML → HTML）重写，纯逻辑复用 `packages/core`。

当前状态：占位，无代码。
