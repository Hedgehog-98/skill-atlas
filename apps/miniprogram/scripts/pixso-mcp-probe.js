/**
 * Pixso 远程 MCP 端到端连通性测试（一次性诊断脚本，不参与小程序打包）
 *
 * 目的：在 WorkBuddy 的「信任」网关之外，独立验证
 *   https://pixso.cn/mcp 的 OAuth 授权 → 令牌交换 → MCP initialize → tools/list
 * 是否真的可用，以及具体暴露哪些工具。
 *
 * 流程：
 *   1. 动态客户端注册（DCR）拿到 client_id
 *   2. PKCE S256 生成 verifier/challenge
 *   3. 本地起 127.0.0.1:8765 接回调，打印授权 URL 等用户点
 *   4. 用 code + verifier 换 access_token
 *   5. 带 Bearer 调 MCP：initialize → tools/list（可选调用只读工具）
 *
 * 安全：令牌只写 /tmp/pixso-token.json（0600），不打印明文、不落仓库。
 */
var http = require('http');
var crypto = require('crypto');
var fs = require('fs');

var PORT = 8765;
var REDIRECT = 'http://127.0.0.1:' + PORT + '/callback';
var TOKEN_FILE = '/tmp/pixso-token.json';

function b64url(buf) {
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function postJson(url, body, headers) {
  return fetch(url, {
    method: 'POST',
    headers: Object.assign({ 'Content-Type': 'application/json' }, headers || {}),
    body: JSON.stringify(body)
  }).then(function (r) {
    return r.text().then(function (t) {
      return { status: r.status, headers: r.headers, text: t };
    });
  });
}

(async function () {
  // ── 1. DCR ────────────────────────────────────────────────
  var reg = await postJson('https://pixso.cn/api/user/pixso/oauth2/register', {
    client_name: 'WorkBuddy Diagnostic',
    redirect_uris: [REDIRECT],
    grant_types: ['authorization_code', 'refresh_token'],
    response_types: ['code'],
    token_endpoint_auth_method: 'none'
  });
  if (reg.status !== 201 && reg.status !== 200) {
    console.error('DCR 失败', reg.status, reg.text.slice(0, 200));
    process.exit(1);
  }
  var clientId = JSON.parse(reg.text).client_id;

  // ── 2. PKCE ───────────────────────────────────────────────
  var verifier = b64url(crypto.randomBytes(48));
  var challenge = b64url(crypto.createHash('sha256').update(verifier).digest());
  var state = b64url(crypto.randomBytes(16));

  var authUrl = 'https://pixso.cn/api/user/pixso/oauth2/authorize'
    + '?response_type=code'
    + '&client_id=' + encodeURIComponent(clientId)
    + '&redirect_uri=' + encodeURIComponent(REDIRECT)
    + '&scope=' + encodeURIComponent('mcp:connect')
    + '&state=' + encodeURIComponent(state)
    + '&code_challenge=' + encodeURIComponent(challenge)
    + '&code_challenge_method=S256';

  console.log('=== 请在浏览器打开下面的链接并完成 Pixso 授权 ===');
  console.log(authUrl);
  console.log('');
  console.log('（本地回调等待中：' + REDIRECT + '）');

  // ── 3. 回调 ───────────────────────────────────────────────
  var code = await new Promise(function (resolve, reject) {
    var srv = http.createServer(function (req, res) {
      var u = new URL(req.url, 'http://127.0.0.1');
      if (u.pathname !== '/callback') { res.writeHead(404); res.end(); return; }
      var c = u.searchParams.get('code');
      var st = u.searchParams.get('state');
      var err = u.searchParams.get('error');
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end('<h2>' + (c ? '授权完成，可以关闭此页' : ('失败：' + (err || 'no code'))) + '</h2>');
      srv.close();
      if (err) return reject(new Error(err));
      if (st !== state) return reject(new Error('state 不匹配'));
      resolve(c);
    });
    srv.listen(PORT, '127.0.0.1');
    setTimeout(function () { srv.close(); reject(new Error('等待回调超时（5 分钟）')); }, 300000);
  });

  console.log('拿到授权码，正在换取令牌…');

  // ── 4. 换令牌 ─────────────────────────────────────────────
  var tok = await fetch('https://pixso.cn/api/user/pixso/oauth2/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code: code,
      redirect_uri: REDIRECT,
      client_id: clientId,
      code_verifier: verifier
    }).toString()
  });
  var tokText = await tok.text();
  if (!tok.ok) {
    console.error('换令牌失败', tok.status, tokText.slice(0, 300));
    process.exit(1);
  }
  var tokJson = JSON.parse(tokText);
  fs.writeFileSync(TOKEN_FILE, JSON.stringify({
    access_token: tokJson.access_token,
    refresh_token: tokJson.refresh_token,
    expires_in: tokJson.expires_in,
    scope: tokJson.scope,
    obtained_at: new Date().toISOString()
  }, null, 2), { mode: 0o600 });
  console.log('令牌已保存（' + TOKEN_FILE + '，0600）');
  console.log('scope:', tokJson.scope, '| expires_in:', tokJson.expires_in);

  // ── 5. MCP 调用 ───────────────────────────────────────────
  var bearer = { Authorization: 'Bearer ' + tokJson.access_token };
  var sessionId = null;

  async function rpc(body) {
    var headers = Object.assign({
      'Content-Type': 'application/json',
      'Accept': 'application/json, text/event-stream'
    }, bearer);
    if (sessionId) headers['mcp-session-id'] = sessionId;
    var r = await fetch('https://pixso.cn/mcp', {
      method: 'POST', headers: headers, body: JSON.stringify(body)
    });
    var sid = r.headers.get('mcp-session-id');
    if (sid) sessionId = sid;
    var text = await r.text();
    // SSE 或纯 JSON 都要能解
    var payload = text;
    if (text.indexOf('data: ') >= 0) {
      var line = text.split('\n').filter(function (l) { return l.indexOf('data: ') === 0; })[0];
      if (line) payload = line.slice(6);
    }
    try { return { status: r.status, json: JSON.parse(payload) }; }
    catch (e) { return { status: r.status, raw: text.slice(0, 400) }; }
  }

  var init = await rpc({
    jsonrpc: '2.0', id: 1, method: 'initialize',
    params: {
      protocolVersion: '2024-11-05',
      capabilities: {},
      clientInfo: { name: 'workbuddy-diagnostic', version: '1.0' }
    }
  });
  console.log('\n=== initialize ===');
  if (init.json && init.json.result) {
    var si = init.json.result.serverInfo || {};
    console.log('server:', si.name, si.version, '| protocol:', init.json.result.protocolVersion);
  } else {
    console.log('失败:', JSON.stringify(init).slice(0, 300));
    process.exit(1);
  }

  // 收到 initialize 结果后按协议发 notifications/initialized
  await rpc({ jsonrpc: '2.0', method: 'notifications/initialized' });

  var list = await rpc({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} });
  console.log('\n=== tools/list ===');
  var tools = (list.json && list.json.result && list.json.result.tools) || [];
  console.log('工具数:', tools.length);
  tools.forEach(function (t) {
    var req = (t.inputSchema && t.inputSchema.required) || [];
    console.log('- ' + t.name + (req.length ? '  (需: ' + req.join(', ') + ')' : ''));
  });

  // ── 6. 试着列顶层画板（最轻的只读调用） ───────────────────
  var frameTool = tools.filter(function (t) {
    return /get_top_level_frames|list_frames|top_level/i.test(t.name);
  })[0];
  if (frameTool) {
    var args = {};
    var props = (frameTool.inputSchema && frameTool.inputSchema.properties) || {};
    Object.keys(props).forEach(function (k) {
      if ((frameTool.inputSchema.required || []).indexOf(k) >= 0) args[k] = '';
    });
    var call = await rpc({
      jsonrpc: '2.0', id: 3, method: 'tools/call',
      params: { name: frameTool.name, arguments: args }
    });
    console.log('\n=== ' + frameTool.name + '（无链接，预期失败，只为验证调用链）===');
    console.log(JSON.stringify(call.json || call.raw).slice(0, 500));
  }

  console.log('\n=== 完成 ===');
})().catch(function (e) {
  console.error('FAILED:', e.message);
  process.exit(1);
});
