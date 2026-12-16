// 轻量路由模块：供 runtime 与 pc-layout 共用，避免循环依赖
let hooks = { push: () => {}, switchTab: () => {} };
function bind(h) { hooks = h; }
function push(url) { hooks.push(url); }
function switchTab(url) { hooks.switchTab(url); }
module.exports = { bind, push, switchTab };
