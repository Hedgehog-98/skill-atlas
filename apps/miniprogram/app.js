try {
  require('@tencent-ai/workbuddy-analytics').init({ applicationId: '__WORKBUDDY_APPLICATION_ID__' });
} catch (_) {}

App({
  globalData: {
    appName: '技能图谱'
  },
  onLaunch: function () {
    var store = require('./utils/store.js');
    store.init();
  }
});
