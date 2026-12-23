// 技能图谱 · 网页版构建脚本
// 把 apps/miniprogram 的页面 JS / WXML / WXSS 原样搬进浏览器：
//   · 页面 JS 用 esbuild 打成单文件（utils 与 packages/core 副本直接复用）
//   · WXML 在构建期解析成 JSON AST，运行时用同一套数据渲染成 DOM
//   · WXSS 在构建期做 rpx → calc(N * var(--rpx)) 转换，并按页面加作用域前缀
// 运行：node build/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB = path.resolve(__dirname, '..');
const REPO = path.resolve(WEB, '..', '..');
const MP = path.join(REPO, 'apps', 'miniprogram');
const DIST = path.join(WEB, 'dist');
const GEN = path.join(WEB, '.gen');

const PAGES = [
  'index', 'plan', 'badges', 'timeline', 'profile',
  'catalog', 'practice', 'skill-form', 'skill-detail',
  'trial', 'feedback'
];
const TAB_PAGES = ['index', 'plan', 'badges', 'timeline', 'profile'];

// ── WXML 解析 ────────────────────────────────────────────────────
const VOID = new Set(['image', 'input', 'textarea', 'icon']);

function normalizeText(raw) {
  // 把字面量里的换行/缩进压成单空格；{{ }} 内部原样保留
  const segs = raw.split(/(\{\{[\s\S]*?\}\})/g);
  return segs.map(function (s) {
    if (s.startsWith('{{')) return s;
    return s.replace(/\s+/g, ' ');
  }).join('').trim();
}

function parseAttrs(src) {
  const attrs = {};
  const re = /([a-zA-Z0-9_:.-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'))?/g;
  let m;
  while ((m = re.exec(src))) {
    attrs[m[1]] = m[2] !== undefined ? m[2] : (m[3] !== undefined ? m[3] : true);
  }
  return attrs;
}

function parseWxml(src) {
  src = src.replace(/<!--[\s\S]*?-->/g, '');
  const root = { t: 'el', tag: 'root', attrs: {}, children: [] };
  const stack = [root];
  let i = 0;
  const pushText = (raw) => {
    const v = normalizeText(raw);
    if (v) stack[stack.length - 1].children.push({ t: 'txt', v });
  };
  while (i < src.length) {
    const lt = src.indexOf('<', i);
    if (lt < 0) { pushText(src.slice(i)); break; }
    if (lt > i) pushText(src.slice(i, lt));
    let j = lt + 1, q = null;
    while (j < src.length) {
      const c = src[j];
      if (q) { if (c === q) q = null; }
      else if (c === '"' || c === "'") q = c;
      else if (c === '>') break;
      j++;
    }
    const raw = src.slice(lt + 1, j);
    i = j + 1;
    if (raw.startsWith('/')) { if (stack.length > 1) stack.pop(); continue; }
    const selfClose = raw.endsWith('/');
    const inner = selfClose ? raw.slice(0, -1) : raw;
    const m = /^([a-zA-Z0-9_-]+)([\s\S]*)$/.exec(inner);
    if (!m) continue;
    const tag = m[1];
    const node = { t: 'el', tag, attrs: parseAttrs(m[2]), children: [] };
    stack[stack.length - 1].children.push(node);
    if (!selfClose && !VOID.has(tag)) stack.push(node);
  }
  // 给每个元素节点分配稳定 id，运行时用来做 keyed DOM 复用（morph）
  let seq = 0;
  (function walk(n) {
    if (n.t === 'el') { n.id = ++seq; (n.children || []).forEach(walk); }
  })(root);
  return root;
}

// ── WXSS 转换 ────────────────────────────────────────────────────
function rpx(css) {
  return css.replace(/(-?\d*\.?\d+)rpx/g, (_, n) => `calc(${n} * var(--rpx))`);
}

function mapElementSelectors(css) {
  // 只处理真正作为选择器出现的小程序标签（page / view / text）
  css = css.replace(/(^|[}\s,])page(\s*\{)/g, '$1body$2');
  css = css.replace(/(^|[}\s,])view(\s*[,{])/g, '$1.wx-view$2');
  css = css.replace(/(^|[}\s,])text(\s*[,{])/g, '$1.wx-text$2');
  return css;
}

function stripCssComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

// 按页面作用域加前缀；@keyframes 原样保留
function scopeCss(css, scope) {
  css = stripCssComments(css);
  let out = '';
  let i = 0;
  while (i < css.length) {
    const open = css.indexOf('{', i);
    if (open < 0) break;
    const head = css.slice(i, open).trim();
    if (head.startsWith('@keyframes') || head.startsWith('@media') || head.startsWith('@supports')) {
      // 找到匹配的右括号
      let depth = 0, j = open;
      for (; j < css.length; j++) {
        if (css[j] === '{') depth++;
        else if (css[j] === '}') { depth--; if (depth === 0) break; }
      }
      const inner = css.slice(open + 1, j);
      if (head.startsWith('@media') || head.startsWith('@supports')) {
        out += head + ' {' + scopeCss(inner, scope) + '}\n';
      } else {
        out += head + ' {' + inner + '}\n';
      }
      i = j + 1;
      continue;
    }
    const close = css.indexOf('}', open);
    if (close < 0) break;
    const body = css.slice(open + 1, close);
    const sels = head.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
    const mapped = sels.map(function (s) {
      if (!scope) return s;
      // body 选择器（来自 page）在页面作用域里指页面根容器
      if (s === 'body') return scope + ' .wx-page-root';
      return scope + ' ' + s;
    }).join(', ');
    out += mapped + ' {' + body + '}\n';
    i = close + 1;
  }
  return out;
}

// ── 构建 ────────────────────────────────────────────────────────
function ensureDir(p) { fs.mkdirSync(p, { recursive: true }); }
function rmrf(p) { if (fs.existsSync(p)) fs.rmSync(p, { recursive: true, force: true }); }

ensureDir(DIST);
ensureDir(GEN);
rmrf(path.join(GEN, 'pages'));
ensureDir(path.join(GEN, 'pages'));

const pageMeta = [];
ensureDir(path.join(GEN, 'ast'));
for (const p of PAGES) {
  const base = path.join(MP, 'pages', p, p);
  const wxml = parseWxml(fs.readFileSync(base + '.wxml', 'utf8'));
  const json = JSON.parse(fs.readFileSync(base + '.json', 'utf8'));
  fs.writeFileSync(path.join(GEN, 'ast', p + '.json'), JSON.stringify(wxml));
  pageMeta.push({
    id: p,
    route: 'pages/' + p + '/' + p,
    title: json.navigationBarTitleText || '技能图谱',
    tab: TAB_PAGES.indexOf(p) >= 0
  });
}

// 入口（CommonJS 形态：require 顺序 = 页面注册顺序，Page() 调用被逐个捕获）
const entry = [
  "var runtime = require('../src/runtime.js');",
  "var reg = require('../src/registry.js');",
  "var meta = " + JSON.stringify(pageMeta) + ";",
  "var asts = {};"
];
for (const m of pageMeta) {
  entry.push(`asts[${JSON.stringify(m.id)}] = require('./ast/${m.id}.json');`);
  entry.push(`reg.begin(${JSON.stringify(m.id)});`);
  entry.push(`require('${path.relative(GEN, path.join(MP, 'pages', m.id, m.id + '.js')).replace(/\\/g, '/')}');`);
}
entry.push("runtime.boot(meta, asts);");
fs.writeFileSync(path.join(GEN, 'entry.js'), entry.join('\n') + '\n');

await build({
  entryPoints: [path.join(GEN, 'entry.js')],
  bundle: true,
  format: 'iife',
  platform: 'browser',
  target: ['es2018'],
  outfile: path.join(DIST, 'app.js'),
  logLevel: 'warning',
  minify: false
});

// CSS：全局 + 页面作用域
const appCss = rpx(mapElementSelectors(stripCssComments(fs.readFileSync(path.join(MP, 'app.wxss'), 'utf8'))));
let pageCss = '';
for (const m of pageMeta) {
  const src = fs.readFileSync(path.join(MP, 'pages', m.id, m.id + '.wxss'), 'utf8');
  pageCss += scopeCss(rpx(src), '[data-page="' + m.id + '"]') + '\n';
}
// base.css 里的壳层尺寸也按 750rpx 口径书写，这里统一转成 calc(N * var(--rpx))，避免浏览器丢弃非法单位
const baseCss = rpx(fs.readFileSync(path.join(WEB, 'src', 'static', 'base.css'), 'utf8'));
const pcCss = fs.readFileSync(path.join(WEB, 'src', 'static', 'pc.css'), 'utf8');
fs.writeFileSync(path.join(DIST, 'app.css'), baseCss + '\n' + appCss + '\n' + pageCss + '\n' + pcCss);

// 静态文件
fs.copyFileSync(path.join(WEB, 'src', 'static', 'index.html'), path.join(DIST, 'index.html'));

// 资源：只拷贝运行期用到的 png（母版 _svg 不进产物）
function copyAssets(srcDir, dstDir) {
  ensureDir(dstDir);
  for (const name of fs.readdirSync(srcDir)) {
    const s = path.join(srcDir, name);
    const d = path.join(dstDir, name);
    const st = fs.statSync(s);
    if (st.isDirectory()) {
      if (name === '_svg') continue;
      copyAssets(s, d);
    } else if (/\.(png|jpg|jpeg|svg|webp)$/i.test(name)) {
      fs.copyFileSync(s, d);
    }
  }
}
rmrf(path.join(DIST, 'assets'));
copyAssets(path.join(MP, 'assets'), path.join(DIST, 'assets'));

// 额外静态素材（侧栏山形、印章、头像）
const extra = path.join(WEB, 'src', 'static', 'img');
if (fs.existsSync(extra)) copyAssets(extra, path.join(DIST, 'img'));

const size = (f) => (fs.statSync(f).size / 1024).toFixed(1) + 'KB';
console.log('web build ok → dist/  app.js ' + size(path.join(DIST, 'app.js')) + '  app.css ' + size(path.join(DIST, 'app.css')));
