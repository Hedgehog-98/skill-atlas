#!/usr/bin/env node
// 微信开发者工具 MCP 轻客户端（用于验证编译/预览/截图）
// 端点来源：IDE 安全设置开启服务端口后，监听在 127.0.0.1:<port>
// 用法：node scripts/wx-mcp.js <toolName> '<jsonArgs>'
var http = require('http');

var PORT = Number(process.env.WX_IDE_PORT || 58962);
var TOKEN = process.env.WX_IDE_TOKEN || 'hedgehog';
var sessionId = null;

function post(body, cb) {
  var payload = JSON.stringify(body);
  var headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json, text/event-stream',
    'Authorization': 'Bearer ' + TOKEN,
    'Content-Length': Buffer.byteLength(payload)
  };
  if (sessionId) headers['mcp-session-id'] = sessionId;

  var req = http.request({ host: '127.0.0.1', port: PORT, path: '/mcp', method: 'POST', headers: headers }, function (res) {
    var sid = res.headers['mcp-session-id'];
    if (sid) sessionId = sid;
    var data = '';
    res.on('data', function (d) { data += d; });
    res.on('end', function () {
      var lines = data.split('\n').filter(function (l) { return l.indexOf('data: ') === 0; });
      if (!lines.length) return cb(new Error('no SSE data: ' + data.slice(0, 200)));
      try { cb(null, JSON.parse(lines[0].slice(6))); }
      catch (e) { cb(e); }
    });
  });
  req.on('error', cb);
  req.write(payload);
  req.end();
}

function initialize(cb) {
  post({
    jsonrpc: '2.0', id: 1, method: 'initialize',
    params: { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'probe', version: '1.0' } }
  }, function (err, res) {
    if (err) return cb(err);
    post({ jsonrpc: '2.0', method: 'notifications/initialized' }, function () { cb(null, res); });
  });
}

function callTool(name, args, cb) {
  post({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: name, arguments: args } }, cb);
}

var toolName = process.argv[2];
var toolArgs = process.argv[3] ? JSON.parse(process.argv[3]) : {};

initialize(function (err) {
  if (err) { console.error('INIT_FAIL', err.message); process.exit(1); }
  callTool(toolName, toolArgs, function (err2, res) {
    if (err2) { console.error('CALL_FAIL', err2.message); process.exit(1); }
    if (res.error) { console.error('TOOL_ERROR', JSON.stringify(res.error)); process.exit(2); }
    var out = res.result;
    // 图片内容单独落盘，避免刷屏
    if (out && Array.isArray(out.content)) {
      out.content.forEach(function (c) {
        if (c.type === 'image' && c.data) {
          var fs = require('fs');
          var p = process.env.WX_SHOT_OUT || '/tmp/wx-shot.png';
          fs.writeFileSync(p, Buffer.from(c.data, 'base64'));
          console.log('IMAGE_SAVED ' + p);
        } else if (c.type === 'text') {
          console.log(c.text);
        }
      });
    } else {
      console.log(JSON.stringify(out, null, 2));
    }
  });
});
