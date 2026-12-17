// 技能图谱 · 网页版运行时
// 目标：不改小程序页面代码，把它跑在浏览器里。
//   · wx.* API 用浏览器实现（localStorage + 内存镜像，不接后端）
//   · Page() 收集配置 → 运行时实例（setData / 生命周期 / 事件分发）
//   · WXML AST → 真实 DOM（不引入虚拟 DOM，每次 setData 整页重渲）
//   · 桌面端（≥1080px）套 PC 壳层：左侧栏 + 顶栏 + 内容区；移动端就是 750rpx 页面
const registry = require('./registry.js');
const router = require('./router.js');
const pcLayout = require('./pc-layout.js');

const IS_PC = () => window.innerWidth >= 1080;

// 资源路径去掉前导斜杠：站点部署在子路径下也能加载（相对 index.html）
function relAsset(src) {
  const s = String(src || '');
  return s.replace(/^\/(assets|img)\//, '$1/');
}

// ── wx 兼容层 ───────────────────────────────────────────────────
const STORAGE_PREFIX = 'skill-atlas:';
const mirrorMem = {};

function lsGet(key) {
  try {
    const v = window.localStorage.getItem(STORAGE_PREFIX + key);
    if (v === null) return '';
    return JSON.parse(v);
  } catch (e) { return ''; }
}
function lsSet(key, val) {
  try { window.localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(val)); } catch (e) { /* 配额满静默 */ }
}

const wxShim = {
  env: { USER_DATA_PATH: 'mem://' },
  getStorageSync(key) { return lsGet(key); },
  setStorageSync(key, val) { lsSet(key, val); },
  getFileSystemManager() {
    return {
      writeFileSync(p, data) { mirrorMem[p] = data; },
      readFileSync(p) {
        if (!(p in mirrorMem)) throw new Error('ENOENT');
        return mirrorMem[p];
      },
      accessSync(p) { if (!(p in mirrorMem)) throw new Error('ENOENT'); }
    };
  },
  navigateTo(o) { push(o.url); },
  switchTab(o) { switchTab(o.url); },
  navigateBack() { backFn(); },
  showToast(o) { toast(o.title || ''); },
  showModal(o) { modal(o); },
  setNavigationBarTitle(o) {
    if (o && o.title) {
      const t = document.querySelector('.pc-crumb-last');
      if (t) t.textContent = o.title;
      document.title = o.title + ' · 技能图谱';
    }
  },
  setClipboardData(o) {
    const done = () => { if (typeof o.success === 'function') o.success({}); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(o.data).then(done).catch(() => { fallbackCopy(o.data); done(); });
    } else { fallbackCopy(o.data); done(); }
  },
  setTabBarStyle() {},
  setTabBarItem() {},
  setTabBarBadge() {}
};
window.wx = wxShim;

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); } catch (e) {}
  ta.remove();
}

// ── Toast / Modal ───────────────────────────────────────────────
let toastTimer = null;
function toast(title) {
  let el = document.getElementById('sa-toast');
  if (!el) { el = document.createElement('div'); el.id = 'sa-toast'; document.body.appendChild(el); }
  el.textContent = title;
  el.className = 'sa-toast show';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.className = 'sa-toast'; }, 1800);
}

let modalCurrent = null;
function closeModal() { if (modalCurrent) { modalCurrent.remove(); modalCurrent = null; } }
function modal(o) {
  closeModal();
  const mask = document.createElement('div');
  mask.className = 'sa-modal-mask';
  const box = document.createElement('div');
  box.className = 'sa-modal-box';
  const h = document.createElement('div');
  h.className = 'sa-modal-title'; h.textContent = o.title || '';
  const c = document.createElement('div');
  c.className = 'sa-modal-content'; c.textContent = o.content || '';
  box.appendChild(h); box.appendChild(c);
  const acts = document.createElement('div');
  acts.className = 'sa-modal-actions';
  if (o.showCancel !== false) {
    const cancel = document.createElement('div');
    cancel.className = 'sa-modal-btn sa-modal-cancel';
    cancel.textContent = o.cancelText || '取消';
    cancel.onclick = () => { closeModal(); if (o.success) o.success({ cancel: true, confirm: false }); };
    acts.appendChild(cancel);
  }
  const ok = document.createElement('div');
  ok.className = 'sa-modal-btn sa-modal-ok';
  ok.style.color = o.confirmColor || 'var(--accent)';
  ok.textContent = o.confirmText || '确定';
  ok.onclick = () => { closeModal(); if (o.success) o.success({ confirm: true, cancel: false }); };
  acts.appendChild(ok);
  box.appendChild(acts);
  mask.appendChild(box);
  mask.addEventListener('click', (e) => {
    if (e.target === mask) { closeModal(); if (o.fail) o.fail(); }
  });
  document.body.appendChild(mask);
  modalCurrent = mask;
}

// ── 页面实例 ────────────────────────────────────────────────────
const pageStack = [];
window.getCurrentPages = () => pageStack.map((p) => p.page);

function setPath(obj, keyPath, value) {
  const parts = keyPath.replace(/\[(\d+)\]/g, '.$1').split('.');
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    if (cur[parts[i]] == null) cur[parts[i]] = {};
    cur = cur[parts[i]];
  }
  cur[parts[parts.length - 1]] = value;
}

let current = null;
let currentMeta = null;

function makeInstance(def, options) {
  const inst = {
    data: JSON.parse(JSON.stringify(def.data || {})),
    _def: def,
    _dirty: false,
    setData(patch, cb) {
      for (const k in patch) if (Object.prototype.hasOwnProperty.call(patch, k)) {
        if (k.indexOf('.') >= 0 || k.indexOf('[') >= 0) setPath(inst.data, k, patch[k]);
        else inst.data[k] = patch[k];
      }
      inst._dirty = true;
      if (inst === current) scheduleRender();
      if (typeof cb === 'function') {
        const f = cb.bind(inst);
        if (inst === current) Promise.resolve().then(() => { if (inst === current) f(); });
        else f();
      }
    }
  };
  for (const k in def) if (typeof def[k] === 'function') inst[k] = def[k].bind(inst);
  return inst;
}

let renderQueued = false;
function scheduleRender() {
  if (renderQueued) return;
  renderQueued = true;
  Promise.resolve().then(() => { renderQueued = false; if (current) render(); });
}

// ── WXML 表达式 ─────────────────────────────────────────────────
function evalExpr(expr, scope) {
  try {
    // eslint-disable-next-line no-new-func
    const fn = new Function('__scope', 'with (__scope) { return (' + expr + '); }');
    return fn(scope);
  } catch (e) { return undefined; }
}

function interpolate(str, scope) {
  if (typeof str !== 'string' || str.indexOf('{{') < 0) return str;
  const t = str.trim();
  if (t.indexOf('{{') === 0 && t.lastIndexOf('}}') === t.length - 2) {
    const m = /^\{\{([\s\S]*?)\}\}$/.exec(t);
    if (m && m[1].indexOf('}}') < 0) return evalExpr(m[1], scope);
  }
  return str.replace(/\{\{([\s\S]*?)\}\}/g, (_, e) => {
    const v = evalExpr(e, scope);
    return v == null ? '' : String(v);
  });
}

// ── AST → DOM ───────────────────────────────────────────────────
function attrValue(node, name, scope) {
  const raw = node.attrs[name];
  if (raw === undefined) return undefined;
  if (raw === true) return true;
  return interpolate(raw, scope);
}

function makeEl(tag) {
  if (tag === 'text') return document.createElement('span');
  if (tag === 'image') return document.createElement('img');
  if (tag === 'input') return document.createElement('input');
  if (tag === 'textarea') return document.createElement('textarea');
  if (tag === 'scroll-view') return document.createElement('div');
  if (tag === 'picker') return document.createElement('div');
  if (tag === 'block') return document.createDocumentFragment();
  return document.createElement('div');
}

const EVENT_MAP = { tap: 'click', input: 'input', change: 'change', focus: 'focus', blur: 'blur', confirm: 'keydown' };

function readDataset(node, scope) {
  const dataset = {};
  for (const dk in node.attrs) {
    if (dk.indexOf('data-') === 0) {
      const name = dk.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      dataset[name] = interpolate(node.attrs[dk], scope);
    }
  }
  return dataset;
}

function bindEvents(node, el, scope, inst) {
  const attrs = node.attrs;
  for (const key in attrs) {
    const m = /^(bind|catch)([a-z]+)$/.exec(key);
    if (!m) continue;
    const isCatch = m[1] === 'catch';
    const evName = m[2];
    const handlerName = attrs[key];
    // 可点元素挂 .sa-tap（指针 + 悬停反馈）；遮罩与弹层容器不挂
    if (evName === 'tap' && handlerName !== 'noop' && !el.classList.contains('mask') && !el.classList.contains('sheet-panel')) {
      el.classList.add('sa-tap');
    }
    if (!handlerName || typeof inst[handlerName] !== 'function') continue;
    const domEv = EVENT_MAP[evName] || evName;
    el.addEventListener(domEv, (ev) => {
      if (isCatch) ev.stopPropagation();
      if (evName === 'confirm' && ev.key !== 'Enter') return;
      const liveNode = el.__node || node;
      const liveScope = el.__scope || scope;
      const dataset = readDataset(liveNode, liveScope);
      let detail = {};
      if (evName === 'input' || evName === 'change' || evName === 'confirm') detail = { value: ev.target.value };
      if (evName === 'focus' || evName === 'blur') {
        // 程序化恢复焦点时不要再触发页面的 focus/blur 处理器，否则会 setData → 重渲 → 再 focus 死循环
        if (restoringFocus) return;
        // 整页重渲会摘掉旧输入框，浏览器对已脱离文档的节点补发 blur——
        // 那不是用户离开，不能当成失焦去清 focus 状态。
        if (evName === 'blur' && el.isConnected === false) return;
      }
      const e = { currentTarget: { dataset }, target: { dataset }, detail, type: evName };
      const res = inst[handlerName](e);
      if (res === false && ev.preventDefault) ev.preventDefault();
    });
  }
}

function applyHover(node, el, scope) {
  const hc = node.attrs['hover-class'];
  if (!hc) return;
  const cls = String(interpolate(hc, scope) || '');
  if (!cls) return;
  el.classList.add('sa-tap');
  const down = () => el.classList.add(cls);
  const up = () => el.classList.remove(cls);
  el.addEventListener('pointerdown', down);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointerleave', up);
  el.addEventListener('pointercancel', up);
  // 桌面端鼠标悬停也给按压态：小程序里 hover-class 只对应手指按下，
  // 但网页版用户用鼠标时「移上去没反应」会以为按钮点不动。
  const canHover = typeof window.matchMedia === 'function' && window.matchMedia('(hover: hover)').matches;
  if (canHover) {
    el.addEventListener('mouseenter', down);
    el.addEventListener('mouseleave', up);
  }
}

function renderChildren(children, scope, inst, keyPrefix) {
  const frag = document.createDocumentFragment();
  let prevIf = null;
  for (const child of children) {
    if (child.t === 'txt') {
      const v = interpolate(child.v, scope);
      if (v !== '' && v != null) frag.appendChild(document.createTextNode(String(v)));
      prevIf = null;
      continue;
    }
    const attrs = child.attrs;
    if ('wx:if' in attrs) {
      const ok = !!interpolate(attrs['wx:if'], scope);
      prevIf = ok;
      if (!ok) continue;
    } else if ('wx:elif' in attrs) {
      if (prevIf) continue;
      const ok = !!interpolate(attrs['wx:elif'], scope);
      prevIf = ok;
      if (!ok) continue;
    } else if ('wx:else' in attrs) {
      if (prevIf) { prevIf = null; continue; }
      prevIf = null;
    } else {
      prevIf = null;
    }
    if ('wx:for' in attrs) {
      const arrRaw = interpolate(attrs['wx:for'], scope);
      const arr = Array.isArray(arrRaw) ? arrRaw : (typeof arrRaw === 'number' ? Array.from({ length: arrRaw }, (_, i) => i) : []);
      const itemName = attrs['wx:for-item'] || 'item';
      const idxName = attrs['wx:for-index'] || 'index';
      for (let i = 0; i < arr.length; i++) {
        const s = Object.create(scope);
        s[itemName] = arr[i];
        s[idxName] = i;
        const el = renderNode(child, s, inst, (keyPrefix || '') + '/' + child.id + '#' + i);
        if (el) frag.appendChild(el);
      }
      continue;
    }
    const el = renderNode(child, scope, inst, (keyPrefix || '') + '/' + child.id);
    if (el) frag.appendChild(el);
  }
  return frag;
}

function renderNode(node, scope, inst, key) {
  const tag = node.tag;
  if (tag === 'block') return renderChildren(node.children, scope, inst, key);
  const el = makeEl(tag);
  const attrs = node.attrs;
  if (key) el.setAttribute('data-k', key);

  if (tag === 'text') {
    el.className = 'wx-text';
  } else if (tag === 'image') {
    const src = attrValue(node, 'src', scope);
    if (src) el.setAttribute('src', relAsset(src));
    el.setAttribute('draggable', 'false');
    el.className = 'wx-image';
    if (attrs.mode === 'aspectFit') el.style.objectFit = 'contain';
    else if (attrs.mode === 'aspectFill') el.style.objectFit = 'cover';
    else if (attrs.mode === 'widthFix') el.style.height = 'auto';
  } else if (tag === 'input') {
    if (key) el.setAttribute('data-uid', key);
    const type = attrs.type || 'text';
    el.setAttribute('type', type === 'number' ? 'text' : type);
    if (type === 'number') el.setAttribute('inputmode', 'decimal');
    if (attrs.placeholder) el.setAttribute('placeholder', String(attrValue(node, 'placeholder', scope) || ''));
    if (attrs.maxlength && attrs.maxlength !== '-1') el.setAttribute('maxlength', String(attrs.maxlength));
    const val = attrValue(node, 'value', scope);
    el.value = val == null ? '' : String(val);
    el.className = 'wx-input';
  } else if (tag === 'textarea') {
    if (key) el.setAttribute('data-uid', key);
    if (attrs.placeholder) el.setAttribute('placeholder', String(attrValue(node, 'placeholder', scope) || ''));
    if (attrs.maxlength && attrs.maxlength !== '-1') el.setAttribute('maxlength', String(attrs.maxlength));
    const val = attrValue(node, 'value', scope);
    el.value = val == null ? '' : String(val);
    el.className = 'wx-textarea';
  } else if (tag === 'picker') {
    el.className = 'wx-picker sa-tap';
  } else if (tag === 'scroll-view') {
    el.className = 'wx-view wx-scroll' + ('scroll-x' in attrs ? ' wx-scroll-x' : '') + ('scroll-y' in attrs ? ' wx-scroll-y' : '');
  } else {
    el.className = 'wx-view';
  }

  // class / style（image 也要合并）
  const cls = attrValue(node, 'class', scope);
  if (cls) el.className = (el.className ? el.className + ' ' : '') + String(cls);
  const st = attrValue(node, 'style', scope);
  if (st) el.setAttribute('style', String(st));
  // placeholder-class：给 input/textarea 一个占位样式类（浏览器 ::placeholder 走全局规则，这里挂上以便统一）
  if ((tag === 'input' || tag === 'textarea') && attrs['placeholder-class']) {
    el.classList.add(String(attrs['placeholder-class']));
  }

  // 事件处理器在触发时读 el.__node / el.__scope：morph 复用旧节点时会把它们换成
  // 新树的（作用域是新的），否则 wx:for 里复用节点的 dataset 会读到上一次渲染的旧 item。
  el.__node = node;
  el.__scope = scope;
  if (tag === 'picker') bindPicker(node, el, scope, inst);
  bindEvents(node, el, scope, inst);
  applyHover(node, el, scope);

  if (tag !== 'input' && tag !== 'textarea' && tag !== 'image') {
    el.appendChild(renderChildren(node.children, scope, inst, key));
  }
  return el;
}

// picker：selector 用原生 <select>，date 用 <input type="date">，叠在原容器上
function bindPicker(node, el, scope, inst) {
  const attrs = node.attrs;
  const mode = attrs.mode || 'selector';
  const handler = attrs.bindchange;
  const rawRange = attrValue(node, 'range', scope);
  const range = Array.isArray(rawRange) ? rawRange : [];
  const rangeKey = attrs['range-key'] || '';
  const curVal = attrValue(node, 'value', scope);
  let ctrl;
  if (mode === 'date') {
    ctrl = document.createElement('input');
    ctrl.type = 'date';
    ctrl.value = curVal || '';
  } else {
    ctrl = document.createElement('select');
    range.forEach((opt, idx) => {
      const o = document.createElement('option');
      o.value = String(idx);
      o.textContent = rangeKey ? String(opt && opt[rangeKey] != null ? opt[rangeKey] : '') : String(opt);
      if (String(idx) === String(curVal)) o.selected = true;
      ctrl.appendChild(o);
    });
  }
  ctrl.className = 'sa-picker-native';
  ctrl.addEventListener('change', (ev) => {
    const fn = inst[handler];
    if (typeof fn === 'function') {
      fn({ currentTarget: { dataset: readDataset(el.__node || node, el.__scope || scope) }, detail: { value: mode === 'date' ? ev.target.value : Number(ev.target.value) } });
    }
  });
  el.appendChild(ctrl);
}

// ── 焦点保持 ────────────────────────────────────────────────────
// 每次 input/change 事件都记下「哪个输入框、值是什么、光标在哪」。
// 整页重渲时浏览器会重建 DOM，旧节点的输入值（用户刚敲进去的字符）会丢；
// 所以渲染前把最新值写回 data 对应位置，保证重渲出来的是用户看到的那个值。
let focusInfo = null;
let pendingInput = null;
let restoringFocus = false;

function inputPathOf(el) {
  const scope = el.closest('[data-page]');
  if (!scope) return null;
  const path = [];
  let n = el;
  while (n && n !== scope) {
    const parent = n.parentNode;
    path.unshift(Array.prototype.indexOf.call(parent.children, n));
    n = parent;
  }
  return { page: scope.getAttribute('data-page'), path, uid: el.getAttribute('data-uid') || '' };
}

// 正在用输入法组字（中文/日文候选态）：此时任何 value 回写都会打断组字，
// 典型表现是「乒乓球」被打乱成「球乓乒」。组字期间一律不动 DOM 的 value。
let composingEl = null;
function isComposingEl(el) { return composingEl === el || (el && el.__composing); }

function snapshotInput(el) {
  const info = inputPathOf(el);
  if (!info) return;
  const start = el.selectionStart || 0;
  const end = el.selectionEnd || 0;
  pendingInput = {
    page: info.page,
    path: info.path,
    uid: info.uid,
    value: el.value,
    start,
    end
  };
  // 关键：每次输入都要把光标位置写回 focusInfo。
  // 只靠 focusin 记录的话，光标会一直停在「刚聚焦时」的位置（通常是 0），
  // 重渲后 restoreFocus 把光标拉回开头，下一个字就插到前面——「乒乓球」变「球乓乒」。
  if (focusInfo && focusInfo.page === info.page &&
      ((focusInfo.uid && focusInfo.uid === info.uid) || !focusInfo.uid)) {
    focusInfo.path = info.path;
    focusInfo.uid = info.uid;
    focusInfo.start = start;
    focusInfo.end = end;
  }
}

function flushPendingInput() {
  if (!pendingInput || !current) return;
  const d = current.data || {};
  // 只对已知的文本字段做兜底：事件处理器没同步更新 data 时，用输入框里的真实值覆盖
  const keys = ['name', 'goal', 'whyLearn', 'planTitle', 'formContent', 'formDuration', 'formNote',
    'editName', 'editTitle', 'importText', 'practiceContent', 'practiceDuration', 'noteValue', 'keyword'];
  for (const k of keys) {
    if (typeof d[k] === 'string' && pendingInput.rawKey === k) { d[k] = pendingInput.value; break; }
  }
  pendingInput = null;
}

function rememberFocus(el) {
  if (!el || !el.closest) return;
  const info = inputPathOf(el);
  if (!info) return;
  focusInfo = {
    page: info.page,
    path: info.path,
    uid: info.uid,
    start: el.selectionStart || 0,
    end: el.selectionEnd || 0
  };
}
function restoreFocus() {
  if (!focusInfo) return;
  const scope = document.querySelector('[data-page="' + focusInfo.page + '"]');
  if (!scope) { focusInfo = null; return; }
  let n = null;
  if (focusInfo.uid) {
    try { n = scope.querySelector('[data-uid="' + focusInfo.uid.replace(/"/g, '\\"') + '"]'); } catch (e) { n = null; }
  }
  if (!n) {
    let cur = scope;
    for (const i of focusInfo.path) {
      if (!cur || !cur.children || !cur.children[i]) { cur = null; break; }
      cur = cur.children[i];
    }
    n = cur;
  }
  if (n && n.focus && n.tagName !== 'DIV') {
    // 输入法组字中：不要抢焦点、不要重设选区，否则会把候选串打乱
    if (isComposingEl(n) || composingEl) return;
    if (document.activeElement === n) return;
    restoringFocus = true;
    try {
      n.focus();
      try { n.setSelectionRange(focusInfo.start, focusInfo.end); } catch (e) {}
    } finally { restoringFocus = false; }
    // 不在这里清空：focus 处理器会 setData 再触发一次渲染，
    // 下一次 restoreFocus 仍需要它；用户点到别处时由全局 click 监听清掉。
  }
}


// ── 轻量 DOM 复用（morph）──────────────────────────────────────
// 每次 setData 重建整棵子树会让输入框被摘掉：光标丢、输入中断。
// 这里把新树「合并」进旧树：标签与结构一致的节点原地复用（只更新属性/文本），
// 结构变化才替换节点。输入框因此能保持焦点与光标，同时 DOM 始终反映最新 data。
function sameTag(a, b) {
  return a && b && a.nodeType === 1 && b.nodeType === 1 && a.tagName === b.tagName;
}

function morphNode(oldNode, newNode) {
  if (oldNode.nodeType !== newNode.nodeType) { oldNode.replaceWith(newNode); return newNode; }
  if (oldNode.nodeType === 3) {
    if (oldNode.nodeValue !== newNode.nodeValue) oldNode.nodeValue = newNode.nodeValue;
    return oldNode;
  }
  if (oldNode.nodeType !== 1) { oldNode.replaceWith(newNode); return newNode; }
  if (oldNode.tagName !== newNode.tagName) { oldNode.replaceWith(newNode); return newNode; }

  const tag = oldNode.tagName;
  const isField = tag === 'INPUT' || tag === 'TEXTAREA';

  // 属性：class / style / 其他
  if (oldNode.getAttribute('class') !== newNode.getAttribute('class')) {
    oldNode.setAttribute('class', newNode.getAttribute('class') || '');
  }
  const newStyle = newNode.getAttribute('style');
  if ((oldNode.getAttribute('style') || '') !== (newStyle || '')) {
    if (newStyle) oldNode.setAttribute('style', newStyle); else oldNode.removeAttribute('style');
  }
  if (tag === 'IMG') {
    const ns = newNode.getAttribute('src') || '';
    if ((oldNode.getAttribute('src') || '') !== ns) oldNode.setAttribute('src', ns);
  }
  if (tag === 'INPUT' || tag === 'TEXTAREA') {
    if (oldNode.getAttribute('placeholder') !== newNode.getAttribute('placeholder')) {
      oldNode.setAttribute('placeholder', newNode.getAttribute('placeholder') || '');
    }
    // 只在不聚焦时同步 value：用户正在敲的时候以用户输入为准
    if (document.activeElement !== oldNode && !isComposingEl(oldNode)) {
      if (oldNode.value !== newNode.value) oldNode.value = newNode.value;
    }
    return oldNode;
  }

  // 事件绑定用的「当前 AST 节点 + 作用域」跟着新树走（wx:for 复用节点时 dataset 才是新的）
  if (newNode.__node) oldNode.__node = newNode.__node;
  if (newNode.__scope) oldNode.__scope = newNode.__scope;
  // 子节点合并：keyed 节点按 data-k 对齐；无 key 的节点（文本、PC 编排容器）按同类顺序复用
  morphChildren(oldNode, Array.from(newNode.childNodes));
  return oldNode;
}

function morphChildren(oldNode, newKids) {
  const oldKids = Array.from(oldNode.childNodes);
  const oldByKey = new Map();
  oldKids.forEach((k) => {
    if (k.nodeType === 1) {
      const key = k.getAttribute('data-k');
      if (key) oldByKey.set(key, k);
    }
  });
  const reused = new Set();
  const result = [];
  for (let i = 0; i < newKids.length; i++) {
    const nk = newKids[i];
    let match = null;
    if (nk.nodeType === 1 && nk.getAttribute('data-k')) {
      match = oldByKey.get(nk.getAttribute('data-k')) || null;
    } else {
      match = oldKids.find((o) => !reused.has(o) && o.nodeType === nk.nodeType &&
        (nk.nodeType !== 1 || o.tagName === nk.tagName)) || null;
    }
    if (match) {
      reused.add(match);
      morphNode(match, nk);
      result.push(match);
    } else {
      result.push(nk);
    }
  }
  result.forEach((node, i) => {
    const cur = oldNode.childNodes[i];
    if (cur !== node) oldNode.insertBefore(node, cur || null);
  });
  oldKids.forEach((o) => { if (!reused.has(o) && o.parentNode === oldNode) oldNode.removeChild(o); });
}

// ── 渲染入口 ────────────────────────────────────────────────────
let asts = {};
const routeMeta = {};
let lastScroll = 0;

function buildPageDom(inst, metaItem) {
  const ast = asts[metaItem.id];
  const page = document.createElement('div');
  page.className = 'wx-page-root';
  page.setAttribute('data-page', metaItem.id);
  const scope = Object.create(null);
  for (const k in inst.data) scope[k] = inst.data[k];
  page.appendChild(renderChildren(ast.children, scope, inst));
  return page;
}

function render() {
  if (!current || !currentMeta) return;
  if (!asts[currentMeta.id]) return;
  // 记录滚动位置
  const oldSc = document.querySelector('.sa-scroll');
  if (oldSc) lastScroll = oldSc.scrollTop;

  const inst = current;
  const oldRoot = document.getElementById('sa-root');
  const sameShell = oldRoot && oldRoot.getAttribute('data-shell-page') === currentMeta.id &&
    oldRoot.getAttribute('data-shell-mode') === (IS_PC() ? 'pc' : 'mobile');

  if (sameShell && oldRoot._pageEl && oldRoot._pageEl.isConnected) {
    // 同页同模式：合并进现有 DOM（输入框保持焦点）
    const fresh = buildPageDom(inst, currentMeta);
    if (IS_PC()) {
      try { pcLayout.arrange(fresh, currentMeta, inst, fresh); } catch (e) { console.error('pc-layout', e); }
    }
    morphNode(oldRoot._pageEl, fresh);
    // 顶栏/侧栏上的动态文本（如昵称、面包屑）轻量刷新
    const sideUser = oldRoot.querySelector('.pc-side-user span');
    if (sideUser) sideUser.textContent = (inst.data.profile && inst.data.profile.name) || '学习者';
    const ava = oldRoot.querySelector('.pc-top-ava');
    if (ava) ava.textContent = ((inst.data.profile && inst.data.profile.name) || '学').slice(0, 1);
    // PC 目录页侧栏「分组」卡：切常用视图/清除筛选后统计要跟着变（数据在 inst.data 里）
    const sideCard = oldRoot.querySelector('.pc-col-side .pc-card');
    if (currentMeta.id === 'catalog' && sideCard) {
      const isLib = inst.data.activeQuick === 'lib';
      const secList = isLib ? (inst.data.commonGroups || []) : (inst.data.sections || []);
      const kicker = sideCard.querySelector('.pc-card-kicker');
      if (kicker && kicker.childNodes[0]) {
        kicker.childNodes[0].nodeValue = isLib ? '常用技能库' : '分组';
        const tag = kicker.querySelector('.pc-card-tag');
        if (tag) tag.textContent = (isLib ? (inst.data.commonCount || 0) : (inst.data.totalCount || 0)) + ' 项';
      }
      const kvs = sideCard.querySelectorAll('.pc-kv');
      if (kvs.length === secList.length) {
        secList.forEach((sec, i) => {
          const kv = kvs[i];
          if (!kv) return;
          const b = kv.querySelector('b');
          if (b) b.textContent = String(sec.items.length);
        });
      }
    }
    // 面包屑：详情页技能名等是异步 setData 后才有的，每次合并后重算一遍
    const crumb = oldRoot.querySelector('.pc-crumb');
    if (crumb) {
      const parts = crumbFor(currentMeta, inst);
      crumb.innerHTML = '<span class="pc-crumb-arrow">›</span> ' + parts.map((p, i) =>
        i === parts.length - 1 && parts.length > 1
          ? '<b class="pc-crumb-last">' + escapeHtml(p) + '</b>'
          : escapeHtml(p)
      ).join(' <span class="pc-crumb-arrow">/</span> ');
    }
    // 主题切换：壳层类名同步
    if (IS_PC()) {
      oldRoot.className = 'sa-shell sa-shell-pc ' + (inst.data.themeClass || 'theme-ink');
    } else {
      oldRoot.className = 'sa-shell sa-shell-mobile ' + (inst.data.themeClass || 'theme-ink');
    }
    if (oldSc) { const sc = oldRoot.querySelector('.sa-scroll'); if (sc) sc.scrollTop = lastScroll; }
    restoreFocus();
    return;
  }

  const page = buildPageDom(inst, currentMeta);
  let shell;
  if (IS_PC()) shell = buildPcShell(page, currentMeta, inst);
  else shell = buildMobileShell(page, currentMeta, inst);
  shell.id = 'sa-root';
  shell.setAttribute('data-shell-page', currentMeta.id);
  shell.setAttribute('data-shell-mode', IS_PC() ? 'pc' : 'mobile');
  shell._pageEl = page;

  if (oldRoot) oldRoot.replaceWith(shell); else document.body.appendChild(shell);
  if (IS_PC()) {
    try { pcLayout.arrange(page, currentMeta, inst, shell); } catch (e) { console.error('pc-layout', e); }
  }
  const sc = shell.querySelector('.sa-scroll');
  if (sc) sc.scrollTop = lastScroll;
  restoreFocus();
}

function mobileTitle(metaItem, inst) {
  const d = inst.data || {};
  if (metaItem.id === 'skill-form') return d.isEdit ? '编辑技能' : '新建技能';
  if (metaItem.id === 'skill-detail') return (d.skill && d.skill.name) || metaItem.title;
  return metaItem.title;
}

function buildMobileNav(metaItem, inst) {
  const nav = document.createElement('div');
  nav.className = 'sa-navbar';
  const back = document.createElement('div');
  back.className = 'sa-nav-back';
  back.innerHTML = '<svg viewBox="0 0 24 24"><path d="M15 5 8 12l7 7"/></svg>';
  back.onclick = () => backFn();
  const title = document.createElement('div');
  title.className = 'sa-nav-title';
  title.textContent = mobileTitle(metaItem, inst);
  const more = document.createElement('div');
  more.className = 'sa-nav-more';
  more.textContent = '···';
  more.onclick = () => push('/pages/catalog/catalog');
  nav.appendChild(back); nav.appendChild(title); nav.appendChild(more);
  return nav;
}

function buildMobileShell(page, metaItem, inst) {
  const shell = document.createElement('div');
  shell.className = 'sa-shell sa-shell-mobile ' + (inst.data.themeClass || 'theme-ink');
  const scroll = document.createElement('div');
  scroll.className = 'sa-scroll';
  if (!metaItem.tab) scroll.appendChild(buildMobileNav(metaItem, inst));
  scroll.appendChild(page);
  shell.appendChild(scroll);
  if (metaItem.tab) shell.appendChild(buildTabBar(metaItem, inst));
  return shell;
}

function buildPcShell(page, metaItem, inst) {
  const shell = document.createElement('div');
  shell.className = 'sa-shell sa-shell-pc ' + (inst.data.themeClass || 'theme-ink');
  shell.appendChild(buildPcSide(metaItem, inst));
  const main = document.createElement('div');
  main.className = 'pc-main';
  main.appendChild(buildPcTopbar(metaItem, inst));
  const scroll = document.createElement('div');
  scroll.className = 'sa-scroll pc-scroll';
  const content = document.createElement('div');
  content.className = 'pc-content';
  content.appendChild(page);
  scroll.appendChild(content);
  main.appendChild(scroll);
  shell.appendChild(main);
  return shell;
}

// ── TabBar（移动端）────────────────────────────────────────────
const TAB_DEFS = [
  { route: 'pages/index/index', text: '图谱', icon: 'atlas' },
  { route: 'pages/plan/plan', text: '计划', icon: 'plan' },
  { route: 'pages/badges/badges', text: '徽章', icon: 'badges' },
  { route: 'pages/timeline/timeline', text: '时间线', icon: 'timeline' },
  { route: 'pages/profile/profile', text: '我的', icon: 'profile' }
];

function buildTabBar(metaItem, inst) {
  const bar = document.createElement('div');
  bar.className = 'sa-tabbar';
  const themeId = inst.data.themeClass === 'theme-indigo' ? 'indigo' : 'ink';
  TAB_DEFS.forEach((t) => {
    const on = t.route === metaItem.route;
    const item = document.createElement('div');
    item.className = 'sa-tab' + (on ? ' on' : '');
    const img = document.createElement('img');
    img.src = relAsset('/assets/tabbar/' + t.icon + (on ? '-active' + (themeId === 'indigo' ? '-indigo' : '') : '') + '.png');
    img.alt = '';
    const label = document.createElement('span');
    label.textContent = t.text;
    item.appendChild(img); item.appendChild(label);
    item.onclick = () => { if (!on) switchTab('/' + t.route); };
    bar.appendChild(item);
  });
  return bar;
}

// ── PC 壳层 ────────────────────────────────────────────────────
const NAV_ICONS = {
  atlas: '<svg viewBox="0 0 24 24"><circle cx="6" cy="6" r="2.4"/><circle cx="18" cy="6" r="2.4"/><circle cx="12" cy="18" r="2.4"/><path d="M8 7.2 10.6 15.6M16 7.2 13.4 15.6M8.4 6h7.2"/></svg>',
  plan: '<svg viewBox="0 0 24 24"><rect x="4" y="5.5" width="16" height="14" rx="2"/><path d="M4 10h16M8 3.5v4M16 3.5v4"/></svg>',
  badges: '<svg viewBox="0 0 24 24"><circle cx="12" cy="9.5" r="5"/><circle cx="12" cy="9.5" r="1.6"/><path d="M8.6 14.2 7.4 20l4.6-2.3 4.6 2.3-1.2-5.8"/></svg>',
  timeline: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3.2 2"/></svg>',
  profile: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8.4" r="3.6"/><path d="M5.2 19.2c1.2-3.2 3.8-4.6 6.8-4.6s5.6 1.4 6.8 4.6"/></svg>'
};

function escapeHtml(s) { return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

function currentTabRoute(metaItem) {
  const map = { catalog: 'index', 'skill-form': 'index', 'skill-detail': 'index', practice: 'index' };
  if (map[metaItem.id]) return 'pages/' + map[metaItem.id] + '/' + map[metaItem.id];
  return metaItem.route;
}

function buildPcSide(metaItem, inst) {
  const side = document.createElement('aside');
  side.className = 'pc-side';
  const activeRoute = currentTabRoute(metaItem);
  const profile = inst.data.profile || {};
  side.innerHTML =
    '<div class="pc-brand"><img src="img/brand-seal.png" alt=""><b>技能图谱</b></div>' +
    '<div class="pc-nav">' +
    TAB_DEFS.map((t) => '<div class="pc-nav-item' + (t.route === activeRoute ? ' on' : '') + '" data-route="' + t.route + '">' + NAV_ICONS[t.icon] + t.text + '</div>').join('') +
    '</div>' +
    '<img class="pc-side-mountain" src="img/sidebar-mountain.png" alt="">' +
    '<div class="pc-side-user"><img src="img/avatar.png" alt=""><span>' + escapeHtml(profile.name || '学习者') + '</span></div>';
  side.querySelectorAll('.pc-nav-item').forEach((el) => {
    el.onclick = () => switchTab('/' + el.getAttribute('data-route'));
  });
  return side;
}

function crumbFor(metaItem, inst) {
  const d = inst.data || {};
  const base = {
    index: ['图谱'], plan: ['计划'], badges: ['徽章', '印谱'], timeline: ['时间线'], profile: ['我的'],
    catalog: ['图谱', '技能目录'], practice: ['图谱', '练习记录'],
    'skill-form': ['图谱', d.isEdit ? '编辑技能' : '新建技能'],
    'skill-detail': ['图谱', (d.skill && d.skill.domainName) || '技能', (d.skill && d.skill.name) || '']
  }[metaItem.id] || [metaItem.title];
  return base.filter(Boolean);
}

function buildPcTopbar(metaItem, inst) {
  const bar = document.createElement('div');
  bar.className = 'pc-topbar';
  const crumb = document.createElement('div');
  crumb.className = 'pc-crumb';
  const parts = crumbFor(metaItem, inst);
  crumb.innerHTML = '<span class="pc-crumb-arrow">›</span> ' + parts.map((p, i) =>
    i === parts.length - 1 && parts.length > 1
      ? '<b class="pc-crumb-last">' + escapeHtml(p) + '</b>'
      : '<span class="pc-crumb-link" data-idx="' + i + '">' + escapeHtml(p) + '</span>'
  ).join(' <span class="pc-crumb-arrow">/</span> ');
  crumb.querySelectorAll('.pc-crumb-link').forEach((el) => {
    el.onclick = () => {
      if (el.textContent === '图谱') switchTab('/pages/index/index');
      else if (pageStack.length > 1) backFn();
    };
  });
  const right = document.createElement('div');
  right.className = 'pc-top-right';
  const search = document.createElement('div');
  search.className = 'pc-search';
  search.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.2"/><path d="M15.6 15.6 20 20"/></svg><span>搜索技能...</span>';
  search.onclick = () => push('/pages/catalog/catalog');
  const ava = document.createElement('div');
  ava.className = 'pc-top-ava';
  ava.textContent = ((inst.data.profile && inst.data.profile.name) || '学').slice(0, 1);
  ava.onclick = () => switchTab('/pages/profile/profile');
  right.appendChild(search); right.appendChild(ava);
  bar.appendChild(crumb); bar.appendChild(right);
  return bar;
}

// ── 路由 ────────────────────────────────────────────────────────
function parseUrl(url) {
  const [p, qs] = String(url || '').split('?');
  const route = p.replace(/^\//, '');
  const query = {};
  (qs || '').split('&').forEach((kv) => {
    if (!kv) return;
    const [k, v] = kv.split('=');
    query[decodeURIComponent(k)] = decodeURIComponent(v || '');
  });
  return { route, query };
}

function findMeta(route) { return metaList.find((m) => m.route === route); }
let metaList = [];

function loadPage(route, query, mode) {
  focusInfo = null; pendingInput = null; composingEl = null;
  const m = findMeta(route);
  if (!m) { toast('页面不存在：' + route); return; }
  const def = registry.get(m.id);
  if (!def) { toast('页面未注册：' + m.id); return; }
  const inst = makeInstance(def, query);
  inst.route = route;
  inst.options = query;
  current = inst;
  currentMeta = m;
  lastScroll = 0;
  const stackEntry = { page: inst, route, query };
  if (mode === 'push') pageStack.push(stackEntry);
  else if (mode === 'replace') pageStack[pageStack.length - 1] = stackEntry;
  else if (mode === 'root') { pageStack.length = 0; pageStack.push(stackEntry); }

  render();
  if (typeof inst.onLoad === 'function') inst.onLoad(query || {});
  if (typeof inst.onShow === 'function') inst.onShow();
  render();

  const url = '/' + route + (Object.keys(query).length ? '?' + new URLSearchParams(query).toString() : '');
  if (mode !== 'back' && history.pushState) {
    try { history.pushState({ url }, '', '#' + url); } catch (e) {}
  }
}

function push(url) {
  const { route, query } = parseUrl(url);
  loadPage(route, query, 'push');
}
function switchTab(url) {
  const { route, query } = parseUrl(url);
  loadPage(route, query, 'root');
}
function backFn() {
  if (pageStack.length > 1) {
    pageStack.pop();
    const prev = pageStack[pageStack.length - 1];
    loadPage(prev.route, prev.query, 'back');
  } else {
    switchTab('/pages/index/index');
  }
}

window.addEventListener('popstate', () => {
  const h = location.hash.replace(/^#/, '');
  if (!h) return;
  const { route, query } = parseUrl(h);
  if (findMeta(route)) loadPage(route, query, 'back');
});

let resizeTimer = null;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => { if (current) render(); }, 120);
});

// ── 启动 ────────────────────────────────────────────────────────
function installFocusCapture() {
  // 捕获阶段先记下焦点位置：页面自己的 focus 处理器随后 setData 触发重渲，
  // 重渲后 restoreFocus 就能把焦点放回同一个输入框。
  document.addEventListener('focusin', (ev) => {
    const t = ev.target;
    if (!t || !t.closest) return;
    if (t.tagName !== 'INPUT' && t.tagName !== 'TEXTAREA') return;
    if (restoringFocus) return;
    rememberFocus(t);
  }, true);
  document.addEventListener('compositionstart', (ev) => {
    const t = ev.target;
    if (!t || !t.closest) return;
    if (t.tagName !== 'INPUT' && t.tagName !== 'TEXTAREA') return;
    composingEl = t; t.__composing = true;
  }, true);
  document.addEventListener('compositionend', (ev) => {
    const t = ev.target;
    if (!t || !t.closest) return;
    if (t.tagName !== 'INPUT' && t.tagName !== 'TEXTAREA') return;
    if (composingEl === t) composingEl = null;
    t.__composing = false;
    snapshotInput(t);
  }, true);
  document.addEventListener('input', (ev) => {
    const t = ev.target;
    if (!t || !t.closest) return;
    if (t.tagName !== 'INPUT' && t.tagName !== 'TEXTAREA') return;
    if (ev.isComposing || isComposingEl(t)) return;
    snapshotInput(t);
  }, true);
  document.addEventListener('keyup', (ev) => {
    const t = ev.target;
    if (!t || !t.closest) return;
    if (t.tagName !== 'INPUT' && t.tagName !== 'TEXTAREA') return;
    if (isComposingEl(t)) return;
    snapshotInput(t);
  }, true);
  // 用户点到别处（包括另一个输入框）：先放弃旧焦点，让新的焦点自己记录。
  // 注意：点在「当前已聚焦的输入框」上不能清，否则继续打字时重渲会把焦点放错。
  document.addEventListener('pointerdown', (ev) => {
    const t = ev.target;
    if (!t || !t.closest) { focusInfo = null; return; }
    const isField = t.tagName === 'INPUT' || t.tagName === 'TEXTAREA';
    if (isField && document.activeElement === t) return;
    focusInfo = null;
  }, true);
}

function boot(meta, astMap) {
  metaList = meta;
  asts = astMap;
  installFocusCapture();
  router.bind({ push, switchTab });
  let route = 'pages/index/index';
  const h = location.hash.replace(/^#/, '');
  if (h) {
    const u = parseUrl(h);
    if (findMeta(u.route)) route = u.route;
  }
  const { route: r2, query } = parseUrl(route);
  loadPage(r2, query, 'root');
}

if (typeof window !== 'undefined') {
  window.__sa = {
    state: () => ({ data: current && current.data, meta: currentMeta && currentMeta.id, stack: pageStack.length }),
    focus: () => focusInfo,
    input: () => pendingInput
  };
}
module.exports = { boot };
