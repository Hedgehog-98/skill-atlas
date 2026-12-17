# apps/web · 网页版（H5 + PC）

浏览器里访问「技能图谱」：手机宽度走 750rpx 单列，桌面宽度（≥1080px）自动切 PC 壳层（左栏 + 顶栏 + 多栏内容）。

**线上地址**：https://skill-atlas-34967.app.workbuddy.host/?sharecode=HSVOBCADLV

## 怎么做的（零重写）

| 层 | 做法 |
|---|---|
| 页面逻辑 | **直接复用 `apps/miniprogram/pages/*/*.js`**，不改一行；`Page()` 由 `src/registry.js` 捕获 |
| 模板 | 构建期把 WXML 解析成 JSON AST（`build/build.mjs`），运行时 `src/runtime.js` 渲染成 DOM 并做 keyed morph（输入框保持焦点） |
| 样式 | 构建期把 WXSS 的 `rpx` 转成 `calc(N * var(--rpx))`、按页面加作用域前缀；移动端 `--rpx: calc(100vw / 750)`，PC 端 `--rpx: 0.5px` |
| 数据 | `wx.*` 兼容层：`localStorage` + 内存镜像，**纯本地、不接后端**；跨端搬家靠导出/导入 JSON |
| 纯逻辑 | `packages/core/`（rules / atlas-view / concepts / templates / theme）为真源，`apps/miniprogram/utils/` 为副本，由 `scripts/sync-core.js` 同步、`tests/core-sync.test.js` 校验一致 |

## 目录

```
apps/web/
├─ build/
│  ├─ build.mjs    构建：AST 抽取 + esbuild 打包 + WXSS 转换 + 资源拷贝 → dist/
│  ├─ serve.mjs    本地静态服务器（默认 4173）
│  ├─ shot.mjs     Playwright 截图（H5 390×844 / PC 1440×896，9 页）
│  └─ e2e.mjs      端到端冒烟（引导→详情→打卡→计划→新建→搜索→常用库/两级领域→徽章→主题→导出，52 断言）
├─ src/
│  ├─ runtime.js   运行时：wx 兼容、WXML 渲染与 morph、路由、TabBar / PC 壳层
│  ├─ registry.js  Page()/App() 捕获
│  ├─ router.js    轻量路由句柄
│  ├─ pc-layout.js PC 多栏编排（把单列页面重排成 主列 + 侧栏，对齐 pc-01…05 设计稿）
│  └─ static/      base.css（壳层）、pc.css（桌面适配）、index.html、img/（侧栏山形/印章/头像）
└─ dist/           构建产物（部署目录，~780KB）
```

## 命令

```bash
cd apps/web
npm run build      # 构建到 dist/
npm run serve      # http://127.0.0.1:4173
node build/e2e.mjs # 端到端冒烟（需先 serve）
node build/shot.mjs <输出目录> --both   # 18 张截图
```

## PC 端页面布局

| 页面 | 布局 | 对齐设计稿 |
|---|---|---|
| 图谱 index | 主列：主指标 + 提示 + 标本卡 + 3 列目录；侧栏：领域筛选 / 状态 / 快速统计 | pc-01 |
| 技能详情 skill-detail | 左栏：器材卡 + 操作按钮组；主列：目标 + 49 格痕迹 + 最近 5 条；右栏：子目标 / 前置 / 最近 | pc-02 |
| 练习记录 practice | 主列：汇总 + 技能切换 + 按日列表；侧栏：概览 + 记一笔 | pc-03 |
| 徽章印谱 badges | 主列：印谱头 + 切换 + 7 列印章网格；侧栏：落印规则 + 下一步 | pc-04 |
| 我的 profile | 主列：版权页 + 主指标 + 分组分布；侧栏：其他 / 外观 / 去别处看 / 数据 | pc-05 |
| 计划 / 时间线 / 目录 / 新建表单 | 主列 + 侧栏说明卡（设计稿未覆盖，按同一语言补） | — |

## 与设计稿的已知差异

- PC 端是**真实运行的小程序页面 DOM** 经 `pc-layout.js` 重排，不是静态画稿：数据、交互、空态都是活的，因此局部字号/间距与 `design/h5-pc-20261216` 的静态稿存在 1–3px 级差异；
- 移动端顶部用 `sticky` 导航条（返回 + 标题）替代小程序原生导航栏；
- 移动端 `--rpx = 100vw/750`：在 390px 宽手机上 1rpx≈0.52px，与小程序 375 基准略有比例差，属预期。

## 数据说明

- 首次打开是内置 13 个示例技能（与小程序同一份 `buildSeed`），顶部会弹首次引导（三步），跳过即可；
- 所有修改只存在当前浏览器的 `localStorage`（键前缀 `skill-atlas:`）；换浏览器 / 清站点数据会丢，请在「我的 → 导出备份」先复制 JSON；
- 与小程序、手机端数据互不相通，跨端靠导出 → 导入。
