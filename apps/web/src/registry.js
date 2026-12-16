// 页面注册器：小程序页面文件顶层调用 Page({...})，浏览器里没有这个全局函数。
// 构建入口在 require 每个页面文件前先 begin(id)，Page() 就把配置登记到该 id 下。
const defs = {};
let currentId = null;

function begin(id) { currentId = id; }

function Page(cfg) {
  if (!currentId) return;
  defs[currentId] = cfg;
}

function App(cfg) {
  window.__appConfig = cfg;
  if (typeof cfg.onLaunch === 'function') cfg.onLaunch.call(cfg);
}

if (typeof window !== 'undefined') {
  window.Page = Page;
  window.App = App;
  window.Component = function () {};
}

module.exports = { begin, Page, App, get: (id) => defs[id], all: defs };
