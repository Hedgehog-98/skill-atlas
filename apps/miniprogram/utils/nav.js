// 页面跳转的两个兜底。看起来啰嗦，但都是为了修掉「直达进入就卡死」这类问题。
//
// 背景：详情页和表单页都能被外部直接打开（分享卡片、扫码、场景值直达），
// 这时页面栈里只有它自己一层。这种情况下：
//   · wx.navigateBack() 静默失败，用户点了「已删除」还留在那页
//   · 表单页保存成功后同样退不出去
// 所以退栈前先数层数，只有一层就转到对应的 tab 页。

// 返回上一页；没得退就转到指定 tab。
// fallbackTab 传 'pages/index/index' 这种不带前导斜杠的路径。
function back(fallbackTab) {
  var stack = [];
  try { stack = getCurrentPages() || []; } catch (e) { stack = []; }
  if (stack.length > 1) {
    wx.navigateBack();
    return;
  }
  wx.switchTab({ url: '/' + (fallbackTab || 'pages/index/index') });
}

// 延迟返回：先让 Toast 露个脸。
// delay 不能省——立刻返回会让 Toast 一起被切走，用户看不到「已保存」。
// 但延迟期间按钮必须已禁用（页面侧自己管状态），否则连点会重复提交。
function backLater(fallbackTab, delay) {
  var wait = typeof delay === 'number' ? delay : 600;
  setTimeout(function () { back(fallbackTab); }, wait);
}

module.exports = {
  back: back,
  backLater: backLater
};
