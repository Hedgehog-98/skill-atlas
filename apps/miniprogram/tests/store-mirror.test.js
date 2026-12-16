// 数据兜底测试：文件系统镜像双写 + Storage 被清后自动恢复
// 运行：node tests/store-mirror.test.js
var pass = 0, fail = 0;
function ok(n, c) { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n); } }

// 模拟一个有文件系统的微信环境：Storage 是内存，文件系统也是内存
function makeEnv(withFS) {
  var mem = {};
  var files = {};
  var wx = {
    getStorageSync: function (k) { return mem[k]; },
    setStorageSync: function (k, v) { mem[k] = v; },
    env: { USER_DATA_PATH: 'wxfile://usr' }
  };
  if (withFS) {
    wx.getFileSystemManager = function () {
      return {
        writeFileSync: function (p, data) { files[p] = data; },
        readFileSync: function (p) {
          if (!(p in files)) { var e = new Error('no such file'); throw e; }
          return files[p];
        },
        accessSync: function (p) { if (!(p in files)) throw new Error('ENOENT'); }
      };
    };
  }
  global.wx = wx;
  delete require.cache[require.resolve('../utils/store.js')];
  return { store: require('../utils/store.js'), mem: mem, files: files };
}

// ---- 无文件系统环境：不能崩，行为与以前一致 ----
var nofs = makeEnv(false);
nofs.store.init();
ok('无文件系统时 init 不崩', !!nofs.store.getState().data);
ok('无文件系统时 hasMirror 为 false', nofs.store.hasMirror() === false);
ok('无文件系统时仍能创建技能', nofs.store.addSkill({ name: '跳绳', domain: 'sports' }).error === null);

// ---- 有文件系统环境：双写 ----
var env = makeEnv(true);
var store = env.store;
store.init();
var mirrorKey = Object.keys(env.files)[0];
ok('写入后生成了镜像文件', !!mirrorKey);
ok('镜像文件落在 USER_DATA_PATH 下', mirrorKey && mirrorKey.indexOf('wxfile://usr/') === 0);
ok('hasMirror 识别到镜像存在', store.hasMirror() === true);

// 改一次数据，镜像应同步更新
store.addSkill({ name: '跳绳双摇', domain: 'sports', motif: 'shoe' });
var mirrorObj = JSON.parse(env.files[mirrorKey]);
var mirroredNames = mirrorObj.skills.map(function (s) { return s.name; });
ok('镜像包含新写入的技能', mirroredNames.indexOf('跳绳双摇') >= 0);
ok('镜像与 Storage 技能数一致', mirrorObj.skills.length === store.getState().data.skills.length);

// ---- 核心场景：Storage 被"清理缓存"清掉，从镜像恢复 ----
var before = store.getState().data;
var beforeCount = before.skills.length;
var beforeNames = before.skills.map(function (s) { return s.name; }).join(',');
env.mem[store.STORAGE_KEY] = undefined; // 模拟清缓存：Storage 没了，文件还在

// 重新加载模块，模拟冷启动
delete require.cache[require.resolve('../utils/store.js')];
var store2 = require('../utils/store.js');
store2.init();
var after = store2.getState().data;
ok('清缓存后能恢复技能数', after && after.skills.length === beforeCount);
ok('清缓存后技能名逐条一致', after && after.skills.map(function (s) { return s.name; }).join(',') === beforeNames);
ok('恢复后已回填 Storage', !!env.mem[store2.STORAGE_KEY]);
ok('回填的 Storage 与恢复数据一致', env.mem[store2.STORAGE_KEY].skills.length === beforeCount);

// ---- 镜像文件损坏：不崩，回落为种子数据（首次启动语义），而不是半截脏数据 ----
var broken = makeEnv(true);
broken.store.init();
broken.files['wxfile://usr/state-mirror.json'] = '{ 这不是 JSON';
broken.mem[broken.store.STORAGE_KEY] = undefined;
delete require.cache[require.resolve('../utils/store.js')];
var store3 = require('../utils/store.js');
var r3 = store3.getState();
ok('镜像损坏时不抛异常', r3 && r3.error === null);
ok('镜像损坏时回落为完整的种子数据', r3.data && r3.data.skills.length > 0);
ok('镜像损坏时不产出半截脏数据', r3.data && r3.data.skills.every(function (s) { return !!s.id && !!s.name; }));
ok('镜像损坏后自我修复镜像文件', (function () {
  try { return JSON.parse(broken.files['wxfile://usr/state-mirror.json']).skills.length > 0; } catch (e) { return false; }
})());

// ---- 清空全部：镜像也要一起清，不能"复活"用户删掉的数据 ----
var env4 = makeEnv(true);
var store4 = env4.store;
store4.init();
store4.clearAll();
var mirror4 = JSON.parse(env4.files['wxfile://usr/state-mirror.json']);
ok('清空后镜像技能数为 0', mirror4.skills.length === 0);
env4.mem[store4.STORAGE_KEY] = undefined;
delete require.cache[require.resolve('../utils/store.js')];
var store5 = require('../utils/store.js');
var afterClear = store5.getState().data;
ok('清空后即便 Storage 丢失也不会复活旧数据', afterClear.skills.length === 0);

// ---- 恢复种子：镜像跟着换 ----
var env6 = makeEnv(true);
var store6 = env6.store;
store6.init();
store6.clearAll();
store6.resetToSeed();
var mirror6 = JSON.parse(env6.files['wxfile://usr/state-mirror.json']);
ok('恢复示例后镜像同步为种子数据', mirror6.skills.length === store6.getState().data.skills.length && mirror6.skills.length > 0);

// ---- 写入失败路径：Storage 抛异常时返回错误码，且不写镜像 ----
var env7 = makeEnv(true);
var store7 = env7.store;
store7.init();
var oldSet = global.wx.setStorageSync;
global.wx.setStorageSync = function () { throw new Error('QuotaExceededError'); };
var res7 = store7.addSkill({ name: '写入应失败', domain: 'other' });
global.wx.setStorageSync = oldSet;
ok('Storage 写入失败返回 CLIENT_EXCEPTION', res7.error === 'CLIENT_EXCEPTION');
ok('写入失败时不污染镜像', JSON.parse(env7.files['wxfile://usr/state-mirror.json']).skills.every(function (s) { return s.name !== '写入应失败'; }));

console.log('\n=== 数据兜底测试: ' + pass + ' passed, ' + fail + ' failed ===');
process.exit(fail === 0 ? 0 : 1);
