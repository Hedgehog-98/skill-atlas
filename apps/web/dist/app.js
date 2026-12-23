(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };

  // apps/web/src/registry.js
  var require_registry = __commonJS({
    "apps/web/src/registry.js"(exports, module) {
      var defs = {};
      var currentId = null;
      function begin(id) {
        currentId = id;
      }
      function Page2(cfg) {
        if (!currentId) return;
        defs[currentId] = cfg;
      }
      function App(cfg) {
        window.__appConfig = cfg;
        if (typeof cfg.onLaunch === "function") cfg.onLaunch.call(cfg);
      }
      if (typeof window !== "undefined") {
        window.Page = Page2;
        window.App = App;
        window.Component = function() {
        };
      }
      module.exports = { begin, Page: Page2, App, get: (id) => defs[id], all: defs };
    }
  });

  // apps/web/src/router.js
  var require_router = __commonJS({
    "apps/web/src/router.js"(exports, module) {
      var hooks = { push: () => {
      }, switchTab: () => {
      } };
      function bind(h) {
        hooks = h;
      }
      function push(url) {
        hooks.push(url);
      }
      function switchTab(url) {
        hooks.switchTab(url);
      }
      module.exports = { bind, push, switchTab };
    }
  });

  // apps/web/src/pc-layout.js
  var require_pc_layout = __commonJS({
    "apps/web/src/pc-layout.js"(exports, module) {
      var router = require_router();
      function el(tag, cls, html) {
        const n = document.createElement(tag);
        if (cls) n.className = cls;
        if (html !== void 0) n.innerHTML = html;
        return n;
      }
      function card(title, tag, bodyHtml) {
        return el(
          "div",
          "pc-card",
          '<div class="pc-card-kicker">' + title + (tag ? '<span class="pc-card-tag">' + tag + "</span>" : "") + "</div>" + (bodyHtml || "")
        );
      }
      function arrangeIndex(root, inst) {
        const kids = Array.from(root.children);
        const cols = el("div", "pc-cols");
        const main = el("div", "pc-col-main");
        const side = el("div", "pc-col-side");
        const pick = (sel) => Array.from(root.querySelectorAll(":scope > " + sel));
        const headLine = pick(".head-line")[0];
        const notice = pick(".notice")[0];
        const plate = pick(".plate")[0];
        const chipRow = pick(".chip-row")[0];
        const segBar = pick(".seg-bar")[0];
        const indexHead = pick(".index-head")[0];
        const listWrap = kids.filter((k) => k.className === "wx-view" && k.querySelector && k.querySelector(".row"));
        const emptyCard = pick(".empty-card")[0];
        const dirGrid = el("div", "pc-row-grid");
        const rows = Array.from(root.querySelectorAll(".row"));
        rows.forEach((r) => dirGrid.appendChild(r));
        [headLine, notice, plate, indexHead, dirGrid, emptyCard].forEach((n) => {
          if (n) main.appendChild(n);
        });
        if (indexHead && dirGrid) indexHead.after(dirGrid);
        const d = inst && inst.data || {};
        const st = d.stats || {};
        const statsCard = card(
          "\u5FEB\u901F\u7EDF\u8BA1",
          "",
          '<div class="pc-stat2"><div class="pc-stat-cell"><div class="pc-stat-l">\u6280\u80FD\u603B\u6570</div><div class="pc-stat-v">' + (st.totalSkills || 0) + '</div></div><div class="pc-stat-cell"><div class="pc-stat-l">\u5DF2\u70B9\u4EAE</div><div class="pc-stat-v">' + (st.doneSkills || 0) + '</div></div><div class="pc-stat-cell"><div class="pc-stat-l">\u7D2F\u8BA1\u7EC3\u4E60</div><div class="pc-stat-v">' + (st.totalCheckins || 0) + '<small>\u6B21</small></div></div><div class="pc-stat-cell"><div class="pc-stat-l">\u6D3B\u8DC3\u5468\u6570</div><div class="pc-stat-v">' + (st.activeWeeks || 0) + "<small>\u5468</small></div></div></div>"
        );
        if (chipRow) {
          chipRow.classList.add("pc-chip-grid");
          side.appendChild(card("\u9886\u57DF\u7B5B\u9009", "", ""));
          const wrap = side.lastChild;
          const grid = el("div", "pc-chips");
          while (chipRow.firstChild) grid.appendChild(chipRow.firstChild);
          wrap.appendChild(grid);
        }
        if (segBar) {
          segBar.classList.add("pc-seg");
          const wrap = card("\u72B6\u6001", "", "");
          wrap.appendChild(segBar);
          side.appendChild(wrap);
        }
        side.appendChild(statsCard);
        cols.appendChild(main);
        cols.appendChild(side);
        root.appendChild(cols);
      }
      function arrangeSkillDetail(root, inst, shell) {
        const kids = Array.from(root.children);
        const cols = el("div", "pc-cols pc-cols-3");
        const left = el("div", "pc-col-left");
        const main = el("div", "pc-col-main");
        const right = el("div", "pc-col-right");
        const sheet = kids.find((k) => k.classList.contains("sheet"));
        const cards = kids.filter((k) => k.classList.contains("card"));
        const [goalCard, traceCard, goalListCard, prereqCard, recentCard] = cards;
        if (sheet) left.appendChild(sheet);
        if (goalCard) main.appendChild(goalCard);
        if (traceCard) main.appendChild(traceCard);
        [goalListCard, prereqCard, recentCard].forEach((c) => {
          if (c) right.appendChild(c);
        });
        const actionBar = shell.querySelector(".action-bar");
        if (actionBar) {
          actionBar.classList.add("pc-action-inline");
          left.appendChild(actionBar);
        }
        cols.appendChild(left);
        cols.appendChild(main);
        cols.appendChild(right);
        root.appendChild(cols);
      }
      function arrangePractice(root, inst, shell) {
        const kids = Array.from(root.children);
        const cols = el("div", "pc-cols");
        const main = el("div", "pc-col-main");
        const side = el("div", "pc-col-side");
        const sheet = kids.find((k) => k.classList.contains("sheet"));
        const chipRow = kids.find((k) => k.classList.contains("chip-row"));
        const log = kids.find((k) => k.classList.contains("pr-log"));
        const empties = kids.filter((k) => k.classList.contains("empty-card"));
        [sheet, chipRow, log].forEach((n) => {
          if (n) main.appendChild(n);
        });
        empties.forEach((n) => main.appendChild(n));
        if (chipRow) chipRow.classList.add("pc-chip-row");
        const d = inst && inst.data || {};
        const sm = d.summary || {};
        side.appendChild(card(
          "\u6982\u89C8",
          "",
          '<div class="pc-kv"><span>\u7EC3\u4E60\u6B21\u6570</span><b>' + (sm.count || 0) + ' \u6B21</b></div><div class="pc-kv"><span>\u6709\u7EC3\u4E60\u7684\u5929\u6570</span><b>' + (sm.days || 0) + ' \u5929</b></div><div class="pc-kv"><span>\u7D2F\u8BA1\u65F6\u957F</span><b>' + (sm.minutes > 0 ? sm.minutes + " \u5206\u949F" : "\u672A\u8BA1\u65F6") + '</b></div><div class="pc-kv"><span>\u6700\u8FD1\u4E00\u6B21</span><b>' + (sm.lastDate || "\u2014") + "</b></div>"
        ));
        const addBar = shell.querySelector(".pr-add-bar");
        if (addBar) {
          addBar.classList.add("pc-inline-bar");
          side.appendChild(addBar);
        }
        cols.appendChild(main);
        cols.appendChild(side);
        root.appendChild(cols);
      }
      function arrangeBadges(root, inst) {
        const kids = Array.from(root.children);
        const cols = el("div", "pc-cols");
        const main = el("div", "pc-col-main");
        const side = el("div", "pc-col-side");
        const sheet = kids.find((k) => k.classList.contains("sheet"));
        const seg = kids.find((k) => k.classList.contains("seg-bar"));
        const rest = kids.filter((k) => k !== sheet && k !== seg && !k.classList.contains("bottom-space"));
        [sheet, seg].forEach((n) => {
          if (n) main.appendChild(n);
        });
        rest.forEach((n) => main.appendChild(n));
        if (seg) seg.classList.add("pc-seg");
        const grids = main.querySelectorAll(".seal-grid");
        grids.forEach((g) => g.classList.add("pc-seal-grid"));
        side.appendChild(card(
          "\u843D\u5370\u89C4\u5219",
          "",
          '<div class="pc-side-text">\u5370\u9762\u4E00\u4E2A\u5B57\uFF1A\u4E2D\u6587\u53D6\u9996\u5B57\u3001\u62C9\u4E01\u53D6\u9996\u5B57\u6BCD\uFF0C\u649E\u5B57\u9000\u4E24\u5B57\u3002<br>\u672A\u70B9\u4EAE\u53EA\u7559\u865A\u7EBF\u7A7A\u5370\uFF0C\u4E0D\u653E\u7070\u6389\u7684\u56FE\u6807\u3002<br>\u6210\u5C31\u5370\u7684\u300C\u7A00\u6709\u5EA6\u300D\u4E0E\u300C\u5370\u7C7B\u522B\u300D\u5206\u5F00\u6807\u6CE8\uFF0C\u4E0D\u5408\u5E76\u6210\u4E00\u4E2A\u6807\u7B7E\u3002</div>'
        ));
        const links = card(
          "\u4E0B\u4E00\u6B65",
          "",
          '<div class="pc-link-row" data-go="/pages/index/index"><span>\u70B9\u4EAE\u4E0B\u4E00\u9879\u6280\u80FD</span><span class="pc-ar">\u203A</span></div><div class="pc-link-row" data-go="/pages/practice/practice"><span>\u5B8C\u6574\u7EC3\u4E60\u8BB0\u5F55</span><span class="pc-ar">\u203A</span></div><div class="pc-link-row" data-go="/pages/timeline/timeline"><span>\u6210\u957F\u6D41\u6C34</span><span class="pc-ar">\u203A</span></div>'
        );
        links.querySelectorAll(".pc-link-row").forEach((r) => {
          r.onclick = () => {
            const url = r.getAttribute("data-go");
            if (url === "/pages/index/index" || url === "/pages/timeline/timeline") router.switchTab(url);
            else router.push(url);
          };
        });
        side.appendChild(links);
        cols.appendChild(main);
        cols.appendChild(side);
        root.appendChild(cols);
      }
      function arrangeProfile(root, inst) {
        const kids = Array.from(root.children);
        const cols = el("div", "pc-cols");
        const main = el("div", "pc-col-main");
        const side = el("div", "pc-col-side");
        const blocks = kids.filter((k) => k.classList.contains("block"));
        const colophon = kids.find((k) => k.classList.contains("colophon"));
        const foot = kids.find((k) => k.classList.contains("colophon-foot"));
        if (colophon) main.appendChild(colophon);
        blocks.forEach((b) => {
          const t = b.querySelector(".block-title");
          const name = t ? t.textContent.trim() : "";
          if (name === "\u5176\u4ED6" || name === "\u5916\u89C2" || name === "\u53BB\u522B\u5904\u770B" || name === "\u6570\u636E") side.appendChild(b);
          else main.appendChild(b);
        });
        if (foot) side.appendChild(foot);
        Array.from(side.children).forEach((c) => c.classList.add("pc-side-block"));
        cols.appendChild(main);
        cols.appendChild(side);
        root.appendChild(cols);
      }
      function arrangeSimple(root, inst, id) {
        const kids = Array.from(root.children);
        const cols = el("div", "pc-cols pc-cols-wide");
        const main = el("div", "pc-col-main");
        const side = el("div", "pc-col-side");
        kids.forEach((k) => {
          if (!k.classList.contains("bottom-space")) main.appendChild(k);
        });
        const d = inst && inst.data || {};
        if (id === "plan") {
          side.appendChild(card(
            "\u8FD9\u4E00\u9875\u600E\u4E48\u7528",
            "",
            '<div class="pc-side-text">\u5199\u6E05\u695A\u300C\u505A\u4EC0\u4E48\u300D\uFF0C\u6BD4\u5199\u300C\u8981\u52AA\u529B\u300D\u6709\u7528\u3002<br>\u505A\u5B8C\u52FE\u6389\uFF0C\u987A\u624B\u8BB0\u4E00\u7B14\u7EC3\u4E60\uFF0C\u75D5\u8FF9\u624D\u4F1A\u7559\u4E0B\u3002<br>\u505A\u4E0D\u5B8C\u53EF\u4EE5\u987A\u5EF6\uFF0C\u4E0D\u5FC5\u5220\u6389\u91CD\u5199\u3002</div>'
          ));
        } else if (id === "timeline") {
          const tabs = (d.filterTabs || []).map((t) => '<div class="pc-kv"><span>' + t.name + "</span><b>" + t.count + " \u6761</b></div>").join("");
          side.appendChild(card("\u8BB0\u5F55\u6784\u6210", d.totalEvents ? d.totalEvents + " \u6761" : "", tabs));
        } else if (id === "catalog") {
          const isLib = d.activeQuick === "lib";
          const secList = isLib ? d.commonGroups || [] : d.sections || [];
          const secs = secList.map((s) => '<div class="pc-kv"><span><i class="pc-dot" style="background:' + s.color + '"></i>' + s.name + "</span><b>" + s.items.length + "</b></div>").join("");
          side.appendChild(card(isLib ? "\u5E38\u7528\u6280\u80FD\u5E93" : "\u5206\u7EC4", (isLib ? d.commonCount || 0 : d.totalCount || 0) + " \u9879", secs));
          const sections = Array.from(main.querySelectorAll(".group"));
          sections.forEach((s) => {
            const rows = Array.from(s.querySelectorAll(".row"));
            if (rows.length) {
              const grid = el("div", "pc-row-grid pc-row-grid-2");
              rows.forEach((r) => grid.appendChild(r));
              s.appendChild(grid);
            }
            const commonRows = Array.from(s.querySelectorAll(".common-row"));
            if (commonRows.length) {
              const grid = el("div", "pc-row-grid pc-row-grid-2");
              commonRows.forEach((r) => grid.appendChild(r));
              s.appendChild(grid);
            }
          });
        } else if (id === "skill-form") {
          side.appendChild(card(
            "\u586B\u5199\u5EFA\u8BAE",
            "",
            '<div class="pc-side-text">\u540D\u79F0\u5199\u5177\u4F53\u52A8\u4F5C\u6216\u5BF9\u8C61\uFF0C\u81EA\u52A8\u5668\u5177\u624D\u731C\u5F97\u51C6\u3002<br>\u5B50\u76EE\u6807\u6BCF\u6761\u90FD\u8981\u80FD\u5F53\u573A\u5224\u65AD\u300C\u505A\u5230\u4E86 / \u6CA1\u505A\u5230\u300D\u3002<br>\u6700\u540E\u4E00\u6761\u5EFA\u8BAE\u662F\u80FD\u62FF\u7ED9\u522B\u4EBA\u770B\u7684\u6210\u54C1\u6216\u8868\u73B0\u3002</div>'
          ));
        }
        cols.appendChild(main);
        cols.appendChild(side);
        root.appendChild(cols);
      }
      function arrange(page, metaItem, inst, shell) {
        const root = page.querySelector(".page");
        if (!root) return;
        root.classList.add("pc-arranged", "pc-page-" + metaItem.id);
        const id = metaItem.id;
        if (id === "index") arrangeIndex(root, inst);
        else if (id === "skill-detail") arrangeSkillDetail(root, inst, shell);
        else if (id === "practice") arrangePractice(root, inst, shell);
        else if (id === "badges") arrangeBadges(root, inst);
        else if (id === "profile") arrangeProfile(root, inst);
        else arrangeSimple(root, inst, id);
      }
      module.exports = { arrange };
    }
  });

  // apps/web/src/runtime.js
  var require_runtime = __commonJS({
    "apps/web/src/runtime.js"(exports, module) {
      var registry = require_registry();
      var router = require_router();
      var pcLayout = require_pc_layout();
      var IS_PC = () => window.innerWidth >= 1080;
      function relAsset(src) {
        const s = String(src || "");
        return s.replace(/^\/(assets|img)\//, "$1/");
      }
      var STORAGE_PREFIX = "skill-atlas:";
      var mirrorMem = {};
      function lsGet(key) {
        try {
          const v = window.localStorage.getItem(STORAGE_PREFIX + key);
          if (v === null) return "";
          return JSON.parse(v);
        } catch (e) {
          return "";
        }
      }
      function lsSet(key, val) {
        try {
          window.localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(val));
        } catch (e) {
        }
      }
      var wxShim = {
        env: { USER_DATA_PATH: "mem://" },
        getStorageSync(key) {
          return lsGet(key);
        },
        setStorageSync(key, val) {
          lsSet(key, val);
        },
        getFileSystemManager() {
          return {
            writeFileSync(p, data) {
              mirrorMem[p] = data;
            },
            readFileSync(p) {
              if (!(p in mirrorMem)) throw new Error("ENOENT");
              return mirrorMem[p];
            },
            accessSync(p) {
              if (!(p in mirrorMem)) throw new Error("ENOENT");
            }
          };
        },
        navigateTo(o) {
          push(o.url);
        },
        switchTab(o) {
          switchTab(o.url);
        },
        navigateBack() {
          backFn();
        },
        showToast(o) {
          toast(o.title || "");
        },
        showModal(o) {
          modal(o);
        },
        setNavigationBarTitle(o) {
          if (o && o.title) {
            const t = document.querySelector(".pc-crumb-last");
            if (t) t.textContent = o.title;
            document.title = o.title + " \xB7 \u6280\u80FD\u56FE\u8C31";
          }
        },
        setClipboardData(o) {
          const done = () => {
            if (typeof o.success === "function") o.success({});
          };
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(o.data).then(done).catch(() => {
              fallbackCopy(o.data);
              done();
            });
          } else {
            fallbackCopy(o.data);
            done();
          }
        },
        setTabBarStyle() {
        },
        setTabBarItem() {
        },
        setTabBarBadge() {
        }
      };
      window.wx = wxShim;
      function fallbackCopy(text) {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand("copy");
        } catch (e) {
        }
        ta.remove();
      }
      var toastTimer = null;
      function toast(title) {
        let el = document.getElementById("sa-toast");
        if (!el) {
          el = document.createElement("div");
          el.id = "sa-toast";
          document.body.appendChild(el);
        }
        el.textContent = title;
        el.className = "sa-toast show";
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
          el.className = "sa-toast";
        }, 1800);
      }
      var modalCurrent = null;
      function closeModal() {
        if (modalCurrent) {
          modalCurrent.remove();
          modalCurrent = null;
        }
      }
      function modal(o) {
        closeModal();
        const mask = document.createElement("div");
        mask.className = "sa-modal-mask";
        const box = document.createElement("div");
        box.className = "sa-modal-box";
        const h = document.createElement("div");
        h.className = "sa-modal-title";
        h.textContent = o.title || "";
        const c = document.createElement("div");
        c.className = "sa-modal-content";
        c.textContent = o.content || "";
        box.appendChild(h);
        box.appendChild(c);
        const acts = document.createElement("div");
        acts.className = "sa-modal-actions";
        if (o.showCancel !== false) {
          const cancel = document.createElement("div");
          cancel.className = "sa-modal-btn sa-modal-cancel";
          cancel.textContent = o.cancelText || "\u53D6\u6D88";
          cancel.onclick = () => {
            closeModal();
            if (o.success) o.success({ cancel: true, confirm: false });
          };
          acts.appendChild(cancel);
        }
        const ok = document.createElement("div");
        ok.className = "sa-modal-btn sa-modal-ok";
        ok.style.color = o.confirmColor || "var(--accent)";
        ok.textContent = o.confirmText || "\u786E\u5B9A";
        ok.onclick = () => {
          closeModal();
          if (o.success) o.success({ confirm: true, cancel: false });
        };
        acts.appendChild(ok);
        box.appendChild(acts);
        mask.appendChild(box);
        mask.addEventListener("click", (e) => {
          if (e.target === mask) {
            closeModal();
            if (o.fail) o.fail();
          }
        });
        document.body.appendChild(mask);
        modalCurrent = mask;
      }
      var pageStack = [];
      window.getCurrentPages = () => pageStack.map((p) => p.page);
      function setPath(obj, keyPath, value) {
        const parts = keyPath.replace(/\[(\d+)\]/g, ".$1").split(".");
        let cur = obj;
        for (let i = 0; i < parts.length - 1; i++) {
          if (cur[parts[i]] == null) cur[parts[i]] = {};
          cur = cur[parts[i]];
        }
        cur[parts[parts.length - 1]] = value;
      }
      var current = null;
      var currentMeta = null;
      function makeInstance(def, options) {
        const inst = {
          data: JSON.parse(JSON.stringify(def.data || {})),
          _def: def,
          _dirty: false,
          setData(patch, cb) {
            for (const k in patch) if (Object.prototype.hasOwnProperty.call(patch, k)) {
              if (k.indexOf(".") >= 0 || k.indexOf("[") >= 0) setPath(inst.data, k, patch[k]);
              else inst.data[k] = patch[k];
            }
            inst._dirty = true;
            if (inst === current) scheduleRender();
            if (typeof cb === "function") {
              const f = cb.bind(inst);
              if (inst === current) Promise.resolve().then(() => {
                if (inst === current) f();
              });
              else f();
            }
          }
        };
        for (const k in def) if (typeof def[k] === "function") inst[k] = def[k].bind(inst);
        return inst;
      }
      var renderQueued = false;
      function scheduleRender() {
        if (renderQueued) return;
        renderQueued = true;
        Promise.resolve().then(() => {
          renderQueued = false;
          if (current) render();
        });
      }
      function evalExpr(expr, scope) {
        try {
          const fn = new Function("__scope", "with (__scope) { return (" + expr + "); }");
          return fn(scope);
        } catch (e) {
          return void 0;
        }
      }
      function interpolate(str, scope) {
        if (typeof str !== "string" || str.indexOf("{{") < 0) return str;
        const t = str.trim();
        if (t.indexOf("{{") === 0 && t.lastIndexOf("}}") === t.length - 2) {
          const m = /^\{\{([\s\S]*?)\}\}$/.exec(t);
          if (m && m[1].indexOf("}}") < 0) return evalExpr(m[1], scope);
        }
        return str.replace(/\{\{([\s\S]*?)\}\}/g, (_, e) => {
          const v = evalExpr(e, scope);
          return v == null ? "" : String(v);
        });
      }
      function attrValue(node, name, scope) {
        const raw = node.attrs[name];
        if (raw === void 0) return void 0;
        if (raw === true) return true;
        return interpolate(raw, scope);
      }
      function makeEl(tag) {
        if (tag === "text") return document.createElement("span");
        if (tag === "image") return document.createElement("img");
        if (tag === "input") return document.createElement("input");
        if (tag === "textarea") return document.createElement("textarea");
        if (tag === "scroll-view") return document.createElement("div");
        if (tag === "picker") return document.createElement("div");
        if (tag === "block") return document.createDocumentFragment();
        return document.createElement("div");
      }
      var EVENT_MAP = { tap: "click", input: "input", change: "change", focus: "focus", blur: "blur", confirm: "keydown" };
      function readDataset(node, scope) {
        const dataset = {};
        for (const dk in node.attrs) {
          if (dk.indexOf("data-") === 0) {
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
          const isCatch = m[1] === "catch";
          const evName = m[2];
          const handlerName = attrs[key];
          if (evName === "tap" && handlerName !== "noop" && !el.classList.contains("mask") && !el.classList.contains("sheet-panel")) {
            el.classList.add("sa-tap");
          }
          if (!handlerName || typeof inst[handlerName] !== "function") continue;
          const domEv = EVENT_MAP[evName] || evName;
          el.addEventListener(domEv, (ev) => {
            if (isCatch) ev.stopPropagation();
            if (evName === "confirm" && ev.key !== "Enter") return;
            const liveNode = el.__node || node;
            const liveScope = el.__scope || scope;
            const dataset = readDataset(liveNode, liveScope);
            let detail = {};
            if (evName === "input" || evName === "change" || evName === "confirm") detail = { value: ev.target.value };
            if (evName === "focus" || evName === "blur") {
              if (restoringFocus) return;
              if (evName === "blur" && el.isConnected === false) return;
            }
            const e = { currentTarget: { dataset }, target: { dataset }, detail, type: evName };
            const res = inst[handlerName](e);
            if (res === false && ev.preventDefault) ev.preventDefault();
          });
        }
      }
      function applyHover(node, el, scope) {
        const hc = node.attrs["hover-class"];
        if (!hc) return;
        const cls = String(interpolate(hc, scope) || "");
        if (!cls) return;
        el.classList.add("sa-tap");
        const down = () => el.classList.add(cls);
        const up = () => el.classList.remove(cls);
        el.addEventListener("pointerdown", down);
        el.addEventListener("pointerup", up);
        el.addEventListener("pointerleave", up);
        el.addEventListener("pointercancel", up);
        const canHover = typeof window.matchMedia === "function" && window.matchMedia("(hover: hover)").matches;
        if (canHover) {
          el.addEventListener("mouseenter", down);
          el.addEventListener("mouseleave", up);
        }
      }
      function renderChildren(children, scope, inst, keyPrefix) {
        const frag = document.createDocumentFragment();
        let prevIf = null;
        for (const child of children) {
          if (child.t === "txt") {
            const v = interpolate(child.v, scope);
            if (v !== "" && v != null) frag.appendChild(document.createTextNode(String(v)));
            prevIf = null;
            continue;
          }
          const attrs = child.attrs;
          if ("wx:if" in attrs) {
            const ok = !!interpolate(attrs["wx:if"], scope);
            prevIf = ok;
            if (!ok) continue;
          } else if ("wx:elif" in attrs) {
            if (prevIf) continue;
            const ok = !!interpolate(attrs["wx:elif"], scope);
            prevIf = ok;
            if (!ok) continue;
          } else if ("wx:else" in attrs) {
            if (prevIf) {
              prevIf = null;
              continue;
            }
            prevIf = null;
          } else {
            prevIf = null;
          }
          if ("wx:for" in attrs) {
            const arrRaw = interpolate(attrs["wx:for"], scope);
            const arr = Array.isArray(arrRaw) ? arrRaw : typeof arrRaw === "number" ? Array.from({ length: arrRaw }, (_, i) => i) : [];
            const itemName = attrs["wx:for-item"] || "item";
            const idxName = attrs["wx:for-index"] || "index";
            for (let i = 0; i < arr.length; i++) {
              const s = Object.create(scope);
              s[itemName] = arr[i];
              s[idxName] = i;
              const el2 = renderNode(child, s, inst, (keyPrefix || "") + "/" + child.id + "#" + i);
              if (el2) frag.appendChild(el2);
            }
            continue;
          }
          const el = renderNode(child, scope, inst, (keyPrefix || "") + "/" + child.id);
          if (el) frag.appendChild(el);
        }
        return frag;
      }
      function renderNode(node, scope, inst, key) {
        const tag = node.tag;
        if (tag === "block") return renderChildren(node.children, scope, inst, key);
        const el = makeEl(tag);
        const attrs = node.attrs;
        if (key) el.setAttribute("data-k", key);
        if (tag === "text") {
          el.className = "wx-text";
        } else if (tag === "image") {
          const src = attrValue(node, "src", scope);
          if (src) el.setAttribute("src", relAsset(src));
          el.setAttribute("draggable", "false");
          el.className = "wx-image";
          if (attrs.mode === "aspectFit") el.style.objectFit = "contain";
          else if (attrs.mode === "aspectFill") el.style.objectFit = "cover";
          else if (attrs.mode === "widthFix") el.style.height = "auto";
        } else if (tag === "input") {
          if (key) el.setAttribute("data-uid", key);
          const type = attrs.type || "text";
          el.setAttribute("type", type === "number" ? "text" : type);
          if (type === "number") el.setAttribute("inputmode", "decimal");
          if (attrs.placeholder) el.setAttribute("placeholder", String(attrValue(node, "placeholder", scope) || ""));
          if (attrs.maxlength && attrs.maxlength !== "-1") el.setAttribute("maxlength", String(attrs.maxlength));
          const val = attrValue(node, "value", scope);
          el.value = val == null ? "" : String(val);
          el.className = "wx-input";
        } else if (tag === "textarea") {
          if (key) el.setAttribute("data-uid", key);
          if (attrs.placeholder) el.setAttribute("placeholder", String(attrValue(node, "placeholder", scope) || ""));
          if (attrs.maxlength && attrs.maxlength !== "-1") el.setAttribute("maxlength", String(attrs.maxlength));
          const val = attrValue(node, "value", scope);
          el.value = val == null ? "" : String(val);
          el.className = "wx-textarea";
        } else if (tag === "picker") {
          el.className = "wx-picker sa-tap";
        } else if (tag === "scroll-view") {
          el.className = "wx-view wx-scroll" + ("scroll-x" in attrs ? " wx-scroll-x" : "") + ("scroll-y" in attrs ? " wx-scroll-y" : "");
        } else {
          el.className = "wx-view";
        }
        const cls = attrValue(node, "class", scope);
        if (cls) el.className = (el.className ? el.className + " " : "") + String(cls);
        const st = attrValue(node, "style", scope);
        if (st) el.setAttribute("style", String(st));
        if ((tag === "input" || tag === "textarea") && attrs["placeholder-class"]) {
          el.classList.add(String(attrs["placeholder-class"]));
        }
        el.__node = node;
        el.__scope = scope;
        if (tag === "picker") bindPicker(node, el, scope, inst);
        bindEvents(node, el, scope, inst);
        applyHover(node, el, scope);
        if (tag !== "input" && tag !== "textarea" && tag !== "image") {
          el.appendChild(renderChildren(node.children, scope, inst, key));
        }
        return el;
      }
      function bindPicker(node, el, scope, inst) {
        const attrs = node.attrs;
        const mode = attrs.mode || "selector";
        const handler = attrs.bindchange;
        const rawRange = attrValue(node, "range", scope);
        const range = Array.isArray(rawRange) ? rawRange : [];
        const rangeKey = attrs["range-key"] || "";
        const curVal = attrValue(node, "value", scope);
        let ctrl;
        if (mode === "date") {
          ctrl = document.createElement("input");
          ctrl.type = "date";
          ctrl.value = curVal || "";
        } else {
          ctrl = document.createElement("select");
          range.forEach((opt, idx) => {
            const o = document.createElement("option");
            o.value = String(idx);
            o.textContent = rangeKey ? String(opt && opt[rangeKey] != null ? opt[rangeKey] : "") : String(opt);
            if (String(idx) === String(curVal)) o.selected = true;
            ctrl.appendChild(o);
          });
        }
        ctrl.className = "sa-picker-native";
        ctrl.addEventListener("change", (ev) => {
          const fn = inst[handler];
          if (typeof fn === "function") {
            fn({ currentTarget: { dataset: readDataset(el.__node || node, el.__scope || scope) }, detail: { value: mode === "date" ? ev.target.value : Number(ev.target.value) } });
          }
        });
        el.appendChild(ctrl);
      }
      var focusInfo = null;
      var pendingInput = null;
      var restoringFocus = false;
      function inputPathOf(el) {
        const scope = el.closest("[data-page]");
        if (!scope) return null;
        const path = [];
        let n = el;
        while (n && n !== scope) {
          const parent = n.parentNode;
          path.unshift(Array.prototype.indexOf.call(parent.children, n));
          n = parent;
        }
        return { page: scope.getAttribute("data-page"), path, uid: el.getAttribute("data-uid") || "" };
      }
      var composingEl = null;
      function isComposingEl(el) {
        return composingEl === el || el && el.__composing;
      }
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
        if (focusInfo && focusInfo.page === info.page && (focusInfo.uid && focusInfo.uid === info.uid || !focusInfo.uid)) {
          focusInfo.path = info.path;
          focusInfo.uid = info.uid;
          focusInfo.start = start;
          focusInfo.end = end;
        }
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
        if (!scope) {
          focusInfo = null;
          return;
        }
        let n = null;
        if (focusInfo.uid) {
          try {
            n = scope.querySelector('[data-uid="' + focusInfo.uid.replace(/"/g, '\\"') + '"]');
          } catch (e) {
            n = null;
          }
        }
        if (!n) {
          let cur = scope;
          for (const i of focusInfo.path) {
            if (!cur || !cur.children || !cur.children[i]) {
              cur = null;
              break;
            }
            cur = cur.children[i];
          }
          n = cur;
        }
        if (n && n.focus && n.tagName !== "DIV") {
          if (isComposingEl(n) || composingEl) return;
          if (document.activeElement === n) return;
          restoringFocus = true;
          try {
            n.focus();
            try {
              n.setSelectionRange(focusInfo.start, focusInfo.end);
            } catch (e) {
            }
          } finally {
            restoringFocus = false;
          }
        }
      }
      function morphNode(oldNode, newNode) {
        if (oldNode.nodeType !== newNode.nodeType) {
          oldNode.replaceWith(newNode);
          return newNode;
        }
        if (oldNode.nodeType === 3) {
          if (oldNode.nodeValue !== newNode.nodeValue) oldNode.nodeValue = newNode.nodeValue;
          return oldNode;
        }
        if (oldNode.nodeType !== 1) {
          oldNode.replaceWith(newNode);
          return newNode;
        }
        if (oldNode.tagName !== newNode.tagName) {
          oldNode.replaceWith(newNode);
          return newNode;
        }
        const tag = oldNode.tagName;
        const isField = tag === "INPUT" || tag === "TEXTAREA";
        if (oldNode.getAttribute("class") !== newNode.getAttribute("class")) {
          oldNode.setAttribute("class", newNode.getAttribute("class") || "");
        }
        const newStyle = newNode.getAttribute("style");
        if ((oldNode.getAttribute("style") || "") !== (newStyle || "")) {
          if (newStyle) oldNode.setAttribute("style", newStyle);
          else oldNode.removeAttribute("style");
        }
        if (tag === "IMG") {
          const ns = newNode.getAttribute("src") || "";
          if ((oldNode.getAttribute("src") || "") !== ns) oldNode.setAttribute("src", ns);
        }
        if (tag === "INPUT" || tag === "TEXTAREA") {
          if (oldNode.getAttribute("placeholder") !== newNode.getAttribute("placeholder")) {
            oldNode.setAttribute("placeholder", newNode.getAttribute("placeholder") || "");
          }
          if (document.activeElement !== oldNode && !isComposingEl(oldNode)) {
            if (oldNode.value !== newNode.value) oldNode.value = newNode.value;
          }
          return oldNode;
        }
        if (newNode.__node) oldNode.__node = newNode.__node;
        if (newNode.__scope) oldNode.__scope = newNode.__scope;
        morphChildren(oldNode, Array.from(newNode.childNodes));
        return oldNode;
      }
      function morphChildren(oldNode, newKids) {
        const oldKids = Array.from(oldNode.childNodes);
        const oldByKey = /* @__PURE__ */ new Map();
        oldKids.forEach((k) => {
          if (k.nodeType === 1) {
            const key = k.getAttribute("data-k");
            if (key) oldByKey.set(key, k);
          }
        });
        const reused = /* @__PURE__ */ new Set();
        const result = [];
        for (let i = 0; i < newKids.length; i++) {
          const nk = newKids[i];
          let match = null;
          if (nk.nodeType === 1 && nk.getAttribute("data-k")) {
            match = oldByKey.get(nk.getAttribute("data-k")) || null;
          } else {
            match = oldKids.find((o) => !reused.has(o) && o.nodeType === nk.nodeType && (nk.nodeType !== 1 || o.tagName === nk.tagName)) || null;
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
        oldKids.forEach((o) => {
          if (!reused.has(o) && o.parentNode === oldNode) oldNode.removeChild(o);
        });
      }
      var asts2 = {};
      var lastScroll = 0;
      function buildPageDom(inst, metaItem) {
        const ast = asts2[metaItem.id];
        const page = document.createElement("div");
        page.className = "wx-page-root";
        page.setAttribute("data-page", metaItem.id);
        const scope = /* @__PURE__ */ Object.create(null);
        for (const k in inst.data) scope[k] = inst.data[k];
        page.appendChild(renderChildren(ast.children, scope, inst));
        return page;
      }
      function render() {
        if (!current || !currentMeta) return;
        if (!asts2[currentMeta.id]) return;
        const oldSc = document.querySelector(".sa-scroll");
        if (oldSc) lastScroll = oldSc.scrollTop;
        const inst = current;
        const oldRoot = document.getElementById("sa-root");
        const sameShell = oldRoot && oldRoot.getAttribute("data-shell-page") === currentMeta.id && oldRoot.getAttribute("data-shell-mode") === (IS_PC() ? "pc" : "mobile");
        if (sameShell && oldRoot._pageEl && oldRoot._pageEl.isConnected) {
          const fresh = buildPageDom(inst, currentMeta);
          if (IS_PC()) {
            try {
              pcLayout.arrange(fresh, currentMeta, inst, fresh);
            } catch (e) {
              console.error("pc-layout", e);
            }
          }
          morphNode(oldRoot._pageEl, fresh);
          const sideUser = oldRoot.querySelector(".pc-side-user span");
          if (sideUser) sideUser.textContent = inst.data.profile && inst.data.profile.name || "\u5B66\u4E60\u8005";
          const ava = oldRoot.querySelector(".pc-top-ava");
          if (ava) ava.textContent = (inst.data.profile && inst.data.profile.name || "\u5B66").slice(0, 1);
          const sideCard = oldRoot.querySelector(".pc-col-side .pc-card");
          if (currentMeta.id === "catalog" && sideCard) {
            const isLib = inst.data.activeQuick === "lib";
            const secList = isLib ? inst.data.commonGroups || [] : inst.data.sections || [];
            const kicker = sideCard.querySelector(".pc-card-kicker");
            if (kicker && kicker.childNodes[0]) {
              kicker.childNodes[0].nodeValue = isLib ? "\u5E38\u7528\u6280\u80FD\u5E93" : "\u5206\u7EC4";
              const tag = kicker.querySelector(".pc-card-tag");
              if (tag) tag.textContent = (isLib ? inst.data.commonCount || 0 : inst.data.totalCount || 0) + " \u9879";
            }
            const kvs = sideCard.querySelectorAll(".pc-kv");
            if (kvs.length === secList.length) {
              secList.forEach((sec, i) => {
                const kv = kvs[i];
                if (!kv) return;
                const b = kv.querySelector("b");
                if (b) b.textContent = String(sec.items.length);
              });
            }
          }
          const crumb = oldRoot.querySelector(".pc-crumb");
          if (crumb) {
            const parts = crumbFor(currentMeta, inst);
            crumb.innerHTML = '<span class="pc-crumb-arrow">\u203A</span> ' + parts.map(
              (p, i) => i === parts.length - 1 && parts.length > 1 ? '<b class="pc-crumb-last">' + escapeHtml(p) + "</b>" : escapeHtml(p)
            ).join(' <span class="pc-crumb-arrow">/</span> ');
          }
          if (IS_PC()) {
            oldRoot.className = "sa-shell sa-shell-pc " + (inst.data.themeClass || "theme-ink");
          } else {
            oldRoot.className = "sa-shell sa-shell-mobile " + (inst.data.themeClass || "theme-ink");
          }
          if (oldSc) {
            const sc2 = oldRoot.querySelector(".sa-scroll");
            if (sc2) sc2.scrollTop = lastScroll;
          }
          restoreFocus();
          return;
        }
        const page = buildPageDom(inst, currentMeta);
        let shell;
        if (IS_PC()) shell = buildPcShell(page, currentMeta, inst);
        else shell = buildMobileShell(page, currentMeta, inst);
        shell.id = "sa-root";
        shell.setAttribute("data-shell-page", currentMeta.id);
        shell.setAttribute("data-shell-mode", IS_PC() ? "pc" : "mobile");
        shell._pageEl = page;
        if (oldRoot) oldRoot.replaceWith(shell);
        else document.body.appendChild(shell);
        if (IS_PC()) {
          try {
            pcLayout.arrange(page, currentMeta, inst, shell);
          } catch (e) {
            console.error("pc-layout", e);
          }
        }
        const sc = shell.querySelector(".sa-scroll");
        if (sc) sc.scrollTop = lastScroll;
        restoreFocus();
      }
      function mobileTitle(metaItem, inst) {
        const d = inst.data || {};
        if (metaItem.id === "skill-form") return d.isEdit ? "\u7F16\u8F91\u6280\u80FD" : "\u65B0\u5EFA\u6280\u80FD";
        if (metaItem.id === "skill-detail") return d.skill && d.skill.name || metaItem.title;
        return metaItem.title;
      }
      function buildMobileNav(metaItem, inst) {
        const nav = document.createElement("div");
        nav.className = "sa-navbar";
        const back = document.createElement("div");
        back.className = "sa-nav-back";
        back.innerHTML = '<svg viewBox="0 0 24 24"><path d="M15 5 8 12l7 7"/></svg>';
        back.onclick = () => backFn();
        const title = document.createElement("div");
        title.className = "sa-nav-title";
        title.textContent = mobileTitle(metaItem, inst);
        const more = document.createElement("div");
        more.className = "sa-nav-more";
        more.textContent = "\xB7\xB7\xB7";
        more.onclick = () => push("/pages/catalog/catalog");
        nav.appendChild(back);
        nav.appendChild(title);
        nav.appendChild(more);
        return nav;
      }
      function buildMobileShell(page, metaItem, inst) {
        const shell = document.createElement("div");
        shell.className = "sa-shell sa-shell-mobile " + (inst.data.themeClass || "theme-ink");
        const scroll = document.createElement("div");
        scroll.className = "sa-scroll";
        if (!metaItem.tab) scroll.appendChild(buildMobileNav(metaItem, inst));
        scroll.appendChild(page);
        shell.appendChild(scroll);
        if (metaItem.tab) shell.appendChild(buildTabBar(metaItem, inst));
        return shell;
      }
      function buildPcShell(page, metaItem, inst) {
        const shell = document.createElement("div");
        shell.className = "sa-shell sa-shell-pc " + (inst.data.themeClass || "theme-ink");
        shell.appendChild(buildPcSide(metaItem, inst));
        const main = document.createElement("div");
        main.className = "pc-main";
        main.appendChild(buildPcTopbar(metaItem, inst));
        const scroll = document.createElement("div");
        scroll.className = "sa-scroll pc-scroll";
        const content = document.createElement("div");
        content.className = "pc-content";
        content.appendChild(page);
        scroll.appendChild(content);
        main.appendChild(scroll);
        shell.appendChild(main);
        return shell;
      }
      var TAB_DEFS = [
        { route: "pages/index/index", text: "\u56FE\u8C31", icon: "atlas" },
        { route: "pages/plan/plan", text: "\u8BA1\u5212", icon: "plan" },
        { route: "pages/badges/badges", text: "\u5FBD\u7AE0", icon: "badges" },
        { route: "pages/timeline/timeline", text: "\u65F6\u95F4\u7EBF", icon: "timeline" },
        { route: "pages/profile/profile", text: "\u6211\u7684", icon: "profile" }
      ];
      function buildTabBar(metaItem, inst) {
        const bar = document.createElement("div");
        bar.className = "sa-tabbar";
        const themeId = inst.data.themeClass === "theme-indigo" ? "indigo" : "ink";
        TAB_DEFS.forEach((t) => {
          const on = t.route === metaItem.route;
          const item = document.createElement("div");
          item.className = "sa-tab" + (on ? " on" : "");
          const img = document.createElement("img");
          img.src = relAsset("/assets/tabbar/" + t.icon + (on ? "-active" + (themeId === "indigo" ? "-indigo" : "") : "") + ".png");
          img.alt = "";
          const label = document.createElement("span");
          label.textContent = t.text;
          item.appendChild(img);
          item.appendChild(label);
          item.onclick = () => {
            if (!on) switchTab("/" + t.route);
          };
          bar.appendChild(item);
        });
        return bar;
      }
      var NAV_ICONS = {
        atlas: '<svg viewBox="0 0 24 24"><circle cx="6" cy="6" r="2.4"/><circle cx="18" cy="6" r="2.4"/><circle cx="12" cy="18" r="2.4"/><path d="M8 7.2 10.6 15.6M16 7.2 13.4 15.6M8.4 6h7.2"/></svg>',
        plan: '<svg viewBox="0 0 24 24"><rect x="4" y="5.5" width="16" height="14" rx="2"/><path d="M4 10h16M8 3.5v4M16 3.5v4"/></svg>',
        badges: '<svg viewBox="0 0 24 24"><circle cx="12" cy="9.5" r="5"/><circle cx="12" cy="9.5" r="1.6"/><path d="M8.6 14.2 7.4 20l4.6-2.3 4.6 2.3-1.2-5.8"/></svg>',
        timeline: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3.2 2"/></svg>',
        profile: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8.4" r="3.6"/><path d="M5.2 19.2c1.2-3.2 3.8-4.6 6.8-4.6s5.6 1.4 6.8 4.6"/></svg>'
      };
      function escapeHtml(s) {
        return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
      }
      function currentTabRoute(metaItem) {
        const map = { catalog: "index", "skill-form": "index", "skill-detail": "index", practice: "index" };
        if (map[metaItem.id]) return "pages/" + map[metaItem.id] + "/" + map[metaItem.id];
        return metaItem.route;
      }
      function buildPcSide(metaItem, inst) {
        const side = document.createElement("aside");
        side.className = "pc-side";
        const activeRoute = currentTabRoute(metaItem);
        const profile = inst.data.profile || {};
        side.innerHTML = '<div class="pc-brand"><img src="img/brand-seal.png" alt=""><b>\u6280\u80FD\u56FE\u8C31</b></div><div class="pc-nav">' + TAB_DEFS.map((t) => '<div class="pc-nav-item' + (t.route === activeRoute ? " on" : "") + '" data-route="' + t.route + '">' + NAV_ICONS[t.icon] + t.text + "</div>").join("") + '</div><img class="pc-side-mountain" src="img/sidebar-mountain.png" alt=""><div class="pc-side-user"><img src="img/avatar.png" alt=""><span>' + escapeHtml(profile.name || "\u5B66\u4E60\u8005") + "</span></div>";
        side.querySelectorAll(".pc-nav-item").forEach((el) => {
          el.onclick = () => switchTab("/" + el.getAttribute("data-route"));
        });
        return side;
      }
      function crumbFor(metaItem, inst) {
        const d = inst.data || {};
        const base = {
          index: ["\u56FE\u8C31"],
          plan: ["\u8BA1\u5212"],
          badges: ["\u5FBD\u7AE0", "\u5370\u8C31"],
          timeline: ["\u65F6\u95F4\u7EBF"],
          profile: ["\u6211\u7684"],
          catalog: ["\u56FE\u8C31", "\u6280\u80FD\u76EE\u5F55"],
          practice: ["\u56FE\u8C31", "\u7EC3\u4E60\u8BB0\u5F55"],
          "skill-form": ["\u56FE\u8C31", d.isEdit ? "\u7F16\u8F91\u6280\u80FD" : "\u65B0\u5EFA\u6280\u80FD"],
          "skill-detail": ["\u56FE\u8C31", d.skill && d.skill.domainName || "\u6280\u80FD", d.skill && d.skill.name || ""]
        }[metaItem.id] || [metaItem.title];
        return base.filter(Boolean);
      }
      function buildPcTopbar(metaItem, inst) {
        const bar = document.createElement("div");
        bar.className = "pc-topbar";
        const crumb = document.createElement("div");
        crumb.className = "pc-crumb";
        const parts = crumbFor(metaItem, inst);
        crumb.innerHTML = '<span class="pc-crumb-arrow">\u203A</span> ' + parts.map(
          (p, i) => i === parts.length - 1 && parts.length > 1 ? '<b class="pc-crumb-last">' + escapeHtml(p) + "</b>" : '<span class="pc-crumb-link" data-idx="' + i + '">' + escapeHtml(p) + "</span>"
        ).join(' <span class="pc-crumb-arrow">/</span> ');
        crumb.querySelectorAll(".pc-crumb-link").forEach((el) => {
          el.onclick = () => {
            if (el.textContent === "\u56FE\u8C31") switchTab("/pages/index/index");
            else if (pageStack.length > 1) backFn();
          };
        });
        const right = document.createElement("div");
        right.className = "pc-top-right";
        const search = document.createElement("div");
        search.className = "pc-search";
        search.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.2"/><path d="M15.6 15.6 20 20"/></svg><span>\u641C\u7D22\u6280\u80FD...</span>';
        search.onclick = () => push("/pages/catalog/catalog");
        const ava = document.createElement("div");
        ava.className = "pc-top-ava";
        ava.textContent = (inst.data.profile && inst.data.profile.name || "\u5B66").slice(0, 1);
        ava.onclick = () => switchTab("/pages/profile/profile");
        right.appendChild(search);
        right.appendChild(ava);
        bar.appendChild(crumb);
        bar.appendChild(right);
        return bar;
      }
      function parseUrl(url) {
        const [p, qs] = String(url || "").split("?");
        const route = p.replace(/^\//, "");
        const query = {};
        (qs || "").split("&").forEach((kv) => {
          if (!kv) return;
          const [k, v] = kv.split("=");
          query[decodeURIComponent(k)] = decodeURIComponent(v || "");
        });
        return { route, query };
      }
      function findMeta(route) {
        return metaList.find((m) => m.route === route);
      }
      var metaList = [];
      function loadPage(route, query, mode) {
        focusInfo = null;
        pendingInput = null;
        composingEl = null;
        const m = findMeta(route);
        if (!m) {
          toast("\u9875\u9762\u4E0D\u5B58\u5728\uFF1A" + route);
          return;
        }
        const def = registry.get(m.id);
        if (!def) {
          toast("\u9875\u9762\u672A\u6CE8\u518C\uFF1A" + m.id);
          return;
        }
        const inst = makeInstance(def, query);
        inst.route = route;
        inst.options = query;
        current = inst;
        currentMeta = m;
        lastScroll = 0;
        const stackEntry = { page: inst, route, query };
        if (mode === "push") pageStack.push(stackEntry);
        else if (mode === "replace") pageStack[pageStack.length - 1] = stackEntry;
        else if (mode === "root") {
          pageStack.length = 0;
          pageStack.push(stackEntry);
        }
        render();
        if (typeof inst.onLoad === "function") inst.onLoad(query || {});
        if (typeof inst.onShow === "function") inst.onShow();
        render();
        const url = "/" + route + (Object.keys(query).length ? "?" + new URLSearchParams(query).toString() : "");
        if (mode !== "back" && history.pushState) {
          try {
            history.pushState({ url }, "", "#" + url);
          } catch (e) {
          }
        }
      }
      function push(url) {
        const { route, query } = parseUrl(url);
        loadPage(route, query, "push");
      }
      function switchTab(url) {
        const { route, query } = parseUrl(url);
        loadPage(route, query, "root");
      }
      function backFn() {
        if (pageStack.length > 1) {
          pageStack.pop();
          const prev = pageStack[pageStack.length - 1];
          loadPage(prev.route, prev.query, "back");
        } else {
          switchTab("/pages/index/index");
        }
      }
      window.addEventListener("popstate", () => {
        const h = location.hash.replace(/^#/, "");
        if (!h) return;
        const { route, query } = parseUrl(h);
        if (findMeta(route)) loadPage(route, query, "back");
      });
      var resizeTimer = null;
      window.addEventListener("resize", () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          if (current) render();
        }, 120);
      });
      function installFocusCapture() {
        document.addEventListener("focusin", (ev) => {
          const t = ev.target;
          if (!t || !t.closest) return;
          if (t.tagName !== "INPUT" && t.tagName !== "TEXTAREA") return;
          if (restoringFocus) return;
          rememberFocus(t);
        }, true);
        document.addEventListener("compositionstart", (ev) => {
          const t = ev.target;
          if (!t || !t.closest) return;
          if (t.tagName !== "INPUT" && t.tagName !== "TEXTAREA") return;
          composingEl = t;
          t.__composing = true;
        }, true);
        document.addEventListener("compositionend", (ev) => {
          const t = ev.target;
          if (!t || !t.closest) return;
          if (t.tagName !== "INPUT" && t.tagName !== "TEXTAREA") return;
          if (composingEl === t) composingEl = null;
          t.__composing = false;
          snapshotInput(t);
        }, true);
        document.addEventListener("input", (ev) => {
          const t = ev.target;
          if (!t || !t.closest) return;
          if (t.tagName !== "INPUT" && t.tagName !== "TEXTAREA") return;
          if (ev.isComposing || isComposingEl(t)) return;
          snapshotInput(t);
        }, true);
        document.addEventListener("keyup", (ev) => {
          const t = ev.target;
          if (!t || !t.closest) return;
          if (t.tagName !== "INPUT" && t.tagName !== "TEXTAREA") return;
          if (isComposingEl(t)) return;
          snapshotInput(t);
        }, true);
        document.addEventListener("pointerdown", (ev) => {
          const t = ev.target;
          if (!t || !t.closest) {
            focusInfo = null;
            return;
          }
          const isField = t.tagName === "INPUT" || t.tagName === "TEXTAREA";
          if (isField && document.activeElement === t) return;
          focusInfo = null;
        }, true);
      }
      function boot(meta2, astMap) {
        metaList = meta2;
        asts2 = astMap;
        installFocusCapture();
        router.bind({ push, switchTab });
        let route = "pages/index/index";
        const h = location.hash.replace(/^#/, "");
        if (h) {
          const u = parseUrl(h);
          if (findMeta(u.route)) route = u.route;
        }
        const { route: r2, query } = parseUrl(route);
        loadPage(r2, query, "root");
      }
      if (typeof window !== "undefined") {
        window.__sa = {
          state: () => ({ data: current && current.data, meta: currentMeta && currentMeta.id, stack: pageStack.length }),
          focus: () => focusInfo,
          input: () => pendingInput
        };
      }
      module.exports = { boot };
    }
  });

  // apps/web/.gen/ast/index.json
  var require_ast = __commonJS({
    "apps/web/.gen/ast/index.json"(exports, module) {
      module.exports = { t: "el", tag: "root", attrs: {}, children: [{ t: "el", tag: "view", attrs: { class: "{{themeClass}} page" }, children: [{ t: "el", tag: "view", attrs: { class: "quest", "wx:if": "{{quest && !quest.skipped && quest.count < quest.total}}" }, children: [{ t: "el", tag: "view", attrs: { class: "quest-bar" }, children: [{ t: "el", tag: "text", attrs: { class: "quest-text" }, children: [{ t: "txt", v: "\u4E0A\u624B {{quest.count}}/{{quest.total}} \xB7 {{quest.nextText}}" }], id: 5 }, { t: "el", tag: "text", attrs: { class: "quest-skip", bindtap: "onQuestSkip", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u5148\u4E0D\u53C2\u52A0 \xD7" }], id: 6 }], id: 4 }, { t: "el", tag: "view", attrs: { class: "quest-cells" }, children: [{ t: "el", tag: "view", attrs: { class: "quest-cell {{item.on ? 'on' : ''}}", "wx:for": "{{quest.cells}}", "wx:key": "name" }, children: [], id: 8 }], id: 7 }], id: 3 }, { t: "el", tag: "view", attrs: { class: "today-card", "wx:if": "{{todayAction}}" }, children: [{ t: "el", tag: "text", attrs: { class: "kicker" }, children: [{ t: "txt", v: "\u4ECA\u65E5\u4E00\u7EC3 \xB7 \u4ECA\u5929\u6392\u4E86" }], id: 10 }, { t: "el", tag: "text", attrs: { class: "today-title" }, children: [{ t: "txt", v: "{{todayAction.title}}" }], id: 11 }, { t: "el", tag: "text", attrs: { class: "today-reason" }, children: [{ t: "txt", v: "{{todayAction.reason}}" }], id: 12 }, { t: "el", tag: "view", attrs: { class: "v2-btn-row today-actions" }, children: [{ t: "el", tag: "view", attrs: { class: "v2-btn solid", bindtap: "onTodayStart", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u5F00\u59CB\u7EC3" }], id: 14 }, { t: "el", tag: "view", attrs: { class: "v2-btn ghost small today-alt", bindtap: "onTodayShuffle", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u6362\u4E00\u4E2A \u203A" }], id: 15 }], id: 13 }], id: 9 }, { t: "el", tag: "view", attrs: { class: "head-line", "wx:if": "{{head && head.total > 0}}" }, children: [{ t: "el", tag: "view", attrs: { class: "head-main-wrap" }, children: [{ t: "el", tag: "text", attrs: { class: "head-num" }, children: [{ t: "txt", v: "{{head.lit}}" }], id: 18 }, { t: "el", tag: "text", attrs: { class: "head-of" }, children: [{ t: "txt", v: "/ {{head.total}}" }], id: 19 }, { t: "el", tag: "text", attrs: { class: "head-cap" }, children: [{ t: "txt", v: "\u9879\u5DF2\u70B9\u4EAE" }], id: 20 }], id: 17 }, { t: "el", tag: "text", attrs: { class: "head-sub" }, children: [{ t: "txt", v: "{{head.subText}}" }], id: 21 }], id: 16 }, { t: "el", tag: "view", attrs: { class: "notice {{nextAction.kind === 'next' ? 'next' : 'welcome'}}", "wx:if": "{{!todayAction && nextAction}}", bindtap: "goNextAction", "hover-class": "pressed", "hover-stay-time": "60" }, children: [{ t: "el", tag: "view", attrs: { class: "notice-main" }, children: [{ t: "el", tag: "text", attrs: { class: "notice-kicker" }, children: [{ t: "txt", v: "{{nextAction.kicker}}" }], id: 24 }, { t: "el", tag: "text", attrs: { class: "notice-text" }, children: [{ t: "txt", v: "{{nextAction.text}}" }], id: 25 }], id: 23 }, { t: "el", tag: "text", attrs: { class: "notice-arrow" }, children: [{ t: "txt", v: "\u203A" }], id: 26 }], id: 22 }, { t: "el", tag: "view", attrs: { class: "plate", "wx:if": "{{focus}}" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-head" }, children: [{ t: "el", tag: "text", attrs: { class: "sheet-kicker" }, children: [{ t: "txt", v: "\u6807\u672C" }], id: 29 }, { t: "el", tag: "text", attrs: { class: "sheet-tag" }, children: [{ t: "txt", v: "{{focus.domainName}} \xB7 {{focus.levelGoal}}" }], id: 30 }], id: 28 }, { t: "el", tag: "view", attrs: { class: "specimen" }, children: [{ t: "el", tag: "view", attrs: { class: "figure" }, children: [{ t: "el", tag: "image", attrs: { class: "motif", src: "{{focus.motifSrc}}", mode: "aspectFit" }, children: [], id: 33 }], id: 32 }, { t: "el", tag: "view", attrs: { class: "anno-col" }, children: [{ t: "el", tag: "view", attrs: { class: "anno", "wx:for": "{{focus.annotations}}", "wx:key": "key" }, children: [{ t: "el", tag: "text", attrs: { class: "anno-label" }, children: [{ t: "txt", v: "{{item.label}}" }], id: 36 }, { t: "el", tag: "text", attrs: { class: "anno-text" }, children: [{ t: "txt", v: "{{item.text}}" }], id: 37 }], id: 35 }], id: 34 }], id: 31 }, { t: "el", tag: "view", attrs: { class: "plate-title-row" }, children: [{ t: "el", tag: "text", attrs: { class: "plate-name" }, children: [{ t: "txt", v: "{{focus.name}}" }], id: 39 }, { t: "el", tag: "text", attrs: { class: "state-chip state-{{focus.presentation.kind}}" }, children: [{ t: "txt", v: "{{focus.presentation.label}}" }], id: 40 }], id: 38 }, { t: "el", tag: "text", attrs: { class: "plate-goal", "wx:if": "{{focus.goal}}" }, children: [{ t: "txt", v: "{{focus.goal}}" }], id: 41 }, { t: "el", tag: "text", attrs: { class: "lead-text" }, children: [{ t: "txt", v: "{{focus.leadText}}" }], id: 42 }, { t: "el", tag: "view", attrs: { class: "trace-block" }, children: [{ t: "el", tag: "view", attrs: { class: "trace-left" }, children: [{ t: "el", tag: "view", attrs: { class: "trace-grid" }, children: [{ t: "el", tag: "view", attrs: { class: "trace-cell", "wx:for": "{{focusTrace}}", "wx:for-item": "cell", "wx:key": "date" }, children: [{ t: "el", tag: "view", attrs: { class: "trace-dot {{cell.on ? 'on' : ''}}" }, children: [], id: 47 }], id: 46 }], id: 45 }, { t: "el", tag: "text", attrs: { class: "trace-cap" }, children: [{ t: "txt", v: "\u8FD1 7 \u5468 \xB7 \u4E00\u65E5\u4E00\u683C" }], id: 48 }], id: 44 }, { t: "el", tag: "view", attrs: { class: "trace-side" }, children: [{ t: "el", tag: "text", attrs: { class: "trace-side-num" }, children: [{ t: "txt", v: "{{focus.traceDone}}" }], id: 50 }, { t: "el", tag: "text", attrs: { class: "trace-side-cap" }, children: [{ t: "txt", v: "\u5929\u70B9\u4EAE" }], id: 51 }], id: 49 }], id: 43 }, { t: "el", tag: "view", attrs: { class: "plate-actions" }, children: [{ t: "el", tag: "view", attrs: { class: "plate-btn", bindtap: "goFocus", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u6253\u5F00 {{focus.name}}" }], id: 53 }, { t: "el", tag: "view", attrs: { class: "plate-btn ghost", bindtap: "goForm", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "+ \u65B0\u6280\u80FD" }], id: 54 }], id: 52 }], id: 27 }, { t: "el", tag: "view", attrs: { class: "plate empty-plate", "wx:else": true }, children: [{ t: "el", tag: "image", attrs: { class: "empty-illu", src: "/assets/empty/empty-first-skill.png", mode: "aspectFit" }, children: [], id: 56 }, { t: "el", tag: "text", attrs: { class: "empty-title" }, children: [{ t: "txt", v: "\u8FD9\u91CC\u4F1A\u957F\u51FA\u4F60\u7684\u6280\u80FD" }], id: 57 }, { t: "el", tag: "text", attrs: { class: "empty-desc" }, children: [{ t: "txt", v: "\u4E00\u4E2A\u6280\u80FD\u914D\u4E00\u4EF6\u5668\u5177\u3002\u5148\u5EFA\u4E00\u4E2A\uFF0C\u7EC3\u4E60\u75D5\u8FF9\u4F1A\u81EA\u5DF1\u957F\u51FA\u6765\u3002" }], id: 58 }, { t: "el", tag: "view", attrs: { class: "plate-btn", bindtap: "goForm", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u521B\u5EFA\u7B2C\u4E00\u4E2A\u6280\u80FD" }], id: 59 }, { t: "el", tag: "view", attrs: { class: "empty-seed", bindtap: "onLoadSeed", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u6216\u8005\u5148\u770B\u770B\u793A\u4F8B\u6280\u80FD" }], id: 60 }], id: 55 }, { t: "el", tag: "view", attrs: { class: "field index-search", "wx:if": "{{skills.length > 0}}" }, children: [{ t: "el", tag: "view", attrs: { class: "field-box field-pick" }, children: [{ t: "el", tag: "input", attrs: { class: "field-input", type: "text", value: "{{keyword}}", bindinput: "onSearch", placeholder: "\u641C\u6280\u80FD\u540D\u3001\u76EE\u6807\u3001\u9886\u57DF\u6216\u522B\u540D", "placeholder-class": "field-ph", "confirm-type": "search" }, children: [], id: 63 }, { t: "el", tag: "text", attrs: { class: "field-clear", "wx:if": "{{keyword}}", bindtap: "onClearSearch", "hover-class": "pressed" }, children: [{ t: "txt", v: "\u2715" }], id: 64 }], id: 62 }], id: 61 }, { t: "el", tag: "scroll-view", attrs: { class: "chip-row", "scroll-x": true, "wx:if": "{{skills.length > 0}}" }, children: [{ t: "el", tag: "view", attrs: { class: "chip {{activeDomain === 'all' ? 'chip-active' : ''}}", "data-id": "all", bindtap: "onDomainTap", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u5168\u90E8" }], id: 66 }, { t: "el", tag: "view", attrs: { class: "chip {{activeDomain === item.id ? 'chip-active' : ''}}", "wx:for": "{{domains}}", "wx:key": "id", "data-id": "{{item.id}}", bindtap: "onDomainTap", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "{{item.name}}" }], id: 67 }], id: 65 }, { t: "el", tag: "view", attrs: { class: "seg-bar", "wx:if": "{{skills.length > 0}}" }, children: [{ t: "el", tag: "view", attrs: { class: "seg-tab {{activeStatus === item.id ? 'seg-tab-on' : ''}}", "wx:for": "{{statusTabs}}", "wx:key": "id", "data-id": "{{item.id}}", bindtap: "onStatusTap", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "{{item.name}}" }, { t: "el", tag: "text", attrs: { class: "seg-count" }, children: [{ t: "txt", v: "{{item.count}}" }], id: 70 }], id: 69 }], id: 68 }, { t: "el", tag: "view", attrs: { class: "index-head", "wx:if": "{{skills.length > 0}}" }, children: [{ t: "el", tag: "text", attrs: { class: "index-title" }, children: [{ t: "txt", v: "\u76EE\u5F55" }, { t: "el", tag: "text", attrs: { class: "index-count" }, children: [{ t: "txt", v: "{{filtered.length}} \u9879" }], id: 73 }], id: 72 }, { t: "el", tag: "view", attrs: { class: "index-actions" }, children: [{ t: "el", tag: "view", attrs: { class: "index-all", bindtap: "goCatalog", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u5168\u90E8 \u203A" }], id: 75 }, { t: "el", tag: "view", attrs: { class: "index-add", bindtap: "goForm", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\uFF0B \u65B0\u5EFA" }], id: 76 }], id: 74 }], id: 71 }, { t: "el", tag: "view", attrs: { "wx:if": "{{filtered.length > 0}}" }, children: [{ t: "el", tag: "view", attrs: { class: "row", "wx:for": "{{filtered}}", "wx:key": "id", "data-id": "{{item.id}}", bindtap: "goDetail", "hover-class": "pressed-soft", "hover-stay-time": "80" }, children: [{ t: "el", tag: "view", attrs: { class: "row-figure view-status-{{item.viewStatus}}" }, children: [{ t: "el", tag: "image", attrs: { class: "row-motif", src: "{{item.motifSrc}}", mode: "aspectFit" }, children: [], id: 80 }], id: 79 }, { t: "el", tag: "view", attrs: { class: "row-body" }, children: [{ t: "el", tag: "view", attrs: { class: "row-head" }, children: [{ t: "el", tag: "text", attrs: { class: "row-name" }, children: [{ t: "txt", v: "{{item.name}}" }], id: 83 }, { t: "el", tag: "text", attrs: { class: "state-chip state-{{item.presentation.kind}}" }, children: [{ t: "txt", v: "{{item.presentation.label}}" }], id: 84 }], id: 82 }, { t: "el", tag: "text", attrs: { class: "row-meta" }, children: [{ t: "txt", v: "{{item.rowMeta}}" }], id: 85 }, { t: "el", tag: "text", attrs: { class: "row-guard guard-{{item.viewStatus}}" }, children: [{ t: "txt", v: "{{item.guardText}}" }], id: 86 }], id: 81 }, { t: "el", tag: "text", attrs: { class: "row-arrow" }, children: [{ t: "txt", v: "\u203A" }], id: 87 }], id: 78 }], id: 77 }, { t: "el", tag: "view", attrs: { class: "empty-card", "wx:elif": "{{skills.length > 0}}" }, children: [{ t: "el", tag: "text", attrs: { class: "empty-title" }, children: [{ t: "txt", v: "\u8FD9\u4E2A\u7B5B\u9009\u4E0B\u6CA1\u6709\u6280\u80FD" }], id: 89 }, { t: "el", tag: "text", attrs: { class: "empty-desc" }, children: [{ t: "txt", v: "\u6362\u4E2A\u9886\u57DF\u6216\u72B6\u6001\u770B\u770B" }], id: 90 }, { t: "el", tag: "view", attrs: { class: "empty-reset", bindtap: "onResetFilter", "hover-class": "pressed-soft", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u6E05\u9664\u7B5B\u9009" }], id: 91 }], id: 88 }, { t: "el", tag: "view", attrs: { class: "bottom-space" }, children: [], id: 92 }], id: 2 }, { t: "el", tag: "view", attrs: { class: "{{themeClass}} mask", "wx:if": "{{showOnboard}}", bindtap: "onOnboardSkip" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-panel onboard-panel", catchtap: "noop" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-grip" }, children: [], id: 95 }, { t: "el", tag: "view", attrs: { class: "onboard-dots" }, children: [{ t: "el", tag: "view", attrs: { class: "onboard-dot {{onboardStep === index ? 'on' : ''}}", "wx:for": "{{onboardSteps}}", "wx:key": "title", "wx:for-index": "index" }, children: [], id: 97 }], id: 96 }, { t: "el", tag: "text", attrs: { class: "onboard-kicker" }, children: [{ t: "txt", v: "{{onboardSteps[onboardStep].kicker}}" }], id: 98 }, { t: "el", tag: "text", attrs: { class: "onboard-title" }, children: [{ t: "txt", v: "{{onboardSteps[onboardStep].title}}" }], id: 99 }, { t: "el", tag: "text", attrs: { class: "onboard-text" }, children: [{ t: "txt", v: "{{onboardSteps[onboardStep].text}}" }], id: 100 }, { t: "el", tag: "text", attrs: { class: "onboard-note" }, children: [{ t: "txt", v: "{{onboardSteps[onboardStep].note}}" }], id: 101 }, { t: "el", tag: "view", attrs: { class: "sheet-actions" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-btn ghost", bindtap: "onOnboardSkip", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u8DF3\u8FC7" }], id: 103 }, { t: "el", tag: "view", attrs: { class: "sheet-btn solid", "wx:if": "{{onboardStep < onboardSteps.length - 1}}", bindtap: "onOnboardNext", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u4E0B\u4E00\u6B65" }], id: 104 }, { t: "el", tag: "view", attrs: { class: "sheet-btn solid", "wx:else": true, bindtap: "onOnboardStart", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u5EFA\u7B2C\u4E00\u9879\u6280\u80FD" }], id: 105 }], id: 102 }], id: 94 }], id: 93 }], id: 1 };
    }
  });

  // apps/miniprogram/utils/rules.js
  var require_rules = __commonJS({
    "apps/miniprogram/utils/rules.js"(exports, module) {
      var SCHEMA_VERSION = 4;
      var SINGLE_KEY_LIMIT = 1048576;
      var TOTAL_LIMIT = 10485760;
      var WARN_RATIO = 0.8;
      var STATES = { active: "active", done: "done", locked: "locked" };
      var TRANSITIONS = {
        active: { complete: "done" },
        done: { reopen: "active" },
        locked: {}
      };
      function safeArray(v) {
        return Array.isArray(v) ? v : [];
      }
      function findById(list, id) {
        var l = safeArray(list);
        for (var i = 0; i < l.length; i++) {
          var r = l[i];
          if (r && r.id === id && !r.deletedAt) return r;
        }
        return null;
      }
      function todayStr() {
        var d = /* @__PURE__ */ new Date();
        var m = d.getMonth() + 1 < 10 ? "0" + (d.getMonth() + 1) : "" + (d.getMonth() + 1);
        var day = d.getDate() < 10 ? "0" + d.getDate() : "" + d.getDate();
        return d.getFullYear() + "-" + m + "-" + day;
      }
      function padNum(n, w) {
        var s = "" + n;
        while (s.length < w) s = "0" + s;
        return s;
      }
      function isoNow(ms) {
        var d = typeof ms === "number" && isFinite(ms) ? new Date(ms) : /* @__PURE__ */ new Date();
        var off = -d.getTimezoneOffset();
        var sign = off >= 0 ? "+" : "-";
        var abs = Math.abs(off);
        return d.getFullYear() + "-" + padNum(d.getMonth() + 1, 2) + "-" + padNum(d.getDate(), 2) + "T" + padNum(d.getHours(), 2) + ":" + padNum(d.getMinutes(), 2) + ":" + padNum(d.getSeconds(), 2) + "." + padNum(d.getMilliseconds(), 3) + sign + padNum(Math.floor(abs / 60), 2) + ":" + padNum(abs % 60, 2);
      }
      function genDeviceId() {
        return "dev_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
      }
      function viewState(skill, allSkills) {
        if (!skill || typeof skill !== "object") return STATES.locked;
        var status = skill.status;
        if (status === "done") return STATES.done;
        var pre = safeArray(skill.prereqIds);
        for (var i = 0; i < pre.length; i++) {
          var p = findById(allSkills, pre[i]);
          if (!p || p.status !== "done") return STATES.locked;
        }
        return STATES.active;
      }
      function guardTransition(skill, action, allSkills) {
        if (!skill || typeof skill !== "object") return { ok: false, code: "NOT_FOUND", to: null };
        var cur = viewState(skill, allSkills);
        var table = TRANSITIONS[cur] || {};
        if (table[action]) return { ok: true, code: "OK", to: table[action] };
        var code = "INVALID_ACTION";
        if (action === "complete") code = cur === STATES.done ? "ALREADY_DONE" : cur === STATES.locked ? "LOCKED" : code;
        else if (action === "reopen") code = "NOT_DONE";
        return { ok: false, code, to: null };
      }
      function detectCycle(skills) {
        var list = safeArray(skills);
        var colors = {};
        var stack = [];
        var found = null;
        function dfs(id2) {
          colors[id2] = 1;
          stack.push(id2);
          var node = findById(list, id2);
          var pre = safeArray(node && node.prereqIds);
          for (var i = 0; i < pre.length && !found; i++) {
            var p = pre[i];
            if (colors[p] === 1) {
              var idx = stack.indexOf(p);
              found = stack.slice(idx >= 0 ? idx : 0);
              found.push(p);
              return;
            }
            if (!colors[p] && findById(list, p)) dfs(p);
          }
          stack.pop();
          colors[id2] = 2;
        }
        for (var j = 0; j < list.length && !found; j++) {
          var id = list[j] && list[j].id;
          if (id && !colors[id]) dfs(id);
        }
        return found;
      }
      function wouldCreateCycle(skills, id, prereqIds) {
        var list = safeArray(skills);
        var virtual = [];
        for (var i = 0; i < list.length; i++) {
          var s = list[i];
          if (s && s.id === id) {
            var copy = {};
            for (var k in s) if (Object.prototype.hasOwnProperty.call(s, k)) copy[k] = s[k];
            copy.prereqIds = safeArray(prereqIds);
            virtual.push(copy);
          } else virtual.push(s);
        }
        if (!findById(virtual, id)) virtual.push({ id, prereqIds: safeArray(prereqIds) });
        return detectCycle(virtual) !== null;
      }
      function buildBadgeEvidence(skill, allSkills, litAt) {
        var gs = aliveList(skill && skill.goals);
        var goals = [];
        for (var i = 0; i < gs.length; i++) {
          var g = gs[i] || {};
          goals.push({ id: g.id || "", text: typeof g.text === "string" ? g.text : "", done: !!g.done });
        }
        var pre = safeArray(skill && skill.prereqIds);
        var prerequisites = [];
        for (var j = 0; j < pre.length; j++) {
          var p = findById(allSkills, pre[j]);
          prerequisites.push({
            id: pre[j],
            name: p ? p.name || "" : "",
            status: p ? p.status : "missing"
          });
        }
        return {
          version: 1,
          skillId: skill && skill.id ? skill.id : "",
          skillName: skill && typeof skill.name === "string" ? skill.name : "",
          litAt: litAt || todayStr(),
          whyLearn: skill && typeof skill.whyLearn === "string" ? skill.whyLearn : "",
          goals,
          prerequisites,
          note: "\u70B9\u4EAE\u77AC\u95F4\u7684\u5B50\u76EE\u6807\u4E0E\u524D\u7F6E\u5B8C\u6210\u5FEB\u7167\uFF0C\u7528\u4E8E\u8FFD\u6EAF\u70B9\u4EAE\u4F9D\u636E"
        };
      }
      function migrateState(raw) {
        var changes = [];
        var state = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
        if (!state.schemaVersion) {
          state.schemaVersion = SCHEMA_VERSION;
          changes.push("\u8865 schemaVersion");
        } else if (typeof state.schemaVersion === "number" && state.schemaVersion < SCHEMA_VERSION) {
          changes.push("schemaVersion " + state.schemaVersion + " \u2192 " + SCHEMA_VERSION);
          state.schemaVersion = SCHEMA_VERSION;
        }
        if (!Array.isArray(state.skills)) {
          state.skills = [];
          changes.push("\u8865 skills");
        }
        if (!Array.isArray(state.events)) {
          state.events = [];
          changes.push("\u8865 events");
        }
        if (!Array.isArray(state.checkins)) {
          state.checkins = [];
          changes.push("\u8865 checkins");
        }
        if (!Array.isArray(state.plans)) {
          state.plans = [];
          changes.push("\u8865 plans");
        }
        if (!state.awards || typeof state.awards !== "object" || Array.isArray(state.awards)) {
          state.awards = {};
          changes.push("\u8865 awards");
        }
        if (!state.profile || typeof state.profile !== "object") {
          state.profile = { name: "\u5B66\u4E60\u8005", title: "" };
          changes.push("\u8865 profile");
        }
        if (typeof state.createdAt !== "string") {
          state.createdAt = todayStr();
          changes.push("\u8865 createdAt");
        }
        if (typeof state.theme !== "string" || !state.theme) {
          state.theme = "ink";
          changes.push("\u8865 theme");
        }
        if (typeof state.onboarded !== "boolean") {
          state.onboarded = true;
          changes.push("\u8865 onboarded");
        }
        if (typeof state.exportCount !== "number" || !isFinite(state.exportCount) || state.exportCount < 0) {
          state.exportCount = 0;
          changes.push("\u8865 exportCount");
        }
        var MIGRATE_AT = isoNow();
        if (typeof state.rev !== "number" || !isFinite(state.rev) || state.rev < 0) {
          state.rev = 0;
          changes.push("\u8865 rev");
        } else {
          state.rev = Math.floor(state.rev);
        }
        if (typeof state.deviceId !== "string" || !state.deviceId) {
          state.deviceId = genDeviceId();
          changes.push("\u8865 deviceId");
        }
        for (var ci = 0; ci < state.checkins.length; ci++) {
          var ck = state.checkins[ci];
          if (!ck || typeof ck !== "object") {
            state.checkins[ci] = null;
            changes.push("\u4FEE\u590D\u6253\u5361#" + ci);
            continue;
          }
          if (typeof ck.content !== "string") {
            ck.content = "";
            changes.push("\u8865\u6253\u5361 content");
          }
          if (typeof ck.note !== "string") {
            ck.note = "";
            changes.push("\u8865\u6253\u5361 note");
          }
          if (typeof ck.goalId !== "string") {
            ck.goalId = "";
            changes.push("\u8865\u6253\u5361 goalId");
          }
          if (typeof ck.duration !== "number" || ck.duration < 0) {
            ck.duration = 0;
            changes.push("\u8865\u6253\u5361 duration");
          }
          if (typeof ck.updatedAt !== "string" || !ck.updatedAt) {
            ck.updatedAt = MIGRATE_AT;
            changes.push("\u8865\u6253\u5361 updatedAt");
          }
          if (typeof ck.deletedAt !== "string") {
            ck.deletedAt = "";
            changes.push("\u8865\u6253\u5361 deletedAt");
          }
        }
        for (var pi = 0; pi < state.plans.length; pi++) {
          var pl = state.plans[pi];
          if (!pl || typeof pl !== "object") {
            state.plans[pi] = null;
            changes.push("\u4FEE\u590D\u8BA1\u5212#" + pi);
            continue;
          }
          if (typeof pl.updatedAt !== "string" || !pl.updatedAt) {
            pl.updatedAt = MIGRATE_AT;
            changes.push("\u8865\u8BA1\u5212 updatedAt");
          }
          if (typeof pl.deletedAt !== "string") {
            pl.deletedAt = "";
            changes.push("\u8865\u8BA1\u5212 deletedAt");
          }
        }
        for (var i = 0; i < state.skills.length; i++) {
          var s = state.skills[i];
          if (!s || typeof s !== "object") {
            state.skills[i] = { id: "invalid_" + i, name: "\u65E0\u6548\u6570\u636E", status: "active", prereqIds: [], goals: [] };
            changes.push("\u4FEE\u590D\u6280\u80FD#" + i);
            continue;
          }
          if (!s.id) {
            s.id = "migrated_" + i;
            changes.push("\u8865\u6280\u80FD id");
          }
          if (typeof s.name !== "string") {
            s.name = "\u672A\u547D\u540D\u6280\u80FD";
            changes.push("\u8865\u6280\u80FD name");
          }
          if (!s.status) {
            s.status = "active";
            changes.push("\u8865\u6280\u80FD status");
          }
          if (!Array.isArray(s.prereqIds)) {
            s.prereqIds = [];
            changes.push("\u8865 prereqIds");
          }
          if (!Array.isArray(s.goals)) {
            s.goals = [];
            changes.push("\u8865 goals");
          }
          if (typeof s.whyLearn !== "string") {
            s.whyLearn = "";
            changes.push("\u8865 whyLearn");
          }
          if (typeof s.motif !== "string") {
            s.motif = "";
            changes.push("\u8865 motif");
          }
          if (!Array.isArray(s.aliases)) {
            s.aliases = [];
            changes.push("\u8865 aliases");
          }
          if (typeof s.commonId !== "string") {
            s.commonId = "";
            changes.push("\u8865 commonId");
          }
          if (typeof s.updatedAt !== "string" || !s.updatedAt) {
            s.updatedAt = MIGRATE_AT;
            changes.push("\u8865\u6280\u80FD updatedAt");
          }
          if (typeof s.deletedAt !== "string") {
            s.deletedAt = "";
            changes.push("\u8865\u6280\u80FD deletedAt");
          }
          if (!("badge" in s)) {
            s.badge = s.status === "done" ? buildBadgeEvidence(s, state.skills, s.completedAt || state.createdAt) : null;
            changes.push("\u8865 badge");
          }
          if (!Array.isArray(s.badgeHistory)) {
            s.badgeHistory = s.status === "done" && s.badge ? [s.badge] : [];
            changes.push("\u8865 badgeHistory");
          }
          for (var j = 0; j < s.goals.length; j++) {
            var g = s.goals[j];
            if (!g || typeof g !== "object") {
              s.goals[j] = { id: "g_" + i + "_" + j, text: "", done: false };
              changes.push("\u4FEE\u590D\u5B50\u76EE\u6807");
              continue;
            }
            if (!g.id) g.id = "g_" + i + "_" + j;
            if (typeof g.text !== "string") g.text = "";
            g.done = !!g.done;
            if (typeof g.updatedAt !== "string" || !g.updatedAt) {
              g.updatedAt = MIGRATE_AT;
              changes.push("\u8865\u5B50\u76EE\u6807 updatedAt");
            }
            if (typeof g.deletedAt !== "string") {
              g.deletedAt = "";
              changes.push("\u8865\u5B50\u76EE\u6807 deletedAt");
            }
          }
        }
        return { state, version: SCHEMA_VERSION, changes, changed: changes.length > 0 };
      }
      function activeWeeks(checkins, today) {
        var list = safeArray(checkins);
        var end = typeof today === "string" && today ? today : todayStr();
        var ep = end.split("-");
        var endMs = new Date(+ep[0], +ep[1] - 1, +ep[2]).getTime();
        if (isNaN(endMs)) return 0;
        var windowStartMs = endMs - 29 * 864e5;
        var weeks = {};
        for (var i = 0; i < list.length; i++) {
          var d = list[i] && list[i].date;
          if (typeof d !== "string" || !d) continue;
          var p = d.split("-");
          if (p.length !== 3) continue;
          var ms = new Date(+p[0], +p[1] - 1, +p[2]).getTime();
          if (isNaN(ms) || ms > endMs || ms < windowStartMs) continue;
          var day = new Date(ms).getDay();
          var offset = day === 0 ? -6 : 1 - day;
          var monday = new Date(ms + offset * 864e5);
          var key = monday.getFullYear() + "-" + (monday.getMonth() + 1) + "-" + monday.getDate();
          weeks[key] = 1;
        }
        return Object.keys(weeks).length;
      }
      function utf8Bytes(str) {
        var n = 0;
        for (var i = 0; i < str.length; i++) {
          var c = str.charCodeAt(i);
          if (c < 128) n += 1;
          else if (c < 2048) n += 2;
          else if (c >= 55296 && c <= 56319 && i + 1 < str.length) {
            var next = str.charCodeAt(i + 1);
            if (next >= 56320 && next <= 57343) {
              n += 4;
              i++;
            } else n += 3;
          } else n += 3;
        }
        return n;
      }
      function measureStorage(state) {
        var text = "";
        try {
          text = JSON.stringify(state === void 0 || state === null ? null : state);
        } catch (e) {
          text = "";
        }
        var bytes = utf8Bytes(text);
        return {
          bytes,
          limit: SINGLE_KEY_LIMIT,
          totalLimit: TOTAL_LIMIT,
          warn: bytes >= SINGLE_KEY_LIMIT * WARN_RATIO,
          overLimit: bytes > SINGLE_KEY_LIMIT
        };
      }
      function sanitizeText(s, maxLen) {
        if (typeof s !== "string") return "";
        var limit = typeof maxLen === "number" && maxLen > 0 ? maxLen : 60;
        var out = s.replace(/[\u0000-\u001F\u007F]/g, "").trim();
        return out.length > limit ? out.slice(0, limit) : out;
      }
      var ERROR_TEXT = {
        NOT_FOUND: "\u6280\u80FD\u4E0D\u5B58\u5728\uFF0C\u53EF\u80FD\u5DF2\u88AB\u5220\u9664",
        NOT_FOUND_OR_FORBIDDEN: "\u627E\u4E0D\u5230\u8FD9\u6761\u8BB0\u5F55",
        LOCKED: "\u524D\u7F6E\u6280\u80FD\u8FD8\u6CA1\u5B8C\u6210",
        ALREADY_DONE: "\u5DF2\u7ECF\u70B9\u4EAE\u4E86\uFF0C\u4E0D\u7528\u518D\u6765\u4E00\u6B21",
        NOT_DONE: "\u8FD8\u6CA1\u70B9\u4EAE\uFF0C\u65E0\u6CD5\u91CD\u5F00",
        CYCLE_DETECTED: "\u524D\u7F6E\u5173\u7CFB\u4E0D\u80FD\u5F62\u6210\u5FAA\u73AF",
        INVALID_PREREQ: "\u5173\u8054\u7684\u6280\u80FD\u4E0D\u5B58\u5728",
        INVALID_PAYLOAD: "\u8BF7\u628A\u5FC5\u586B\u9879\u586B\u4E0A",
        INVALID_JSON: "\u8FD9\u6BB5\u5185\u5BB9\u4E0D\u662F\u6709\u6548\u7684\u5907\u4EFD",
        INVALID_FORMAT: "\u5907\u4EFD\u683C\u5F0F\u4E0D\u5BF9\uFF0C\u7F3A\u5C11\u5FC5\u8981\u5B57\u6BB5",
        NO_EVIDENCE: "\u8FD9\u6B21\u70B9\u4EAE\u6CA1\u6709\u7559\u4E0B\u4F9D\u636E",
        CLIENT_EXCEPTION: "\u672C\u673A\u5B58\u50A8\u5199\u5165\u5931\u8D25\uFF0C\u53EF\u80FD\u662F\u7A7A\u95F4\u4E0D\u8DB3",
        INVALID_ACTION: "\u8FD9\u4E2A\u64CD\u4F5C\u5728\u5F53\u524D\u72B6\u6001\u4E0B\u4E0D\u9002\u7528"
      };
      function errorText(code) {
        if (!code) return "";
        return ERROR_TEXT[code] || "\u64CD\u4F5C\u5931\u8D25\uFF08" + code + "\uFF09";
      }
      function isAlive(rec) {
        return !!rec && typeof rec === "object" && !rec.deletedAt;
      }
      function aliveList(list) {
        var arr = safeArray(list);
        var out = [];
        for (var i = 0; i < arr.length; i++) if (isAlive(arr[i])) out.push(arr[i]);
        return out;
      }
      function touch(rec, at) {
        if (!rec || typeof rec !== "object") return rec;
        rec.updatedAt = at || isoNow();
        if (typeof rec.deletedAt !== "string") rec.deletedAt = "";
        return rec;
      }
      function softDelete(rec, at) {
        if (!rec || typeof rec !== "object") return rec;
        var t = at || isoNow();
        rec.deletedAt = t;
        rec.updatedAt = t;
        return rec;
      }
      module.exports = {
        SCHEMA_VERSION,
        ERROR_TEXT,
        errorText,
        SINGLE_KEY_LIMIT,
        TOTAL_LIMIT,
        STATES,
        TRANSITIONS,
        viewState,
        guardTransition,
        detectCycle,
        wouldCreateCycle,
        buildBadgeEvidence,
        migrateState,
        activeWeeks,
        measureStorage,
        sanitizeText,
        isoNow,
        genDeviceId,
        isAlive,
        aliveList,
        touch,
        softDelete
      };
    }
  });

  // apps/miniprogram/utils/concepts.js
  var require_concepts = __commonJS({
    "apps/miniprogram/utils/concepts.js"(exports, module) {
      var CONCEPTS = {
        domain: {
          key: "domain",
          label: "\u9886\u57DF",
          count: 25,
          field: "domain",
          source: "store.DOMAINS",
          nature: "\u6570\u636E\u5C5E\u6027",
          note: "\u6280\u80FD\u5C5E\u4E8E\u54EA\u4E00\u884C\uFF0C\u5199\u8FDB skill.domain\uFF0C\u8DDF\u7740\u6280\u80FD\u6301\u4E45\u5316\u300225 \u7C7B\uFF08\u65E7 9 \u4E2A id \u4FDD\u7559\uFF0C\u65B0\u589E 16 \u4E2A\uFF09\uFF1Bid \u6539\u4E86\u8981\u8FC1\u79FB\u6570\u636E\u3001\u65E7\u5907\u4EFD\u4F1A\u5931\u914D\u3002"
        },
        group: {
          key: "group",
          label: "\u5206\u7EC4",
          count: 9,
          field: "group",
          source: "store.GROUPS",
          nature: "\u5C55\u793A\u7EF4\u5EA6",
          note: "\u628A 25 \u4E2A\u9886\u57DF\u805A\u5408\u6210 9 \u7C7B\uFF08\u7F16\u7A0B\u5F00\u53D1 / \u6570\u636E\u4E0E AI / \u8BBE\u8BA1\xB7\u5F71\u50CF / \u8BED\u8A00 / \u804C\u573A\u4E0E\u5546\u4E1A / \u751F\u6D3B / \u8FD0\u52A8 / \u827A\u672F / \u5176\u4ED6\uFF09\u3002\u5206\u7EC4\u6301\u6709\u989C\u8272\uFF0C\u9886\u57DF\u7EE7\u627F\u6240\u5C5E\u5206\u7EC4\u8272\uFF1B\u53EA\u7528\u4E8E\u7B5B\u9009\u4E0E\u76EE\u5F55\u5206\u533A\uFF0C\u4E0D\u6539\u6570\u636E\u672C\u8D28\u3002"
        },
        method: {
          key: "method",
          label: "\u7EC3\u6CD5",
          count: 4,
          field: "templateId",
          source: "templates.TEMPLATES",
          nature: "\u8D77\u6B65\u9AA8\u67B6",
          note: "\u300C\u600E\u4E48\u7EC3\u300D\u7684\u9AA8\u67B6\uFF08\u6280\u6CD5/\u6982\u5FF5/\u4F5C\u54C1/\u4E60\u60EF\uFF09\uFF0C\u4E0E\u9886\u57DF\u6B63\u4EA4\u3002\u9886\u57DF\u53EA\u7528\u6765\u63A8\u8350\u7EC3\u6CD5\uFF0C\u4E0D\u51B3\u5B9A\u7EC3\u6CD5\u3002"
        },
        category: {
          key: "category",
          label: "\u5370\u7C7B\u522B",
          count: 4,
          field: "category",
          source: "store.ACHIEVEMENTS",
          nature: "\u6210\u5C31\u5206\u7C7B",
          note: "\u6210\u5C31\u5370\u5C5E\u4E8E\u54EA\u7C7B\u6210\u5C31\uFF08\u70B9\u4EAE/\u7CBE\u8FDB/\u575A\u6301/\u89C4\u5212\uFF09\uFF0C\u4E0E tier \u7A00\u6709\u5EA6\u6B63\u4EA4\u3002\u6280\u80FD\u5370\u7684\u7C7B\u522B\u5373\u5176\u9886\u57DF\uFF0C\u4E0D\u53E6\u8BBE\u5B57\u6BB5\u3002"
        }
      };
      var ACH_CATEGORIES = [
        { id: "light", name: "\u70B9\u4EAE", desc: "\u4E0E\u70B9\u4EAE\u6280\u80FD\u3001\u62D3\u5BBD\u5E7F\u5EA6\u6709\u5173" },
        { id: "depth", name: "\u7CBE\u8FDB", desc: "\u4E0E\u5B50\u76EE\u6807\u3001\u8BA1\u5212\u6DF1\u5EA6\u6709\u5173" },
        { id: "persist", name: "\u575A\u6301", desc: "\u4E0E\u8FDE\u7EED\u3001\u7D2F\u8BA1\u6295\u5165\u6709\u5173" },
        { id: "start", name: "\u8D77\u6B65", desc: "\u7B2C\u4E00\u6B21\u5B8C\u6210\u67D0\u4E2A\u52A8\u4F5C" }
      ];
      function of(key) {
        return CONCEPTS[key] || null;
      }
      function all() {
        return CONCEPTS;
      }
      function categoryName(id) {
        for (var i = 0; i < ACH_CATEGORIES.length; i++) {
          if (ACH_CATEGORIES[i].id === id) return ACH_CATEGORIES[i].name;
        }
        return "";
      }
      module.exports = {
        CONCEPTS,
        ACH_CATEGORIES,
        of,
        all,
        categoryName
      };
    }
  });

  // apps/miniprogram/utils/theme.js
  var require_theme = __commonJS({
    "apps/miniprogram/utils/theme.js"(exports, module) {
      var THEMES = [
        { id: "ink", name: "\u6731\u7802", note: "\u5370\u8C31\u611F", accent: "#9E3D2F" },
        { id: "indigo", name: "\u975B\u9752", note: "\u6863\u6848\u611F", accent: "#2F5A7A" }
      ];
      var DEFAULT_THEME = "ink";
      function isValid(id) {
        for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) return true;
        return false;
      }
      function normalize(id) {
        return isValid(id) ? id : DEFAULT_THEME;
      }
      function themeClass(id) {
        return "theme-" + normalize(id);
      }
      var NEUTRAL = "#8C8474";
      function tabbarOf(id) {
        var key = normalize(id);
        if (key === "indigo") return { color: "#2F5A7A", suffix: "-indigo" };
        return { color: "#9E3D2F", suffix: "" };
      }
      function forPage(themeId) {
        var key = normalize(themeId);
        return { themeClass: themeClass(key), tabbar: tabbarOf(key), theme: key };
      }
      function accentOf(id) {
        var key = normalize(id);
        for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === key) return THEMES[i].accent;
        return THEMES[0].accent;
      }
      module.exports = {
        THEMES,
        DEFAULT_THEME,
        NEUTRAL,
        isValid,
        normalize,
        themeClass,
        tabbarOf,
        accentOf,
        forPage
      };
    }
  });

  // apps/miniprogram/utils/store.js
  var require_store = __commonJS({
    "apps/miniprogram/utils/store.js"(exports, module) {
      var rules = require_rules();
      var concepts = require_concepts();
      var SCHEMA_VERSION = rules.SCHEMA_VERSION;
      var STORAGE_KEY = "skill_atlas_state_v1";
      var GROUPS = [
        { id: "dev", name: "\u7F16\u7A0B\u5F00\u53D1", color: "#52697A" },
        { id: "data", name: "\u6570\u636E\u4E0E AI", color: "#6B5F96" },
        { id: "design", name: "\u8BBE\u8BA1\xB7\u5F71\u50CF", color: "#9C6249" },
        { id: "language", name: "\u8BED\u8A00", color: "#5E7357" },
        { id: "softskill", name: "\u804C\u573A\u4E0E\u5546\u4E1A", color: "#8A743D" },
        { id: "life", name: "\u751F\u6D3B", color: "#A8622B" },
        { id: "sports", name: "\u8FD0\u52A8", color: "#3F6E6B" },
        { id: "art", name: "\u827A\u672F", color: "#8A5A6B" },
        { id: "other", name: "\u5176\u4ED6", color: "#7B7669" }
      ];
      var DOMAIN_DEFS = [
        { id: "frontend", name: "\u524D\u7AEF\u5F00\u53D1", icon: "\u{1F3A8}", group: "dev" },
        { id: "backend", name: "\u540E\u7AEF\u5F00\u53D1", icon: "\u2699\uFE0F", group: "dev" },
        { id: "mobile", name: "\u79FB\u52A8\u5F00\u53D1", icon: "\u{1F4F1}", group: "dev" },
        { id: "data", name: "\u6570\u636E\u5206\u6790", icon: "\u{1F4CA}", group: "data" },
        { id: "ai", name: "\u4EBA\u5DE5\u667A\u80FD", icon: "\u{1F916}", group: "data" },
        { id: "design", name: "\u8BBE\u8BA1", icon: "\u270F\uFE0F", group: "design" },
        { id: "photo", name: "\u6444\u5F71\u5F71\u50CF", icon: "\u{1F4F7}", group: "design" },
        { id: "video", name: "\u89C6\u9891\u526A\u8F91", icon: "\u{1F3AC}", group: "design" },
        { id: "language", name: "\u8BED\u8A00", icon: "\u{1F30D}", group: "language" },
        { id: "writing", name: "\u5199\u4F5C\u8868\u8FBE", icon: "\u270D\uFE0F", group: "language" },
        { id: "softskill", name: "\u804C\u573A\u6280\u80FD", icon: "\u{1F4A1}", group: "softskill" },
        { id: "mgmt", name: "\u7BA1\u7406\u9886\u5BFC\u529B", icon: "\u{1F9ED}", group: "softskill" },
        { id: "biz", name: "\u5546\u4E1A\u7406\u8D22", icon: "\u{1F4B0}", group: "softskill" },
        { id: "life", name: "\u751F\u6D3B", icon: "\u{1F3E0}", group: "life" },
        { id: "cooking", name: "\u70F9\u996A\u70D8\u7119", icon: "\u{1F373}", group: "life" },
        { id: "home", name: "\u5C45\u5BB6\u6536\u7EB3", icon: "\u{1F9FA}", group: "life" },
        { id: "health", name: "\u5065\u5EB7\u517B\u751F", icon: "\u{1F33F}", group: "life" },
        { id: "garden", name: "\u56ED\u827A\u82B1\u827A", icon: "\u{1F331}", group: "life" },
        { id: "pet", name: "\u5BA0\u7269\u517B\u62A4", icon: "\u{1F43E}", group: "life" },
        { id: "sports", name: "\u8FD0\u52A8", icon: "\u{1F3C3}", group: "sports" },
        { id: "fitness", name: "\u5065\u8EAB\u8BAD\u7EC3", icon: "\u{1F4AA}", group: "sports" },
        { id: "art", name: "\u827A\u672F", icon: "\u{1F3AD}", group: "art" },
        { id: "music", name: "\u97F3\u4E50", icon: "\u{1F3B5}", group: "art" },
        { id: "handcraft", name: "\u624B\u4F5C", icon: "\u{1F9F6}", group: "art" },
        { id: "other", name: "\u5176\u4ED6", icon: "\u2728", group: "other" }
      ];
      function findGroup(id) {
        for (var gi = 0; gi < GROUPS.length; gi++) if (GROUPS[gi].id === id) return GROUPS[gi];
        return null;
      }
      var DOMAINS = [];
      for (di = 0; di < DOMAIN_DEFS.length; di++) {
        dd = DOMAIN_DEFS[di];
        gg = findGroup(dd.group) || GROUPS[GROUPS.length - 1];
        DOMAINS.push({ id: dd.id, name: dd.name, color: gg.color, icon: dd.icon, group: dd.group });
      }
      var dd;
      var gg;
      var di;
      function groupOfDomain(domainId) {
        for (var i = 0; i < DOMAINS.length; i++) if (DOMAINS[i].id === domainId) return DOMAINS[i].group;
        return "other";
      }
      var COMMON_SKILLS = [
        // ── 编程开发 dev ─────────────────────────────────────────────
        {
          id: "c_react",
          name: "React \u5F00\u53D1",
          domain: "frontend",
          levelGoal: "\u8FDB\u9636",
          goal: "\u80FD\u7528 React \u72EC\u7ACB\u5F00\u53D1\u4EA4\u4E92\u9875\u9762",
          goals: ["\u7406\u89E3\u7EC4\u4EF6\u4E0E JSX", "\u638C\u63E1\u72B6\u6001\u4E0E\u526F\u4F5C\u7528", "\u5B8C\u6210\u4E00\u4E2A\u591A\u9875\u9762\u5C0F\u9879\u76EE", "\u5199\u51FA\u53EF\u590D\u7528\u7684\u81EA\u5B9A\u4E49 Hook"],
          aliases: ["react", "reactjs", "\u524D\u7AEF\u6846\u67B6"]
        },
        {
          id: "c_typescript",
          name: "TypeScript \u5165\u95E8",
          domain: "frontend",
          levelGoal: "\u5165\u95E8",
          goal: "\u80FD\u7ED9\u73B0\u6709 JS \u9879\u76EE\u52A0\u4E0A\u53EF\u9760\u7C7B\u578B",
          goals: ["\u638C\u63E1\u57FA\u7840\u7C7B\u578B\u4E0E\u63A5\u53E3", "\u4F1A\u7528\u6CDB\u578B\u4E0E\u7C7B\u578B\u6536\u7A84", "\u628A\u4E00\u4E2A\u5C0F\u9879\u76EE\u8FC1\u5230 TS", "\u80FD\u8BFB\u61C2\u5E76\u5199\u51FA\u7C7B\u578B\u58F0\u660E"],
          aliases: ["ts", "\u7C7B\u578B", "javascript"]
        },
        {
          id: "c_node",
          name: "Node.js \u670D\u52A1\u7AEF",
          domain: "backend",
          levelGoal: "\u8FDB\u9636",
          goal: "\u80FD\u72EC\u7ACB\u5199\u4E00\u4E2A\u5E26\u63A5\u53E3\u4E0E\u6570\u636E\u5E93\u7684\u670D\u52A1",
          goals: ["\u638C\u63E1\u6A21\u5757\u4E0E\u5F02\u6B65 I/O", "\u7528 Express \u6216 Koa \u5199\u63A5\u53E3", "\u63A5\u4E0A\u6570\u636E\u5E93\u5B8C\u6210\u589E\u5220\u6539\u67E5", "\u90E8\u7F72\u5E76\u8DD1\u901A\u4E00\u6B21\u8BF7\u6C42"],
          aliases: ["node", "nodejs", "\u540E\u7AEF", "\u63A5\u53E3"]
        },
        {
          id: "c_sql",
          name: "SQL \u6570\u636E\u5E93",
          domain: "backend",
          levelGoal: "\u5165\u95E8",
          goal: "\u80FD\u72EC\u7ACB\u8BBE\u8BA1\u8868\u5E76\u5199\u51FA\u5E38\u7528\u67E5\u8BE2",
          goals: ["\u638C\u63E1\u5EFA\u8868\u4E0E\u4E3B\u5916\u952E", "\u5199\u6E05 JOIN \u4E0E\u805A\u5408\u67E5\u8BE2", "\u7406\u89E3\u7D22\u5F15\u4E0E\u6162\u67E5\u8BE2", "\u5B8C\u6210\u4E00\u4E2A\u5C0F\u578B\u6570\u636E\u5EFA\u6A21"],
          aliases: ["mysql", "\u6570\u636E\u5E93", "\u67E5\u8BE2"]
        },
        {
          id: "c_miniprogram",
          name: "\u5FAE\u4FE1\u5C0F\u7A0B\u5E8F\u5F00\u53D1",
          domain: "mobile",
          levelGoal: "\u5165\u95E8",
          goal: "\u80FD\u72EC\u7ACB\u4E0A\u7EBF\u4E00\u4E2A\u53EF\u7528\u7684\u5C0F\u7A0B\u5E8F",
          goals: ["\u638C\u63E1 WXML\u3001WXSS \u4E0E\u9875\u9762\u751F\u547D\u5468\u671F", "\u4F1A\u7528 setData \u4E0E\u4E8B\u4EF6", "\u63A5\u5165\u672C\u5730\u5B58\u50A8\u4E0E\u9875\u9762\u8DF3\u8F6C", "\u5B8C\u6210\u4E00\u6B21\u9884\u89C8\u4E0A\u4F20"],
          aliases: ["\u5C0F\u7A0B\u5E8F", "wechat", "mp"]
        },
        {
          id: "c_flutter",
          name: "Flutter \u8DE8\u7AEF\u5F00\u53D1",
          domain: "mobile",
          levelGoal: "\u8FDB\u9636",
          goal: "\u80FD\u7528\u4E00\u5957\u4EE3\u7801\u505A\u51FA\u53EF\u8FD0\u884C\u7684 App",
          goals: ["\u638C\u63E1 Widget \u4E0E\u5E03\u5C40", "\u7406\u89E3\u72B6\u6001\u7BA1\u7406", "\u5B8C\u6210\u5217\u8868\u4E0E\u8868\u5355\u9875\u9762", "\u6253\u5305\u51FA\u5B89\u88C5\u5305"],
          aliases: ["\u8DE8\u7AEF", "dart", "app"]
        },
        // ── 数据与 AI data ───────────────────────────────────────────
        {
          id: "c_excel",
          name: "Excel \u6570\u636E\u5206\u6790",
          domain: "data",
          levelGoal: "\u5165\u95E8",
          goal: "\u80FD\u7528\u51FD\u6570\u4E0E\u900F\u89C6\u8868\u5B8C\u6210\u65E5\u5E38\u5206\u6790",
          goals: ["\u638C\u63E1\u5E38\u7528\u51FD\u6570\u4E0E\u5F15\u7528", "\u4F1A\u7528\u6570\u636E\u900F\u89C6\u8868", "\u505A\u51FA\u4E24\u5F20\u53EF\u8BFB\u7684\u56FE\u8868", "\u5B8C\u6210\u4E00\u6B21\u771F\u5B9E\u62A5\u8868"],
          aliases: ["excel", "\u8868\u683C", "\u900F\u89C6\u8868"]
        },
        {
          id: "c_sql_analysis",
          name: "SQL \u6570\u636E\u5206\u6790",
          domain: "data",
          levelGoal: "\u5165\u95E8",
          goal: "\u80FD\u7528 SQL \u56DE\u7B54\u4E1A\u52A1\u95EE\u9898",
          goals: ["\u638C\u63E1 SELECT \u4E0E\u8FC7\u6EE4", "\u4F1A\u7528\u5206\u7EC4\u805A\u5408", "\u5199\u7A97\u53E3\u51FD\u6570\u505A\u6392\u540D", "\u72EC\u7ACB\u5B8C\u6210\u4E00\u4EFD\u5206\u6790\u7ED3\u8BBA"],
          aliases: ["\u6570\u636E\u5206\u6790", "\u53D6\u6570", "sql"]
        },
        {
          id: "c_python_data",
          name: "Python \u6570\u636E\u5206\u6790",
          domain: "data",
          levelGoal: "\u8FDB\u9636",
          goal: "\u80FD\u7528 pandas \u5B8C\u6210\u6E05\u6D17\u4E0E\u5206\u6790",
          goals: ["\u638C\u63E1 pandas \u8BFB\u5199", "\u4F1A\u505A\u7F3A\u5931\u503C\u4E0E\u5F02\u5E38\u5904\u7406", "\u5B8C\u6210\u5206\u7EC4\u805A\u5408\u4E0E\u53EF\u89C6\u5316", "\u8F93\u51FA\u4E00\u4EFD\u5206\u6790\u62A5\u544A"],
          aliases: ["python", "pandas", "\u6570\u636E\u5904\u7406"]
        },
        {
          id: "c_prompt",
          name: "\u63D0\u793A\u8BCD\u5DE5\u7A0B",
          domain: "ai",
          levelGoal: "\u5165\u95E8",
          goal: "\u80FD\u7A33\u5B9A\u5199\u51FA\u53EF\u590D\u7528\u7684\u9AD8\u8D28\u91CF\u63D0\u793A\u8BCD",
          goals: ["\u638C\u63E1\u89D2\u8272\u4E0E\u4EFB\u52A1\u62C6\u89E3", "\u4F1A\u7ED9\u793A\u4F8B\u4E0E\u7EA6\u675F", "\u5EFA\u7ACB\u81EA\u5DF1\u7684\u63D0\u793A\u8BCD\u5E93", "\u7528\u540C\u4E00\u4EFB\u52A1\u5BF9\u6BD4\u4E09\u7248\u6548\u679C"],
          aliases: ["prompt", "ai \u63D0\u793A\u8BCD", "chatgpt"]
        },
        {
          id: "c_ml",
          name: "\u673A\u5668\u5B66\u4E60\u5165\u95E8",
          domain: "ai",
          levelGoal: "\u8FDB\u9636",
          goal: "\u80FD\u8DD1\u901A\u4ECE\u6570\u636E\u5230\u6A21\u578B\u8BC4\u4F30\u7684\u5B8C\u6574\u6D41\u7A0B",
          goals: ["\u638C\u63E1\u76D1\u7763\u4E0E\u65E0\u76D1\u7763\u7684\u533A\u522B", "\u8DD1\u901A\u4E00\u6B21\u5206\u7C7B\u4EFB\u52A1", "\u4F1A\u770B\u51C6\u786E\u7387\u4E0E\u6DF7\u6DC6\u77E9\u9635", "\u5B8C\u6210\u4E00\u4E2A\u5C0F\u9879\u76EE\u5E76\u8BB2\u6E05\u695A"],
          aliases: ["ml", "\u673A\u5668\u5B66\u4E60", "\u6A21\u578B"]
        },
        // ── 设计·影像 design ─────────────────────────────────────────
        {
          id: "c_figma",
          name: "Figma \u754C\u9762\u8BBE\u8BA1",
          domain: "design",
          levelGoal: "\u5165\u95E8",
          goal: "\u80FD\u72EC\u7ACB\u5B8C\u6210\u4E00\u5957\u9875\u9762\u8BBE\u8BA1\u7A3F",
          goals: ["\u638C\u63E1\u753B\u6846\u4E0E\u81EA\u52A8\u5E03\u5C40", "\u5EFA\u7ACB\u7EC4\u4EF6\u4E0E\u6837\u5F0F", "\u5B8C\u6210 5 \u5C4F\u9AD8\u4FDD\u771F\u7A3F", "\u4EA4\u4ED8\u53EF\u70B9\u51FB\u539F\u578B"],
          aliases: ["figma", "ui", "\u754C\u9762"]
        },
        {
          id: "c_graphic",
          name: "\u5E73\u9762\u8BBE\u8BA1\u57FA\u7840",
          domain: "design",
          levelGoal: "\u5165\u95E8",
          goal: "\u80FD\u505A\u51FA\u7B26\u5408\u57FA\u672C\u89C4\u8303\u7684\u5E73\u9762\u4F5C\u54C1",
          goals: ["\u638C\u63E1\u7248\u5F0F\u4E0E\u5BF9\u9F50", "\u7406\u89E3\u8272\u5F69\u4E0E\u5B57\u4F53\u642D\u914D", "\u4E34\u6479 3 \u5F20\u4F18\u79C0\u6D77\u62A5", "\u72EC\u7ACB\u5B8C\u6210\u4E00\u5F20\u6D77\u62A5"],
          aliases: ["ps", "photoshop", "\u6D77\u62A5"]
        },
        {
          id: "c_brand",
          name: "\u54C1\u724C\u89C6\u89C9",
          domain: "design",
          levelGoal: "\u8FDB\u9636",
          goal: "\u80FD\u4E3A\u4E00\u4EF6\u4E8B\u7269\u642D\u51FA\u5B8C\u6574\u89C6\u89C9\u8BC6\u522B",
          goals: ["\u62C6\u89E3 3 \u4E2A\u54C1\u724C\u6848\u4F8B", "\u5B9A\u51FA\u6807\u5FD7\u4E0E\u4E3B\u8272", "\u505A\u51FA\u5E94\u7528\u7269\u6599", "\u6574\u7406\u6210\u54C1\u724C\u624B\u518C"],
          aliases: ["vi", "\u54C1\u724C", "logo"]
        },
        {
          id: "c_phone_photo",
          name: "\u624B\u673A\u6444\u5F71",
          domain: "photo",
          levelGoal: "\u5165\u95E8",
          goal: "\u80FD\u7528\u624B\u673A\u62CD\u51FA\u6784\u56FE\u5E72\u51C0\u3001\u66DD\u5149\u6B63\u5E38\u7684\u7167\u7247",
          goals: ["\u638C\u63E1\u6784\u56FE\u4E09\u5206\u4E0E\u7559\u767D", "\u4F1A\u770B\u5149\u7EBF\u65B9\u5411", "\u62CD\u5B8C\u4E00\u7EC4 9 \u5F20\u4E3B\u9898\u7167\u7247", "\u505A\u4E00\u6B21\u6311\u9009\u4E0E\u4FEE\u56FE"],
          aliases: ["\u6444\u5F71", "\u62CD\u7167", "\u624B\u673A\u6444\u5F71"]
        },
        {
          id: "c_lightroom",
          name: "Lightroom \u8C03\u8272",
          domain: "photo",
          levelGoal: "\u8FDB\u9636",
          goal: "\u80FD\u8C03\u51FA\u7EDF\u4E00\u98CE\u683C\u7684\u4E00\u7EC4\u7167\u7247",
          goals: ["\u7406\u89E3\u66DD\u5149\u4E0E\u767D\u5E73\u8861", "\u638C\u63E1\u66F2\u7EBF\u4E0E HSL", "\u5B8C\u6210\u4E00\u5957\u9884\u8BBE", "\u8F93\u51FA\u4E00\u7EC4\u7EDF\u4E00\u98CE\u683C\u6210\u7247"],
          aliases: ["lr", "\u8C03\u8272", "\u4FEE\u56FE"]
        },
        {
          id: "c_capcut",
          name: "\u526A\u6620\u77ED\u89C6\u9891\u526A\u8F91",
          domain: "video",
          levelGoal: "\u5165\u95E8",
          goal: "\u80FD\u72EC\u7ACB\u526A\u51FA\u4E00\u6761\u8282\u594F\u987A\u7545\u7684\u77ED\u89C6\u9891",
          goals: ["\u638C\u63E1\u7C97\u526A\u4E0E\u5220\u5E9F\u7247", "\u4F1A\u52A0\u5B57\u5E55\u4E0E\u914D\u4E50", "\u5904\u7406\u8F6C\u573A\u4E0E\u97F3\u91CF", "\u5BFC\u51FA\u9002\u5408\u5E73\u53F0\u7684\u53C2\u6570"],
          aliases: ["\u526A\u6620", "\u526A\u8F91", "\u77ED\u89C6\u9891"]
        },
        {
          id: "c_premiere",
          name: "Premiere \u526A\u8F91",
          domain: "video",
          levelGoal: "\u8FDB\u9636",
          goal: "\u80FD\u7528 PR \u5B8C\u6210\u4E00\u6761\u5B8C\u6574\u7684\u6210\u7247",
          goals: ["\u719F\u6089\u65F6\u95F4\u7EBF\u4E0E\u8F68\u9053", "\u638C\u63E1\u526A\u8F91\u8282\u594F", "\u5B8C\u6210\u8C03\u8272\u4E0E\u6DF7\u97F3", "\u5BFC\u51FA\u4E00\u7248\u53EF\u4EA4\u4ED8\u6210\u7247"],
          aliases: ["pr", "premiere", "\u526A\u8F91"]
        },
        {
          id: "c_colorgrade",
          name: "\u89C6\u9891\u8C03\u8272",
          domain: "video",
          levelGoal: "\u8FDB\u9636",
          goal: "\u80FD\u8C03\u51FA\u7EDF\u4E00\u5F71\u8C03\u7684\u6210\u7247",
          goals: ["\u7406\u89E3\u4E00\u7EA7\u6821\u8272", "\u638C\u63E1\u4E8C\u7EA7\u8C03\u8272", "\u5EFA\u7ACB\u81EA\u5DF1\u7684 LUT", "\u5B8C\u6210\u4E00\u652F\u77ED\u7247\u8C03\u8272"],
          aliases: ["\u8C03\u8272", "lut", "\u8FBE\u82AC\u5947"]
        },
        // ── 语言 language ────────────────────────────────────────────
        {
          id: "c_spoken_en",
          name: "\u82F1\u8BED\u53E3\u8BED",
          domain: "language",
          levelGoal: "\u5165\u95E8",
          goal: "\u80FD\u5B8C\u6210 5 \u5206\u949F\u65E5\u5E38\u8BDD\u9898\u5BF9\u8BDD",
          goals: ["\u638C\u63E1 300 \u4E2A\u9AD8\u9891\u8868\u8FBE", "\u8DDF\u8BFB\u7EA0\u6B63\u53D1\u97F3", "\u6BCF\u5929\u5F55\u97F3 3 \u5206\u949F", "\u5B8C\u6210\u4E00\u6B21\u771F\u5B9E\u5BF9\u8BDD"],
          aliases: ["\u82F1\u8BED", "\u53E3\u8BED", "english"]
        },
        {
          id: "c_jp",
          name: "\u65E5\u8BED\u5165\u95E8",
          domain: "language",
          levelGoal: "\u5165\u95E8",
          goal: "\u638C\u63E1\u4E94\u5341\u97F3\u5E76\u80FD\u505A\u7B80\u5355\u81EA\u6211\u4ECB\u7ECD",
          goals: ["\u80CC\u719F\u4E94\u5341\u97F3", "\u638C\u63E1 200 \u4E2A\u57FA\u7840\u8BCD", "\u4F1A\u57FA\u7840\u53E5\u578B", "\u5B8C\u6210\u4E00\u6BB5\u81EA\u6211\u4ECB\u7ECD"],
          aliases: ["\u65E5\u8BED", "\u4E94\u5341\u97F3", "jlpt"]
        },
        {
          id: "c_listening_en",
          name: "\u82F1\u8BED\u542C\u529B",
          domain: "language",
          levelGoal: "\u8FDB\u9636",
          goal: "\u80FD\u542C\u61C2\u5E38\u901F\u65E5\u5E38\u5BF9\u8BDD\u4E0E\u64AD\u5BA2",
          goals: ["\u7CBE\u542C\u4E00\u6BB5 2 \u5206\u949F\u6750\u6599", "\u638C\u63E1\u8FDE\u8BFB\u5F31\u8BFB", "\u6CDB\u542C\u79EF\u7D2F 30 \u5C0F\u65F6", "\u590D\u8FF0\u4E00\u6BB5\u542C\u5230\u7684\u5185\u5BB9"],
          aliases: ["\u542C\u529B", "\u82F1\u8BED", "podcast"]
        },
        {
          id: "c_wechat_writing",
          name: "\u516C\u4F17\u53F7\u5199\u4F5C",
          domain: "writing",
          levelGoal: "\u5165\u95E8",
          goal: "\u80FD\u7A33\u5B9A\u5199\u51FA\u7ED3\u6784\u6E05\u6670\u3001\u6709\u4EBA\u613F\u610F\u8BFB\u5B8C\u7684\u6587\u7AE0",
          goals: ["\u62C6 5 \u7BC7\u540C\u9886\u57DF\u7206\u6B3E", "\u5B66\u4F1A\u6807\u9898\u4E0E\u5F00\u5934", "\u5199\u51FA\u4E00\u7BC7\u5B8C\u6574\u521D\u7A3F", "\u53D1\u5E03\u5E76\u6536\u96C6\u53CD\u9988"],
          aliases: ["\u5199\u4F5C", "\u516C\u4F17\u53F7", "\u6587\u7AE0"]
        },
        {
          id: "c_doc_writing",
          name: "\u516C\u6587\u5199\u4F5C",
          domain: "writing",
          levelGoal: "\u5165\u95E8",
          goal: "\u80FD\u5199\u51FA\u683C\u5F0F\u89C4\u8303\u3001\u903B\u8F91\u6E05\u695A\u7684\u516C\u6587",
          goals: ["\u638C\u63E1\u5E38\u7528\u6587\u79CD", "\u5B66\u4F1A\u603B\u5206\u7ED3\u6784", "\u5B8C\u6210\u4E00\u7BC7\u901A\u77E5\u6216\u603B\u7ED3", "\u8BF7\u4EBA\u6539\u4E00\u7248"],
          aliases: ["\u516C\u6587", "\u62A5\u544A", "\u603B\u7ED3"]
        },
        {
          id: "c_note_taking",
          name: "\u8BFB\u4E66\u7B14\u8BB0",
          domain: "writing",
          levelGoal: "\u5165\u95E8",
          goal: "\u80FD\u628A\u4E00\u672C\u4E66\u8BFB\u6210\u81EA\u5DF1\u7684\u7B14\u8BB0",
          goals: ["\u638C\u63E1\u5212\u91CD\u70B9\u4E0E\u6458\u5F55", "\u7528\u81EA\u5DF1\u7684\u8BDD\u590D\u8FF0", "\u6574\u7406\u6210\u7ED3\u6784\u5316\u7B14\u8BB0", "\u8BB2\u7ED9\u4E00\u4E2A\u4EBA\u542C"],
          aliases: ["\u7B14\u8BB0", "\u8BFB\u4E66", "\u6458\u5F55"]
        },
        // ── 职场与商业 softskill ─────────────────────────────────────
        {
          id: "c_time_mgmt",
          name: "\u65F6\u95F4\u7BA1\u7406",
          domain: "softskill",
          levelGoal: "\u5165\u95E8",
          goal: "\u80FD\u7A33\u5B9A\u628A\u91CD\u8981\u7684\u4E8B\u653E\u8FDB\u65E5\u7A0B\u5E76\u5B8C\u6210",
          goals: ["\u8BB0\u5F55\u4E00\u5468\u65F6\u95F4\u53BB\u5411", "\u5217\u51FA\u4E09\u4EF6\u8981\u4E8B", "\u7528\u65E5\u7A0B\u5757\u5B89\u6392\u4E00\u5929", "\u5468\u672B\u590D\u76D8\u4E00\u6B21"],
          aliases: ["\u65F6\u95F4", "\u6548\u7387", "\u65E5\u7A0B"]
        },
        {
          id: "c_communication",
          name: "\u9AD8\u6548\u6C9F\u901A",
          domain: "softskill",
          levelGoal: "\u5165\u95E8",
          goal: "\u80FD\u5728\u5DE5\u4F5C\u573A\u666F\u628A\u8BDD\u8BF4\u6E05\u695A\u3001\u62FF\u5230\u7ED3\u679C",
          goals: ["\u5B66\u4F1A\u7ED3\u8BBA\u5148\u884C", "\u638C\u63E1\u63D0\u95EE\u4E0E\u590D\u8FF0", "\u5B8C\u6210\u4E00\u6B21\u96BE\u6C9F\u901A", "\u8BF7\u5BF9\u65B9\u7ED9\u53CD\u9988"],
          aliases: ["\u6C9F\u901A", "\u8868\u8FBE", "\u6C47\u62A5"]
        },
        {
          id: "c_ppt",
          name: "\u5DE5\u4F5C\u6C47\u62A5 PPT",
          domain: "softskill",
          levelGoal: "\u5165\u95E8",
          goal: "\u80FD\u505A\u51FA\u7ED3\u6784\u6E05\u695A\u3001\u91CD\u70B9\u7A81\u51FA\u7684\u6C47\u62A5\u6750\u6599",
          goals: ["\u5148\u5217\u7ED3\u8BBA\u4E0E\u9AA8\u67B6", "\u638C\u63E1\u4E00\u9875\u4E00\u89C2\u70B9", "\u5B8C\u6210\u4E00\u4EFD 10 \u9875\u6C47\u62A5", "\u8BD5\u8BB2\u4E00\u904D\u5E76\u4FEE\u6539"],
          aliases: ["ppt", "\u6C47\u62A5", "\u5E7B\u706F\u7247"]
        },
        {
          id: "c_team_mgmt",
          name: "\u56E2\u961F\u7BA1\u7406",
          domain: "mgmt",
          levelGoal: "\u8FDB\u9636",
          goal: "\u80FD\u5E26 3\u20135 \u4EBA\u5C0F\u56E2\u961F\u7A33\u5B9A\u4EA4\u4ED8",
          goals: ["\u660E\u786E\u76EE\u6807\u4E0E\u5206\u5DE5", "\u5EFA\u7ACB\u4F8B\u4F1A\u4E0E\u540C\u6B65", "\u505A\u4E00\u6B21\u4E00\u5BF9\u4E00\u6C9F\u901A", "\u5B8C\u6210\u4E00\u6B21\u590D\u76D8"],
          aliases: ["\u7BA1\u7406", "\u5E26\u56E2\u961F", "leader"]
        },
        {
          id: "c_project_mgmt",
          name: "\u9879\u76EE\u7BA1\u7406",
          domain: "mgmt",
          levelGoal: "\u8FDB\u9636",
          goal: "\u80FD\u63A8\u52A8\u4E00\u4E2A\u9879\u76EE\u6309\u65F6\u6309\u8D28\u4EA4\u4ED8",
          goals: ["\u62C6\u89E3\u4EFB\u52A1\u4E0E\u91CC\u7A0B\u7891", "\u8BC6\u522B\u5173\u952E\u8DEF\u5F84\u4E0E\u98CE\u9669", "\u5EFA\u7ACB\u8FDB\u5EA6\u540C\u6B65\u673A\u5236", "\u5B8C\u6210\u9879\u76EE\u590D\u76D8"],
          aliases: ["\u9879\u76EE", "pm", "\u6392\u671F"]
        },
        {
          id: "c_retro",
          name: "\u590D\u76D8\u65B9\u6CD5",
          domain: "mgmt",
          levelGoal: "\u5165\u95E8",
          goal: "\u80FD\u628A\u4E00\u4EF6\u4E8B\u590D\u76D8\u6210\u53EF\u590D\u7528\u7684\u7ECF\u9A8C",
          goals: ["\u6309\u4E8B\u5B9E\u8FD8\u539F\u8FC7\u7A0B", "\u627E\u51FA\u5173\u952E\u539F\u56E0", "\u5B9A\u51FA\u6539\u8FDB\u52A8\u4F5C", "\u4E0B\u6B21\u9A8C\u8BC1\u662F\u5426\u6709\u6548"],
          aliases: ["\u590D\u76D8", "\u603B\u7ED3", "\u6539\u8FDB"]
        },
        {
          id: "c_fund",
          name: "\u57FA\u91D1\u5B9A\u6295\u5165\u95E8",
          domain: "biz",
          levelGoal: "\u5165\u95E8",
          goal: "\u5EFA\u7ACB\u4E00\u5957\u80FD\u957F\u671F\u6267\u884C\u7684\u5B9A\u6295\u8BA1\u5212",
          goals: ["\u7406\u89E3\u6307\u6570\u4E0E\u8D39\u7387", "\u5B9A\u51FA\u6BCF\u6708\u91D1\u989D", "\u8BBE\u7F6E\u81EA\u52A8\u5B9A\u6295", "\u6BCF\u5B63\u5EA6\u590D\u76D8\u4E00\u6B21"],
          aliases: ["\u57FA\u91D1", "\u7406\u8D22", "\u5B9A\u6295"]
        },
        {
          id: "c_bookkeeping",
          name: "\u4E2A\u4EBA\u8BB0\u8D26",
          domain: "biz",
          levelGoal: "\u5165\u95E8",
          goal: "\u80FD\u575A\u6301\u8BB0\u8D26\u5E76\u770B\u61C2\u81EA\u5DF1\u7684\u94B1\u82B1\u5728\u54EA",
          goals: ["\u9009\u4E00\u4E2A\u8BB0\u8D26\u5DE5\u5177", "\u5EFA\u7ACB\u6536\u652F\u5206\u7C7B", "\u575A\u6301\u8BB0\u6EE1 30 \u5929", "\u505A\u4E00\u6B21\u6708\u5EA6\u590D\u76D8"],
          aliases: ["\u8BB0\u8D26", "\u7406\u8D22", "\u9884\u7B97"]
        },
        {
          id: "c_bmc",
          name: "\u5546\u4E1A\u6A21\u5F0F\u753B\u5E03",
          domain: "biz",
          levelGoal: "\u8FDB\u9636",
          goal: "\u80FD\u7528\u753B\u5E03\u8BB2\u6E05\u4E00\u95E8\u751F\u610F\u600E\u4E48\u8D5A\u94B1",
          goals: ["\u7406\u89E3\u4E5D\u5BAB\u683C\u8981\u7D20", "\u62C6\u89E3\u4E00\u4E2A\u719F\u6089\u7684\u4EA7\u54C1", "\u753B\u51FA\u81EA\u5DF1\u7684\u65B9\u6848", "\u627E\u4EBA\u6311\u6218\u5E76\u4FEE\u6539"],
          aliases: ["\u5546\u4E1A", "\u753B\u5E03", "\u521B\u4E1A"]
        },
        // ── 生活 life ────────────────────────────────────────────────
        {
          id: "c_dinner_plan",
          name: "\u4E00\u5468\u665A\u9910\u89C4\u5212",
          domain: "life",
          levelGoal: "\u5165\u95E8",
          goal: "\u80FD\u63D0\u524D\u5B89\u6392\u4E00\u5468\u665A\u9910\u5E76\u843D\u5730\u6267\u884C",
          goals: ["\u5217\u51FA\u4E00\u5468\u83DC\u5355", "\u6309\u83DC\u5355\u91C7\u8D2D", "\u6309\u8BA1\u5212\u505A 3 \u5929", "\u5468\u672B\u590D\u76D8\u8C03\u6574"],
          aliases: ["\u751F\u6D3B", "\u83DC\u5355", "\u89C4\u5212"]
        },
        {
          id: "c_declutter",
          name: "\u65AD\u820D\u79BB\u7EC3\u4E60",
          domain: "life",
          levelGoal: "\u5165\u95E8",
          goal: "\u7528\u4E00\u5957\u6807\u51C6\u5904\u7406\u5BB6\u91CC\u4E0D\u518D\u9700\u8981\u7684\u7269\u54C1",
          goals: ["\u5B9A\u51FA\u53D6\u820D\u6807\u51C6", "\u4ECE\u4E00\u4E2A\u62BD\u5C49\u5F00\u59CB", "\u5B8C\u6210\u4E00\u4E2A\u623F\u95F4", "\u8BB0\u5F55\u5904\u7406\u7ED3\u679C"],
          aliases: ["\u65AD\u820D\u79BB", "\u6574\u7406", "\u6536\u7EB3"]
        },
        {
          id: "c_home_cooking",
          name: "\u5BB6\u5E38\u70F9\u996A",
          domain: "cooking",
          levelGoal: "\u5165\u95E8",
          goal: "\u638C\u63E1\u51E0\u9053\u5BB6\u5E38\u83DC\uFF0C\u80FD\u72EC\u7ACB\u5B89\u6392\u4E00\u5468\u665A\u9910",
          goals: ["\u5B66\u4F1A\u4E09\u9053\u5BB6\u5E38\u83DC", "\u638C\u63E1\u706B\u5019\u4E0E\u8C03\u5473", "\u72EC\u7ACB\u5B8C\u6210\u4E00\u9910", "\u62DB\u5F85\u4E00\u6B21\u670B\u53CB"],
          aliases: ["\u505A\u996D", "\u505A\u83DC", "\u5BB6\u5E38\u83DC", "\u70F9\u996A"]
        },
        {
          id: "c_soup",
          name: "\u8001\u706B\u4F8B\u6C64",
          domain: "cooking",
          levelGoal: "\u5165\u95E8",
          goal: "\u638C\u63E1\u7172\u6C64\u706B\u5019\u4E0E\u4E0B\u6599\u987A\u5E8F\uFF0C\u6C64\u6E05\u4E0D\u6D51",
          goals: ["\u51B7\u6C34\u4E0B\u6599\uFF0C\u712F\u6C34\u53BB\u6D6E\u6CAB", "\u5C0F\u706B 2.5 \u5C0F\u65F6\u4E0D\u6CB8", "\u76D0\u6700\u540E\u653E\uFF0C\u4E0D\u65E9\u8C03", "\u6362\u4E24\u79CD\u98DF\u6750\u5404\u7172\u4E00\u6B21"],
          aliases: ["\u7172\u6C64", "\u6C64", "\u4F8B\u6C64"]
        },
        {
          id: "c_baking",
          name: "\u70D8\u7119\u5165\u95E8",
          domain: "cooking",
          levelGoal: "\u5165\u95E8",
          goal: "\u80FD\u72EC\u7ACB\u70E4\u51FA\u4E00\u7089\u7A33\u5B9A\u7684\u9762\u5305\u6216\u86CB\u7CD5",
          goals: ["\u638C\u63E1\u79F0\u91CF\u4E0E\u914D\u65B9\u6BD4\u4F8B", "\u5B66\u4F1A\u63C9\u9762\u4E0E\u53D1\u9175", "\u70E4\u51FA\u4E00\u7089\u7A33\u5B9A\u6210\u54C1", "\u6362\u914D\u65B9\u590D\u73B0\u4E00\u6B21"],
          aliases: ["\u70D8\u7119", "\u9762\u5305", "\u86CB\u7CD5"]
        },
        {
          id: "c_coffee",
          name: "\u624B\u51B2\u5496\u5561",
          domain: "cooking",
          levelGoal: "\u5165\u95E8",
          goal: "\u80FD\u7A33\u5B9A\u51B2\u51FA\u4E00\u676F\u5E72\u51C0\u597D\u559D\u7684\u624B\u51B2",
          goals: ["\u8BA4\u8BC6\u8C46\u79CD\u4E0E\u70D8\u7119\u5EA6", "\u638C\u63E1\u7814\u78E8\u4E0E\u6C34\u6E29", "\u7A33\u5B9A\u51B2\u716E\u53C2\u6570", "\u76F2\u6D4B\u5BF9\u6BD4\u8C03\u6574"],
          aliases: ["\u5496\u5561", "\u624B\u51B2", "\u62C9\u82B1"]
        },
        {
          id: "c_closet",
          name: "\u8863\u6A71\u6536\u7EB3",
          domain: "home",
          levelGoal: "\u5165\u95E8",
          goal: "\u628A\u8863\u6A71\u6574\u7406\u6210\u4E00\u773C\u627E\u5F97\u5230\u3001\u62FF\u5F97\u987A\u624B\u7684\u6837\u5B50",
          goals: ["\u6E05\u7A7A\u5E76\u5206\u7C7B\u8863\u7269", "\u5B9A\u51FA\u60AC\u6302\u4E0E\u6298\u53E0\u89C4\u5219", "\u6309\u9891\u7387\u5206\u533A\u6446\u653E", "\u7EF4\u6301\u4E00\u4E2A\u6708\u4E0D\u53CD\u5F39"],
          aliases: ["\u6536\u7EB3", "\u8863\u6A71", "\u6574\u7406"]
        },
        {
          id: "c_kitchen",
          name: "\u53A8\u623F\u6536\u7EB3",
          domain: "home",
          levelGoal: "\u5165\u95E8",
          goal: "\u8BA9\u53A8\u623F\u53F0\u9762\u6E05\u723D\u3001\u5E38\u7528\u7269\u4F38\u624B\u53EF\u53CA",
          goals: ["\u6E05\u70B9\u5E76\u4E22\u5F03\u8FC7\u671F\u54C1", "\u6309\u4F7F\u7528\u9891\u7387\u5206\u533A", "\u7ED9\u8C03\u6599\u4E0E\u5C0F\u5DE5\u5177\u5B9A\u4F4D", "\u5B8C\u6210\u4E00\u6B21\u590D\u67E5"],
          aliases: ["\u53A8\u623F", "\u6536\u7EB3", "\u6574\u7406"]
        },
        {
          id: "c_whole_home",
          name: "\u5168\u5C4B\u6574\u7406",
          domain: "home",
          levelGoal: "\u8FDB\u9636",
          goal: "\u80FD\u6309\u7A7A\u95F4\u89C4\u5212\u5B8C\u6210\u4E00\u6B21\u5168\u5C4B\u6574\u7406",
          goals: ["\u753B\u51FA\u7A7A\u95F4\u4E0E\u52A8\u7EBF", "\u5B9A\u51FA\u5404\u533A\u57DF\u7528\u9014", "\u5206\u533A\u6574\u7406\u5E76\u5F52\u4F4D", "\u5EFA\u7ACB\u7EF4\u6301\u673A\u5236"],
          aliases: ["\u6574\u7406\u5E08", "\u5168\u5C4B", "\u6536\u7EB3"]
        },
        {
          id: "c_moving",
          name: "\u642C\u5BB6\u6253\u5305",
          domain: "home",
          levelGoal: "\u5165\u95E8",
          goal: "\u80FD\u6709\u5E8F\u6253\u5305\u5E76\u5728\u65B0\u5BB6\u4E00\u6B21\u5F52\u4F4D",
          goals: ["\u63D0\u524D\u5206\u7C7B\u4E0E\u65AD\u820D\u79BB", "\u6309\u533A\u57DF\u7F16\u53F7\u6253\u5305", "\u6807\u6CE8\u6613\u788E\u4E0E\u5E38\u7528", "\u65B0\u5BB6\u6309\u6E05\u5355\u5F52\u4F4D"],
          aliases: ["\u642C\u5BB6", "\u6253\u5305", "\u6536\u7EB3"]
        },
        {
          id: "c_early_sleep",
          name: "\u65E9\u7761\u65E9\u8D77",
          domain: "health",
          levelGoal: "\u5165\u95E8",
          goal: "\u628A\u4F5C\u606F\u7A33\u5B9A\u5230 23 \u70B9\u524D\u5165\u7761",
          goals: ["\u5B9A\u51FA\u56FA\u5B9A\u8D77\u5E8A\u65F6\u95F4", "\u7761\u524D 1 \u5C0F\u65F6\u4E0D\u770B\u5C4F", "\u8FDE\u7EED 7 \u5929\u505A\u5230", "\u7A33\u5B9A\u5230 21 \u5929"],
          aliases: ["\u65E9\u7761", "\u4F5C\u606F", "\u7761\u7720"]
        },
        {
          id: "c_meditation",
          name: "\u51A5\u60F3",
          domain: "health",
          levelGoal: "\u5165\u95E8",
          goal: "\u6BCF\u5929 10 \u5206\u949F\uFF0C\u80FD\u89C9\u5BDF\u8D70\u795E\u5E76\u62C9\u56DE",
          goals: ["\u627E\u5230\u4E00\u4E2A\u5B89\u9759\u5750\u59FF", "\u4ECE 3 \u5206\u949F\u5F00\u59CB", "\u8FDE\u7EED 7 \u5929\u7EC3\u4E60", "\u5EF6\u957F\u5230 10 \u5206\u949F"],
          aliases: ["\u51A5\u60F3", "\u6B63\u5FF5", "\u653E\u677E"]
        },
        {
          id: "c_healthy_diet",
          name: "\u5065\u5EB7\u996E\u98DF",
          domain: "health",
          levelGoal: "\u5165\u95E8",
          goal: "\u80FD\u642D\u914D\u51FA\u8425\u517B\u5747\u8861\u7684\u4E00\u65E5\u4E09\u9910",
          goals: ["\u4E86\u89E3\u4E09\u5927\u8425\u517B\u7D20", "\u5B66\u4F1A\u770B\u914D\u6599\u8868", "\u6309\u9910\u76D8\u6CD5\u5403\u4E00\u5468", "\u8BB0\u5F55\u5E76\u8C03\u6574"],
          aliases: ["\u996E\u98DF", "\u8425\u517B", "\u5065\u5EB7"]
        },
        {
          id: "c_balcony_garden",
          name: "\u9633\u53F0\u79CD\u83DC",
          domain: "garden",
          levelGoal: "\u5165\u95E8",
          goal: "\u80FD\u5728\u9633\u53F0\u79CD\u51FA\u53EF\u4EE5\u4E0A\u684C\u7684\u4E00\u832C\u83DC",
          goals: ["\u9009\u5BF9\u5149\u7167\u4E0E\u5BB9\u5668", "\u5B66\u4F1A\u64AD\u79CD\u4E0E\u95F4\u82D7", "\u65E5\u5E38\u6D47\u6C34\u65BD\u80A5", "\u6536\u83B7\u5E76\u8BB0\u5F55"],
          aliases: ["\u79CD\u83DC", "\u9633\u53F0", "\u79CD\u690D"]
        },
        {
          id: "c_houseplant",
          name: "\u5BA4\u5185\u7EFF\u690D\u517B\u62A4",
          domain: "garden",
          levelGoal: "\u5165\u95E8",
          goal: "\u8BA9\u5BB6\u91CC\u7684\u7EFF\u690D\u7A33\u5B9A\u957F\u597D\u4E0D\u9EC4\u53F6",
          goals: ["\u8BA4\u8BC6\u5E38\u89C1\u54C1\u79CD\u4E60\u6027", "\u638C\u63E1\u6D47\u6C34\u4E0E\u5149\u7167", "\u5904\u7406\u9EC4\u53F6\u4E0E\u866B\u5BB3", "\u8BB0\u5F55\u517B\u62A4\u5468\u671F"],
          aliases: ["\u7EFF\u690D", "\u690D\u7269", "\u517B\u82B1"]
        },
        {
          id: "c_flower",
          name: "\u63D2\u82B1",
          domain: "garden",
          levelGoal: "\u5165\u95E8",
          goal: "\u80FD\u72EC\u7ACB\u5B8C\u6210\u4E00\u4EF6\u6709\u4E3B\u6B21\u7684\u63D2\u82B1\u4F5C\u54C1",
          goals: ["\u8BA4\u8BC6\u82B1\u6750\u4E0E\u5DE5\u5177", "\u638C\u63E1\u57FA\u672C\u6784\u56FE", "\u5B8C\u6210\u4E00\u4EF6\u74F6\u63D2", "\u62CD\u7167\u590D\u76D8"],
          aliases: ["\u82B1\u827A", "\u63D2\u82B1", "\u82B1"]
        },
        {
          id: "c_dog_training",
          name: "\u72D7\u72D7\u57FA\u7840\u8BAD\u7EC3",
          domain: "pet",
          levelGoal: "\u5165\u95E8",
          goal: "\u6559\u4F1A\u72D7\u72D7\u5750\u4E0B\u3001\u7B49\u5F85\u4E0E\u53EC\u56DE",
          goals: ["\u5EFA\u7ACB\u5956\u52B1\u4E0E\u53E3\u4EE4", "\u6559\u4F1A\u5750\u4E0B\u4E0E\u7B49\u5F85", "\u7EC3\u6210\u53EC\u56DE", "\u5728\u6237\u5916\u590D\u73B0"],
          aliases: ["\u8BAD\u72AC", "\u72D7", "\u5BA0\u7269"]
        },
        {
          id: "c_cat_care",
          name: "\u732B\u54AA\u517B\u62A4",
          domain: "pet",
          levelGoal: "\u5165\u95E8",
          goal: "\u638C\u63E1\u732B\u54AA\u65E5\u5E38\u5582\u517B\u4E0E\u5065\u5EB7\u89C2\u5BDF",
          goals: ["\u4E86\u89E3\u996E\u98DF\u4E0E\u996E\u6C34", "\u5EFA\u7ACB\u94F2\u5C4E\u4E0E\u6E05\u6D01\u8282\u594F", "\u5B66\u4F1A\u89C2\u5BDF\u5F02\u5E38", "\u5B8C\u6210\u4E00\u6B21\u4F53\u68C0\u8BB0\u5F55"],
          aliases: ["\u517B\u732B", "\u732B", "\u5BA0\u7269"]
        },
        {
          id: "c_pet_nutrition",
          name: "\u5BA0\u7269\u8425\u517B\u914D\u9910",
          domain: "pet",
          levelGoal: "\u8FDB\u9636",
          goal: "\u80FD\u6309\u4F53\u91CD\u4E0E\u5E74\u9F84\u914D\u51FA\u5408\u7406\u7684\u4E00\u9910",
          goals: ["\u4E86\u89E3\u86CB\u767D\u4E0E\u70ED\u91CF\u9700\u6C42", "\u5B66\u4F1A\u770B\u7CAE\u888B\u6210\u5206", "\u914D\u51FA\u4E00\u5468\u98DF\u8C31", "\u89C2\u5BDF\u4F53\u6001\u8C03\u6574"],
          aliases: ["\u5BA0\u7269", "\u8425\u517B", "\u914D\u9910"]
        },
        // ── 运动 sports ──────────────────────────────────────────────
        {
          id: "c_badminton",
          name: "\u7FBD\u6BDB\u7403\u6B63\u624B\u9AD8\u8FDC\u7403",
          domain: "sports",
          levelGoal: "\u5165\u95E8",
          goal: "\u628A\u7403\u7A33\u5B9A\u6253\u5230\u5BF9\u65B9\u540E\u573A\u5E95\u7EBF",
          goals: ["\u51FB\u7403\u70B9\u5728\u53F3\u80A9\u524D\u4E0A\u65B9", "\u62CD\u9762\u89E6\u7403\u77AC\u95F4\u6B63\u5BF9", "\u8FDE\u7EED\u5BF9\u62C9 20 \u62CD\u4E0D\u5931\u8BEF", "\u5728\u5B9E\u6218\u91CC\u7528\u51FA\u6765"],
          aliases: ["\u7FBD\u6BDB\u7403", "\u9AD8\u8FDC\u7403", "\u6740\u7403"]
        },
        {
          id: "c_pingpong",
          name: "\u4E52\u4E53\u7403\u6413\u7403",
          domain: "sports",
          levelGoal: "\u5165\u95E8",
          goal: "\u80FD\u63A7\u5236\u6413\u7403\u843D\u70B9\u4E0E\u65CB\u8F6C\uFF0C\u63A5\u4F4F\u5BF9\u65B9\u4E0B\u65CB",
          goals: ["\u62CD\u9762\u540E\u4EF0\u7EA6 45 \u5EA6", "\u89E6\u7403\u4E2D\u4E0B\u90E8\u5411\u524D\u4E0B\u65B9\u6469\u64E6", "\u8FDE\u7EED\u6413 20 \u677F\u4E0D\u5931\u8BEF", "\u5B9E\u6218\u63A5\u4F4F\u4E0B\u65CB"],
          aliases: ["\u4E52\u4E53\u7403", "\u6413\u7403", "\u4E52\u4E53"]
        },
        {
          id: "c_tennis",
          name: "\u7F51\u7403\u53D1\u7403\u4E0A\u65CB",
          domain: "sports",
          levelGoal: "\u8FDB\u9636",
          goal: "\u53D1\u51FA\u7A33\u5B9A\u4E0A\u65CB\uFF0C\u4E8C\u53D1\u4E0D\u53CC\u8BEF",
          goals: ["\u629B\u7403\u7A0D\u504F\u5DE6\u524D\u4E0A\u65B9", "\u5237\u7403\u7531\u4E0B\u5411\u4E0A\u5305\u4F4F\u7403", "\u8FDE\u7EED 20 \u4E2A\u4E8C\u53D1\u8FDB\u533A", "\u53D1\u7403\u5C40\u4FDD\u53D1\u4E00\u6B21"],
          aliases: ["\u7F51\u7403", "\u53D1\u7403", "\u4E0A\u65CB"]
        },
        {
          id: "c_run5k",
          name: "5 \u516C\u91CC\u8DD1\u6B65",
          domain: "sports",
          levelGoal: "\u5165\u95E8",
          goal: "\u80FD\u4E0D\u505C\u6B47\u8DD1\u5B8C 5 \u516C\u91CC",
          goals: ["\u5B9A\u51FA\u6BCF\u5468\u4E09\u6B21", "\u4ECE\u5FEB\u8D70\u52A0\u6162\u8DD1\u5F00\u59CB", "\u8DD1\u5B8C\u7B2C\u4E00\u4E2A 3 \u516C\u91CC", "\u5B8C\u6210\u4E00\u6B21 5 \u516C\u91CC"],
          aliases: ["\u8DD1\u6B65", "\u6162\u8DD1", "5\u516C\u91CC"]
        },
        {
          id: "c_strength",
          name: "\u529B\u91CF\u8BAD\u7EC3\u5165\u95E8",
          domain: "fitness",
          levelGoal: "\u5165\u95E8",
          goal: "\u638C\u63E1\u6DF1\u8E72\u3001\u786C\u62C9\u3001\u5367\u63A8\u7684\u6807\u51C6\u52A8\u4F5C",
          goals: ["\u5B66\u4F1A\u52A8\u4F5C\u6807\u51C6", "\u4ECE\u7A7A\u6746\u5F00\u59CB\u7EC3", "\u5B9A\u51FA\u6BCF\u5468\u8BA1\u5212", "\u8BB0\u5F55\u91CD\u91CF\u8FDB\u6B65"],
          aliases: ["\u5065\u8EAB", "\u529B\u91CF", "\u64B8\u94C1"]
        },
        {
          id: "c_stretch",
          name: "\u62C9\u4F38\u653E\u677E",
          domain: "fitness",
          levelGoal: "\u5165\u95E8",
          goal: "\u7528\u4E00\u5957 10 \u5206\u949F\u62C9\u4F38\u7F13\u89E3\u4E45\u5750\u50F5\u786C",
          goals: ["\u8BA4\u8BC6\u4E3B\u8981\u808C\u7FA4", "\u638C\u63E1 8 \u4E2A\u52A8\u4F5C", "\u6BCF\u5929\u7EC3 10 \u5206\u949F", "\u8FDE\u7EED\u575A\u6301\u4E24\u5468"],
          aliases: ["\u62C9\u4F38", "\u653E\u677E", "\u745C\u4F3D"]
        },
        {
          id: "c_core",
          name: "\u6838\u5FC3\u8BAD\u7EC3",
          domain: "fitness",
          levelGoal: "\u5165\u95E8",
          goal: "\u80FD\u7A33\u5B9A\u5B8C\u6210\u5E73\u677F\u652F\u6491 2 \u5206\u949F",
          goals: ["\u638C\u63E1\u547C\u5438\u4E0E\u6536\u7D27", "\u4ECE 30 \u79D2\u5F00\u59CB", "\u7EC3\u6EE1 2 \u5206\u949F", "\u52A0\u5165\u52A8\u6001\u52A8\u4F5C"],
          aliases: ["\u6838\u5FC3", "\u8179\u808C", "\u5E73\u677F\u652F\u6491"]
        },
        // ── 艺术 art ─────────────────────────────────────────────────
        {
          id: "c_sketch",
          name: "\u7D20\u63CF\u57FA\u7840",
          domain: "art",
          levelGoal: "\u5165\u95E8",
          goal: "\u638C\u63E1\u7EBF\u6761\u4E0E\u660E\u6697\uFF0C\u80FD\u5B8C\u6210\u4E00\u5E45\u9759\u7269\u7D20\u63CF",
          goals: ["\u7EC3\u4E60\u7EBF\u6761\u4E0E\u6784\u56FE", "\u7406\u89E3\u660E\u6697\u5173\u7CFB", "\u5B8C\u6210\u4E00\u5E45\u9759\u7269", "\u8BF7\u4EBA\u70B9\u8BC4\u6539\u4E00\u7248"],
          aliases: ["\u7D20\u63CF", "\u753B\u753B", "\u7ED8\u753B"]
        },
        {
          id: "c_watercolor",
          name: "\u6C34\u5F69\u5165\u95E8",
          domain: "art",
          levelGoal: "\u5165\u95E8",
          goal: "\u80FD\u72EC\u7ACB\u5B8C\u6210\u4E00\u5E45\u5C0F\u5E45\u6C34\u5F69",
          goals: ["\u8BA4\u8BC6\u989C\u6599\u4E0E\u7EB8", "\u638C\u63E1\u6C34\u5206\u63A7\u5236", "\u4E34\u6479\u4E00\u5E45\u5C0F\u753B", "\u72EC\u7ACB\u753B\u4E00\u5E45"],
          aliases: ["\u6C34\u5F69", "\u753B\u753B", "\u7ED8\u753B"]
        },
        {
          id: "c_calligraphy",
          name: "\u4E66\u6CD5\u5165\u95E8",
          domain: "art",
          levelGoal: "\u5165\u95E8",
          goal: "\u80FD\u5199\u51FA\u7ED3\u6784\u7AEF\u6B63\u7684\u6977\u4E66\u4F5C\u54C1",
          goals: ["\u9009\u5E16\u5E76\u8BFB\u5E16", "\u638C\u63E1\u57FA\u672C\u7B14\u753B", "\u6BCF\u5929\u4E34\u5199\u4E00\u9875", "\u5B8C\u6210\u4E00\u5E45\u5B8C\u6574\u4F5C\u54C1"],
          aliases: ["\u4E66\u6CD5", "\u6977\u4E66", "\u7EC3\u5B57"]
        },
        {
          id: "c_guitar",
          name: "\u5409\u4ED6\u5F39\u5531",
          domain: "music",
          levelGoal: "\u5165\u95E8",
          goal: "\u80FD\u5B8C\u6574\u5F39\u5531\u4E00\u9996\u6B4C",
          goals: ["\u638C\u63E1\u5E38\u7528\u548C\u5F26", "\u7EC3\u4F1A\u53F3\u624B\u8282\u594F\u578B", "\u5B8C\u6210\u6362\u548C\u5F26\u4E0D\u5361", "\u5B8C\u6574\u5F39\u5531\u4E00\u9996"],
          aliases: ["\u5409\u4ED6", "\u5F39\u5531", "\u4E50\u5668"]
        },
        {
          id: "c_ukulele",
          name: "\u5C24\u514B\u91CC\u91CC",
          domain: "music",
          levelGoal: "\u5165\u95E8",
          goal: "\u80FD\u5F39\u5531 3 \u9996\u7B80\u5355\u7684\u6B4C",
          goals: ["\u8BA4\u8BC6\u6301\u7434\u4E0E\u8C03\u97F3", "\u5B66\u4F1A\u56DB\u4E2A\u57FA\u7840\u548C\u5F26", "\u7EC3\u4F1A\u4E00\u4E2A\u626B\u5F26\u8282\u594F", "\u5B8C\u6574\u5F39\u5531\u4E00\u9996"],
          aliases: ["\u5C24\u514B\u91CC\u91CC", "\u4E50\u5668", "\u5F39\u5531"]
        },
        {
          id: "c_music_theory",
          name: "\u4E50\u7406\u57FA\u7840",
          domain: "music",
          levelGoal: "\u5165\u95E8",
          goal: "\u80FD\u770B\u61C2\u7B80\u8C31\u5E76\u8BFB\u61C2\u57FA\u672C\u8282\u594F",
          goals: ["\u8BA4\u8BC6\u97F3\u540D\u4E0E\u5531\u540D", "\u638C\u63E1\u8282\u62CD\u4E0E\u8282\u594F\u578B", "\u5B66\u4F1A\u7B80\u5355\u8BC6\u8C31", "\u5206\u6790\u4E00\u9996\u559C\u6B22\u7684\u6B4C"],
          aliases: ["\u4E50\u7406", "\u7B80\u8C31", "\u97F3\u4E50"]
        },
        {
          id: "c_crochet",
          name: "\u94A9\u7EC7\u5165\u95E8",
          domain: "handcraft",
          levelGoal: "\u5165\u95E8",
          goal: "\u80FD\u72EC\u7ACB\u94A9\u51FA\u4E00\u4E2A\u676F\u57AB\u6216\u5C0F\u6302\u4EF6",
          goals: ["\u638C\u63E1\u8D77\u9488\u4E0E\u57FA\u672C\u9488\u6CD5", "\u8DDF\u7740\u56FE\u89E3\u94A9\u4E00\u5757", "\u72EC\u7ACB\u94A9\u51FA\u6210\u54C1", "\u6362\u989C\u8272\u505A\u7B2C\u4E8C\u4E2A"],
          aliases: ["\u94A9\u7EC7", "\u7F16\u7EC7", "\u6BDB\u7EBF"]
        },
        {
          id: "c_perler",
          name: "\u62FC\u8C46\u624B\u4F5C",
          domain: "handcraft",
          levelGoal: "\u5165\u95E8",
          goal: "\u80FD\u72EC\u7ACB\u5B8C\u6210\u4E00\u4EF6\u62FC\u8C46\u4F5C\u54C1",
          goals: ["\u8BA4\u8BC6\u8C46\u5B50\u4E0E\u6A21\u677F", "\u5B66\u4F1A\u6392\u8C46\u4E0E\u6446\u56FE", "\u638C\u63E1\u71A8\u70EB\u5B9A\u578B", "\u5B8C\u6210\u4E00\u4E2A\u7ACB\u4F53\u4F5C\u54C1"],
          aliases: ["\u62FC\u8C46", "\u624B\u4F5C", "diy"]
        },
        {
          id: "c_leather",
          name: "\u76AE\u5177\u5236\u4F5C",
          domain: "handcraft",
          levelGoal: "\u5165\u95E8",
          goal: "\u80FD\u72EC\u7ACB\u505A\u4E00\u4E2A\u80FD\u7528\u7684\u76AE\u5939\u6216\u5361\u5305",
          goals: ["\u8BA4\u8BC6\u76AE\u6599\u4E0E\u5DE5\u5177", "\u5B66\u4F1A\u6253\u5B54\u4E0E\u7F1D\u7EBF", "\u5B8C\u6210\u4E00\u4E2A\u5361\u5305", "\u5C01\u8FB9\u6253\u78E8\u5230\u5E73\u6574"],
          aliases: ["\u76AE\u5177", "\u624B\u5DE5", "diy"]
        },
        // ── 其他 other ───────────────────────────────────────────────
        {
          id: "c_rubik",
          name: "\u9B54\u65B9\u8FD8\u539F",
          domain: "other",
          levelGoal: "\u5165\u95E8",
          goal: "\u80FD\u5728 2 \u5206\u949F\u5185\u8FD8\u539F\u4E09\u9636\u9B54\u65B9",
          goals: ["\u7406\u89E3\u7ED3\u6784\u4E0E\u914D\u8272", "\u5B66\u4F1A\u5E95\u5C42\u5341\u5B57", "\u638C\u63E1\u5C42\u5148\u6CD5", "\u7A33\u5B9A\u5728 2 \u5206\u949F\u5185"],
          aliases: ["\u9B54\u65B9", "\u4E09\u9636", "\u8FD8\u539F"]
        }
      ];
      function commonSkillById(id) {
        for (var ci = 0; ci < COMMON_SKILLS.length; ci++) if (COMMON_SKILLS[ci].id === id) return COMMON_SKILLS[ci];
        return null;
      }
      var LEVELS = [
        { min: 0, name: "\u521D\u5B66\u8005", icon: "\u{1F331}" },
        { min: 100, name: "\u89C1\u4E60\u8005", icon: "\u{1F33F}" },
        { min: 300, name: "\u5B9E\u8DF5\u8005", icon: "\u{1F333}" },
        { min: 600, name: "\u8FDB\u9636\u8005", icon: "\u{1F525}" },
        { min: 1e3, name: "\u7CBE\u901A\u8005", icon: "\u26A1" },
        { min: 1600, name: "\u5927\u5E08", icon: "\u{1F451}" }
      ];
      var ACHIEVEMENTS = [
        { id: "first_light", name: "\u521D\u6B21\u70B9\u4EAE", icon: "\u{1F31F}", tier: "\u9752\u94DC", category: "start", desc: "\u5B8C\u6210\u7B2C\u4E00\u4E2A\u6280\u80FD", rule: "doneSkills >= 1" },
        { id: "five_skills", name: "\u5C0F\u6709\u6210\u5C31", icon: "\u{1F3C5}", tier: "\u767D\u94F6", category: "light", desc: "\u5B8C\u6210 5 \u4E2A\u6280\u80FD", rule: "doneSkills >= 5" },
        { id: "ten_skills", name: "\u6280\u80FD\u8FBE\u4EBA", icon: "\u{1F3C6}", tier: "\u9EC4\u91D1", category: "light", desc: "\u5B8C\u6210 10 \u4E2A\u6280\u80FD", rule: "doneSkills >= 10" },
        { id: "all_round", name: "\u5168\u9762\u5F00\u82B1", icon: "\u{1F308}", tier: "\u9EC4\u91D1", category: "light", desc: "\u70B9\u4EAE 3 \u4E2A\u4E0D\u540C\u9886\u57DF", rule: "domainLitCount >= 3" },
        { id: "streak_7", name: "\u4E03\u65E5\u4E0D\u8F8D", icon: "\u{1F525}", tier: "\u767D\u94F6", category: "persist", desc: "\u8FDE\u7EED\u6253\u5361 7 \u5929", rule: "streak >= 7" },
        { id: "checkin_50", name: "\u6301\u4E4B\u4EE5\u6052", icon: "\u{1F4AA}", tier: "\u9EC4\u91D1", category: "persist", desc: "\u7D2F\u8BA1\u6253\u5361 50 \u6B21", rule: "totalCheckins >= 50" },
        { id: "goal_master", name: "\u76EE\u6807\u5927\u5E08", icon: "\u{1F3AF}", tier: "\u94BB\u77F3", category: "depth", desc: "\u5B8C\u6210 30 \u4E2A\u5B50\u76EE\u6807", rule: "doneGoals >= 30" },
        { id: "planner", name: "\u8C0B\u5B9A\u540E\u52A8", icon: "\u{1F4CB}", tier: "\u9752\u94DC", category: "depth", desc: "\u5236\u5B9A 3 \u4E2A\u5B66\u4E60\u8BA1\u5212", rule: "totalPlans >= 3" }
      ];
      function uid(prefix) {
        return (prefix || "id") + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
      }
      function todayStr() {
        return formatDate(/* @__PURE__ */ new Date());
      }
      function formatDate(d) {
        var y = d.getFullYear();
        var m = d.getMonth() + 1 < 10 ? "0" + (d.getMonth() + 1) : "" + (d.getMonth() + 1);
        var day = d.getDate() < 10 ? "0" + d.getDate() : "" + d.getDate();
        return y + "-" + m + "-" + day;
      }
      function addDays(dateStr, n) {
        var parts = dateStr.split("-");
        var d = new Date(parts[0], parts[1] - 1, parts[2]);
        d.setDate(d.getDate() + n);
        return formatDate(d);
      }
      var MIRROR_FILE = "state-mirror.json";
      var mirrorAvailable = null;
      function mirrorPath() {
        try {
          if (typeof wx === "undefined" || !wx.env || !wx.env.USER_DATA_PATH) return "";
          return wx.env.USER_DATA_PATH + "/" + MIRROR_FILE;
        } catch (e) {
          return "";
        }
      }
      function fsReady() {
        if (mirrorAvailable !== null) return mirrorAvailable;
        mirrorAvailable = false;
        try {
          mirrorAvailable = !!(typeof wx !== "undefined" && wx.getFileSystemManager && mirrorPath());
        } catch (e) {
          mirrorAvailable = false;
        }
        return mirrorAvailable;
      }
      function writeMirror(state) {
        if (!fsReady()) return;
        try {
          wx.getFileSystemManager().writeFileSync(mirrorPath(), JSON.stringify(state), "utf8");
        } catch (e) {
        }
      }
      function readMirror() {
        if (!fsReady()) return null;
        try {
          var text = wx.getFileSystemManager().readFileSync(mirrorPath(), "utf8");
          if (typeof text !== "string" || !text) return null;
          var obj = JSON.parse(text);
          if (!obj || typeof obj !== "object" || Array.isArray(obj)) return null;
          return obj;
        } catch (e) {
          return null;
        }
      }
      function syncAwards(state, stats) {
        if (!state.awards || typeof state.awards !== "object" || Array.isArray(state.awards)) state.awards = {};
        var added = false;
        for (var k = 0; k < ACHIEVEMENTS.length; k++) {
          var a = ACHIEVEMENTS[k];
          if (state.awards[a.id]) continue;
          var ok = false;
          try {
            ok = evalRule(a.rule, stats);
          } catch (e) {
            ok = false;
          }
          if (ok) {
            state.awards[a.id] = todayStr();
            added = true;
          }
        }
        return added;
      }
      function readState() {
        var raw = null;
        var fromMirror = false;
        try {
          raw = wx.getStorageSync(STORAGE_KEY);
        } catch (e) {
          raw = null;
        }
        if (typeof raw === "string") {
          try {
            raw = JSON.parse(raw);
          } catch (e) {
            raw = null;
          }
        }
        if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
          raw = readMirror();
          fromMirror = !!raw;
        }
        if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
        var migrated = rules.migrateState(raw);
        if (migrated.changed || fromMirror) {
          try {
            wx.setStorageSync(STORAGE_KEY, migrated.state);
          } catch (e) {
          }
        }
        if (!fromMirror && !hasMirror()) writeMirror(migrated.state);
        return migrated.state;
      }
      function writeState(state) {
        syncAwards(state, computeStats(state));
        var prevRev = typeof state.rev === "number" && isFinite(state.rev) && state.rev >= 0 ? Math.floor(state.rev) : 0;
        state.rev = prevRev + 1;
        try {
          wx.setStorageSync(STORAGE_KEY, state);
        } catch (e) {
          state.rev = prevRev;
          return { data: null, error: "CLIENT_EXCEPTION" };
        }
        writeMirror(state);
        return { data: state, error: null };
      }
      function hasMirror() {
        if (!fsReady()) return false;
        try {
          wx.getFileSystemManager().accessSync(mirrorPath());
          return true;
        } catch (e) {
          return false;
        }
      }
      function buildSeed() {
        var t = todayStr();
        var skills = [
          {
            id: "sk_html",
            name: "HTML \u8BED\u4E49\u5316",
            icon: "\u{1F3D7}\uFE0F",
            domain: "frontend",
            levelGoal: "\u5165\u95E8",
            goal: "\u638C\u63E1\u5E38\u7528\u8BED\u4E49\u6807\u7B7E\uFF0C\u80FD\u72EC\u7ACB\u642D\u5EFA\u9875\u9762\u7ED3\u6784",
            prereqIds: [],
            goals: [
              { id: "g1", text: "\u719F\u6089 HTML5 \u5E38\u7528\u6807\u7B7E", done: true },
              { id: "g2", text: "\u7406\u89E3\u8BED\u4E49\u5316\u4E0E SEO", done: true },
              { id: "g3", text: "\u5B8C\u6210\u4E00\u4E2A\u9759\u6001\u9875\u9762", done: true }
            ],
            status: "done",
            createdAt: addDays(t, -30),
            completedAt: addDays(t, -20),
            color: "#52697A"
          },
          {
            id: "sk_css",
            name: "CSS \u5E03\u5C40",
            icon: "\u{1F3A8}",
            domain: "frontend",
            levelGoal: "\u8FDB\u9636",
            goal: "\u719F\u7EC3\u4F7F\u7528 Flex \u4E0E Grid \u5B8C\u6210\u54CD\u5E94\u5F0F\u5E03\u5C40",
            prereqIds: ["sk_html"],
            goals: [
              { id: "g1", text: "\u638C\u63E1 Flexbox", done: true },
              { id: "g2", text: "\u638C\u63E1 Grid \u5E03\u5C40", done: false },
              { id: "g3", text: "\u54CD\u5E94\u5F0F\u9002\u914D\u5B9E\u6218", done: false }
            ],
            status: "active",
            createdAt: addDays(t, -18),
            completedAt: "",
            color: "#52697A"
          },
          {
            id: "sk_js",
            name: "JavaScript \u6838\u5FC3",
            icon: "\u{1F7E8}",
            domain: "frontend",
            levelGoal: "\u8FDB\u9636",
            goal: "\u7406\u89E3\u4F5C\u7528\u57DF\u3001\u5F02\u6B65\u4E0E DOM\uFF0C\u80FD\u5199\u4EA4\u4E92\u903B\u8F91",
            prereqIds: ["sk_css"],
            goals: [
              { id: "g1", text: "\u53D8\u91CF\u4E0E\u4F5C\u7528\u57DF", done: false },
              { id: "g2", text: "\u5F02\u6B65\u4E0E Promise", done: false },
              { id: "g3", text: "DOM \u4E8B\u4EF6\u5B9E\u6218", done: false }
            ],
            status: "todo",
            createdAt: addDays(t, -10),
            completedAt: "",
            color: "#52697A"
          },
          {
            id: "sk_vue",
            name: "Vue 3 \u7EC4\u5408\u5F0F API",
            icon: "\u{1F7E2}",
            domain: "frontend",
            levelGoal: "\u7CBE\u901A",
            goal: "\u80FD\u7528 Composition API \u5F00\u53D1\u7EC4\u4EF6\u4E0E\u72B6\u6001\u7BA1\u7406",
            prereqIds: ["sk_js"],
            goals: [
              { id: "g1", text: "ref \u4E0E reactive", done: false },
              { id: "g2", text: "computed \u4E0E watch", done: false }
            ],
            status: "todo",
            createdAt: addDays(t, -5),
            completedAt: "",
            color: "#52697A"
          },
          {
            id: "sk_git",
            name: "Git \u534F\u4F5C",
            icon: "\u{1F333}",
            domain: "softskill",
            levelGoal: "\u5165\u95E8",
            goal: "\u638C\u63E1\u5206\u652F\u7BA1\u7406\u4E0E\u56E2\u961F\u534F\u4F5C\u6D41\u7A0B",
            prereqIds: [],
            goals: [
              { id: "g1", text: "\u5E38\u7528\u547D\u4EE4", done: true },
              { id: "g2", text: "\u5206\u652F\u7B56\u7565", done: true }
            ],
            status: "done",
            createdAt: addDays(t, -28),
            completedAt: addDays(t, -12),
            color: "#8A743D"
          },
          {
            id: "sk_english",
            name: "\u6280\u672F\u82F1\u8BED\u9605\u8BFB",
            icon: "\u{1F4D6}",
            domain: "language",
            levelGoal: "\u8FDB\u9636",
            goal: "\u80FD\u6D41\u7545\u9605\u8BFB\u82F1\u6587\u6280\u672F\u6587\u6863",
            prereqIds: [],
            goals: [
              { id: "g1", text: "\u6BCF\u65E5\u7CBE\u8BFB\u4E00\u7BC7\u6587\u6863", done: false }
            ],
            status: "active",
            createdAt: addDays(t, -7),
            completedAt: "",
            color: "#5E7357"
          },
          {
            id: "sk_cook",
            name: "\u5BB6\u5E38\u70F9\u996A",
            icon: "\u{1F373}",
            domain: "life",
            levelGoal: "\u5165\u95E8",
            goal: "\u638C\u63E1\u51E0\u9053\u5BB6\u5E38\u83DC\uFF0C\u80FD\u72EC\u7ACB\u5B89\u6392\u4E00\u5468\u665A\u9910",
            prereqIds: [],
            goals: [
              { id: "g1", text: "\u5B66\u4F1A\u4E09\u9053\u5BB6\u5E38\u83DC", done: true },
              { id: "g2", text: "\u72EC\u7ACB\u5B8C\u6210\u4E00\u9910", done: false }
            ],
            status: "active",
            createdAt: addDays(t, -6),
            completedAt: "",
            color: "#A8622B"
          },
          {
            id: "sk_run",
            name: "\u89C4\u5F8B\u8DD1\u6B65",
            icon: "\u{1F3C3}",
            domain: "sports",
            levelGoal: "\u5165\u95E8",
            goal: "\u517B\u6210\u89C4\u5F8B\u8FD0\u52A8\u4E60\u60EF\uFF0C\u80FD\u8FDE\u7EED\u5B8C\u6210 5 \u516C\u91CC",
            prereqIds: [],
            goals: [
              { id: "g1", text: "\u6BCF\u5468\u8DD1\u6B65\u4E09\u6B21", done: false },
              { id: "g2", text: "\u5B8C\u6210\u4E00\u6B21 5 \u516C\u91CC", done: false }
            ],
            status: "active",
            createdAt: addDays(t, -4),
            completedAt: "",
            color: "#3F6E6B"
          },
          {
            id: "sk_sketch",
            name: "\u7D20\u63CF\u57FA\u7840",
            icon: "\u{1F3AD}",
            domain: "art",
            levelGoal: "\u5165\u95E8",
            goal: "\u638C\u63E1\u7EBF\u6761\u4E0E\u660E\u6697\uFF0C\u80FD\u5B8C\u6210\u4E00\u5E45\u9759\u7269\u7D20\u63CF",
            prereqIds: [],
            goals: [
              { id: "g1", text: "\u7EC3\u4E60\u7EBF\u6761\u4E0E\u6784\u56FE", done: false },
              { id: "g2", text: "\u5B8C\u6210\u4E00\u5E45\u9759\u7269", done: false }
            ],
            status: "active",
            createdAt: addDays(t, -2),
            completedAt: "",
            color: "#8A5A6B"
          },
          {
            id: "sk_badminton",
            name: "\u6B63\u624B\u9AD8\u8FDC\u7403",
            icon: "\u{1F3F8}",
            domain: "sports",
            levelGoal: "\u5165\u95E8",
            goal: "\u628A\u7403\u7A33\u5B9A\u6253\u5230\u5BF9\u65B9\u540E\u573A\u5E95\u7EBF",
            prereqIds: [],
            goals: [
              { id: "g1", text: "\u51FB\u7403\u70B9\u5728\u53F3\u80A9\u524D\u4E0A\u65B9", done: true },
              { id: "g2", text: "\u62CD\u9762\u89E6\u7403\u77AC\u95F4\u6B63\u5BF9", done: false },
              { id: "g3", text: "\u8FDE\u7EED\u5BF9\u62C9 20 \u62CD\u4E0D\u5931\u8BEF", done: false }
            ],
            status: "active",
            createdAt: addDays(t, -16),
            completedAt: "",
            color: "#3F6E6B"
          },
          {
            id: "sk_pingpong",
            name: "\u6413\u7403",
            icon: "\u{1F3D3}",
            domain: "sports",
            levelGoal: "\u5165\u95E8",
            goal: "\u80FD\u63A7\u5236\u6413\u7403\u843D\u70B9\u4E0E\u65CB\u8F6C\uFF0C\u63A5\u4F4F\u5BF9\u65B9\u4E0B\u65CB",
            prereqIds: [],
            goals: [
              { id: "g1", text: "\u62CD\u9762\u540E\u4EF0\u7EA6 45 \u5EA6", done: true },
              { id: "g2", text: "\u89E6\u7403\u4E2D\u4E0B\u90E8\u5411\u524D\u4E0B\u65B9\u6469\u64E6", done: false }
            ],
            status: "active",
            createdAt: addDays(t, -12),
            completedAt: "",
            color: "#3F6E6B"
          },
          {
            id: "sk_tennis",
            name: "\u53D1\u7403\u4E0A\u65CB",
            icon: "\u{1F3BE}",
            domain: "sports",
            levelGoal: "\u8FDB\u9636",
            goal: "\u53D1\u51FA\u7A33\u5B9A\u4E0A\u65CB\uFF0C\u4E8C\u53D1\u4E0D\u53CC\u8BEF",
            prereqIds: [],
            goals: [
              { id: "g1", text: "\u629B\u7403\u7A0D\u504F\u5DE6\u524D\u4E0A\u65B9", done: true },
              { id: "g2", text: "\u5237\u7403\u7531\u4E0B\u5411\u4E0A\u5305\u4F4F\u7403", done: false },
              { id: "g3", text: "\u8FDE\u7EED 20 \u4E2A\u4E8C\u53D1\u8FDB\u533A", done: false }
            ],
            status: "active",
            createdAt: addDays(t, -9),
            completedAt: "",
            color: "#3F6E6B"
          },
          {
            id: "sk_soup",
            name: "\u8001\u706B\u4F8B\u6C64",
            icon: "\u{1F372}",
            domain: "life",
            levelGoal: "\u5165\u95E8",
            goal: "\u638C\u63E1\u7172\u6C64\u706B\u5019\u4E0E\u4E0B\u6599\u987A\u5E8F\uFF0C\u6C64\u6E05\u4E0D\u6D51",
            prereqIds: [],
            goals: [
              { id: "g1", text: "\u51B7\u6C34\u4E0B\u6599\uFF0C\u712F\u6C34\u53BB\u6D6E\u6CAB", done: true },
              { id: "g2", text: "\u5C0F\u706B 2.5 \u5C0F\u65F6\u4E0D\u6CB8", done: false },
              { id: "g3", text: "\u76D0\u6700\u540E\u653E\uFF0C\u4E0D\u65E9\u8C03", done: false }
            ],
            status: "active",
            createdAt: addDays(t, -7),
            completedAt: "",
            color: "#A8622B"
          }
        ];
        var events = [
          { id: uid("ev"), skillId: "sk_html", type: "complete", text: "\u70B9\u4EAE\u5FBD\u7AE0\u300CHTML \u8BED\u4E49\u5316\u300D", date: addDays(t, -20), time: "20:10" },
          { id: uid("ev"), skillId: "sk_git", type: "complete", text: "\u70B9\u4EAE\u5FBD\u7AE0\u300CGit \u534F\u4F5C\u300D", date: addDays(t, -12), time: "09:30" },
          { id: uid("ev"), skillId: "sk_css", type: "goal", text: "\u5B8C\u6210\u5B50\u76EE\u6807\uFF1A\u638C\u63E1 Flexbox", date: addDays(t, -3), time: "21:15" },
          { id: uid("ev"), skillId: "sk_english", type: "checkin", text: "\u6253\u5361\uFF1A\u7CBE\u8BFB MDN \u6587\u6863", date: addDays(t, -1), time: "08:00" }
        ];
        return {
          schemaVersion: SCHEMA_VERSION,
          profile: { name: "\u5B66\u4E60\u8005", title: "\u6301\u7EED\u7CBE\u8FDB\uFF0C\u6BCF\u5929\u8FDB\u6B65\u4E00\u70B9\u70B9" },
          skills,
          events,
          checkins: [
            { id: uid("ck"), skillId: "sk_css", date: addDays(t, -3) },
            { id: uid("ck"), skillId: "sk_english", date: addDays(t, -1) },
            { id: uid("ck"), skillId: "sk_badminton", date: addDays(t, -1) },
            { id: uid("ck"), skillId: "sk_badminton", date: addDays(t, -3) },
            { id: uid("ck"), skillId: "sk_badminton", date: addDays(t, -6) },
            { id: uid("ck"), skillId: "sk_badminton", date: addDays(t, -8) },
            { id: uid("ck"), skillId: "sk_badminton", date: addDays(t, -12) },
            { id: uid("ck"), skillId: "sk_badminton", date: addDays(t, -15) },
            { id: uid("ck"), skillId: "sk_soup", date: addDays(t, -2) },
            { id: uid("ck"), skillId: "sk_soup", date: addDays(t, -9) },
            { id: uid("ck"), skillId: "sk_tennis", date: addDays(t, -4) },
            { id: uid("ck"), skillId: "sk_pingpong", date: addDays(t, -5) },
            { id: uid("ck"), skillId: "sk_pingpong", date: addDays(t, -11) }
          ],
          plans: [
            { id: uid("pl"), skillId: "sk_css", title: "\u5B8C\u6210 Grid \u5E03\u5C40\u5B50\u76EE\u6807", date: t, done: false },
            { id: uid("pl"), skillId: "sk_js", title: "\u5B66\u4E60 JavaScript \u4F5C\u7528\u57DF", date: addDays(t, 1), done: false }
          ],
          createdAt: t,
          // 新装默认没看过引导。buildSeed 只在"完全没有数据"时执行，
          // 所以这个字段天然等价于"这是第一次打开"。
          onboarded: false,
          // 导出备份次数（M3 备份意识指标的计数来源）。导出是本地行为，改完写盘 + 镜像同步。
          exportCount: 0
        };
      }
      function normalizeSkillColors(state) {
        var changed = false;
        var skills = state.skills || [];
        for (var i = 0; i < skills.length; i++) {
          var s = skills[i];
          if (!s || typeof s !== "object") continue;
          var d = findDomain(s.domain);
          if (d && s.color !== d.color) {
            s.color = d.color;
            changed = true;
          }
        }
        return changed;
      }
      function ensureState() {
        var state = readState();
        if (!state) {
          state = rules.migrateState(buildSeed()).state;
          normalizeSkillColors(state);
          writeState(state);
        } else {
          var changed = syncAwards(state, computeStats(state));
          if (normalizeSkillColors(state)) changed = true;
          if (changed) writeState(state);
        }
        return state;
      }
      function computeStats(state) {
        var skills = rules.aliveList(state.skills);
        var doneSkills = 0, activeSkills = 0, doneGoals = 0, totalGoals = 0, exp = 0;
        var domainSet = {};
        var i, j;
        for (i = 0; i < skills.length; i++) {
          var s = skills[i];
          var gs = rules.aliveList(s.goals);
          for (j = 0; j < gs.length; j++) {
            totalGoals++;
            if (gs[j].done) {
              doneGoals++;
              exp += 10;
            }
          }
          if (s.status === "done") {
            doneSkills++;
            exp += 50;
            domainSet[s.domain] = 1;
          } else {
            activeSkills++;
          }
        }
        var checkins = rules.aliveList(state.checkins);
        exp += checkins.length * 5;
        var dateSet = {};
        for (i = 0; i < checkins.length; i++) dateSet[checkins[i].date] = 1;
        var streak = 0;
        var cursor = todayStr();
        if (!dateSet[cursor]) cursor = addDays(cursor, -1);
        while (dateSet[cursor]) {
          streak++;
          cursor = addDays(cursor, -1);
        }
        var levelIndex = 0;
        for (i = 0; i < LEVELS.length; i++) {
          if (exp >= LEVELS[i].min) levelIndex = i;
        }
        var nextMin = levelIndex + 1 < LEVELS.length ? LEVELS[levelIndex + 1].min : LEVELS[levelIndex].min;
        var curMin = LEVELS[levelIndex].min;
        var levelProgress = nextMin > curMin ? Math.min(100, Math.round((exp - curMin) / (nextMin - curMin) * 100)) : 100;
        return {
          totalSkills: skills.length,
          doneSkills,
          activeSkills,
          totalGoals,
          doneGoals,
          completionRate: skills.length ? Math.round(doneSkills / skills.length * 100) : 0,
          streak,
          totalCheckins: checkins.length,
          totalPlans: rules.aliveList(state.plans).length,
          exp,
          levelIndex,
          level: LEVELS[levelIndex],
          nextLevel: levelIndex + 1 < LEVELS.length ? LEVELS[levelIndex + 1] : null,
          levelProgress,
          domainLitCount: Object.keys(domainSet).length,
          // M2 活跃周数（PRD 2.3 口径）：近 30 天内有练习记录的自然周数，周一为一周起点
          activeWeeks: rules.activeWeeks(checkins, todayStr()),
          // M3 备份意识：导出备份累计次数（由 exportData 自增，随状态持久化）
          exportCount: typeof state.exportCount === "number" && isFinite(state.exportCount) && state.exportCount > 0 ? Math.floor(state.exportCount) : 0
        };
      }
      function decorateSkill(skill, state) {
        var prereqs = skill.prereqIds || [];
        var allMet = true;
        for (var i = 0; i < prereqs.length; i++) {
          var p = findById(state.skills, prereqs[i]);
          if (!p || p.status !== "done" || !rules.isAlive(p)) {
            allMet = false;
            break;
          }
        }
        var viewStatus = "active";
        if (skill.status === "done") viewStatus = "done";
        else if (!allMet) viewStatus = "locked";
        var doneCount = 0;
        var gs = rules.aliveList(skill.goals);
        for (var j = 0; j < gs.length; j++) if (gs[j].done) doneCount++;
        var domain = findDomain(skill.domain);
        return {
          id: skill.id,
          name: skill.name,
          icon: skill.icon,
          domain: skill.domain,
          group: groupOfDomain(skill.domain),
          domainName: domain ? domain.name : "\u5176\u4ED6",
          domainColor: domain ? domain.color : skill.color || "#8C8474",
          levelGoal: skill.levelGoal,
          goal: skill.goal,
          prereqIds: prereqs,
          whyLearn: typeof skill.whyLearn === "string" ? skill.whyLearn : "",
          // 别名：从常用库带入的用自己存的；手写或旧技能按同名常用条目补（PS→平面设计基础），
          // 只做只读派生，不写回存储——用户没建过常用库里的技能就自然没有别名
          aliases: Array.isArray(skill.aliases) && skill.aliases.length ? skill.aliases : (function() {
            var hit = null;
            for (var ai = 0; ai < COMMON_SKILLS.length; ai++) {
              if (COMMON_SKILLS[ai].name === skill.name) {
                hit = COMMON_SKILLS[ai];
                break;
              }
            }
            return hit ? hit.aliases.slice() : [];
          })(),
          commonId: typeof skill.commonId === "string" ? skill.commonId : "",
          motif: typeof skill.motif === "string" ? skill.motif : "",
          badge: skill.badge || null,
          badgeHistory: Array.isArray(skill.badgeHistory) ? skill.badgeHistory : [],
          wasLit: skill.status === "done" || Array.isArray(skill.badgeHistory) && skill.badgeHistory.length > 0,
          goals: gs,
          status: skill.status,
          viewStatus,
          goalTotal: gs.length,
          goalDone: doneCount,
          completedAt: typeof skill.completedAt === "string" ? skill.completedAt : "",
          goalProgress: gs.length ? Math.round(doneCount / gs.length * 100) : 0,
          isLocked: viewStatus === "locked",
          isDone: viewStatus === "done",
          prereqNames: (function() {
            var names = [];
            for (var k = 0; k < prereqs.length; k++) {
              var p2 = findById(state.skills, prereqs[k]);
              if (p2 && p2.status !== "done") names.push(p2.name);
            }
            return names;
          })()
        };
      }
      function findById(list, id) {
        list = list || [];
        for (var i = 0; i < list.length; i++) {
          var r = list[i];
          if (r && r.id === id && rules.isAlive(r)) return r;
        }
        return null;
      }
      function findDomain(id) {
        for (var i = 0; i < DOMAINS.length; i++) if (DOMAINS[i].id === id) return DOMAINS[i];
        return null;
      }
      function pushEvent(state, skillId, type, text) {
        var d = /* @__PURE__ */ new Date();
        var hh = d.getHours() < 10 ? "0" + d.getHours() : "" + d.getHours();
        var mm = d.getMinutes() < 10 ? "0" + d.getMinutes() : "" + d.getMinutes();
        state.events.unshift({ id: uid("ev"), skillId, type, text, date: todayStr(), time: hh + ":" + mm });
      }
      function init() {
        var state = ensureState();
        return { data: decorateState(state), error: null };
      }
      function decorateState(state) {
        var aliveSkills = rules.aliveList(state.skills);
        var decorated = [];
        for (var i = 0; i < aliveSkills.length; i++) decorated.push(decorateSkill(aliveSkills[i], state));
        var stats = computeStats(state);
        var badges = computeBadges(state, stats);
        return {
          schemaVersion: state.schemaVersion || SCHEMA_VERSION,
          profile: state.profile,
          skills: decorated,
          rawSkills: aliveSkills,
          events: state.events || [],
          plans: rules.aliveList(state.plans),
          checkins: rules.aliveList(state.checkins),
          stats,
          badges,
          domains: DOMAINS,
          groups: GROUPS,
          commonSkills: COMMON_SKILLS,
          levels: LEVELS,
          theme: require_theme().normalize(state.theme),
          createdAt: state.createdAt,
          // FR-22：版本与设备标识对外可读（不展示给用户，仅排障/同步用）
          rev: typeof state.rev === "number" && isFinite(state.rev) && state.rev >= 0 ? Math.floor(state.rev) : 0,
          deviceId: typeof state.deviceId === "string" ? state.deviceId : ""
        };
      }
      function computeBadges(state, stats) {
        var earnedMap = {};
        var skills = rules.aliveList(state.skills);
        for (var i = 0; i < skills.length; i++) {
          if (skills[i].status === "done") earnedMap["skill_" + skills[i].id] = 1;
        }
        var result = [];
        for (var k = 0; k < ACHIEVEMENTS.length; k++) {
          var a = ACHIEVEMENTS[k];
          var earnedAt = state.awards && typeof state.awards === "object" ? state.awards[a.id] : "";
          var current = false;
          try {
            current = evalRule(a.rule, stats);
          } catch (e) {
            current = false;
          }
          var prog = ruleProgress(a.rule, stats);
          result.push({
            id: a.id,
            name: a.name,
            icon: a.icon,
            tier: a.tier,
            category: a.category,
            categoryName: concepts.categoryName(a.category),
            desc: a.desc,
            kind: "achievement",
            earned: !!(earnedAt || current),
            earnedAt: typeof earnedAt === "string" ? earnedAt : "",
            metric: prog.metric,
            current: prog.current,
            target: prog.target,
            progress: prog.target ? Math.min(100, Math.round(prog.current / prog.target * 100)) : 0
          });
        }
        return result;
      }
      function ruleProgress(rule, ctx) {
        var m = typeof rule === "string" ? rule.match(/^(\w+)\s*>=\s*(\d+)$/) : null;
        if (!m) return { metric: "", current: 0, target: 0 };
        var c = ctx && typeof ctx[m[1]] === "number" ? ctx[m[1]] : 0;
        return { metric: m[1], current: Math.max(0, c), target: parseInt(m[2], 10) };
      }
      function evalRule(rule, ctx) {
        var m;
        m = rule.match(/^(\w+)\s*>=\s*(\d+)$/);
        if (m) return (ctx[m[1]] || 0) >= parseInt(m[2], 10);
        return false;
      }
      function getState() {
        var state = ensureState();
        return { data: decorateState(state), error: null };
      }
      function updateProfile(profile) {
        var state = ensureState();
        state.profile = Object.assign({}, state.profile, profile);
        var r = writeState(state);
        return r.error ? r : { data: decorateState(state), error: null };
      }
      function setTheme(id) {
        var theme = require_theme();
        if (!theme.isValid(id)) return { data: null, error: "INVALID_PAYLOAD" };
        var state = ensureState();
        state.theme = id;
        var r = writeState(state);
        return r.error ? r : { data: decorateState(state), error: null };
      }
      function cleanAliases(list) {
        var out = [];
        if (!Array.isArray(list)) return out;
        for (var i = 0; i < list.length && out.length < 8; i++) {
          var a = rules.sanitizeText(list[i] || "", 20).toLowerCase();
          if (a && out.indexOf(a) < 0) out.push(a);
        }
        return out;
      }
      function addSkill(payload) {
        var state = ensureState();
        if (!payload.name) return { data: null, error: "INVALID_PAYLOAD" };
        var name = rules.sanitizeText(payload.name, 40);
        if (!name) return { data: null, error: "INVALID_PAYLOAD" };
        var pre = payload.prereqIds || [];
        for (var pi = 0; pi < pre.length; pi++) {
          if (!findById(state.skills, pre[pi])) return { data: null, error: "INVALID_PREREQ" };
        }
        var domain = findDomain(payload.domain) || DOMAINS[DOMAINS.length - 1];
        var nowIso = rules.isoNow();
        var goals = [];
        var rawGoals = payload.goals || [];
        for (var i = 0; i < rawGoals.length; i++) {
          if (rawGoals[i]) goals.push({ id: uid("g"), text: rules.sanitizeText(rawGoals[i], 60), done: false, updatedAt: nowIso, deletedAt: "" });
        }
        var skill = {
          id: uid("sk"),
          name,
          icon: payload.icon || "\u2B50",
          domain: domain.id,
          levelGoal: payload.levelGoal || "\u5165\u95E8",
          goal: rules.sanitizeText(payload.goal || "", 120),
          whyLearn: rules.sanitizeText(payload.whyLearn || "", 120),
          motif: rules.sanitizeText(payload.motif || "", 20),
          // 从常用技能库带入时记下来源与别名（搜索用；手写技能这两个字段为空）
          commonId: rules.sanitizeText(payload.commonId || "", 40),
          aliases: cleanAliases(payload.aliases),
          prereqIds: pre,
          goals,
          status: "active",
          badge: null,
          createdAt: todayStr(),
          completedAt: "",
          color: domain.color,
          updatedAt: nowIso,
          deletedAt: ""
        };
        state.skills.push(skill);
        pushEvent(state, skill.id, "create", "\u521B\u5EFA\u6280\u80FD\u300C" + skill.name + "\u300D");
        var r = writeState(state);
        return r.error ? r : { data: decorateState(state), error: null };
      }
      function updateSkill(id, payload) {
        var state = ensureState();
        var skill = findById(state.skills, id);
        if (!skill) return { data: null, error: "NOT_FOUND_OR_FORBIDDEN" };
        var nowIso = rules.isoNow();
        var dirty = false;
        if (payload.prereqIds !== void 0) {
          var pre = payload.prereqIds || [];
          for (var pi = 0; pi < pre.length; pi++) {
            if (pre[pi] === id) return { data: null, error: "CYCLE_DETECTED" };
            if (!findById(state.skills, pre[pi])) return { data: null, error: "INVALID_PREREQ" };
          }
          if (rules.wouldCreateCycle(state.skills, id, pre)) return { data: null, error: "CYCLE_DETECTED" };
          if (JSON.stringify(skill.prereqIds || []) !== JSON.stringify(pre)) dirty = true;
          skill.prereqIds = pre;
        }
        if (payload.name !== void 0) {
          var nn = rules.sanitizeText(payload.name, 40) || skill.name;
          if (nn !== skill.name) dirty = true;
          skill.name = nn;
        }
        if (payload.icon !== void 0) {
          if (payload.icon !== skill.icon) dirty = true;
          skill.icon = payload.icon;
        }
        if (payload.domain !== void 0) {
          var d = findDomain(payload.domain);
          if (skill.domain !== payload.domain) dirty = true;
          skill.domain = payload.domain;
          skill.color = d ? d.color : skill.color;
        }
        if (payload.levelGoal !== void 0) {
          if (payload.levelGoal !== skill.levelGoal) dirty = true;
          skill.levelGoal = payload.levelGoal;
        }
        if (payload.goal !== void 0) {
          var ng0 = rules.sanitizeText(payload.goal, 120);
          if (ng0 !== skill.goal) dirty = true;
          skill.goal = ng0;
        }
        if (payload.whyLearn !== void 0) {
          var nw0 = rules.sanitizeText(payload.whyLearn, 120);
          if (nw0 !== (skill.whyLearn || "")) dirty = true;
          skill.whyLearn = nw0;
        }
        if (payload.motif !== void 0) {
          var nm0 = rules.sanitizeText(payload.motif, 20);
          if (nm0 !== (skill.motif || "")) dirty = true;
          skill.motif = nm0;
        }
        if (payload.aliases !== void 0) {
          skill.aliases = cleanAliases(payload.aliases);
          dirty = true;
        }
        if (payload.commonId !== void 0) {
          var nc0 = rules.sanitizeText(payload.commonId, 40);
          if (nc0 !== (skill.commonId || "")) dirty = true;
          skill.commonId = nc0;
        }
        if (payload.goals !== void 0) {
          var existing = skill.goals || [];
          var ng = [];
          var dirtyGoals = false;
          var seenIds = {};
          for (var i = 0; i < payload.goals.length; i++) {
            var g = payload.goals[i];
            if (typeof g === "string") {
              ng.push({ id: uid("g"), text: rules.sanitizeText(g, 60), done: false, updatedAt: nowIso, deletedAt: "" });
              dirtyGoals = true;
            } else {
              var prev = null;
              for (var ei = 0; ei < existing.length; ei++) {
                if (existing[ei] && existing[ei].id === g.id && rules.isAlive(existing[ei])) {
                  prev = existing[ei];
                  break;
                }
              }
              if (prev) {
                var nt = rules.sanitizeText(g.text, 60);
                if (prev.text !== nt) {
                  prev.text = nt;
                  prev.updatedAt = nowIso;
                  dirtyGoals = true;
                }
                seenIds[prev.id] = 1;
                ng.push(prev);
              } else {
                var fresh = { id: g.id || uid("g"), text: rules.sanitizeText(g.text, 60), done: false, updatedAt: nowIso, deletedAt: "" };
                seenIds[fresh.id] = 1;
                ng.push(fresh);
                dirtyGoals = true;
              }
            }
          }
          for (var ei2 = 0; ei2 < existing.length; ei2++) {
            var it = existing[ei2];
            if (!it || typeof it !== "object") continue;
            if (!rules.isAlive(it)) {
              ng.push(it);
              continue;
            }
            if (!seenIds[it.id]) {
              rules.softDelete(it, nowIso);
              ng.push(it);
              dirtyGoals = true;
            }
          }
          if (dirtyGoals) dirty = true;
          skill.goals = ng;
          var aliveIds = {};
          for (var gj = 0; gj < ng.length; gj++) if (rules.isAlive(ng[gj])) aliveIds[ng[gj].id] = 1;
          for (var cj = 0; cj < (state.checkins || []).length; cj++) {
            var ck = state.checkins[cj];
            if (!ck || ck.skillId !== id) continue;
            if (ck.goalId && !aliveIds[ck.goalId]) ck.goalId = "";
          }
        }
        if (dirty) skill.updatedAt = nowIso;
        var r = writeState(state);
        return r.error ? r : { data: decorateState(state), error: null };
      }
      function removeSkill(id) {
        var state = ensureState();
        var skill = findById(state.skills, id);
        if (!skill) return { data: null, error: "NOT_FOUND_OR_FORBIDDEN" };
        var name = skill.name;
        var nowIso = rules.isoNow();
        rules.softDelete(skill, nowIso);
        var removedCheckins = 0;
        for (var ci = 0; ci < (state.checkins || []).length; ci++) {
          var ck = state.checkins[ci];
          if (ck && ck.skillId === id && rules.isAlive(ck)) {
            rules.softDelete(ck, nowIso);
            removedCheckins++;
          }
        }
        for (var pi = 0; pi < (state.plans || []).length; pi++) {
          var pl = state.plans[pi];
          if (pl && pl.skillId === id && rules.isAlive(pl)) rules.softDelete(pl, nowIso);
        }
        var cutRefs = [];
        for (var j = 0; j < state.skills.length; j++) {
          var s = state.skills[j];
          if (!s || !rules.isAlive(s)) continue;
          var before = s.prereqIds || [];
          var after = before.filter(function(x) {
            return x !== id;
          });
          if (after.length !== before.length) {
            s.prereqIds = after;
            s.updatedAt = nowIso;
            cutRefs.push(s.id);
          }
        }
        skill.deletedPrereqRefs = cutRefs;
        pushEvent(state, id, "remove", "\u5220\u9664\u6280\u80FD\u300C" + name + "\u300D" + (removedCheckins ? "\uFF0C\u540C\u65F6\u6E05\u7406 " + removedCheckins + " \u6761\u7EC3\u4E60\u8BB0\u5F55" : ""));
        var r = writeState(state);
        return r.error ? r : { data: decorateState(state), error: null };
      }
      function restoreSkill(skillId) {
        var state = ensureState();
        var target = null;
        for (var i = 0; i < state.skills.length; i++) {
          var s = state.skills[i];
          if (s && s.id === skillId && !rules.isAlive(s)) {
            target = s;
            break;
          }
        }
        if (!target) return { data: null, error: "NOT_FOUND_OR_FORBIDDEN" };
        var batch = target.deletedAt;
        var nowIso = rules.isoNow();
        target.deletedAt = "";
        target.updatedAt = nowIso;
        var restoredCheckins = 0;
        for (var ci = 0; ci < (state.checkins || []).length; ci++) {
          var ck = state.checkins[ci];
          if (ck && ck.skillId === skillId && ck.deletedAt === batch) {
            ck.deletedAt = "";
            ck.updatedAt = nowIso;
            restoredCheckins++;
          }
        }
        for (var pi = 0; pi < (state.plans || []).length; pi++) {
          var pl = state.plans[pi];
          if (pl && pl.skillId === skillId && pl.deletedAt === batch) {
            pl.deletedAt = "";
            pl.updatedAt = nowIso;
          }
        }
        var refs = Array.isArray(target.deletedPrereqRefs) ? target.deletedPrereqRefs : [];
        for (var ri = 0; ri < refs.length; ri++) {
          var host = findById(state.skills, refs[ri]);
          if (!host) continue;
          var pre = host.prereqIds || [];
          if (pre.indexOf(skillId) < 0) {
            pre.push(skillId);
            host.prereqIds = pre;
            host.updatedAt = nowIso;
          }
        }
        target.deletedPrereqRefs = [];
        pushEvent(state, skillId, "restore", "\u6062\u590D\u6280\u80FD\u300C" + target.name + "\u300D" + (restoredCheckins ? "\uFF0C\u8FDE\u5E26\u6062\u590D " + restoredCheckins + " \u6761\u7EC3\u4E60\u8BB0\u5F55" : ""));
        var r = writeState(state);
        return r.error ? r : { data: decorateState(state), error: null };
      }
      function listDeletedSkills() {
        var state = ensureState();
        var out = [];
        var list = state.skills || [];
        for (var i = 0; i < list.length; i++) {
          var s = list[i];
          if (!s || rules.isAlive(s)) continue;
          out.push({
            id: s.id,
            name: s.name || "\u672A\u547D\u540D\u6280\u80FD",
            deletedAt: typeof s.deletedAt === "string" ? s.deletedAt : "",
            deletedLabel: typeof s.deletedAt === "string" && s.deletedAt.length >= 10 ? s.deletedAt.slice(0, 10) : ""
          });
        }
        out.sort(function(a, b) {
          return a.deletedAt < b.deletedAt ? 1 : a.deletedAt > b.deletedAt ? -1 : 0;
        });
        return { data: out, error: null };
      }
      function toggleGoal(skillId, goalId) {
        var state = ensureState();
        var skill = findById(state.skills, skillId);
        if (!skill) return { data: null, error: "NOT_FOUND" };
        var g = findById(skill.goals, goalId);
        if (!g) return { data: null, error: "NOT_FOUND" };
        if (skill.status === "done") return { data: decorateState(state), error: "ALREADY_DONE" };
        if (rules.viewState(skill, state.skills) === "locked") return { data: null, error: "LOCKED" };
        g.done = !g.done;
        g.updatedAt = rules.isoNow();
        if (g.done) pushEvent(state, skillId, "goal", "\u5B8C\u6210\u5B50\u76EE\u6807\uFF1A" + g.text);
        var r = writeState(state);
        return r.error ? r : { data: decorateState(state), error: null };
      }
      function completeSkill(skillId) {
        var state = ensureState();
        var skill = findById(state.skills, skillId);
        var guard = rules.guardTransition(skill, "complete", state.skills);
        if (!guard.ok) return { data: decorateState(state), error: guard.code };
        var nowIso = rules.isoNow();
        skill.status = guard.to;
        skill.completedAt = todayStr();
        skill.updatedAt = nowIso;
        for (var i = 0; i < skill.goals.length; i++) {
          if (rules.isAlive(skill.goals[i])) {
            skill.goals[i].done = true;
            skill.goals[i].updatedAt = nowIso;
          }
        }
        skill.badge = rules.buildBadgeEvidence(skill, state.skills, todayStr());
        if (!Array.isArray(skill.badgeHistory)) skill.badgeHistory = [];
        skill.badgeHistory.push(skill.badge);
        pushEvent(state, skillId, "complete", "\u70B9\u4EAE\u5FBD\u7AE0\u300C" + skill.name + "\u300D");
        var r = writeState(state);
        return r.error ? r : { data: decorateState(state), error: null };
      }
      function reopenSkill(skillId) {
        var state = ensureState();
        var skill = findById(state.skills, skillId);
        var guard = rules.guardTransition(skill, "reopen", state.skills);
        if (!guard.ok) return { data: decorateState(state), error: guard.code };
        skill.status = guard.to;
        skill.completedAt = "";
        skill.updatedAt = rules.isoNow();
        if (skill.badge && typeof skill.badge === "object") {
          if (!Array.isArray(skill.badgeHistory)) skill.badgeHistory = [];
          var dup = false;
          for (var h = 0; h < skill.badgeHistory.length; h++) {
            if (skill.badgeHistory[h] && skill.badgeHistory[h].litAt === skill.badge.litAt) {
              dup = true;
              break;
            }
          }
          if (!dup) skill.badgeHistory.push(skill.badge);
        }
        skill.badge = null;
        pushEvent(state, skillId, "reopen", "\u91CD\u65B0\u5F00\u542F\u6280\u80FD\u300C" + skill.name + "\u300D");
        var r = writeState(state);
        return r.error ? r : { data: decorateState(state), error: null };
      }
      function checkin(skillId, payload) {
        var state = ensureState();
        var skill = findById(state.skills, skillId);
        if (!skill) return { data: null, error: "NOT_FOUND" };
        var p = payload && typeof payload === "object" ? payload : { note: payload };
        var content = rules.sanitizeText(p.content, 80);
        var note = rules.sanitizeText(p.note, 120);
        var duration = typeof p.duration === "number" && isFinite(p.duration) && p.duration >= 0 ? Math.round(p.duration) : 0;
        var goalId = typeof p.goalId === "string" ? p.goalId : "";
        if (goalId && (!skill.goals || !findById(skill.goals, goalId))) goalId = "";
        var date = typeof p.date === "string" && p.date ? p.date : todayStr();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date > todayStr()) return { data: null, error: "INVALID_PAYLOAD" };
        state.checkins.push({
          id: uid("ck"),
          skillId,
          date,
          content,
          note,
          duration,
          goalId,
          updatedAt: rules.isoNow(),
          deletedAt: ""
        });
        var label = content || note || skill.name;
        pushEvent(state, skillId, "checkin", "\u7EC3\u4E60\uFF1A" + rules.sanitizeText(label, 50));
        var r = writeState(state);
        return r.error ? r : { data: decorateState(state), error: null };
      }
      function updateCheckin(checkinId, payload) {
        var state = ensureState();
        var ck = findById(state.checkins, checkinId);
        if (!ck) return { data: null, error: "NOT_FOUND_OR_FORBIDDEN" };
        var p = payload || {};
        var skill = findById(state.skills, ck.skillId);
        var content = p.content !== void 0 ? rules.sanitizeText(p.content, 80) : ck.content || "";
        var note = p.note !== void 0 ? rules.sanitizeText(p.note, 120) : ck.note || "";
        if (!content && !note) return { data: null, error: "INVALID_PAYLOAD" };
        if (p.date !== void 0) {
          var date = typeof p.date === "string" ? p.date : "";
          if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date > todayStr()) return { data: null, error: "INVALID_PAYLOAD" };
          ck.date = date;
        }
        if (p.goalId !== void 0) {
          var goalId = typeof p.goalId === "string" ? p.goalId : "";
          if (goalId && (!skill || !skill.goals || !findById(skill.goals, goalId))) goalId = "";
          ck.goalId = goalId;
        }
        if (p.duration !== void 0) {
          var d = typeof p.duration === "number" && isFinite(p.duration) && p.duration >= 0 ? Math.round(p.duration) : 0;
          ck.duration = d;
        }
        ck.content = content;
        ck.note = note;
        rules.touch(ck, rules.isoNow());
        var r = writeState(state);
        return r.error ? r : { data: decorateState(state), error: null };
      }
      function removeCheckin(checkinId) {
        var state = ensureState();
        var ck = findById(state.checkins, checkinId);
        if (!ck) return { data: null, error: "NOT_FOUND_OR_FORBIDDEN" };
        var label = ck.content || ck.note || "\u4E00\u6B21\u7EC3\u4E60";
        rules.softDelete(ck, rules.isoNow());
        pushEvent(state, ck.skillId, "remove", "\u5220\u9664\u7EC3\u4E60\u8BB0\u5F55\uFF1A" + rules.sanitizeText(label, 50));
        var r = writeState(state);
        return r.error ? r : { data: decorateState(state), error: null };
      }
      function addPlan(payload) {
        var state = ensureState();
        if (!payload || typeof payload !== "object") return { data: null, error: "INVALID_PAYLOAD" };
        var title = rules.sanitizeText(payload.title, 40);
        if (!title) return { data: null, error: "INVALID_PAYLOAD" };
        var skillId = payload.skillId || "";
        if (skillId && !findById(state.skills, skillId)) return { data: null, error: "INVALID_PREREQ" };
        state.plans.push({
          id: uid("pl"),
          skillId,
          title,
          date: payload.date || todayStr(),
          done: false,
          updatedAt: rules.isoNow(),
          deletedAt: ""
        });
        pushEvent(state, skillId, "plan", "\u5236\u5B9A\u8BA1\u5212\uFF1A" + title);
        var r = writeState(state);
        return r.error ? r : { data: decorateState(state), error: null };
      }
      function togglePlan(planId) {
        var state = ensureState();
        var p = findById(state.plans, planId);
        if (!p) return { data: null, error: "NOT_FOUND_OR_FORBIDDEN" };
        p.done = !p.done;
        p.updatedAt = rules.isoNow();
        if (p.done) pushEvent(state, p.skillId, "plan", "\u5B8C\u6210\u8BA1\u5212\uFF1A" + p.title);
        var r = writeState(state);
        return r.error ? r : { data: decorateState(state), error: null };
      }
      function delayPlan(planId, days) {
        var state = ensureState();
        var p = findById(state.plans, planId);
        if (!p) return { data: null, error: "NOT_FOUND_OR_FORBIDDEN" };
        var n = typeof days === "number" && isFinite(days) && days > 0 ? Math.round(days) : 1;
        var today = todayStr();
        var from = typeof p.date === "string" && p.date > today ? p.date : today;
        p.date = addDays(from, n);
        p.done = false;
        p.updatedAt = rules.isoNow();
        pushEvent(state, p.skillId, "plan", "\u987A\u5EF6\u8BA1\u5212\uFF1A" + p.title + "\uFF08\u5230 " + p.date + "\uFF09");
        var r = writeState(state);
        return r.error ? r : { data: decorateState(state), error: null };
      }
      function updatePlan(planId, payload) {
        var state = ensureState();
        var p = findById(state.plans, planId);
        if (!p) return { data: null, error: "NOT_FOUND_OR_FORBIDDEN" };
        if (!payload || typeof payload !== "object") return { data: null, error: "INVALID_PAYLOAD" };
        if (payload.title !== void 0) {
          var title = rules.sanitizeText(payload.title, 40);
          if (!title) return { data: null, error: "INVALID_PAYLOAD" };
          p.title = title;
        }
        if (payload.skillId !== void 0) {
          var skillId = payload.skillId || "";
          if (skillId && !findById(state.skills, skillId)) return { data: null, error: "INVALID_PREREQ" };
          p.skillId = skillId;
        }
        if (payload.date !== void 0) {
          var date = rules.sanitizeText(payload.date, 10);
          if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { data: null, error: "INVALID_PAYLOAD" };
          p.date = date;
        }
        p.updatedAt = rules.isoNow();
        var r = writeState(state);
        return r.error ? r : { data: decorateState(state), error: null };
      }
      function removePlan(planId) {
        var state = ensureState();
        var p = findById(state.plans, planId);
        if (!p) return { data: null, error: "NOT_FOUND_OR_FORBIDDEN" };
        rules.softDelete(p, rules.isoNow());
        var r = writeState(state);
        return r.error ? r : { data: decorateState(state), error: null };
      }
      var BACKUP_FORMAT = "skill-atlas-backup";
      function exportData() {
        var state = ensureState();
        var payload = {
          format: BACKUP_FORMAT,
          exportedAt: rules.isoNow(),
          schemaVersion: state.schemaVersion || SCHEMA_VERSION,
          data: state
        };
        return { data: JSON.stringify(payload, null, 2), error: null };
      }
      function recordExport() {
        var state = ensureState();
        state.exportCount = (typeof state.exportCount === "number" && isFinite(state.exportCount) ? state.exportCount : 0) + 1;
        var r = writeState(state);
        return r.error ? r : { data: state.exportCount, error: null };
      }
      function previewImport(jsonStr) {
        var parsed;
        try {
          parsed = JSON.parse(jsonStr);
        } catch (e) {
          return { data: null, error: "INVALID_JSON" };
        }
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return { data: null, error: "INVALID_FORMAT" };
        var stateObj = parsed;
        var exportedAt = "";
        var isWrapped = false;
        if (parsed.format === BACKUP_FORMAT || parsed.data && typeof parsed.data === "object" && !Array.isArray(parsed.data)) {
          if (!parsed.data || typeof parsed.data !== "object" || Array.isArray(parsed.data) || !Array.isArray(parsed.data.skills)) {
            return { data: null, error: "INVALID_FORMAT" };
          }
          stateObj = parsed.data;
          isWrapped = true;
          exportedAt = typeof parsed.exportedAt === "string" ? parsed.exportedAt : "";
        } else if (!Array.isArray(parsed.skills)) {
          return { data: null, error: "INVALID_FORMAT" };
        }
        var migrated = rules.migrateState(stateObj);
        var st = migrated.state;
        var backup = {
          skills: rules.aliveList(st.skills).length,
          checkins: rules.aliveList(st.checkins).length,
          plans: rules.aliveList(st.plans).length
        };
        var cur = ensureState();
        var current = {
          skills: rules.aliveList(cur.skills).length,
          checkins: rules.aliveList(cur.checkins).length,
          plans: rules.aliveList(cur.plans).length
        };
        return {
          data: {
            exportedAt,
            exportedDate: exportedAt.length >= 10 ? exportedAt.slice(0, 10) : "",
            isWrapped,
            backup,
            current,
            willOverwrite: current.skills > 0 || current.checkins > 0 || current.plans > 0
          },
          error: null
        };
      }
      function importData(jsonStr) {
        var parsed;
        try {
          parsed = JSON.parse(jsonStr);
        } catch (e) {
          return { data: null, error: "INVALID_JSON" };
        }
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return { data: null, error: "INVALID_FORMAT" };
        var stateObj = parsed;
        if (parsed.format === BACKUP_FORMAT || parsed.data && typeof parsed.data === "object" && !Array.isArray(parsed.data)) {
          if (!parsed.data || typeof parsed.data !== "object" || Array.isArray(parsed.data) || !Array.isArray(parsed.data.skills)) {
            return { data: null, error: "INVALID_FORMAT" };
          }
          stateObj = parsed.data;
        } else if (!Array.isArray(parsed.skills)) {
          return { data: null, error: "INVALID_FORMAT" };
        }
        var migrated = rules.migrateState(stateObj);
        var prev = ensureState() || {};
        var curRev = typeof prev.rev === "number" && isFinite(prev.rev) && prev.rev >= 0 ? Math.floor(prev.rev) : 0;
        var inRev = typeof migrated.state.rev === "number" && isFinite(migrated.state.rev) && migrated.state.rev >= 0 ? Math.floor(migrated.state.rev) : 0;
        migrated.state.rev = Math.max(curRev, inRev);
        if (typeof prev.deviceId === "string" && prev.deviceId) migrated.state.deviceId = prev.deviceId;
        var r = writeState(migrated.state);
        return r.error ? r : { data: decorateState(migrated.state), error: null };
      }
      function resetToSeed() {
        var state = buildSeed();
        var prev = ensureState() || {};
        state.theme = require_theme().normalize(prev.theme);
        state.onboarded = prev.onboarded !== false;
        state.exportCount = typeof prev.exportCount === "number" && prev.exportCount > 0 ? prev.exportCount : 0;
        state.deviceId = typeof prev.deviceId === "string" && prev.deviceId ? prev.deviceId : rules.genDeviceId();
        state.rev = typeof prev.rev === "number" && isFinite(prev.rev) && prev.rev >= 0 ? Math.floor(prev.rev) : 0;
        var r = writeState(state);
        return r.error ? r : { data: decorateState(state), error: null };
      }
      function clearAll() {
        var prev = ensureState() || {};
        var state = {
          schemaVersion: SCHEMA_VERSION,
          profile: { name: "\u5B66\u4E60\u8005", title: "\u6301\u7EED\u7CBE\u8FDB\uFF0C\u6BCF\u5929\u8FDB\u6B65\u4E00\u70B9\u70B9" },
          skills: [],
          events: [],
          checkins: [],
          plans: [],
          createdAt: todayStr(),
          // 清空是清内容，不是清偏好：主题留着，否则用户会以为"清空把我设置也搞没了"
          theme: require_theme().normalize(prev.theme),
          // 清空也不是第一次打开：用户已经知道这个产品怎么用了
          onboarded: prev.onboarded !== false,
          // 导出次数同样是行为记录，不随内容清空——否则 M3 指标会被一次误清归零
          exportCount: typeof prev.exportCount === "number" && prev.exportCount > 0 ? prev.exportCount : 0,
          // FR-22 R5（已拍板）：清空不清 deviceId，rev 不清零；clearAll 按一次成功写入计（writeState 里 +1）
          deviceId: typeof prev.deviceId === "string" && prev.deviceId ? prev.deviceId : rules.genDeviceId(),
          rev: typeof prev.rev === "number" && isFinite(prev.rev) && prev.rev >= 0 ? Math.floor(prev.rev) : 0
        };
        var r = writeState(state);
        return r.error ? r : { data: decorateState(state), error: null };
      }
      function getBadgeEvidence(skillId) {
        var state = ensureState();
        var skill = findById(state.skills, skillId);
        if (!skill) return { data: null, error: "NOT_FOUND" };
        var history2 = Array.isArray(skill.badgeHistory) ? skill.badgeHistory : [];
        if (skill.status === "done" && skill.badge) {
          return { data: skill.badge, index: history2.length, total: history2.length, error: null };
        }
        if (history2.length) {
          return { data: history2[history2.length - 1], index: history2.length, total: history2.length, error: null };
        }
        return { data: null, error: "NO_EVIDENCE" };
      }
      function getBadgeHistory(skillId) {
        var state = ensureState();
        var skill = findById(state.skills, skillId);
        if (!skill) return { data: [], error: "NOT_FOUND" };
        var history2 = Array.isArray(skill.badgeHistory) ? skill.badgeHistory.slice() : [];
        history2.reverse();
        return { data: history2, error: null };
      }
      function isOnboarded() {
        var state = ensureState();
        return state.onboarded !== false;
      }
      function setOnboarded(v) {
        var state = ensureState();
        state.onboarded = v !== false;
        var r = writeState(state);
        return r.error ? r : { data: state.onboarded, error: null };
      }
      function setQuestSkipped(v) {
        var state = ensureState();
        if (!state.profile || typeof state.profile !== "object") state.profile = {};
        state.profile.questSkipped = v !== false;
        var r = writeState(state);
        return r.error ? r : { data: state.profile.questSkipped, error: null };
      }
      function addTrial(payload) {
        var state = ensureState();
        var p = payload && typeof payload === "object" ? payload : {};
        var commonId = rules.sanitizeText(p.commonId || "", 40);
        if (!commonId || !commonSkillById(commonId)) return { data: null, error: "INVALID_PAYLOAD" };
        var date = typeof p.date === "string" && p.date ? p.date : todayStr();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date > todayStr()) return { data: null, error: "INVALID_PAYLOAD" };
        var duration = typeof p.duration === "number" && isFinite(p.duration) && p.duration >= 0 ? Math.round(p.duration) : 0;
        if (!Array.isArray(state.trials)) state.trials = [];
        var trial = {
          id: uid("tr"),
          commonId,
          date,
          content: rules.sanitizeText(p.content || "", 80),
          duration,
          createdAt: rules.isoNow(),
          deletedAt: ""
        };
        state.trials.push(trial);
        var r = writeState(state);
        return r.error ? r : { data: trial, error: null };
      }
      function getTrials() {
        var state = ensureState();
        return { data: rules.aliveList(state.trials), error: null };
      }
      function convertTrial(trialId, skillId) {
        var state = ensureState();
        var trial = findById(state.trials || [], trialId);
        if (!trial) return { data: null, error: "NOT_FOUND" };
        var r = checkin(skillId, { content: trial.content, duration: trial.duration, date: trial.date });
        if (r.error) return r;
        state = ensureState();
        var t = findById(state.trials || [], trialId);
        if (t) t.deletedAt = rules.isoNow();
        var w = writeState(state);
        return w.error ? w : { data: decorateState(state), error: null };
      }
      function buildGrowthCard() {
        var state = ensureState();
        var stats = computeStats(state);
        var skills = rules.aliveList(state.skills);
        var lit = [];
        for (var i = 0; i < skills.length; i++) if (skills[i].status === "done") lit.push(skills[i].name);
        var lines = [
          "\u3010\u6280\u80FD\u56FE\u8C31 \xB7 \u6210\u957F\u5361\u7247\u3011",
          "\u5DF2\u70B9\u4EAE " + stats.doneSkills + "/" + stats.totalSkills + " \u9879\u6280\u80FD",
          "\u7D2F\u8BA1\u7EC3\u4E60 " + stats.totalCheckins + " \u6B21 \xB7 \u8FDE\u7EED " + stats.streak + " \u5929",
          "\u70B9\u4EAE\uFF1A" + (lit.length ? lit.join("\u3001") : "\u8FD8\u6CA1\u6709\u70B9\u4EAE\u7684\u6280\u80FD")
        ];
        return { data: lines.join("\n"), error: null };
      }
      function buildRecipe(skillId) {
        var state = ensureState();
        var skill = findById(state.skills, skillId);
        if (!skill) return { data: null, error: "NOT_FOUND" };
        var dom = findDomain(skill.domain);
        var lines = ["\u3010\u6280\u80FD\u914D\u65B9\u3011" + skill.name, "\u9886\u57DF\uFF1A" + (dom ? dom.name : "\u5176\u4ED6") + " \xB7 " + (skill.levelGoal || "\u5165\u95E8")];
        if (skill.goal) lines.push("\u76EE\u6807\uFF1A" + skill.goal);
        var gs = rules.aliveList(skill.goals);
        for (var i = 0; i < gs.length; i++) lines.push(i + 1 + ". " + gs[i].text);
        if (skill.prereqIds && skill.prereqIds.length) {
          var pre = [];
          for (var j = 0; j < skill.prereqIds.length; j++) {
            var p = findById(state.skills, skill.prereqIds[j]);
            if (p) pre.push(p.name);
          }
          if (pre.length) lines.push("\u524D\u7F6E\uFF1A" + pre.join("\u3001"));
        }
        return { data: lines.join("\n"), error: null };
      }
      function getStorageInfo() {
        var state = ensureState();
        return { data: rules.measureStorage(state), error: null };
      }
      module.exports = {
        STORAGE_KEY,
        DOMAINS,
        GROUPS,
        COMMON_SKILLS,
        commonSkillById,
        LEVELS,
        ACHIEVEMENTS,
        CONCEPTS: concepts.CONCEPTS,
        ACH_CATEGORIES: concepts.ACH_CATEGORIES,
        init,
        getState,
        SCHEMA_VERSION,
        getBadgeEvidence,
        getBadgeHistory,
        getStorageInfo,
        updateProfile,
        addSkill,
        updateSkill,
        removeSkill,
        restoreSkill,
        listDeletedSkills,
        toggleGoal,
        completeSkill,
        reopenSkill,
        checkin,
        updateCheckin,
        removeCheckin,
        addPlan,
        togglePlan,
        delayPlan,
        updatePlan,
        removePlan,
        exportData,
        recordExport,
        previewImport,
        importData,
        resetToSeed,
        clearAll,
        setTheme,
        hasMirror,
        isOnboarded,
        setOnboarded,
        setQuestSkipped,
        addTrial,
        getTrials,
        convertTrial,
        buildGrowthCard,
        buildRecipe,
        todayStr,
        formatDate,
        addDays
      };
    }
  });

  // apps/miniprogram/utils/atlas-view.js
  var require_atlas_view = __commonJS({
    "apps/miniprogram/utils/atlas-view.js"(exports, module) {
      var NAME_LIMIT = 24;
      var STATUS_MAP = {
        done: { label: "\u5DF2\u70B9\u4EAE", icon: "", kind: "done" },
        active: { label: "\u5B66\u4E60\u4E2D", icon: "", kind: "active" },
        locked: { label: "\u672A\u89E3\u9501", icon: "", kind: "locked" }
      };
      function statusPresentation(viewStatus) {
        return STATUS_MAP[viewStatus] || STATUS_MAP.active;
      }
      function guardText(node) {
        var status = node.viewStatus;
        if (status === "done") {
          return node.completedAt ? "\u5DF2\u4E8E " + node.completedAt + " \u70B9\u4EAE" : "\u5DF2\u70B9\u4EAE";
        }
        if (status === "locked") {
          var names = node.prereqNames || [];
          if (!names.length) return "\u7B49\u5F85\u524D\u7F6E\u6761\u4EF6";
          return "\u9700\u5148\u5B8C\u6210\uFF1A" + names.join("\u3001");
        }
        var done = node.goalDone || 0;
        var total = node.goalTotal || 0;
        return total ? done + "/" + total + " \u76EE\u6807\u8FDB\u884C\u4E2D" : "\u53EF\u5F00\u59CB\u5B66\u4E60";
      }
      function safeArray(v) {
        return Array.isArray(v) ? v : [];
      }
      var MOTIF_BY_ICON = {
        "\u{1F3F8}": "badminton",
        "\u{1F3D3}": "pingpong",
        "\u{1F3BE}": "tennis",
        "\u{1F372}": "pot",
        "\u{1F373}": "pot",
        "\u{1F958}": "pot",
        "\u{1F52A}": "cleaver",
        "\u{1F374}": "cleaver",
        "\u{1F3A8}": "brush",
        "\u{1F58C}\uFE0F": "brush",
        "\u270F\uFE0F": "brush",
        "\u{1F3AD}": "brush",
        "\u{1F3C3}": "shoe",
        "\u{1F45F}": "shoe",
        "\u{1F4D6}": "book",
        "\u{1F4DA}": "book",
        "\u{1F30D}": "book",
        "\u{1F4A1}": "steps",
        "\u{1F3A4}": "steps",
        "\u{1F7E8}": "brace",
        "\u{1F7E2}": "brace",
        "\u269B\uFE0F": "brace",
        "\u{1F4BB}": "brace",
        "\u{1F3D7}\uFE0F": "brace",
        "\u2699\uFE0F": "brace",
        "\u{1F333}": "brace"
      };
      var MOTIF_KEYWORDS = [
        { re: /羽毛球|高远球|挑球|杀球|步法/, motif: "badminton" },
        { re: /乒乓|搓球|推挡|弧圈/, motif: "pingpong" },
        { re: /网球|发球上旋|截击/, motif: "tennis" },
        { re: /汤|煲|炖|煮|粥|锅/, motif: "pot" },
        { re: /切丝|刀工|切菜|刀法|片鱼/, motif: "cleaver" },
        { re: /素描|画画|水彩|油画|书法|绘画/, motif: "brush" },
        { re: /跑步|跑鞋|马拉松|越野|晨跑/, motif: "shoe" },
        { re: /英语|阅读|读书|语言|单词|翻译/, motif: "book" },
        { re: /演讲|沟通|表达|谈判|会议|汇报/, motif: "steps" }
      ];
      var MOTIF_BY_DOMAIN = {
        frontend: "brace",
        backend: "brace",
        design: "brush",
        language: "book",
        softskill: "steps",
        life: "pot",
        sports: "shoe",
        art: "brush",
        other: "generic"
      };
      function motifOf(skill) {
        if (!skill || typeof skill !== "object") return "generic";
        var name = typeof skill.name === "string" ? skill.name : "";
        for (var i = 0; i < MOTIF_KEYWORDS.length; i++) {
          if (MOTIF_KEYWORDS[i].re.test(name)) return MOTIF_KEYWORDS[i].motif;
        }
        var domain = typeof skill.domain === "string" ? skill.domain : "";
        var byDomain = MOTIF_BY_DOMAIN[domain];
        if (byDomain && byDomain !== "generic") return byDomain;
        var icon = typeof skill.icon === "string" ? skill.icon : "";
        if (MOTIF_BY_ICON[icon]) return MOTIF_BY_ICON[icon];
        return "generic";
      }
      function motifPath(motif) {
        var m = typeof motif === "string" && motif ? motif : "generic";
        return "/assets/motifs/" + m + ".png";
      }
      var TRACE_DAYS = 49;
      function shiftDate(dateStr, delta) {
        var parts = String(dateStr || "").split("-");
        if (parts.length !== 3) return "";
        var y = parseInt(parts[0], 10), m = parseInt(parts[1], 10), d = parseInt(parts[2], 10);
        if (!y || !m || !d) return "";
        var dt = new Date(y, m - 1, d);
        dt.setDate(dt.getDate() + delta);
        var mm = dt.getMonth() + 1, dd = dt.getDate();
        return dt.getFullYear() + "-" + (mm < 10 ? "0" + mm : mm) + "-" + (dd < 10 ? "0" + dd : dd);
      }
      function trace49(dateList, today) {
        var list = safeArray(dateList);
        var end = typeof today === "string" && today ? today : "";
        if (!end) {
          var now = /* @__PURE__ */ new Date();
          var mm = now.getMonth() + 1, dd = now.getDate();
          end = now.getFullYear() + "-" + (mm < 10 ? "0" + mm : mm) + "-" + (dd < 10 ? "0" + dd : dd);
        }
        var marked = {};
        for (var i = 0; i < list.length; i++) {
          if (typeof list[i] === "string") marked[list[i]] = 1;
        }
        var out = [];
        for (var k = TRACE_DAYS - 1; k >= 0; k--) {
          var d = shiftDate(end, -k);
          out.push({ date: d, on: !!marked[d] });
        }
        return out;
      }
      var ANNO_LIMIT = 3;
      var ANNO_TEXT_LIMIT = 12;
      function shorten(text, limit) {
        var s = typeof text === "string" ? text.trim() : "";
        if (!s) return "";
        if (limit === 0) return s;
        var cap = typeof limit === "number" && limit > 0 ? limit : ANNO_TEXT_LIMIT;
        return s.length > cap ? s.slice(0, cap - 1) + "\u2026" : s;
      }
      function annotationsOf(skill, limit) {
        if (!skill || typeof skill !== "object") {
          return [{ label: "\u5F85\u5B9A\u4E49", text: "\u8FD8\u6CA1\u6709\u53EF\u6807\u6CE8\u7684\u53C2\u6570" }];
        }
        var goals = safeArray(skill.goals);
        var out = [];
        for (var i = 0; i < goals.length && out.length < ANNO_LIMIT; i++) {
          var g = goals[i];
          var raw = g && typeof g.text === "string" ? g.text : typeof g === "string" ? g : "";
          var t = shorten(raw, limit);
          if (!t) continue;
          out.push({ key: "a" + out.length, label: g && g.done ? "\u2713 \u5DF2\u8FBE\u6807" : "\u5F85\u8FBE\u6807", text: t });
        }
        if (out.length) return out;
        return [{
          key: "a0",
          label: "\u5F53\u524D\u72B6\u6001",
          text: shorten(safeArray([skill.guardText]).join("") || (skill.goal || "\u8FD8\u6CA1\u6709\u8BBE\u7F6E\u5B50\u76EE\u6807"), limit)
        }];
      }
      function withMotif(node) {
        var src = motifPath(node && node.motif);
        node.motifSrc = src;
        return node;
      }
      function truncateName(name) {
        var s = typeof name === "string" ? name : "";
        s = s.trim();
        if (!s) s = "\u672A\u547D\u540D\u6280\u80FD";
        return s.length > NAME_LIMIT ? s.slice(0, NAME_LIMIT - 1) + "\u2026" : s;
      }
      function deriveNodes(rawSkills) {
        var list = safeArray(rawSkills);
        var result = [];
        for (var i = 0; i < list.length; i++) {
          var s = list[i];
          if (!s || typeof s !== "object") {
            s = { id: "invalid_" + i, name: "", viewStatus: "active" };
          }
          var status = STATUS_MAP[s.viewStatus] ? s.viewStatus : "active";
          var prereqNames = safeArray(s.prereqNames).filter(function(n) {
            return typeof n === "string" && n;
          });
          var goals = safeArray(s.goals);
          var goalDone = typeof s.goalDone === "number" ? s.goalDone : 0;
          var goalTotal = typeof s.goalTotal === "number" ? s.goalTotal : goals.length;
          var node = {
            id: s.id || "invalid_" + i,
            name: truncateName(s.name),
            icon: s.icon || "\u2B50",
            domain: s.domain || "other",
            group: s.group || (s.domain === "frontend" || s.domain === "backend" ? "dev" : s.domain || "other"),
            domainName: s.domainName || "\u5176\u4ED6",
            domainColor: s.domainColor || "#7B7669",
            levelGoal: s.levelGoal || "\u5165\u95E8",
            goal: typeof s.goal === "string" ? s.goal : "",
            prereqIds: safeArray(s.prereqIds),
            prereqNames,
            prereqCount: prereqNames.length,
            goals,
            goalDone,
            goalTotal,
            goalProgress: typeof s.goalProgress === "number" ? s.goalProgress : 0,
            viewStatus: status,
            isDone: status === "done",
            isLocked: status === "locked",
            completedAt: typeof s.completedAt === "string" ? s.completedAt : s.status === "done" ? "\u5DF2\u5B8C\u6210" : "",
            // 常用技能库带入的别名与来源（新建时从常用库选过才有）：供搜索匹配、目录标记
            aliases: safeArray(s.aliases).filter(function(a) {
              return typeof a === "string" && a;
            }),
            commonId: typeof s.commonId === "string" ? s.commonId : "",
            presentation: statusPresentation(status)
          };
          node.guardText = guardText(node);
          node.motif = s.motif && typeof s.motif === "string" ? s.motif : motifOf(node);
          withMotif(node);
          node.annotations = annotationsOf(node);
          result.push(node);
        }
        return result;
      }
      function statusCounts(nodes) {
        var list = safeArray(nodes);
        var c = { all: list.length, active: 0, done: 0, locked: 0 };
        for (var i = 0; i < list.length; i++) {
          var k = list[i] && list[i].viewStatus;
          if (k === "active" || k === "done" || k === "locked") c[k]++;
        }
        return c;
      }
      function tabsWithCounts(tabs, counts) {
        var list = safeArray(tabs);
        var c = counts || {};
        var out = [];
        for (var i = 0; i < list.length; i++) {
          var t = list[i];
          out.push({ id: t.id, name: t.name, count: c[t.id] || 0 });
        }
        return out;
      }
      function filterNodes(nodes, domainId, statusId) {
        var list = safeArray(nodes);
        var d = domainId || "all";
        var st = statusId || "all";
        var out = [];
        for (var i = 0; i < list.length; i++) {
          var n = list[i];
          if (!n) continue;
          if (d !== "all" && n.domain !== d) continue;
          if (st !== "all" && n.viewStatus !== st) continue;
          out.push(n);
        }
        return out;
      }
      function searchNodes(nodes, keyword) {
        var list = safeArray(nodes);
        var q = typeof keyword === "string" ? keyword.trim().toLowerCase() : "";
        if (!q) return list.slice();
        var out = [];
        for (var i = 0; i < list.length; i++) {
          var n = list[i];
          if (!n) continue;
          var aliases = safeArray(n.aliases).join(" ");
          var hay = [n.name, n.goal, n.domainName, n.levelGoal, aliases].join(" ").toLowerCase();
          if (hay.indexOf(q) >= 0) out.push(n);
        }
        return out;
      }
      function frequentNodes(nodes, checkins) {
        var list = safeArray(nodes);
        var cks = safeArray(checkins);
        var count = {};
        for (var c = 0; c < cks.length; c++) {
          var sid = cks[c] && cks[c].skillId;
          if (typeof sid === "string" && sid) count[sid] = (count[sid] || 0) + 1;
        }
        var rows = [];
        for (var i = 0; i < list.length; i++) {
          var n = list[i];
          if (!n) continue;
          var k = count[n.id] || 0;
          if (k > 0) {
            var copy = {};
            for (var key in n) if (Object.prototype.hasOwnProperty.call(n, key)) copy[key] = n[key];
            copy.practiceCount = k;
            copy._order = i;
            rows.push(copy);
          }
        }
        rows.sort(function(a, b) {
          return b.practiceCount - a.practiceCount || a._order - b._order;
        });
        for (var j = 0; j < rows.length; j++) delete rows[j]._order;
        return rows;
      }
      function groupNodes(nodes, groups) {
        var list = safeArray(nodes);
        var gs = safeArray(groups);
        var out = [];
        for (var g = 0; g < gs.length; g++) {
          var grp = gs[g];
          var items = [];
          for (var i = 0; i < list.length; i++) {
            var n = list[i];
            if (n && n.group === grp.id) items.push(n);
          }
          if (items.length) out.push({ group: grp.id, name: grp.name, color: grp.color, items });
        }
        return out;
      }
      function domainDistribution(nodes, groups, checkins) {
        var list = safeArray(nodes);
        var gs = safeArray(groups);
        var cks = safeArray(checkins);
        var ckBySkill = {};
        for (var c = 0; c < cks.length; c++) {
          var sid = cks[c] && cks[c].skillId;
          if (typeof sid === "string" && sid) ckBySkill[sid] = (ckBySkill[sid] || 0) + 1;
        }
        var out = [];
        var totalSkills = 0, totalLit = 0, totalPractice = 0;
        for (var g = 0; g < gs.length; g++) {
          var grp = gs[g];
          var count = 0, lit = 0, practice = 0;
          for (var i = 0; i < list.length; i++) {
            var n = list[i];
            if (!n || n.group !== grp.id) continue;
            count++;
            if (n.isDone) lit++;
            practice += ckBySkill[n.id] || 0;
          }
          totalSkills += count;
          totalLit += lit;
          totalPractice += practice;
          out.push({
            group: grp.id,
            name: grp.name,
            color: grp.color,
            count,
            lit,
            practice,
            // 点亮占比用于画横条；0 项时不画（0/0 是 NaN）
            litPercent: count ? Math.round(lit / count * 100) : 0,
            empty: count === 0
          });
        }
        return {
          list: out,
          total: totalSkills,
          lit: totalLit,
          practice: totalPractice,
          // 有技能、且练过的领域数——「点亮领域」这个数只数已点亮的，这里数"有投入的"
          touchedGroups: out.filter(function(x) {
            return x.count > 0;
          }).length
        };
      }
      function practiceRows(checkins, skills, skillId) {
        var list = safeArray(checkins);
        var ss = safeArray(skills);
        var skillMap = {};
        var i;
        for (i = 0; i < ss.length; i++) if (ss[i] && ss[i].id) skillMap[ss[i].id] = ss[i];
        var want = typeof skillId === "string" ? skillId : "";
        var rows = [];
        for (i = 0; i < list.length; i++) {
          var ck = list[i];
          if (!ck || typeof ck !== "object") continue;
          if (want && ck.skillId !== want) continue;
          var sk = skillMap[ck.skillId] || null;
          var goalText = "";
          if (sk) {
            var gs = safeArray(sk.goals);
            for (var g = 0; g < gs.length; g++) {
              if (gs[g] && gs[g].id === ck.goalId) {
                goalText = gs[g].text || "";
                break;
              }
            }
          }
          rows.push({
            id: ck.id || "ck_" + i,
            skillId: ck.skillId || "",
            skillName: sk ? sk.name || "" : "\u5DF2\u5220\u9664\u7684\u6280\u80FD",
            domainColor: sk ? sk.domainColor || "#7B7669" : "#7B7669",
            motifSrc: motifPath(sk && sk.motif ? sk.motif : "generic"),
            date: typeof ck.date === "string" ? ck.date : "",
            content: typeof ck.content === "string" ? ck.content : "",
            note: typeof ck.note === "string" ? ck.note : "",
            duration: typeof ck.duration === "number" && ck.duration > 0 ? Math.round(ck.duration) : 0,
            goalText,
            // 孤儿关联：goalId 指向已不存在的子目标。编辑技能时会清理，
            // 但旧数据可能还没走那次编辑，这里兜底显示成"目标已删除"比留空白诚实。
            orphanGoal: !!ck.goalId && !goalText && !!sk
          });
        }
        rows.sort(function(a, b) {
          if (a.date === b.date) return 0;
          return a.date > b.date ? -1 : 1;
        });
        return rows;
      }
      function groupPractice(rows, today) {
        var list = safeArray(rows);
        var map = {}, order = [];
        var i;
        for (i = 0; i < list.length; i++) {
          var d = list[i] && list[i].date;
          if (typeof d !== "string") continue;
          if (!map[d]) {
            map[d] = [];
            order.push(d);
          }
          map[d].push(list[i]);
        }
        var out = [];
        for (i = 0; i < order.length; i++) {
          var date = order[i];
          var label = date;
          if (today) {
            if (date === today) label = "\u4ECA\u5929";
            else if (date === shiftDate(today, -1)) label = "\u6628\u5929";
            else {
              var p = date.split("-");
              if (p.length === 3) label = parseInt(p[1], 10) + "\u6708" + parseInt(p[2], 10) + "\u65E5";
            }
          }
          var items = map[date].slice().reverse();
          var mins = 0;
          for (var j = 0; j < items.length; j++) mins += items[j].duration || 0;
          out.push({ date, label, count: items.length, minutes: mins, items });
        }
        return out;
      }
      function practiceSummary(rows) {
        var list = safeArray(rows);
        var days = {}, skills = {}, minutes = 0, last = "";
        var hasGoal = 0, hasNote = 0;
        for (var i = 0; i < list.length; i++) {
          var r = list[i];
          if (!r) continue;
          if (r.date) {
            days[r.date] = 1;
            if (r.date > last) last = r.date;
          }
          if (r.skillId) skills[r.skillId] = 1;
          minutes += r.duration || 0;
          if (r.goalText) hasGoal++;
          if (r.note) hasNote++;
        }
        return {
          count: list.length,
          days: Object.keys(days).length,
          skills: Object.keys(skills).length,
          minutes,
          lastDate: last,
          withGoal: hasGoal,
          withNote: hasNote
        };
      }
      var IDLE_DAYS = 3;
      function daysSince(dateStr, today) {
        var a = String(dateStr || "").split("-");
        var b = String(today || "").split("-");
        if (a.length !== 3 || b.length !== 3) return -1;
        var da = new Date(+a[0], +a[1] - 1, +a[2]);
        var db = new Date(+b[0], +b[1] - 1, +b[2]);
        if (isNaN(da.getTime()) || isNaN(db.getTime())) return -1;
        return Math.round((db - da) / 864e5);
      }
      function welcomeBack(nodes, today) {
        var list = safeArray(nodes);
        var end = today;
        if (!end) {
          var now = /* @__PURE__ */ new Date();
          end = now.getFullYear() + "-" + pad2(now.getMonth() + 1) + "-" + pad2(now.getDate());
        }
        var best = null, bestIdle = -1;
        for (var i = 0; i < list.length; i++) {
          var n = list[i];
          if (!n || n.isDone || n.isLocked) continue;
          if (!n.traceCount) continue;
          var last = lastTraceDate(n.trace);
          if (!last) continue;
          var idle = daysSince(last, end);
          if (idle < IDLE_DAYS || idle > 90) continue;
          if (idle > bestIdle) {
            bestIdle = idle;
            best = n;
          }
        }
        if (!best) return null;
        return {
          node: best,
          idleDays: bestIdle,
          lastDate: lastTraceDate(best.trace),
          text: bestIdle + " \u5929\u6CA1\u7EC3\u4E86\uFF0C\u4ECE" + shorten(best.name, 8) + "\u63A5\u7740\u6765"
        };
      }
      function pad2(n) {
        return n < 10 ? "0" + n : "" + n;
      }
      function lastTraceDate(trace) {
        var list = safeArray(trace);
        var last = "";
        for (var i = 0; i < list.length; i++) {
          if (list[i] && list[i].on && list[i].date > last) last = list[i].date;
        }
        return last;
      }
      function nextUnlock(nodes) {
        var list = safeArray(nodes);
        var best = null;
        for (var i = 0; i < list.length; i++) {
          var n = list[i];
          if (!n || !n.isLocked) continue;
          var missing = safeArray(n.prereqNames);
          if (!best || missing.length < best.missing.length) {
            best = { node: n, missing };
          }
        }
        if (!best) return null;
        return {
          node: best.node,
          missing: best.missing,
          gap: best.missing.length,
          text: best.missing.length ? "\u8FD8\u5DEE " + best.missing.length + " \u9879\u524D\u7F6E\uFF1A" + best.missing.join("\u3001") : "\u524D\u7F6E\u5DF2\u6EE1\u8DB3\uFF0C\u53EF\u4EE5\u70B9\u4EAE\u4E86"
        };
      }
      var CJK_RE = /[\u4e00-\u9fa5]/;
      function glyphOf(name) {
        var s = typeof name === "string" ? name.trim() : "";
        if (!s) return "\xB7";
        var first = s.charAt(0);
        if (CJK_RE.test(first)) return first;
        var m = s.match(/[A-Za-z0-9]/);
        return m ? m[0].toUpperCase() : first;
      }
      function sealGlyphs(items) {
        var list = safeArray(items);
        var firsts = [], seen = {}, dup = {};
        var i;
        for (i = 0; i < list.length; i++) {
          var g = glyphOf(list[i] && list[i].name);
          firsts.push(g);
          if (seen[g]) dup[g] = 1;
          else seen[g] = 1;
        }
        var out = [];
        for (i = 0; i < list.length; i++) {
          var name = list[i] && typeof list[i].name === "string" ? list[i].name.trim() : "";
          var g1 = firsts[i];
          if (!dup[g1] || name.length < 2) {
            out.push(g1);
            continue;
          }
          out.push(name.slice(0, 2));
        }
        return out;
      }
      function headStat(stats, nodes, checkins) {
        var s = stats || {};
        var lit = 0;
        var list = safeArray(nodes);
        for (var i = 0; i < list.length; i++) if (list[i] && list[i].isDone) lit++;
        var daySet = {}, days = 0;
        var cks = safeArray(checkins);
        for (var j = 0; j < cks.length; j++) {
          var d = cks[j] && cks[j].date;
          if (typeof d === "string" && d && !daySet[d]) {
            daySet[d] = 1;
            days++;
          }
        }
        return {
          lit,
          total: list.length,
          days,
          text: lit + " / " + list.length + " \u9879\u5DF2\u70B9\u4EAE",
          subText: days ? "\u7D2F\u8BA1\u7EC3\u4E60 " + days + " \u5929" : s.totalCheckins ? "" : "\u8FD8\u6CA1\u6709\u7EC3\u4E60\u8BB0\u5F55"
        };
      }
      module.exports = {
        NAME_LIMIT,
        TRACE_DAYS,
        STATUS_MAP,
        IDLE_DAYS,
        statusPresentation,
        guardText,
        glyphOf,
        sealGlyphs,
        deriveNodes,
        statusCounts,
        tabsWithCounts,
        filterNodes,
        searchNodes,
        frequentNodes,
        groupNodes,
        domainDistribution,
        practiceRows,
        groupPractice,
        practiceSummary,
        motifOf,
        motifPath,
        trace49,
        annotationsOf,
        shiftDate,
        daysSince,
        welcomeBack,
        nextUnlock,
        headStat,
        lastTraceDate
      };
    }
  });

  // apps/miniprogram/utils/theme-apply.js
  var require_theme_apply = __commonJS({
    "apps/miniprogram/utils/theme-apply.js"(exports, module) {
      var store = require_store();
      var theme = require_theme();
      var TABS = [
        { pagePath: "pages/index/index", icon: "atlas" },
        { pagePath: "pages/plan/plan", icon: "plan" },
        { pagePath: "pages/badges/badges", icon: "badges" },
        { pagePath: "pages/timeline/timeline", icon: "timeline" },
        { pagePath: "pages/profile/profile", icon: "profile" }
      ];
      var lastApplied = null;
      function syncTabBar(id) {
        if (lastApplied === id) return;
        var t = theme.tabbarOf(id);
        try {
          wx.setTabBarStyle({ selectedColor: t.color, color: theme.NEUTRAL, backgroundColor: "#FCFAF5", borderStyle: "black" });
          for (var i = 0; i < TABS.length; i++) {
            wx.setTabBarItem({
              index: i,
              iconPath: "assets/tabbar/" + TABS[i].icon + ".png",
              selectedIconPath: "assets/tabbar/" + TABS[i].icon + "-active" + t.suffix + ".png"
            });
          }
          lastApplied = id;
        } catch (e) {
        }
      }
      function applyTo(page) {
        var state = store.getState();
        var id = theme.normalize(state && state.data ? state.data.theme : "");
        if (page && page.setData) page.setData({ themeClass: theme.themeClass(id) });
        syncTabBar(id);
        return id;
      }
      function switchTo(id) {
        var res = store.setTheme(id);
        if (res.error) return { ok: false, error: res.error };
        var key = theme.normalize(id);
        lastApplied = null;
        syncTabBar(key);
        return { ok: true, theme: key };
      }
      function confirmColor() {
        var state = store.getState();
        var id = theme.normalize(state && state.data ? state.data.theme : "");
        return theme.accentOf(id);
      }
      module.exports = {
        applyTo,
        switchTo,
        syncTabBar,
        confirmColor,
        // 测试用：重置缓存，避免用例之间互相影响
        _reset: function() {
          lastApplied = null;
        }
      };
    }
  });

  // apps/miniprogram/pages/index/index.js
  var require_index = __commonJS({
    "apps/miniprogram/pages/index/index.js"() {
      var store = require_store();
      var view = require_atlas_view();
      var themeApply = require_theme_apply();
      var QUEST_STEPS = [
        { name: "\u6253\u5F00\u56FE\u8C31", hint: "\u770B\u6E05\u4ECA\u5929\u4ECE\u54EA\u5F00\u59CB" },
        { name: "\u5EFA\u7B2C\u4E00\u9879\u6280\u80FD", hint: "\u7ED9\u60F3\u5B66\u7684\u4E8B\u7ACB\u4E00\u4EFD\u6863\u6848" },
        { name: "\u52FE\u6389\u4E00\u6761\u5B50\u76EE\u6807", hint: "\u628A\u5927\u76EE\u6807\u62C6\u6210\u80FD\u505A\u5B8C\u7684\u4E00\u6B65" },
        { name: "\u8BB0\u4E0B\u4E00\u6B21\u7EC3\u4E60", hint: "\u7559\u4E0B\u4E00\u683C\u771F\u5B9E\u75D5\u8FF9" },
        { name: "\u8FDE\u7740\u7EC3\u4E24\u5929", hint: "\u8BA9\u75D5\u8FF9\u8FDE\u6210\u4E00\u5C0F\u6BB5" },
        { name: "\u6392\u4E00\u4E2A\u8BA1\u5212", hint: "\u7ED9\u4E0B\u4E00\u6B21\u7EC3\u4E60\u5B9A\u4E2A\u65F6\u95F4" },
        { name: "\u70B9\u4EAE\u7B2C\u4E00\u9879\u6280\u80FD", hint: "\u843D\u4E00\u679A\u5C5E\u4E8E\u4F60\u7684\u5370" }
      ];
      function buildQuest(d, stats) {
        var skills = d && d.skills || [];
        var done = [
          store.isOnboarded() || skills.length > 0,
          skills.length > 0,
          (stats && stats.doneGoals || 0) >= 1,
          (stats && stats.totalCheckins || 0) >= 1,
          (stats && stats.streak || 0) >= 2,
          (stats && stats.totalPlans || 0) >= 1,
          (stats && stats.doneSkills || 0) >= 1
        ];
        var count = 0;
        for (var i = 0; i < done.length; i++) if (done[i]) count++;
        var next = -1;
        for (var j = 0; j < done.length; j++) if (!done[j]) {
          next = j;
          break;
        }
        var cells = [];
        for (var k = 0; k < QUEST_STEPS.length; k++) cells.push({ on: done[k], name: QUEST_STEPS[k].name });
        return {
          count,
          total: QUEST_STEPS.length,
          cells,
          nextText: next >= 0 ? "\u4E0B\u4E00\u6B65\uFF1A" + QUEST_STEPS[next].name : "7 \u5929\u4EFB\u52A1\u5DF2\u5B8C\u6210",
          skipped: !!(d && d.profile && d.profile.questSkipped)
        };
      }
      function buildTodayOptions(nodes, welcome, nextStep, d) {
        var out = [];
        var seen = {};
        function push(item) {
          var key = (item.skillId || "") + "|" + (item.commonId || "") + "|" + item.title;
          if (seen[key]) return;
          seen[key] = 1;
          out.push(item);
        }
        function firstOpenGoal(node2) {
          var gs = node2 && node2.goals || [];
          for (var i2 = 0; i2 < gs.length; i2++) if (!gs[i2].done && !gs[i2].deletedAt) return gs[i2].text;
          return "";
        }
        if (welcome && welcome.node) {
          var w = welcome.node;
          push({
            title: firstOpenGoal(w) || "\u7EC3 5 \u5206\u949F\uFF1A" + w.name,
            reason: w.name + " \xB7 \u63A5\u4E0A\u6B21",
            skillId: w.id,
            commonId: ""
          });
        }
        if (nextStep && nextStep.node) {
          var n = nextStep.node;
          push({
            title: firstOpenGoal(n) || "\u590D\u4E60 " + n.name,
            reason: n.name + " \xB7 \u4E0B\u4E00\u6B65\u53EF\u89E3\u9501",
            skillId: n.id,
            commonId: ""
          });
        }
        for (var i = 0; i < nodes.length && out.length < 6; i++) {
          var node = nodes[i];
          if (node.isDone || node.isLocked) continue;
          var g = firstOpenGoal(node);
          if (g) push({ title: g, reason: node.name + " \xB7 \u672A\u5B8C\u6210\u5B50\u76EE\u6807", skillId: node.id, commonId: "" });
        }
        if (!nodes.length) {
          var commons = d && d.commonSkills || store.COMMON_SKILLS || [];
          for (var c = 0; c < commons.length && out.length < 3; c++) {
            var cs = commons[c];
            if (cs.id !== "c_home_cooking" && cs.id !== "c_react" && cs.id !== "c_excel") continue;
            push({
              title: cs.goals && cs.goals[0] || cs.goal,
              reason: cs.name + " \xB7 \u5185\u7F6E\u7CBE\u9009 \xB7 \u4E0D\u7528\u5148\u5EFA\u6863",
              skillId: "",
              commonId: cs.id
            });
          }
        }
        return out;
      }
      Page({
        data: {
          profile: {},
          stats: {},
          level: {},
          nextLevel: null,
          skills: [],
          filtered: [],
          domains: [],
          activeDomain: "all",
          activeStatus: "all",
          // FR-28：首页目录搜索（与目录页同一套 searchNodes 口径：名称/目标/领域/别名）
          keyword: "",
          focus: null,
          focusTrace: [],
          statusTabs: [
            { id: "all", name: "\u5168\u90E8" },
            { id: "active", name: "\u5B66\u4E60\u4E2D" },
            { id: "done", name: "\u5DF2\u70B9\u4EAE" },
            { id: "locked", name: "\u672A\u89E3\u9501" }
          ],
          statusCounts: { all: 0, active: 0, done: 0, locked: 0 },
          head: null,
          welcome: null,
          nextStep: null,
          nextAction: null,
          // V2.0：上手进度条与今日一练（纯派生，不改 schema）
          quest: null,
          todayOptions: [],
          todayIndex: 0,
          todayAction: null,
          // 首次引导：三步。只在新装（没有数据）时出现一次，看完写 onboarded=true。
          // 不做插图讲情怀——三步之后直接落到"建第一项技能"，所以最后一屏就是入口。
          showOnboard: false,
          onboardStep: 0,
          onboardSteps: [
            {
              kicker: "\u7B2C\u4E00\u6B65",
              title: "\u8FD9\u91CC\u662F\u4F60\u7684\u6280\u80FD\u6863\u6848",
              text: "\u4E0D\u662F\u5F85\u529E\u6E05\u5355\uFF0C\u4E5F\u4E0D\u662F\u6253\u5361\u6E38\u620F\u3002\u6BCF\u4E00\u9879\u6280\u80FD\u90FD\u662F\u4E00\u4EFD\u72EC\u7ACB\u6863\u6848\uFF1A\u6709\u76EE\u6807\u3001\u6709\u7EC3\u4E60\u3001\u6709\u75D5\u8FF9\uFF0C\u7EC3\u5230\u4F60\u81EA\u5DF1\u6EE1\u610F\u4E86\u624D\u843D\u5370\u3002",
              note: "\u4E00\u4E2A\u6280\u80FD\u914D\u4E00\u4EF6\u5668\u5177\u2014\u2014\u5668\u5177\u5C31\u662F\u8FD9\u4E2A\u6280\u80FD\u5728\u7EB8\u4E0A\u7684\u6837\u5B50\u3002"
            },
            {
              kicker: "\u7B2C\u4E8C\u6B65",
              title: "\u4E00\u6761\u6280\u80FD\u8FD9\u6837\u957F\u51FA\u6765",
              text: "\u5EFA\u6863\u6848 \u2192 \u62C6\u5B50\u76EE\u6807 \u2192 \u5B89\u6392\u8BA1\u5212 \u2192 \u8BB0\u4E0B\u6BCF\u6B21\u7EC3\u4E86\u4EC0\u4E48 \u2192 \u8FBE\u5230\u81EA\u5DF1\u7684\u6807\u51C6 \u2192 \u4E3B\u52A8\u786E\u8BA4\u70B9\u4EAE\uFF0C\u843D\u4E00\u679A\u5370\u3002",
              note: "\u4E2D\u65AD\u4E0D\u6E05\u96F6\uFF0C49 \u683C\u75D5\u8FF9\u53EA\u8BB0\u5F55\uFF0C\u4E0D\u8BC4\u5224\u3002"
            },
            {
              kicker: "\u7B2C\u4E09\u6B65",
              title: "\u6570\u636E\u53EA\u5728\u8FD9\u53F0\u624B\u673A\u4E0A",
              text: "\u4E0D\u6CE8\u518C\u3001\u4E0D\u4E0A\u4E91\u3001\u4E0D\u6392\u884C\u3002\u6362\u624B\u673A\u524D\u8BF7\u5148\u5728\u300C\u6211\u7684\u300D\u91CC\u5BFC\u51FA\u5907\u4EFD\u2014\u2014\u8FD9\u662F\u76EE\u524D\u552F\u4E00\u4F1A\u4E22\u6570\u636E\u7684\u573A\u666F\u3002",
              note: "\u51C6\u5907\u597D\u5C31\u5EFA\u7B2C\u4E00\u9879\u6280\u80FD\uFF0C\u5668\u5177\u548C\u75D5\u8FF9\u4F1A\u81EA\u5DF1\u957F\u51FA\u6765\u3002"
            }
          ],
          themeClass: "theme-ink"
        },
        // 弹层内部空手势的落点：必须是有名字的函数，catchtap="" 拦不住冒泡
        noop: function() {
        },
        onShow: function() {
          themeApply.applyTo(this);
          this.refresh();
          if (!store.isOnboarded() && !this._onboardShown) {
            this._onboardShown = true;
            this.setData({ showOnboard: true, onboardStep: 0 });
          }
        },
        onOnboardNext: function() {
          var next = this.data.onboardStep + 1;
          if (next >= this.data.onboardSteps.length) {
            this.finishOnboard();
            return;
          }
          this.setData({ onboardStep: next });
        },
        // 跳过只是关掉，不该顺手把你推进新建页——
        // 用户点「跳过」表达的是"别教我了"，不是"我要马上建技能"。
        onOnboardSkip: function() {
          this.finishOnboard(false);
        },
        // 看完三步 → 直接进「新建技能」，不留一个空首页让用户自己找按钮
        finishOnboard: function(goForm) {
          store.setOnboarded(true);
          this.setData({ showOnboard: false });
          if (goForm !== false) this.goForm();
        },
        // 最后一屏的主动作：记下已看，再去建技能
        onOnboardStart: function() {
          this.finishOnboard(true);
        },
        refresh: function() {
          var res = store.getState();
          var d = res.data;
          if (!d) {
            this.setData({ filtered: [], focus: null, statusCounts: { all: 0, active: 0, done: 0, locked: 0 } });
            return;
          }
          var nodes = view.deriveNodes(d.skills);
          var counts = view.statusCounts(nodes);
          var filtered = view.filterNodes(nodes, this.data.activeDomain, this.data.activeStatus);
          if (this.data.keyword) filtered = view.searchNodes(filtered, this.data.keyword);
          var bySkill = this.groupCheckins(d.checkins);
          var today = this.todayStr();
          for (var i = 0; i < nodes.length; i++) {
            var dates = bySkill[nodes[i].id] || [];
            nodes[i].trace = view.trace49(dates, today);
            nodes[i].traceCount = dates.length;
            nodes[i].rowMeta = nodes[i].domainName + " \xB7 " + nodes[i].levelGoal + (dates.length ? " \xB7 \u7EC3\u8FC7 " + dates.length + " \u6B21" : "");
          }
          var focus = this.pickFocus(nodes, filtered);
          var welcome = view.welcomeBack(nodes, today);
          var nextStep = view.nextUnlock(nodes);
          var todayOptions = buildTodayOptions(nodes, welcome, nextStep, d);
          var todayAction = todayOptions.length ? todayOptions[this.data.todayIndex % todayOptions.length] : null;
          this.setData({
            quest: buildQuest(d, d.stats || {}),
            todayOptions,
            todayAction,
            profile: d.profile || {},
            stats: d.stats || {},
            level: d.stats && d.stats.level || {},
            nextLevel: d.stats ? d.stats.nextLevel : null,
            skills: nodes,
            domains: d.domains || [],
            filtered,
            focus,
            focusTrace: focus ? focus.trace : [],
            // 主指标收敛成一个：「几项已点亮 / 共几项」+ 累计练习天数。
            // 原来 exp、等级、完成率、连续天数、徽章同时出现，用户不知道看哪个。
            head: view.headStat(d.stats || {}, nodes, d.checkins),
            // 断档之后要有台阶，否则诚实呈现断档就变成了纯粹的挫败。
            welcome,
            // 图谱类产品最大的浪费是"画了图却不指路"：给出最快能解锁的那一项。
            nextStep,
            // 一屏只留一个动作：接上次优先于下一步（断档的人更需要台阶），两者不并列。
            nextAction: this.pickAction(welcome, nextStep),
            statusTabs: view.tabsWithCounts(this.data.statusTabs, counts)
          });
        },
        // 只留一个动作。优先级：接上次 > 下一步。
        // 理由：已经断档的人，第一步是"回来"而不是"解锁新东西"；同时给两个入口等于让用户做选择。
        pickAction: function(welcome, nextStep) {
          if (welcome) {
            return { kind: "welcome", kicker: "\u63A5\u4E0A\u6B21", text: welcome.text, id: welcome.node.id };
          }
          if (nextStep) {
            return {
              kind: "next",
              kicker: "\u4E0B\u4E00\u6B65",
              text: nextStep.node.name + " \xB7 " + nextStep.text,
              id: nextStep.node.id
            };
          }
          return null;
        },
        // 打开就落在最值得看的那一项：先看最近一次打卡，同一天再比练习次数
        pickFocus: function(nodes, filtered) {
          if (!filtered || !filtered.length) return null;
          var best = null, bestDate = "", bestCount = -1;
          for (var i = 0; i < filtered.length; i++) {
            var dates = [];
            var trace = filtered[i].trace || [];
            for (var t = 0; t < trace.length; t++) if (trace[t].on) dates.push(trace[t].date);
            var last = dates.length ? dates[dates.length - 1] : "";
            var count = filtered[i].traceCount || 0;
            if (last > bestDate || last === bestDate && last && count > bestCount) {
              bestDate = last;
              bestCount = count;
              best = filtered[i];
            }
          }
          if (best) return this.decorateFocus(best, bestDate);
          for (var j = 0; j < filtered.length; j++) {
            if (!filtered[j].isDone) return this.decorateFocus(filtered[j], "");
          }
          return this.decorateFocus(filtered[0], "");
        },
        decorateFocus: function(node, lastDate) {
          var parts = [];
          if (node.traceCount) parts.push("\u7EC3\u4E86 " + node.traceCount + " \u6B21");
          if (lastDate) parts.push("\u4E0A\u6B21 " + lastDate.slice(5).replace("-", "/"));
          if (!node.isDone && node.goalTotal) {
            var left = node.goalTotal - node.goalDone;
            parts.push(left > 0 ? "\u8FD8\u5DEE " + left + " \u9879\u5B50\u76EE\u6807" : "\u5B50\u76EE\u6807\u5DF2\u5168\u90E8\u5B8C\u6210");
          }
          if (node.isLocked && node.prereqCount) parts.push("\u9700\u5148\u5B8C\u6210 " + node.prereqCount + " \u9879\u524D\u7F6E");
          var out = {};
          for (var k in node) {
            if (node.hasOwnProperty(k)) out[k] = node[k];
          }
          out.leadText = parts.length ? parts.join("\u3000\xB7\u3000") : "\u8FD8\u6CA1\u6709\u7EC3\u4E60\u8BB0\u5F55";
          out.traceDone = node.trace ? node.trace.filter(function(c) {
            return c.on;
          }).length : 0;
          return out;
        },
        groupCheckins: function(checkins) {
          var map = {};
          var list = Array.isArray(checkins) ? checkins : [];
          for (var i = 0; i < list.length; i++) {
            var c = list[i];
            if (!c || !c.skillId || typeof c.date !== "string") continue;
            if (!map[c.skillId]) map[c.skillId] = [];
            map[c.skillId].push(c.date);
          }
          return map;
        },
        todayStr: function() {
          var d = /* @__PURE__ */ new Date();
          var m = d.getMonth() + 1, dd = d.getDate();
          return d.getFullYear() + "-" + (m < 10 ? "0" + m : m) + "-" + (dd < 10 ? "0" + dd : dd);
        },
        onDomainTap: function(e) {
          this.setData({ activeDomain: e.currentTarget.dataset.id }, this.refresh);
        },
        // FR-28：目录搜索输入 / 清空
        onSearch: function(e) {
          this.setData({ keyword: e.detail && e.detail.value || "" }, this.refresh);
        },
        onClearSearch: function() {
          this.setData({ keyword: "" }, this.refresh);
        },
        // 筛选无结果时的出口：清掉领域/状态/关键词回到全量
        onResetFilter: function() {
          this.setData({ activeDomain: "all", activeStatus: "all", keyword: "" }, this.refresh);
        },
        onStatusTap: function(e) {
          this.setData({ activeStatus: e.currentTarget.dataset.id }, this.refresh);
        },
        goDetail: function(e) {
          wx.navigateTo({ url: "/pages/skill-detail/skill-detail?id=" + e.currentTarget.dataset.id });
        },
        goFocus: function() {
          if (!this.data.focus) return;
          wx.navigateTo({ url: "/pages/skill-detail/skill-detail?id=" + this.data.focus.id });
        },
        goForm: function() {
          wx.navigateTo({ url: "/pages/skill-form/skill-form" });
        },
        // 目录独立页：全技能检索 + 领域分组，5 个 tab 结构不变
        goCatalog: function() {
          wx.navigateTo({ url: "/pages/catalog/catalog" });
        },
        // 断档台阶 / 下一步：都进详情页，打卡与前置说明都在那里
        goNextAction: function() {
          var a = this.data.nextAction;
          if (!a || !a.id) return;
          wx.navigateTo({ url: "/pages/skill-detail/skill-detail?id=" + a.id });
        },
        // FR-32：收起上手进度条（不清零已完成步数）
        onQuestSkip: function() {
          store.setQuestSkipped(true);
          this.refresh();
        },
        // FR-30：「换一个」在确定性候选里轮转，不随机抖动
        onTodayShuffle: function() {
          if (!this.data.todayOptions.length) return;
          this.setData({ todayIndex: (this.data.todayIndex + 1) % this.data.todayOptions.length }, this.refresh);
        },
        // FR-30/31：「开始练」进首练行动卡；已有技能带上技能 id，无技能带常用库 id
        onTodayStart: function() {
          var a = this.data.todayAction;
          if (!a) return;
          var q = a.skillId ? "skill=" + a.skillId : a.commonId ? "common=" + a.commonId : "";
          wx.navigateTo({ url: "/pages/trial/trial" + (q ? "?" + q : "") });
        },
        // 空态可以直接载入示例：入口就在眼前，不用先去「我的」找
        onLoadSeed: function() {
          var self = this;
          wx.showModal({
            title: "\u8F7D\u5165\u793A\u4F8B",
            content: "\u4F1A\u7528 13 \u4E2A\u793A\u4F8B\u6280\u80FD\uFF08\u7FBD\u6BDB\u7403\u3001\u7172\u6C64\u3001\u8DD1\u6B65\u7B49\uFF09\u66FF\u6362\u5F53\u524D\u5185\u5BB9\u3002",
            confirmText: "\u8F7D\u5165",
            confirmColor: themeApply.confirmColor(),
            success: function(r) {
              if (!r.confirm) return;
              var res = store.resetToSeed();
              if (res.error) {
                wx.showToast({ title: "\u8F7D\u5165\u5931\u8D25", icon: "none" });
                return;
              }
              self.refresh();
              wx.showToast({ title: "\u5DF2\u8F7D\u5165\u793A\u4F8B", icon: "none" });
            }
          });
        },
        goBadges: function() {
          wx.switchTab({ url: "/pages/badges/badges" });
        }
      });
    }
  });

  // apps/web/.gen/ast/plan.json
  var require_plan = __commonJS({
    "apps/web/.gen/ast/plan.json"(exports, module) {
      module.exports = { t: "el", tag: "root", attrs: {}, children: [{ t: "el", tag: "view", attrs: { class: "{{themeClass}} page" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-head" }, children: [{ t: "el", tag: "text", attrs: { class: "sheet-kicker" }, children: [{ t: "txt", v: "\u53F0\u8D26" }], id: 5 }, { t: "el", tag: "text", attrs: { class: "sheet-tag" }, children: [{ t: "txt", v: "{{todayLabel}}" }], id: 6 }], id: 4 }, { t: "el", tag: "view", attrs: { class: "ledger-row" }, children: [{ t: "el", tag: "view", attrs: { class: "ledger-stat" }, children: [{ t: "el", tag: "text", attrs: { class: "ledger-num" }, children: [{ t: "txt", v: "{{todayPlans.length}}" }], id: 9 }, { t: "el", tag: "text", attrs: { class: "ledger-cap" }, children: [{ t: "txt", v: "\u5F85\u529E" }], id: 10 }], id: 8 }, { t: "el", tag: "view", attrs: { class: "ledger-stat" }, children: [{ t: "el", tag: "text", attrs: { class: "ledger-num" }, children: [{ t: "txt", v: "{{donePlans.length}}" }], id: 12 }, { t: "el", tag: "text", attrs: { class: "ledger-cap" }, children: [{ t: "txt", v: "\u5DF2\u5B8C\u6210" }], id: 13 }], id: 11 }, { t: "el", tag: "view", attrs: { class: "ledger-stat" }, children: [{ t: "el", tag: "text", attrs: { class: "ledger-num" }, children: [{ t: "txt", v: "{{weekCount}}" }], id: 15 }, { t: "el", tag: "text", attrs: { class: "ledger-cap" }, children: [{ t: "txt", v: "\u672C\u5468\u8BA1\u5212" }], id: 16 }], id: 14 }], id: 7 }], id: 3 }, { t: "el", tag: "view", attrs: { class: "group" }, children: [{ t: "el", tag: "view", attrs: { class: "group-head" }, children: [{ t: "el", tag: "text", attrs: { class: "group-title" }, children: [{ t: "txt", v: "\u5F85\u529E" }], id: 19 }, { t: "el", tag: "text", attrs: { class: "group-count" }, children: [{ t: "txt", v: "{{todayPlans.length}}" }], id: 20 }, { t: "el", tag: "view", attrs: { class: "group-add", bindtap: "openAdd", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\uFF0B \u52A0\u4E00\u6761" }], id: 21 }], id: 18 }, { t: "el", tag: "view", attrs: { class: "line", "wx:for": "{{todayPlans}}", "wx:key": "id" }, children: [{ t: "el", tag: "view", attrs: { class: "line-check", "data-id": "{{item.id}}", bindtap: "onTogglePlan", "hover-class": "pressed", "hover-stay-time": "80" }, children: [], id: 23 }, { t: "el", tag: "view", attrs: { class: "line-body", "data-id": "{{item.id}}", bindtap: "onTogglePlan", "hover-class": "pressed-soft", "hover-stay-time": "80" }, children: [{ t: "el", tag: "text", attrs: { class: "line-title" }, children: [{ t: "txt", v: "{{item.title}}" }], id: 25 }, { t: "el", tag: "view", attrs: { class: "line-meta-row" }, children: [{ t: "el", tag: "view", attrs: { class: "line-dot", style: "background:{{item.skillColor}}" }, children: [], id: 27 }, { t: "el", tag: "text", attrs: { class: "line-meta" }, children: [{ t: "txt", v: "{{item.skillName}} \xB7 {{item.dateLabel}}" }], id: 28 }], id: 26 }], id: 24 }, { t: "el", tag: "text", attrs: { class: "line-del", "data-id": "{{item.id}}", catchtap: "onEditPlan", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u6539" }], id: 29 }, { t: "el", tag: "text", attrs: { class: "line-del", "data-id": "{{item.id}}", catchtap: "onDelayPlan", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u987A\u5EF6" }], id: 30 }, { t: "el", tag: "text", attrs: { class: "line-del", "data-id": "{{item.id}}", catchtap: "onDeletePlan", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u5220" }], id: 31 }], id: 22 }, { t: "el", tag: "view", attrs: { class: "empty-inline", "wx:if": "{{todayPlans.length === 0}}" }, children: [{ t: "txt", v: "\u4ECA\u5929\u6CA1\u6709\u5F85\u529E\u3002\u52A0\u4E00\u6761\uFF0C\u7136\u540E\u53BB\u505A\u3002" }], id: 32 }], id: 17 }, { t: "el", tag: "view", attrs: { class: "group", "wx:if": "{{upcomingPlans.length > 0}}" }, children: [{ t: "el", tag: "view", attrs: { class: "group-head" }, children: [{ t: "el", tag: "text", attrs: { class: "group-title" }, children: [{ t: "txt", v: "\u540E\u9762" }], id: 35 }, { t: "el", tag: "text", attrs: { class: "group-count" }, children: [{ t: "txt", v: "{{upcomingPlans.length}}" }], id: 36 }], id: 34 }, { t: "el", tag: "view", attrs: { class: "line", "wx:for": "{{upcomingPlans}}", "wx:key": "id" }, children: [{ t: "el", tag: "view", attrs: { class: "line-check", "data-id": "{{item.id}}", bindtap: "onTogglePlan", "hover-class": "pressed", "hover-stay-time": "80" }, children: [], id: 38 }, { t: "el", tag: "view", attrs: { class: "line-body", "data-id": "{{item.id}}", bindtap: "onTogglePlan", "hover-class": "pressed-soft", "hover-stay-time": "80" }, children: [{ t: "el", tag: "text", attrs: { class: "line-title" }, children: [{ t: "txt", v: "{{item.title}}" }], id: 40 }, { t: "el", tag: "view", attrs: { class: "line-meta-row" }, children: [{ t: "el", tag: "view", attrs: { class: "line-dot", style: "background:{{item.skillColor}}" }, children: [], id: 42 }, { t: "el", tag: "text", attrs: { class: "line-meta" }, children: [{ t: "txt", v: "{{item.skillName}} \xB7 {{item.dateLabel}}" }], id: 43 }], id: 41 }], id: 39 }, { t: "el", tag: "text", attrs: { class: "line-del", "data-id": "{{item.id}}", catchtap: "onEditPlan", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u6539" }], id: 44 }, { t: "el", tag: "text", attrs: { class: "line-del", "data-id": "{{item.id}}", catchtap: "onDelayPlan", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u987A\u5EF6" }], id: 45 }, { t: "el", tag: "text", attrs: { class: "line-del", "data-id": "{{item.id}}", catchtap: "onDeletePlan", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u5220" }], id: 46 }], id: 37 }], id: 33 }, { t: "el", tag: "view", attrs: { class: "group", "wx:if": "{{donePlans.length > 0}}" }, children: [{ t: "el", tag: "view", attrs: { class: "group-head" }, children: [{ t: "el", tag: "text", attrs: { class: "group-title" }, children: [{ t: "txt", v: "\u505A\u5B8C\u4E86" }], id: 49 }, { t: "el", tag: "text", attrs: { class: "group-count" }, children: [{ t: "txt", v: "{{donePlans.length}}" }], id: 50 }], id: 48 }, { t: "el", tag: "view", attrs: { class: "line line-done", "wx:for": "{{donePlans}}", "wx:key": "id" }, children: [{ t: "el", tag: "view", attrs: { class: "line-check checked", "data-id": "{{item.id}}", bindtap: "onTogglePlan", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u2713" }], id: 52 }, { t: "el", tag: "view", attrs: { class: "line-body", "data-id": "{{item.id}}", bindtap: "onTogglePlan", "hover-class": "pressed-soft", "hover-stay-time": "80" }, children: [{ t: "el", tag: "text", attrs: { class: "line-title" }, children: [{ t: "txt", v: "{{item.title}}" }], id: 54 }, { t: "el", tag: "view", attrs: { class: "line-meta-row" }, children: [{ t: "el", tag: "view", attrs: { class: "line-dot", style: "background:{{item.skillColor}}" }, children: [], id: 56 }, { t: "el", tag: "text", attrs: { class: "line-meta" }, children: [{ t: "txt", v: "{{item.skillName}} \xB7 {{item.dateLabel}}" }], id: 57 }], id: 55 }], id: 53 }, { t: "el", tag: "text", attrs: { class: "line-del", "data-id": "{{item.id}}", catchtap: "onDeletePlan", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u5220" }], id: 58 }], id: 51 }], id: 47 }, { t: "el", tag: "view", attrs: { class: "bottom-space" }, children: [], id: 59 }], id: 2 }, { t: "el", tag: "view", attrs: { class: "{{themeClass}} mask", "wx:if": "{{showAdd}}", bindtap: "closeAdd" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-panel", catchtap: "noop" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-grip" }, children: [], id: 62 }, { t: "el", tag: "text", attrs: { class: "sheet-title" }, children: [{ t: "txt", v: "{{editingId ? '\u4FEE\u6539\u8BA1\u5212' : '\u65B0\u589E\u4E00\u6761\u8BA1\u5212'}}" }], id: 63 }, { t: "el", tag: "text", attrs: { class: "sheet-sub" }, children: [{ t: "txt", v: "\u5199\u6E05\u695A\u300C\u505A\u4EC0\u4E48\u300D\uFF0C\u6BD4\u5199\u300C\u8981\u52AA\u529B\u300D\u6709\u7528" }], id: 64 }, { t: "el", tag: "view", attrs: { class: "field" }, children: [{ t: "el", tag: "text", attrs: { class: "field-label" }, children: [{ t: "txt", v: "\u505A\u4EC0\u4E48" }], id: 66 }, { t: "el", tag: "view", attrs: { class: "field-box {{titleFocus ? 'focused' : ''}}" }, children: [{ t: "el", tag: "input", attrs: { class: "field-input", placeholder: "\u4F8B\u5982\uFF1A\u7EC3 20 \u5206\u949F\u6413\u7403", "placeholder-class": "field-ph", value: "{{planTitle}}", bindinput: "onPlanTitle", bindfocus: "onTitleFocus", bindblur: "onTitleBlur", maxlength: "40", "confirm-type": "done", "cursor-spacing": "24" }, children: [], id: 68 }, { t: "el", tag: "text", attrs: { class: "field-count" }, children: [{ t: "txt", v: "{{planTitle.length}}/40" }], id: 69 }], id: 67 }], id: 65 }, { t: "el", tag: "view", attrs: { class: "field" }, children: [{ t: "el", tag: "text", attrs: { class: "field-label" }, children: [{ t: "txt", v: "\u5173\u8054\u6280\u80FD" }], id: 71 }, { t: "el", tag: "picker", attrs: { mode: "selector", range: "{{planSkillNames}}", value: "{{planSkillIndex}}", bindchange: "onPlanSkillChange" }, children: [{ t: "el", tag: "view", attrs: { class: "field-box field-pick" }, children: [{ t: "el", tag: "text", attrs: { class: "field-pick-val" }, children: [{ t: "txt", v: "{{planSkillNames[planSkillIndex]}}" }], id: 74 }, { t: "el", tag: "text", attrs: { class: "field-pick-arrow" }, children: [{ t: "txt", v: "\u25BE" }], id: 75 }], id: 73 }], id: 72 }], id: 70 }, { t: "el", tag: "view", attrs: { class: "field" }, children: [{ t: "el", tag: "text", attrs: { class: "field-label" }, children: [{ t: "txt", v: "\u54EA\u5929" }], id: 77 }, { t: "el", tag: "picker", attrs: { mode: "date", value: "{{planDate}}", bindchange: "onPlanDateChange" }, children: [{ t: "el", tag: "view", attrs: { class: "field-box field-pick" }, children: [{ t: "el", tag: "text", attrs: { class: "field-pick-val" }, children: [{ t: "txt", v: "{{planDate}}" }], id: 80 }, { t: "el", tag: "text", attrs: { class: "field-pick-arrow" }, children: [{ t: "txt", v: "\u25BE" }], id: 81 }], id: 79 }], id: 78 }], id: 76 }, { t: "el", tag: "view", attrs: { class: "sheet-actions" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-btn ghost", bindtap: "closeAdd", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u53D6\u6D88" }], id: 83 }, { t: "el", tag: "view", attrs: { class: "sheet-btn {{planTitle ? 'solid' : 'disabled'}}", bindtap: "confirmAdd", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "{{editingId ? '\u4FDD\u5B58\u4FEE\u6539' : '\u6DFB\u52A0'}}" }], id: 84 }], id: 82 }], id: 61 }], id: 60 }], id: 1 };
    }
  });

  // apps/miniprogram/pages/plan/plan.js
  var require_plan2 = __commonJS({
    "apps/miniprogram/pages/plan/plan.js"() {
      var store = require_store();
      var rules = require_rules();
      var themeApply = require_theme_apply();
      Page({
        data: {
          plans: [],
          todayPlans: [],
          upcomingPlans: [],
          donePlans: [],
          skills: [],
          stats: {},
          showAdd: false,
          // 编辑态：复用新增弹层，editingId 为空 = 新增，非空 = 修改这条计划
          editingId: "",
          planTitle: "",
          planSkillIndex: -1,
          planSkillIds: [],
          planSkillNames: [],
          planDate: "",
          todayLabel: "",
          weekCount: 0,
          titleFocus: false,
          themeClass: "theme-ink"
        },
        onShow: function() {
          themeApply.applyTo(this);
          this.refresh();
        },
        refresh: function() {
          var d = store.getState().data;
          var today = store.todayStr();
          var plans = d.plans || [];
          var todayArr = [], upcoming = [], done = [];
          var skillMap = {};
          for (var i = 0; i < d.skills.length; i++) skillMap[d.skills[i].id] = d.skills[i];
          for (var j = 0; j < plans.length; j++) {
            var p = plans[j];
            p.skillName = skillMap[p.skillId] ? skillMap[p.skillId].name : "\u901A\u7528";
            p.skillIcon = skillMap[p.skillId] ? skillMap[p.skillId].icon : "\u{1F4CC}";
            p.skillColor = skillMap[p.skillId] ? skillMap[p.skillId].domainColor || "#7B7669" : "#7B7669";
            p.isToday = p.date === today;
            p.dateLabel = this.formatDate(p.date);
            if (p.done) done.push(p);
            else if (p.date <= today) todayArr.push(p);
            else upcoming.push(p);
          }
          var names = ["\u901A\u7528"];
          var ids = [""];
          for (var k = 0; k < d.skills.length; k++) {
            ids.push(d.skills[k].id);
            names.push(d.skills[k].name);
          }
          var weekStart = this.weekStart(today);
          var weekEnd = store.addDays(weekStart, 6);
          var weekCount = 0;
          for (var w = 0; w < plans.length; w++) {
            if (plans[w].date >= weekStart && plans[w].date <= weekEnd) weekCount++;
          }
          this.setData({
            plans,
            todayPlans: todayArr,
            upcomingPlans: upcoming,
            donePlans: done,
            weekCount,
            skills: d.skills,
            stats: d.stats,
            planSkillIds: ids,
            planSkillNames: names,
            todayLabel: today.slice(5).replace("-", " \u6708 ") + " \u65E5"
          });
        },
        formatDate: function(dateStr) {
          var t = store.todayStr();
          if (dateStr === t) return "\u4ECA\u5929";
          if (dateStr === store.addDays(t, -1)) return "\u6628\u5929";
          if (dateStr === store.addDays(t, 1)) return "\u660E\u5929";
          var p = dateStr.split("-");
          return parseInt(p[1], 10) + "/" + parseInt(p[2], 10);
        },
        // 本周一（周一为一周起点，符合国内习惯）
        weekStart: function(todayStr) {
          var parts = String(todayStr || "").split("-");
          if (parts.length !== 3) return todayStr;
          var d = new Date(+parts[0], +parts[1] - 1, +parts[2]);
          var dow = d.getDay();
          var back = dow === 0 ? 6 : dow - 1;
          return store.addDays(todayStr, -back);
        },
        // 勾掉计划 → 立刻给「顺手记一笔练习」的入口（蓝图 4.2：完成计划后允许进入练习记录）。
        // 只在「勾完成」时问，取消勾选不问；计划没关联技能就问不了，因为没有落点。
        // 不做成强制：计划完成 ≠ 练习记录，两件事本来就不是一回事。
        onTogglePlan: function(e) {
          var self = this;
          var planId = e.currentTarget.dataset.id;
          var before = null;
          var plans = this.data.plans || [];
          for (var i = 0; i < plans.length; i++) if (plans[i].id === planId) before = plans[i];
          var wasDone = !!(before && before.done);
          var skillId = before && before.skillId || "";
          var title = before && before.title || "";
          var res = store.togglePlan(planId);
          if (res.error) {
            wx.showToast({ title: rules.errorText(res.error), icon: "none" });
            return;
          }
          this.applyResult(res);
          if (wasDone || !skillId) return;
          wx.showModal({
            title: "\u8BB0\u4E00\u7B14\u7EC3\u4E60\uFF1F",
            content: "\u300C" + title + "\u300D\u505A\u5B8C\u4E86\u3002\u53BB\u8BB0\u4E0B\u8FD9\u6B21\u7EC3\u4E86\u4EC0\u4E48\uFF0C\u7EC3\u4E60\u75D5\u8FF9\u624D\u4F1A\u7559\u4E0B\u3002",
            confirmText: "\u53BB\u8BB0\u5F55",
            cancelText: "\u4E0D\u7528\u4E86",
            confirmColor: themeApply.confirmColor(),
            success: function(r) {
              if (r.confirm) wx.navigateTo({ url: "/pages/skill-detail/skill-detail?id=" + skillId + "&open=checkin" });
            }
          });
        },
        // 延期一天：今天做不完不必删掉重写。蓝图 4.2 要求「支持修改、延期和取消」，
        // 原来只有"删"一条路，那等于逼用户丢掉自己的安排。
        onDelayPlan: function(e) {
          var planId = e.currentTarget.dataset.id;
          var res = store.delayPlan(planId, 1);
          this.applyResult(res, function() {
            wx.showToast({ title: "\u5DF2\u987A\u5EF6\u5230\u660E\u5929", icon: "none" });
          });
        },
        onDeletePlan: function(e) {
          var self = this;
          var planId = e.currentTarget.dataset.id;
          wx.showModal({
            title: "\u5220\u9664\u8BA1\u5212",
            content: "\u786E\u8BA4\u5220\u9664\u8FD9\u6761\u8BA1\u5212\uFF1F",
            confirmColor: themeApply.confirmColor(),
            success: function(r) {
              if (r.confirm) self.applyResult(store.removePlan(planId));
            }
          });
        },
        openAdd: function() {
          this._adding = false;
          this.setData({ showAdd: true, editingId: "", planTitle: "", planSkillIndex: 0, planDate: store.todayStr(), titleFocus: false });
        },
        closeAdd: function() {
          this.setData({ showAdd: false, editingId: "" });
        },
        // 编辑：把已有计划的内容摊回弹层里改。原来写错日期或改主意只能删掉重建，
        // 历史里会多出一条"制定计划"的流水，也不像"修改"这件事。
        onEditPlan: function(e) {
          this._adding = false;
          var planId = e.currentTarget.dataset.id;
          var plans = this.data.plans || [];
          var target = null;
          for (var i = 0; i < plans.length; i++) if (plans[i].id === planId) target = plans[i];
          if (!target) {
            wx.showToast({ title: rules.errorText("NOT_FOUND_OR_FORBIDDEN"), icon: "none" });
            return;
          }
          var idx = 0;
          for (var k = 0; k < this.data.planSkillIds.length; k++) {
            if (this.data.planSkillIds[k] === (target.skillId || "")) {
              idx = k;
              break;
            }
          }
          this.setData({
            showAdd: true,
            editingId: planId,
            planTitle: target.title || "",
            planSkillIndex: idx,
            planDate: target.date || store.todayStr(),
            titleFocus: false
          });
        },
        // 弹层内部空手势的落点。必须用真实函数名挡住冒泡：
        // 之前写 catchtap=""（空字符串），实测点了标题/输入框区域弹层就被关掉——
        // 空处理器在这次运行里没起到 catch 的作用，点击照样冒到遮罩的 closeAdd 上。
        // 结果就是「想填内容，一点就没了」。
        noop: function() {
        },
        onPlanTitle: function(e) {
          this.setData({ planTitle: e.detail.value });
        },
        onTitleFocus: function() {
          this.setData({ titleFocus: true });
        },
        onTitleBlur: function() {
          this.setData({ titleFocus: false });
        },
        onPlanSkillChange: function(e) {
          this.setData({ planSkillIndex: e.detail.value });
        },
        onPlanDateChange: function(e) {
          this.setData({ planDate: e.detail.value });
        },
        confirmAdd: function() {
          if (this._adding) return;
          var title = this.data.planTitle.trim();
          if (!title) {
            wx.showToast({ title: "\u8BF7\u8F93\u5165\u8BA1\u5212\u5185\u5BB9", icon: "none" });
            return;
          }
          this._adding = true;
          var skillId = this.data.planSkillIds[this.data.planSkillIndex];
          var editing = this.data.editingId;
          var res = editing ? store.updatePlan(editing, { title, skillId, date: this.data.planDate }) : store.addPlan({ title, skillId, date: this.data.planDate });
          if (res.error) {
            this._adding = false;
            wx.showToast({ title: rules.errorText(res.error), icon: "none" });
            return;
          }
          this.setData({ showAdd: false, editingId: "" });
          this.applyResult(res, function() {
            wx.showToast({ title: editing ? "\u5DF2\u4FEE\u6539" : "\u8BA1\u5212\u5DF2\u6DFB\u52A0", icon: "none" });
          });
        },
        applyResult: function(res, cb) {
          if (res.error) {
            wx.showToast({ title: rules.errorText(res.error), icon: "none" });
            return;
          }
          this.refresh();
          if (cb) cb();
        }
      });
    }
  });

  // apps/web/.gen/ast/badges.json
  var require_badges = __commonJS({
    "apps/web/.gen/ast/badges.json"(exports, module) {
      module.exports = { t: "el", tag: "root", attrs: {}, children: [{ t: "el", tag: "view", attrs: { class: "{{themeClass}} page" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-head" }, children: [{ t: "el", tag: "text", attrs: { class: "sheet-kicker" }, children: [{ t: "txt", v: "\u5370\u8C31" }], id: 5 }, { t: "el", tag: "text", attrs: { class: "sheet-tag" }, children: [{ t: "txt", v: "{{litCount}} / {{skillTotal}} \u679A" }], id: 6 }], id: 4 }, { t: "el", tag: "view", attrs: { class: "seal-row" }, children: [{ t: "el", tag: "view", attrs: { class: "seal-stat" }, children: [{ t: "el", tag: "view", attrs: { class: "seal-figure" }, children: [{ t: "el", tag: "text", attrs: { class: "seal-num" }, children: [{ t: "txt", v: "{{litPercent}}" }], id: 10 }, { t: "el", tag: "text", attrs: { class: "seal-unit" }, children: [{ t: "txt", v: "%" }], id: 11 }], id: 9 }, { t: "el", tag: "text", attrs: { class: "seal-cap" }, children: [{ t: "txt", v: "\u6280\u80FD\u5DF2\u70B9\u4EAE" }], id: 12 }], id: 8 }, { t: "el", tag: "view", attrs: { class: "seal-side" }, children: [{ t: "el", tag: "text", attrs: { class: "seal-side-l" }, children: [{ t: "txt", v: "\u6210\u5C31" }], id: 14 }, { t: "el", tag: "text", attrs: { class: "seal-side-v" }, children: [{ t: "txt", v: "{{achLitCount}} / {{achTotal}}" }], id: 15 }, { t: "el", tag: "text", attrs: { class: "seal-side-l" }, children: [{ t: "txt", v: "\u7D2F\u8BA1\u6253\u5361\u5929\u6570" }], id: 16 }, { t: "el", tag: "text", attrs: { class: "seal-side-v" }, children: [{ t: "txt", v: "{{streakDays}} \u5929" }], id: 17 }], id: 13 }], id: 7 }], id: 3 }, { t: "el", tag: "view", attrs: { class: "seg-bar" }, children: [{ t: "el", tag: "view", attrs: { class: "seg-tab {{activeTab === 'skill' ? 'seg-tab-on' : ''}}", "data-tab": "skill", bindtap: "onTab", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u6280\u80FD\u5370" }], id: 19 }, { t: "el", tag: "view", attrs: { class: "seg-tab {{activeTab === 'achievement' ? 'seg-tab-on' : ''}}", "data-tab": "achievement", bindtap: "onTab", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u6210\u5C31\u5370" }], id: 20 }], id: 18 }, { t: "el", tag: "view", attrs: { "wx:if": "{{activeTab === 'skill'}}" }, children: [{ t: "el", tag: "view", attrs: { class: "section-note" }, children: [{ t: "txt", v: "{{litCount}} \u679A\u5DF2\u843D\u5370\uFF0C{{skillTotal - litCount}} \u679A\u8FD8\u7A7A\u7740" }], id: 22 }, { t: "el", tag: "view", attrs: { class: "seal-grid" }, children: [{ t: "el", tag: "view", attrs: { class: "seal-item {{item.earned ? '' : 'seal-locked'}}", "wx:for": "{{skillBadges}}", "wx:key": "id", "data-id": "{{item.id}}", bindtap: "goDetail", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "el", tag: "view", attrs: { class: "seal-mark {{item.earned ? 'seal-on' : ''}}" }, children: [{ t: "el", tag: "text", attrs: { class: "seal-glyph", "wx:if": "{{item.earned}}" }, children: [{ t: "txt", v: "{{item.glyph}}" }], id: 26 }], id: 25 }, { t: "el", tag: "text", attrs: { class: "seal-name" }, children: [{ t: "txt", v: "{{item.name}}" }], id: 27 }, { t: "el", tag: "text", attrs: { class: "seal-meta", "wx:if": "{{item.earned && item.reopened}}" }, children: [{ t: "txt", v: "{{item.date ? item.date + ' \u66FE\u843D\u5370' : '\u66FE\u843D\u5370'}}" }], id: 28 }, { t: "el", tag: "text", attrs: { class: "seal-meta", "wx:elif": "{{item.earned}}" }, children: [{ t: "txt", v: "{{item.date ? item.date + ' \u843D\u5370' : '\u5DF2\u843D\u5370'}}" }], id: 29 }, { t: "el", tag: "text", attrs: { class: "seal-meta", "wx:else": true }, children: [{ t: "txt", v: "{{item.domainName}}" }], id: 30 }], id: 24 }], id: 23 }, { t: "el", tag: "view", attrs: { class: "empty-hint", "wx:if": "{{skillBadges.length === 0}}" }, children: [{ t: "txt", v: "\u8FD8\u6CA1\u6709\u6280\u80FD\uFF0C\u53BB\u56FE\u8C31\u9875\u5EFA\u4E00\u4E2A" }], id: 31 }], id: 21 }, { t: "el", tag: "view", attrs: { "wx:else": true }, children: [{ t: "el", tag: "view", attrs: { class: "section-note" }, children: [{ t: "txt", v: "\u5DF2\u843D {{achLitCount}} \u679A\uFF0C\u5171 {{achTotal}} \u679A" }], id: 33 }, { t: "el", tag: "view", attrs: { class: "seal-grid" }, children: [{ t: "el", tag: "view", attrs: { class: "seal-item {{item.earned ? '' : 'seal-locked'}}", "wx:for": "{{achievements}}", "wx:key": "id", "data-id": "{{item.id}}", bindtap: "openAch", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "el", tag: "view", attrs: { class: "seal-mark seal-ach {{item.earned ? 'seal-on' : ''}}" }, children: [{ t: "el", tag: "text", attrs: { class: "seal-glyph", "wx:if": "{{item.earned}}" }, children: [{ t: "txt", v: "{{item.glyph}}" }], id: 37 }], id: 36 }, { t: "el", tag: "text", attrs: { class: "seal-name" }, children: [{ t: "txt", v: "{{item.name}}" }], id: 38 }, { t: "el", tag: "text", attrs: { class: "seal-meta", "wx:if": "{{item.earned && item.dateLabel}}" }, children: [{ t: "txt", v: "{{item.dateLabel}}" }], id: 39 }, { t: "el", tag: "text", attrs: { class: "seal-meta", "wx:else": true }, children: [{ t: "txt", v: "{{item.earned ? item.tier : item.desc}}" }], id: 40 }], id: 35 }], id: 34 }], id: 32 }, { t: "el", tag: "view", attrs: { class: "bottom-space" }, children: [], id: 41 }], id: 2 }, { t: "el", tag: "view", attrs: { class: "{{themeClass}} mask", "wx:if": "{{showAch}}", bindtap: "closeAch" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-panel", catchtap: "noop" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-grip" }, children: [], id: 44 }, { t: "el", tag: "view", attrs: { class: "ach-head" }, children: [{ t: "el", tag: "view", attrs: { class: "ach-mark {{achDetail.earned ? 'seal-on' : ''}}" }, children: [{ t: "el", tag: "text", attrs: { class: "ach-glyph", "wx:if": "{{achDetail.earned}}" }, children: [{ t: "txt", v: "{{achDetail.glyph}}" }], id: 47 }], id: 46 }, { t: "el", tag: "view", attrs: { class: "ach-info" }, children: [{ t: "el", tag: "text", attrs: { class: "ach-name" }, children: [{ t: "txt", v: "{{achDetail.name}}" }], id: 49 }, { t: "el", tag: "text", attrs: { class: "ach-tier" }, children: [{ t: "txt", v: "{{achDetail.tier}} \xB7 {{achDetail.categoryName}}\u7C7B" }], id: 50 }], id: 48 }], id: 45 }, { t: "el", tag: "text", attrs: { class: "ach-desc" }, children: [{ t: "txt", v: "{{achDetail.desc}}" }], id: 51 }, { t: "el", tag: "view", attrs: { class: "ach-rows" }, children: [{ t: "el", tag: "view", attrs: { class: "ach-row" }, children: [{ t: "el", tag: "text", attrs: { class: "ach-key" }, children: [{ t: "txt", v: "\u72B6\u6001" }], id: 54 }, { t: "el", tag: "text", attrs: { class: "ach-val" }, children: [{ t: "txt", v: "{{achDetail.earned ? '\u5DF2\u83B7\u5F97' : '\u672A\u83B7\u5F97'}}" }], id: 55 }], id: 53 }, { t: "el", tag: "view", attrs: { class: "ach-row", "wx:if": "{{achDetail.earned && achDetail.dateLabel}}" }, children: [{ t: "el", tag: "text", attrs: { class: "ach-key" }, children: [{ t: "txt", v: "\u83B7\u5F97\u65F6\u95F4" }], id: 57 }, { t: "el", tag: "text", attrs: { class: "ach-val" }, children: [{ t: "txt", v: "{{achDetail.dateLabel}}" }], id: 58 }], id: 56 }], id: 52 }, { t: "el", tag: "view", attrs: { class: "ach-progress", "wx:if": "{{!achDetail.earned && achDetail.target > 0}}" }, children: [{ t: "el", tag: "view", attrs: { class: "ach-progress-head" }, children: [{ t: "el", tag: "text", attrs: { class: "ach-key" }, children: [{ t: "txt", v: "{{achDetail.metricText}}" }], id: 61 }, { t: "el", tag: "text", attrs: { class: "ach-progress-num" }, children: [{ t: "txt", v: "{{achDetail.current}} / {{achDetail.target}}" }], id: 62 }], id: 60 }, { t: "el", tag: "view", attrs: { class: "ach-track" }, children: [{ t: "el", tag: "view", attrs: { class: "ach-fill", style: "width:{{achDetail.progress}}%" }, children: [], id: 64 }], id: 63 }, { t: "el", tag: "text", attrs: { class: "ach-remain" }, children: [{ t: "txt", v: "\u8FD8\u5DEE {{achDetail.remain}}" }], id: 65 }], id: 59 }, { t: "el", tag: "view", attrs: { class: "sheet-actions" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-btn solid", bindtap: "closeAch", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u77E5\u9053\u4E86" }], id: 67 }], id: 66 }], id: 43 }], id: 42 }], id: 1 };
    }
  });

  // apps/miniprogram/pages/badges/badges.js
  var require_badges2 = __commonJS({
    "apps/miniprogram/pages/badges/badges.js"() {
      var store = require_store();
      var view = require_atlas_view();
      var themeApply = require_theme_apply();
      Page({
        data: {
          stats: {},
          skillBadges: [],
          achievements: [],
          litCount: 0,
          skillTotal: 0,
          litPercent: 0,
          achLitCount: 0,
          achTotal: 0,
          streakDays: 0,
          activeTab: "skill",
          // 成就印详情：未达成的也要能点开，否则「还差 3 个」这句话没处说。
          showAch: false,
          achDetail: null,
          themeClass: "theme-ink"
        },
        onShow: function() {
          themeApply.applyTo(this);
          this.refresh();
        },
        refresh: function() {
          var d = store.getState().data;
          var skillBadges = [];
          var lit = 0;
          for (var i = 0; i < d.skills.length; i++) {
            var s = d.skills[i];
            var history2 = s.badgeHistory || [];
            var lastLit = history2.length ? history2[history2.length - 1] : null;
            var earned = s.isDone || lastLit != null;
            if (earned) lit++;
            var sealDate = s.status === "done" ? s.completedAt : lastLit ? lastLit.litAt : "";
            skillBadges.push({
              id: s.id,
              name: s.name,
              icon: s.icon,
              color: s.domainColor,
              domainName: s.domainName,
              earned,
              reopened: !s.isDone && lastLit != null,
              // 落印日期用中文写法；completedAt 可能是兜底文案，先判格式再决定要不要后缀
              date: this.fmtSealDate(sealDate)
            });
          }
          var achEarned = 0;
          for (var j = 0; j < d.badges.length; j++) if (d.badges[j].earned) achEarned++;
          var skillGlyphs = view.sealGlyphs(skillBadges);
          for (var g = 0; g < skillBadges.length; g++) skillBadges[g].glyph = skillGlyphs[g];
          var achievements = d.badges || [];
          var achGlyphs = view.sealGlyphs(achievements);
          var achList = [];
          for (var a = 0; a < achievements.length; a++) {
            var item = {};
            for (var k in achievements[a]) if (achievements[a].hasOwnProperty(k)) item[k] = achievements[a][k];
            item.glyph = achGlyphs[a];
            item.dateLabel = achievements[a].earned && achievements[a].earnedAt ? this.fmtSealDate(achievements[a].earnedAt) + " \u83B7\u5F97" : "";
            achList.push(item);
          }
          var seen = {}, days = 0, checkins = d.checkins || [];
          for (var c = 0; c < checkins.length; c++) {
            var dt = checkins[c] && checkins[c].date;
            if (typeof dt === "string" && !seen[dt]) {
              seen[dt] = 1;
              days++;
            }
          }
          this.setData({
            stats: d.stats,
            skillBadges,
            achievements: achList,
            litCount: lit,
            skillTotal: skillBadges.length,
            // 百分比在 JS 侧取整，避免 WXML 内联浮点运算产生 33.33333333333336%
            litPercent: skillBadges.length ? Math.round(lit * 100 / skillBadges.length) : 0,
            achLitCount: achEarned,
            achTotal: achList.length,
            streakDays: days
          });
        },
        // 把 2026-11-20 压成 11-20；不是日期就原样返回（"已完成"这类兜底文案不加工）
        fmtSealDate: function(v) {
          var s = typeof v === "string" ? v : "";
          if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s.slice(5);
          return s;
        },
        onTab: function(e) {
          this.setData({ activeTab: e.currentTarget.dataset.tab });
        },
        noop: function() {
        },
        // 成就印详情：把「还差多少」和「获得日期」说清楚。
        // 之前成就印只能看，点不动——筛选栏写着「成就印 8」，8 枚里达成几枚、
        // 差的那几枚差在哪儿，全靠用户自己翻。这是「只做视觉不做业务」的典型。
        openAch: function(e) {
          var id = e.currentTarget.dataset.id;
          var list = this.data.achievements || [];
          var found = null;
          for (var i = 0; i < list.length; i++) if (list[i].id === id) found = list[i];
          if (!found) return;
          this.setData({
            showAch: true,
            achDetail: {
              id: found.id,
              name: found.name,
              tier: found.tier,
              desc: found.desc,
              // 稀有度(tier)与印类别(category)是两个正交维度，分别展示——
              // 「黄金·坚持类」和「黄金·点亮类」不是一回事，别再混成一行。
              categoryName: found.categoryName || "",
              glyph: found.glyph,
              earned: found.earned,
              earnedAt: found.earnedAt || "",
              dateLabel: found.dateLabel || "",
              current: found.current || 0,
              target: found.target || 0,
              progress: found.progress || 0,
              remain: Math.max(0, (found.target || 0) - (found.current || 0)),
              // 指标名说人话：doneSkills → 点亮技能
              metricText: this.metricText(found.metric)
            }
          });
        },
        closeAch: function() {
          this.setData({ showAch: false });
        },
        metricText: function(metric) {
          var map = {
            doneSkills: "\u5DF2\u70B9\u4EAE\u6280\u80FD",
            domainLitCount: "\u70B9\u4EAE\u9886\u57DF\u6570",
            streak: "\u8FDE\u7EED\u6253\u5361\u5929\u6570",
            totalCheckins: "\u7D2F\u8BA1\u6253\u5361\u6B21\u6570",
            doneGoals: "\u5B8C\u6210\u5B50\u76EE\u6807\u6570",
            totalPlans: "\u5B66\u4E60\u8BA1\u5212\u6570"
          };
          return map[metric] || "\u5F53\u524D\u8FDB\u5EA6";
        },
        goDetail: function(e) {
          wx.navigateTo({ url: "/pages/skill-detail/skill-detail?id=" + e.currentTarget.dataset.id });
        }
      });
    }
  });

  // apps/web/.gen/ast/timeline.json
  var require_timeline = __commonJS({
    "apps/web/.gen/ast/timeline.json"(exports, module) {
      module.exports = { t: "el", tag: "root", attrs: {}, children: [{ t: "el", tag: "view", attrs: { class: "{{themeClass}} page" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet" }, children: [{ t: "el", tag: "text", attrs: { class: "kicker" }, children: [{ t: "txt", v: "TIMELINE \xB7 \u8BB0\u5F55\u4F1A\u81EA\u5DF1\u957F\u51FA\u6765" }], id: 4 }, { t: "el", tag: "text", attrs: { class: "tl-title" }, children: [{ t: "txt", v: "\u6210\u957F\u65F6\u95F4\u7EBF" }], id: 5 }, { t: "el", tag: "view", attrs: { class: "sheet-head" }, children: [{ t: "el", tag: "text", attrs: { class: "sheet-kicker" }, children: [{ t: "txt", v: "\u6D41\u6C34" }], id: 7 }, { t: "el", tag: "text", attrs: { class: "sheet-tag" }, children: [{ t: "txt", v: "{{totalEvents}} \u6761\u8BB0\u5F55" }], id: 8 }], id: 6 }, { t: "el", tag: "text", attrs: { class: "sheet-note" }, children: [{ t: "txt", v: "\u5EFA\u6280\u80FD\u3001\u6253\u5361\u3001\u5B8C\u6210\u5B50\u76EE\u6807\u3001\u70B9\u4EAE\u3001\u6392\u8BA1\u5212\u3001\u91CD\u5F00\u3001\u5220\u9664\uFF0C\u90FD\u8BB0\u5728\u8FD9\u91CC\u3002\u6700\u8FD1\u7684\u6392\u6700\u524D\u3002" }], id: 9 }], id: 3 }, { t: "el", tag: "scroll-view", attrs: { class: "chip-row", "scroll-x": true }, children: [{ t: "el", tag: "view", attrs: { class: "chip {{filterType === item.id ? 'chip-active' : ''}}", "wx:for": "{{filterTabs}}", "wx:key": "id", "data-id": "{{item.id}}", bindtap: "onFilter", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "{{item.name}}" }, { t: "el", tag: "text", attrs: { class: "chip-count" }, children: [{ t: "txt", v: "{{item.count}}" }], id: 12 }], id: 11 }], id: 10 }, { t: "el", tag: "view", attrs: { class: "log", "wx:if": "{{groups.length > 0}}" }, children: [{ t: "el", tag: "view", attrs: { class: "log-group", "wx:for": "{{groups}}", "wx:key": "date" }, children: [{ t: "el", tag: "view", attrs: { class: "log-date" }, children: [{ t: "el", tag: "text", attrs: { class: "log-date-main" }, children: [{ t: "txt", v: "{{item.label}}" }], id: 16 }, { t: "el", tag: "text", attrs: { class: "log-date-count" }, children: [{ t: "txt", v: "{{item.items.length}} \u6761" }], id: 17 }], id: 15 }, { t: "el", tag: "view", attrs: { class: "log-items" }, children: [{ t: "el", tag: "view", attrs: { class: "log-item", "wx:for": "{{item.items}}", "wx:for-item": "ev", "wx:key": "id" }, children: [{ t: "el", tag: "view", attrs: { class: "log-mark mark-{{ev.colorName}}" }, children: [{ t: "el", tag: "text", attrs: { class: "log-mark-txt" }, children: [{ t: "txt", v: "{{ev.label}}" }], id: 21 }], id: 20 }, { t: "el", tag: "view", attrs: { class: "log-body" }, children: [{ t: "el", tag: "text", attrs: { class: "log-text" }, children: [{ t: "txt", v: "{{ev.text}}" }], id: 23 }, { t: "el", tag: "text", attrs: { class: "log-context", "wx:if": "{{ev.context}}" }, children: [{ t: "txt", v: "{{ev.context}}" }], id: 24 }], id: 22 }, { t: "el", tag: "text", attrs: { class: "log-time" }, children: [{ t: "txt", v: "{{ev.time}}" }], id: 25 }], id: 19 }], id: 18 }], id: 14 }], id: 13 }, { t: "el", tag: "view", attrs: { class: "tl-summary", "wx:if": "{{monthSummary && groups.length > 0}}" }, children: [{ t: "el", tag: "text", attrs: { class: "tl-summary-title" }, children: [{ t: "txt", v: "{{monthSummary.title}}" }], id: 27 }, { t: "el", tag: "text", attrs: { class: "tl-summary-text" }, children: [{ t: "txt", v: "{{monthSummary.text}}" }], id: 28 }], id: 26 }, { t: "el", tag: "view", attrs: { class: "empty-card", "wx:else": true }, children: [{ t: "el", tag: "image", attrs: { class: "empty-illu", src: "/assets/empty/empty-no-timeline.png", mode: "aspectFit" }, children: [], id: 30 }, { t: "el", tag: "text", attrs: { class: "empty-title" }, children: [{ t: "txt", v: "\u8FD8\u6CA1\u6709\u8BB0\u5F55" }], id: 31 }, { t: "el", tag: "text", attrs: { class: "empty-desc", "wx:if": "{{totalSkills > 0}}" }, children: [{ t: "txt", v: "\u53BB\u7EC3\u4E00\u6B21\uFF0C\u6216\u8005\u5B8C\u6210\u4E00\u6761\u5B50\u76EE\u6807\u2014\u2014\u8BB0\u5F55\u4F1A\u81EA\u5DF1\u957F\u51FA\u6765" }], id: 32 }, { t: "el", tag: "text", attrs: { class: "empty-desc", "wx:else": true }, children: [{ t: "txt", v: "\u5148\u5728\u56FE\u8C31\u9875\u5EFA\u7B2C\u4E00\u9879\u6280\u80FD\uFF0C\u4E4B\u540E\u6BCF\u4E00\u6B21\u7EC3\u4E60\u90FD\u4F1A\u843D\u5230\u8FD9\u91CC" }], id: 33 }, { t: "el", tag: "view", attrs: { class: "empty-seed", "wx:if": "{{totalSkills === 0}}", bindtap: "goAtlas", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u53BB\u56FE\u8C31\u9875" }], id: 34 }], id: 29 }, { t: "el", tag: "view", attrs: { class: "bottom-space" }, children: [], id: 35 }], id: 2 }], id: 1 };
    }
  });

  // apps/miniprogram/pages/timeline/timeline.js
  var require_timeline2 = __commonJS({
    "apps/miniprogram/pages/timeline/timeline.js"() {
      var store = require_store();
      var themeApply = require_theme_apply();
      var TYPE_META = {
        complete: { label: "\u70B9\u4EAE", color: "accent" },
        checkin: { label: "\u6253\u5361", color: "moss" },
        goal: { label: "\u5B8C\u6210", color: "goal" },
        create: { label: "\u521B\u5EFA", color: "slate" },
        plan: { label: "\u8BA1\u5212", color: "ochre" },
        reopen: { label: "\u91CD\u542F", color: "muted" },
        remove: { label: "\u5220\u9664", color: "accent" },
        restore: { label: "\u6062\u590D", color: "slate" }
      };
      Page({
        data: {
          groups: [],
          totalEvents: 0,
          totalSkills: 0,
          monthSummary: null,
          filterType: "all",
          filterTabs: [
            { id: "all", name: "\u5168\u90E8" },
            { id: "complete", name: "\u70B9\u4EAE" },
            { id: "checkin", name: "\u6253\u5361" },
            { id: "goal", name: "\u5B8C\u6210" },
            { id: "plan", name: "\u8BA1\u5212" }
          ],
          themeClass: "theme-ink"
        },
        onShow: function() {
          themeApply.applyTo(this);
          this.refresh();
        },
        refresh: function() {
          var d = store.getState().data;
          var events = d.events || [];
          var self = this;
          var skillMap = {};
          for (var s = 0; s < (d.skills || []).length; s++) {
            skillMap[d.skills[s].id] = d.skills[s];
          }
          var counts = { all: events.length };
          for (var c = 0; c < events.length; c++) {
            var t = events[c] && events[c].type;
            if (t) counts[t] = (counts[t] || 0) + 1;
          }
          var filterTabs = [];
          for (var f = 0; f < this.data.filterTabs.length; f++) {
            var tab = this.data.filterTabs[f];
            filterTabs.push({ id: tab.id, name: tab.name, count: counts[tab.id] || 0 });
          }
          var filtered = events.filter(function(e) {
            return self.data.filterType === "all" || e.type === self.data.filterType;
          });
          var groupMap = {};
          var order = [];
          for (var i = 0; i < filtered.length; i++) {
            var ev = filtered[i];
            var meta2 = TYPE_META[ev.type] || TYPE_META.create;
            var sk = skillMap[ev.skillId];
            var ctx = "";
            if (sk && sk.name && String(ev.text || "").indexOf(sk.name) === -1) {
              ctx = (sk.domainName || "\u5176\u4ED6") + " \xB7 " + sk.name;
            }
            var item = {
              id: ev.id,
              text: ev.text,
              time: ev.time,
              type: ev.type,
              label: meta2.label,
              colorName: meta2.color,
              context: ctx
            };
            if (!groupMap[ev.date]) {
              groupMap[ev.date] = [];
              order.push(ev.date);
            }
            groupMap[ev.date].push(item);
          }
          var groups = [];
          order.sort(function(a, b) {
            return a < b ? 1 : a > b ? -1 : 0;
          });
          for (var j = 0; j < order.length; j++) {
            var items = groupMap[order[j]];
            items.sort(function(a, b) {
              var ta = a.time || "", tb = b.time || "";
              return ta < tb ? 1 : ta > tb ? -1 : 0;
            });
            groups.push({ date: order[j], label: this.formatDateLabel(order[j]), items });
          }
          var month = store.todayStr().slice(0, 7);
          var checkins = 0, lights = 0, monthEvents = 0;
          for (var m = 0; m < events.length; m++) {
            if (String(events[m].date || "").indexOf(month) !== 0) continue;
            monthEvents++;
            if (events[m].type === "checkin") checkins++;
            if (events[m].type === "complete") lights++;
          }
          var monthSummary = monthEvents > 0 ? {
            title: parseInt(month.split("-")[1], 10) + " \u6708\u5C0F\u7ED3",
            text: "\u7EC3\u4E60 " + checkins + " \u6B21 \xB7 \u70B9\u4EAE " + lights + " \u9879\u6280\u80FD \xB7 \u7559\u4E0B " + monthEvents + " \u6761\u8BB0\u5F55"
          } : null;
          this.setData({
            groups,
            totalEvents: events.length,
            filterTabs,
            monthSummary,
            // 空态要分「没建技能」和「建了但没练」两种——说错话比不说更糟
            totalSkills: (d.skills || []).length
          });
        },
        formatDateLabel: function(dateStr) {
          var t = store.todayStr();
          var yest = store.addDays(t, -1);
          if (dateStr === t) return "\u4ECA\u5929";
          if (dateStr === yest) return "\u6628\u5929";
          var parts = dateStr.split("-");
          return parseInt(parts[1], 10) + "\u6708" + parseInt(parts[2], 10) + "\u65E5";
        },
        onFilter: function(e) {
          this.setData({ filterType: e.currentTarget.dataset.id }, this.refresh);
        },
        // 空态出口：没建技能时直接送到图谱页（tab，用 switchTab）
        goAtlas: function() {
          wx.switchTab({ url: "/pages/index/index" });
        }
      });
    }
  });

  // apps/web/.gen/ast/profile.json
  var require_profile = __commonJS({
    "apps/web/.gen/ast/profile.json"(exports, module) {
      module.exports = { t: "el", tag: "root", attrs: {}, children: [{ t: "el", tag: "view", attrs: { class: "{{themeClass}} page" }, children: [{ t: "el", tag: "view", attrs: { class: "colophon" }, children: [{ t: "el", tag: "text", attrs: { class: "kicker" }, children: [{ t: "txt", v: "PROFILE \xB7 \u6570\u636E\u53EA\u5728\u672C\u673A" }], id: 4 }, { t: "el", tag: "text", attrs: { class: "pf-title" }, children: [{ t: "txt", v: "\u6211\u7684\u6863\u6848" }], id: 5 }, { t: "el", tag: "view", attrs: { class: "sheet-head" }, children: [{ t: "el", tag: "text", attrs: { class: "sheet-kicker" }, children: [{ t: "txt", v: "\u7F72\u540D" }], id: 7 }, { t: "el", tag: "text", attrs: { class: "sheet-tag" }, children: [{ t: "txt", v: "v{{version}}" }], id: 8 }], id: 6 }, { t: "el", tag: "view", attrs: { class: "sign-row" }, children: [{ t: "el", tag: "view", attrs: { class: "avatar" }, children: [{ t: "txt", v: "{{profile.name ? profile.name[0] : '\u5B66'}}" }], id: 10 }, { t: "el", tag: "view", attrs: { class: "sign-info" }, children: [{ t: "el", tag: "text", attrs: { class: "sign-name" }, children: [{ t: "txt", v: "{{profile.name}}" }], id: 12 }, { t: "el", tag: "text", attrs: { class: "sign-title" }, children: [{ t: "txt", v: "{{profile.title}}" }], id: 13 }], id: 11 }, { t: "el", tag: "view", attrs: { class: "sign-edit", bindtap: "openEdit", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u6539" }], id: 14 }], id: 9 }, { t: "el", tag: "view", attrs: { class: "impressum" }, children: [{ t: "el", tag: "view", attrs: { class: "imp-row" }, children: [{ t: "el", tag: "text", attrs: { class: "imp-key" }, children: [{ t: "txt", v: "\u7B49\u7EA7" }], id: 17 }, { t: "el", tag: "view", attrs: { class: "imp-val-row" }, children: [{ t: "el", tag: "text", attrs: { class: "imp-val" }, children: [{ t: "txt", v: "{{levelText}}" }], id: 19 }, { t: "el", tag: "text", attrs: { class: "imp-more", bindtap: "toggleLevels", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "{{showLevels ? '\u6536\u8D77' : '\u600E\u4E48\u5347'}}" }], id: 20 }], id: 18 }], id: 16 }, { t: "el", tag: "view", attrs: { class: "imp-row" }, children: [{ t: "el", tag: "text", attrs: { class: "imp-key" }, children: [{ t: "txt", v: "\u7D2F\u8BA1\u7ECF\u9A8C" }], id: 22 }, { t: "el", tag: "text", attrs: { class: "imp-val" }, children: [{ t: "txt", v: "{{stats.exp}}" }], id: 23 }], id: 21 }, { t: "el", tag: "view", attrs: { class: "imp-row" }, children: [{ t: "el", tag: "text", attrs: { class: "imp-key" }, children: [{ t: "txt", v: "\u4E0B\u4E00\u7EA7\u5DEE" }], id: 25 }, { t: "el", tag: "text", attrs: { class: "imp-val" }, children: [{ t: "txt", v: "{{nextLevel ? (nextLevel.min - stats.exp) : '\u5DF2\u8FBE\u6700\u9AD8'}}" }], id: 26 }], id: 24 }], id: 15 }, { t: "el", tag: "view", attrs: { class: "exp-track" }, children: [{ t: "el", tag: "view", attrs: { class: "exp-fill", style: "width:{{stats.levelProgress}}%" }, children: [], id: 28 }], id: 27 }, { t: "el", tag: "view", attrs: { class: "level-help", "wx:if": "{{showLevels}}" }, children: [{ t: "el", tag: "view", attrs: { class: "lv-row", "wx:for": "{{levelRows}}", "wx:key": "key" }, children: [{ t: "el", tag: "text", attrs: { class: "lv-name lv-{{item.state}}" }, children: [{ t: "txt", v: "{{item.ordinal}} {{item.name}}" }], id: 31 }, { t: "el", tag: "text", attrs: { class: "lv-range" }, children: [{ t: "txt", v: "{{item.range}}" }], id: 32 }, { t: "el", tag: "text", attrs: { class: "lv-state lv-{{item.state}}" }, children: [{ t: "txt", v: "{{item.stateText}}" }], id: 33 }], id: 30 }, { t: "el", tag: "view", attrs: { class: "lv-rule" }, children: [{ t: "el", tag: "text", attrs: { class: "lv-rule-title" }, children: [{ t: "txt", v: "\u7ECF\u9A8C\u600E\u4E48\u6765" }], id: 35 }, { t: "el", tag: "view", attrs: { class: "lv-rule-row", "wx:for": "{{expRules}}", "wx:key": "key" }, children: [{ t: "el", tag: "text", attrs: { class: "lv-rule-text" }, children: [{ t: "txt", v: "{{item.text}}" }], id: 37 }, { t: "el", tag: "text", attrs: { class: "lv-rule-val" }, children: [{ t: "txt", v: "{{item.val}}" }], id: 38 }], id: 36 }], id: 34 }], id: 29 }], id: 3 }, { t: "el", tag: "view", attrs: { class: "block", "wx:if": "{{head && head.total > 0}}" }, children: [{ t: "el", tag: "view", attrs: { class: "head-stat" }, children: [{ t: "el", tag: "view", attrs: { class: "hs-main" }, children: [{ t: "el", tag: "text", attrs: { class: "hs-num" }, children: [{ t: "txt", v: "{{head.lit}}" }], id: 42 }, { t: "el", tag: "text", attrs: { class: "hs-of" }, children: [{ t: "txt", v: "/ {{head.total}}" }], id: 43 }, { t: "el", tag: "text", attrs: { class: "hs-cap" }, children: [{ t: "txt", v: "\u9879\u5DF2\u70B9\u4EAE" }], id: 44 }], id: 41 }, { t: "el", tag: "text", attrs: { class: "hs-sub" }, children: [{ t: "txt", v: "{{head.subText}}" }], id: 45 }, { t: "el", tag: "view", attrs: { class: "hs-line" }, children: [], id: 46 }, { t: "el", tag: "view", attrs: { class: "hs-metrics" }, children: [{ t: "el", tag: "view", attrs: { class: "hs-metric" }, children: [{ t: "el", tag: "text", attrs: { class: "hs-metric-num" }, children: [{ t: "txt", v: "{{stats.streak || 0}}" }], id: 49 }, { t: "el", tag: "text", attrs: { class: "hs-metric-cap" }, children: [{ t: "txt", v: "\u8FDE\u7EED\u6253\u5361\u5929" }], id: 50 }], id: 48 }, { t: "el", tag: "view", attrs: { class: "hs-metric" }, children: [{ t: "el", tag: "text", attrs: { class: "hs-metric-num" }, children: [{ t: "txt", v: "{{stats.totalCheckins || 0}}" }], id: 52 }, { t: "el", tag: "text", attrs: { class: "hs-metric-cap" }, children: [{ t: "txt", v: "\u7D2F\u8BA1\u7EC3\u4E60\u6B21" }], id: 53 }], id: 51 }, { t: "el", tag: "view", attrs: { class: "hs-metric" }, children: [{ t: "el", tag: "text", attrs: { class: "hs-metric-num" }, children: [{ t: "txt", v: "{{awardCount}}" }], id: 55 }, { t: "el", tag: "text", attrs: { class: "hs-metric-cap" }, children: [{ t: "txt", v: "\u6210\u5C31\u5370\u679A" }], id: 56 }], id: 54 }], id: 47 }], id: 40 }], id: 39 }, { t: "el", tag: "view", attrs: { class: "block" }, children: [{ t: "el", tag: "text", attrs: { class: "block-title" }, children: [{ t: "txt", v: "\u5176\u4ED6" }], id: 58 }, { t: "el", tag: "view", attrs: { class: "table" }, children: [{ t: "el", tag: "view", attrs: { class: "t-row" }, children: [{ t: "el", tag: "text", attrs: { class: "t-key" }, children: [{ t: "txt", v: "\u5B8C\u6210\u5B50\u76EE\u6807" }], id: 61 }, { t: "el", tag: "text", attrs: { class: "t-val" }, children: [{ t: "txt", v: "{{stats.doneGoals}} / {{stats.totalGoals}}" }], id: 62 }], id: 60 }, { t: "el", tag: "view", attrs: { class: "t-row" }, children: [{ t: "el", tag: "text", attrs: { class: "t-key" }, children: [{ t: "txt", v: "\u6D3B\u8DC3\u5468\u6570" }], id: 64 }, { t: "el", tag: "text", attrs: { class: "t-val" }, children: [{ t: "txt", v: "{{stats.activeWeeks}} \u5468" }], id: 65 }], id: 63 }, { t: "el", tag: "view", attrs: { class: "t-row" }, children: [{ t: "el", tag: "text", attrs: { class: "t-key" }, children: [{ t: "txt", v: "\u70B9\u4EAE\u9886\u57DF" }], id: 67 }, { t: "el", tag: "text", attrs: { class: "t-val" }, children: [{ t: "txt", v: "{{stats.domainLitCount}}" }], id: 68 }], id: 66 }, { t: "el", tag: "view", attrs: { class: "t-row" }, children: [{ t: "el", tag: "text", attrs: { class: "t-key" }, children: [{ t: "txt", v: "\u5B66\u4E60\u8BA1\u5212" }], id: 70 }, { t: "el", tag: "text", attrs: { class: "t-val" }, children: [{ t: "txt", v: "{{stats.totalPlans}}" }], id: 71 }], id: 69 }], id: 59 }], id: 57 }, { t: "el", tag: "view", attrs: { class: "block", "wx:if": "{{domainDist && domainDist.total > 0}}" }, children: [{ t: "el", tag: "text", attrs: { class: "block-title" }, children: [{ t: "txt", v: "\u5206\u7EC4\u5206\u5E03" }], id: 73 }, { t: "el", tag: "view", attrs: { class: "dist-list" }, children: [{ t: "el", tag: "view", attrs: { class: "dist-row", "wx:for": "{{domainDist.list}}", "wx:key": "group" }, children: [{ t: "el", tag: "text", attrs: { class: "dist-name {{item.empty ? 'dist-name-empty' : ''}}" }, children: [{ t: "txt", v: "{{item.name}}" }], id: 76 }, { t: "el", tag: "view", attrs: { class: "dist-bar" }, children: [{ t: "el", tag: "view", attrs: { class: "dist-fill", style: "width:{{item.litPercent}}%; background:{{item.color}}" }, children: [], id: 78 }], id: 77 }, { t: "el", tag: "text", attrs: { class: "dist-num" }, children: [{ t: "txt", v: "{{item.count ? item.lit + '/' + item.count : '\u2014'}}" }], id: 79 }], id: 75 }], id: 74 }, { t: "el", tag: "text", attrs: { class: "dist-note" }, children: [{ t: "txt", v: "{{domainDist.touchedGroups}} \u4E2A\u5206\u7EC4\u6709\u6280\u80FD\uFF0C{{domainDist.practice}} \u6B21\u7EC3\u4E60\u5206\u5E03\u5728 {{domainDist.list.length}} \u7C7B\u91CC" }], id: 80 }], id: 72 }, { t: "el", tag: "view", attrs: { class: "block", "wx:if": "{{sealList.length > 0}}" }, children: [{ t: "el", tag: "text", attrs: { class: "block-title" }, children: [{ t: "txt", v: "\u6210\u5C31\u5370" }], id: 82 }, { t: "el", tag: "view", attrs: { class: "seal-panel" }, children: [{ t: "el", tag: "view", attrs: { class: "seal-row" }, children: [{ t: "el", tag: "view", attrs: { class: "seal-col", "wx:for": "{{sealList}}", "wx:key": "name" }, children: [{ t: "el", tag: "view", attrs: { class: "seal-face {{item.lit ? 'lit' : 'unlit'}}" }, children: [{ t: "txt", v: "{{item.glyph}}" }], id: 86 }, { t: "el", tag: "text", attrs: { class: "seal-name" }, children: [{ t: "txt", v: "{{item.name}}" }], id: 87 }], id: 85 }], id: 84 }], id: 83 }], id: 81 }, { t: "el", tag: "view", attrs: { class: "block" }, children: [{ t: "el", tag: "text", attrs: { class: "block-title" }, children: [{ t: "txt", v: "\u5916\u89C2" }], id: 89 }, { t: "el", tag: "view", attrs: { class: "theme-row" }, children: [{ t: "el", tag: "view", attrs: { class: "theme-cell {{themeId === item.id ? 'theme-cell-on' : ''}}", "wx:for": "{{themes}}", "wx:key": "id", "data-id": "{{item.id}}", bindtap: "onThemeTap", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "el", tag: "view", attrs: { class: "theme-swatch", style: "background:{{item.accent}}" }, children: [], id: 92 }, { t: "el", tag: "text", attrs: { class: "theme-name" }, children: [{ t: "txt", v: "{{item.name}}" }], id: 93 }, { t: "el", tag: "text", attrs: { class: "theme-note" }, children: [{ t: "txt", v: "{{item.note}}" }], id: 94 }], id: 91 }], id: 90 }, { t: "el", tag: "text", attrs: { class: "data-note" }, children: [{ t: "txt", v: "\u53EA\u6362\u5F3A\u8C03\u8272\uFF0C\u7EB8\u4E0E\u58A8\u4E0D\u52A8\u3002\u9009\u4E2D\u8272\u4F1A\u540C\u6B65\u5230\u5E95\u90E8\u5BFC\u822A\u3002" }], id: 95 }], id: 88 }, { t: "el", tag: "view", attrs: { class: "block" }, children: [{ t: "el", tag: "text", attrs: { class: "block-title" }, children: [{ t: "txt", v: "\u53BB\u522B\u5904\u770B" }], id: 97 }, { t: "el", tag: "view", attrs: { class: "table" }, children: [{ t: "el", tag: "view", attrs: { class: "t-row t-link", bindtap: "goBadges", "hover-class": "pressed-soft", "hover-stay-time": "80" }, children: [{ t: "el", tag: "text", attrs: { class: "t-key" }, children: [{ t: "txt", v: "\u5FBD\u7AE0\u5370\u8C31" }], id: 100 }, { t: "el", tag: "text", attrs: { class: "t-arrow" }, children: [{ t: "txt", v: "\u203A" }], id: 101 }], id: 99 }, { t: "el", tag: "view", attrs: { class: "t-row t-link", bindtap: "goPractice", "hover-class": "pressed-soft", "hover-stay-time": "80" }, children: [{ t: "el", tag: "text", attrs: { class: "t-key" }, children: [{ t: "txt", v: "\u7EC3\u4E60\u8BB0\u5F55" }], id: 103 }, { t: "el", tag: "text", attrs: { class: "t-arrow" }, children: [{ t: "txt", v: "\u203A" }], id: 104 }], id: 102 }, { t: "el", tag: "view", attrs: { class: "t-row t-link", bindtap: "goTimeline", "hover-class": "pressed-soft", "hover-stay-time": "80" }, children: [{ t: "el", tag: "text", attrs: { class: "t-key" }, children: [{ t: "txt", v: "\u6210\u957F\u6D41\u6C34" }], id: 106 }, { t: "el", tag: "text", attrs: { class: "t-arrow" }, children: [{ t: "txt", v: "\u203A" }], id: 107 }], id: 105 }], id: 98 }], id: 96 }, { t: "el", tag: "view", attrs: { class: "block" }, children: [{ t: "el", tag: "text", attrs: { class: "block-title" }, children: [{ t: "txt", v: "\u6570\u636E" }], id: 109 }, { t: "el", tag: "view", attrs: { class: "table" }, children: [{ t: "el", tag: "view", attrs: { class: "t-row t-link", bindtap: "onGrowthCard", "hover-class": "pressed-soft", "hover-stay-time": "80" }, children: [{ t: "el", tag: "text", attrs: { class: "t-key" }, children: [{ t: "txt", v: "\u751F\u6210\u6210\u957F\u5361\u7247" }], id: 112 }, { t: "el", tag: "text", attrs: { class: "t-arrow" }, children: [{ t: "txt", v: "\u203A" }], id: 113 }], id: 111 }, { t: "el", tag: "view", attrs: { class: "t-row t-link", bindtap: "openRecipe", "hover-class": "pressed-soft", "hover-stay-time": "80" }, children: [{ t: "el", tag: "text", attrs: { class: "t-key" }, children: [{ t: "txt", v: "\u5BFC\u51FA\u6280\u80FD\u914D\u65B9" }], id: 115 }, { t: "el", tag: "text", attrs: { class: "t-arrow" }, children: [{ t: "txt", v: "\u203A" }], id: 116 }], id: 114 }, { t: "el", tag: "view", attrs: { class: "t-row t-link", bindtap: "onExport", "hover-class": "pressed-soft", "hover-stay-time": "80" }, children: [{ t: "el", tag: "text", attrs: { class: "t-key" }, children: [{ t: "txt", v: "\u5BFC\u51FA\u5907\u4EFD" }], id: 118 }, { t: "el", tag: "text", attrs: { class: "t-arrow" }, children: [{ t: "txt", v: "\u203A" }], id: 119 }], id: 117 }, { t: "el", tag: "view", attrs: { class: "t-row t-link", bindtap: "openImport", "hover-class": "pressed-soft", "hover-stay-time": "80" }, children: [{ t: "el", tag: "text", attrs: { class: "t-key" }, children: [{ t: "txt", v: "\u5BFC\u5165\u5907\u4EFD" }], id: 121 }, { t: "el", tag: "text", attrs: { class: "t-arrow" }, children: [{ t: "txt", v: "\u203A" }], id: 122 }], id: 120 }, { t: "el", tag: "view", attrs: { class: "t-row t-link", bindtap: "onReset", "hover-class": "pressed-soft", "hover-stay-time": "80" }, children: [{ t: "el", tag: "text", attrs: { class: "t-key" }, children: [{ t: "txt", v: "\u6062\u590D\u793A\u4F8B" }], id: 124 }, { t: "el", tag: "text", attrs: { class: "t-arrow" }, children: [{ t: "txt", v: "\u203A" }], id: 125 }], id: 123 }, { t: "el", tag: "view", attrs: { class: "t-row t-link", bindtap: "onClear", "hover-class": "pressed-soft", "hover-stay-time": "80" }, children: [{ t: "el", tag: "text", attrs: { class: "t-key t-danger" }, children: [{ t: "txt", v: "\u6E05\u7A7A\u5168\u90E8" }], id: 127 }, { t: "el", tag: "text", attrs: { class: "t-arrow" }, children: [{ t: "txt", v: "\u203A" }], id: 128 }], id: 126 }], id: 110 }, { t: "el", tag: "view", attrs: { class: "del-block", "wx:if": "{{deletedSkills.length > 0}}" }, children: [{ t: "el", tag: "text", attrs: { class: "del-title" }, children: [{ t: "txt", v: "\u5DF2\u5220\u9664\u6280\u80FD\uFF08{{deletedSkills.length}}\uFF09" }], id: 130 }, { t: "el", tag: "view", attrs: { class: "del-row", "wx:for": "{{deletedSkills}}", "wx:key": "id" }, children: [{ t: "el", tag: "view", attrs: { class: "del-main" }, children: [{ t: "el", tag: "text", attrs: { class: "del-name" }, children: [{ t: "txt", v: "{{item.name}}" }], id: 133 }, { t: "el", tag: "text", attrs: { class: "del-date", "wx:if": "{{item.deletedLabel}}" }, children: [{ t: "txt", v: "\u5220\u4E8E {{item.deletedLabel}}" }], id: 134 }], id: 132 }, { t: "el", tag: "text", attrs: { class: "del-act", "data-id": "{{item.id}}", bindtap: "onRestoreSkill", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u6062\u590D" }], id: 135 }], id: 131 }], id: 129 }, { t: "el", tag: "text", attrs: { class: "data-note", "wx:if": "{{mirrorOn}}" }, children: [{ t: "txt", v: "\u5DF2\u5F00\u542F\u672C\u673A\u515C\u5E95\uFF1A\u5FAE\u4FE1\u300C\u6E05\u7406\u7F13\u5B58\u300D\u4E0D\u4F1A\u4E22\u6570\u636E\u3002" }], id: 136 }, { t: "el", tag: "text", attrs: { class: "data-note", "wx:if": "{{stats.exportCount > 0}}" }, children: [{ t: "txt", v: "\u5DF2\u5BFC\u51FA\u5907\u4EFD {{stats.exportCount}} \u6B21\u3002\u5BFC\u51FA\u4E0D\u4F1A\u81EA\u52A8\u4E0A\u4F20\uFF0C\u5907\u4EFD\u53EA\u5728\u4F60\u590D\u5236\u5230\u7684\u5730\u65B9\u3002" }], id: 137 }, { t: "el", tag: "text", attrs: { class: "data-warn {{storage.over ? 'data-warn-over' : ''}}", "wx:if": "{{storage}}" }, children: [{ t: "txt", v: "{{storage.text}}" }], id: 138 }, { t: "el", tag: "text", attrs: { class: "data-note" }, children: [{ t: "txt", v: "\u5220\u6389\u5C0F\u7A0B\u5E8F\u3001\u6362\u624B\u673A\u3001\u5378\u8F7D\u5FAE\u4FE1\u4ECD\u4F1A\u4E22\u3002\u6362\u8BBE\u5907\u524D\u8BF7\u5148\u5BFC\u51FA\u5907\u4EFD\u3002" }], id: 139 }], id: 108 }, { t: "el", tag: "view", attrs: { class: "colophon-foot" }, children: [{ t: "el", tag: "text", attrs: {}, children: [{ t: "txt", v: "\u6570\u636E\u53EA\u5B58\u5728\u8FD9\u53F0\u624B\u673A\u4E0A\uFF0C\u4E0D\u4E0A\u4F20\u4EFB\u4F55\u670D\u52A1\u5668\u3002" }], id: 141 }], id: 140 }, { t: "el", tag: "view", attrs: { class: "bottom-space" }, children: [], id: 142 }], id: 2 }, { t: "el", tag: "view", attrs: { class: "{{themeClass}} mask", "wx:if": "{{showEdit}}", bindtap: "closeEdit" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-panel", catchtap: "noop" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-grip" }, children: [], id: 145 }, { t: "el", tag: "text", attrs: { class: "sheet-title" }, children: [{ t: "txt", v: "\u7F16\u8F91\u7F72\u540D" }], id: 146 }, { t: "el", tag: "text", attrs: { class: "sheet-sub" }, children: [{ t: "txt", v: "\u8FD9\u4E00\u9875\u5199\u7ED9\u81EA\u5DF1\u7684\uFF0C\u4E0D\u5BF9\u5916" }], id: 147 }, { t: "el", tag: "view", attrs: { class: "field" }, children: [{ t: "el", tag: "text", attrs: { class: "field-label" }, children: [{ t: "txt", v: "\u6635\u79F0" }], id: 149 }, { t: "el", tag: "view", attrs: { class: "field-box {{nameFocus ? 'focused' : ''}}" }, children: [{ t: "el", tag: "input", attrs: { class: "field-input", value: "{{editName}}", bindinput: "onEditName", bindfocus: "onNameFocus", bindblur: "onNameBlur", maxlength: "12", placeholder: "\u4F60\u7684\u6635\u79F0", "placeholder-class": "field-ph", "cursor-spacing": "24" }, children: [], id: 151 }, { t: "el", tag: "text", attrs: { class: "field-count" }, children: [{ t: "txt", v: "{{editName.length}}/12" }], id: 152 }], id: 150 }], id: 148 }, { t: "el", tag: "view", attrs: { class: "field" }, children: [{ t: "el", tag: "text", attrs: { class: "field-label" }, children: [{ t: "txt", v: "\u4E00\u53E5\u8BDD" }], id: 154 }, { t: "el", tag: "view", attrs: { class: "field-box {{titleFocus ? 'focused' : ''}}" }, children: [{ t: "el", tag: "input", attrs: { class: "field-input", value: "{{editTitle}}", bindinput: "onEditTitle", bindfocus: "onTitleFocus", bindblur: "onTitleBlur", maxlength: "40", placeholder: "\u5199\u7ED9\u81EA\u5DF1\u7684\u4E00\u53E5\u8BDD", "placeholder-class": "field-ph", "cursor-spacing": "24" }, children: [], id: 156 }, { t: "el", tag: "text", attrs: { class: "field-count" }, children: [{ t: "txt", v: "{{editTitle.length}}/40" }], id: 157 }], id: 155 }], id: 153 }, { t: "el", tag: "view", attrs: { class: "sheet-actions" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-btn ghost", bindtap: "closeEdit", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u53D6\u6D88" }], id: 159 }, { t: "el", tag: "view", attrs: { class: "sheet-btn {{editName ? 'solid' : 'disabled'}}", bindtap: "saveProfile", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u4FDD\u5B58" }], id: 160 }], id: 158 }], id: 144 }], id: 143 }, { t: "el", tag: "view", attrs: { class: "{{themeClass}} mask", "wx:if": "{{showImport}}", bindtap: "closeImport" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-panel", catchtap: "noop" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-grip" }, children: [], id: 163 }, { t: "el", tag: "text", attrs: { class: "sheet-title" }, children: [{ t: "txt", v: "\u5BFC\u5165\u5907\u4EFD" }], id: 164 }, { t: "el", tag: "text", attrs: { class: "sheet-sub" }, children: [{ t: "txt", v: "\u7C98\u8D34\u4E4B\u524D\u5BFC\u51FA\u7684\u6574\u6BB5\u5185\u5BB9\uFF0C\u4F1A\u8986\u76D6\u5F53\u524D\u6570\u636E" }], id: 165 }, { t: "el", tag: "view", attrs: { class: "field" }, children: [{ t: "el", tag: "text", attrs: { class: "field-label" }, children: [{ t: "txt", v: "\u5907\u4EFD\u5185\u5BB9" }], id: 167 }, { t: "el", tag: "view", attrs: { class: "field-box field-area-box {{importFocus ? 'focused' : ''}}" }, children: [{ t: "el", tag: "textarea", attrs: { class: "field-area", placeholder: "\u7C98\u8D34 JSON \u5185\u5BB9", "placeholder-class": "field-ph", value: "{{importText}}", bindinput: "onImportInput", bindfocus: "onImportFocus", bindblur: "onImportBlur", maxlength: "-1", "cursor-spacing": "24" }, children: [], id: 169 }], id: 168 }], id: 166 }, { t: "el", tag: "view", attrs: { class: "pv-card", "wx:if": "{{importPreview}}" }, children: [{ t: "el", tag: "view", attrs: { class: "pv-row" }, children: [{ t: "el", tag: "text", attrs: { class: "pv-key" }, children: [{ t: "txt", v: "\u5BFC\u51FA\u65F6\u95F4" }], id: 172 }, { t: "el", tag: "text", attrs: { class: "pv-val" }, children: [{ t: "txt", v: "{{importPreview.exportedDate || '\u672A\u6807\u6CE8\uFF08\u65E7\u7248\u5907\u4EFD\uFF09'}}" }], id: 173 }], id: 171 }, { t: "el", tag: "view", attrs: { class: "pv-row" }, children: [{ t: "el", tag: "text", attrs: { class: "pv-key" }, children: [{ t: "txt", v: "\u6280\u80FD" }], id: 175 }, { t: "el", tag: "text", attrs: { class: "pv-val" }, children: [{ t: "txt", v: "{{importPreview.current.skills}} \u2192 {{importPreview.backup.skills}}" }], id: 176 }], id: 174 }, { t: "el", tag: "view", attrs: { class: "pv-row" }, children: [{ t: "el", tag: "text", attrs: { class: "pv-key" }, children: [{ t: "txt", v: "\u7EC3\u4E60\u8BB0\u5F55" }], id: 178 }, { t: "el", tag: "text", attrs: { class: "pv-val" }, children: [{ t: "txt", v: "{{importPreview.current.checkins}} \u2192 {{importPreview.backup.checkins}}" }], id: 179 }], id: 177 }, { t: "el", tag: "view", attrs: { class: "pv-row" }, children: [{ t: "el", tag: "text", attrs: { class: "pv-key" }, children: [{ t: "txt", v: "\u8BA1\u5212" }], id: 181 }, { t: "el", tag: "text", attrs: { class: "pv-val" }, children: [{ t: "txt", v: "{{importPreview.current.plans}} \u2192 {{importPreview.backup.plans}}" }], id: 182 }], id: 180 }, { t: "el", tag: "text", attrs: { class: "pv-warn", "wx:if": "{{importPreview.willOverwrite}}" }, children: [{ t: "txt", v: "\u5BFC\u5165\u4F1A\u8986\u76D6\u5F53\u524D\u5168\u90E8\u6570\u636E\uFF0C\u4E0D\u53EF\u64A4\u9500\u3002\u5EFA\u8BAE\u5148\u5BFC\u51FA\u4E00\u6B21\u5F53\u524D\u5907\u4EFD\u3002" }], id: 183 }], id: 170 }, { t: "el", tag: "view", attrs: { class: "sheet-actions" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-btn ghost", bindtap: "closeImport", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u53D6\u6D88" }], id: 185 }, { t: "el", tag: "view", attrs: { class: "sheet-btn {{importText ? 'solid' : 'disabled'}}", "wx:if": "{{!importPreview}}", bindtap: "onImportPreview", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u9884\u89C8\u5DEE\u5F02" }], id: 186 }, { t: "el", tag: "view", attrs: { class: "sheet-btn solid", "wx:else": true, bindtap: "confirmImport", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u8986\u76D6\u5BFC\u5165" }], id: 187 }], id: 184 }], id: 162 }], id: 161 }, { t: "el", tag: "view", attrs: { class: "{{themeClass}} mask", "wx:if": "{{showRecipe}}", bindtap: "closeRecipe" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-panel", catchtap: "noop" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-grip" }, children: [], id: 190 }, { t: "el", tag: "text", attrs: { class: "sheet-title" }, children: [{ t: "txt", v: "\u5BFC\u51FA\u6280\u80FD\u914D\u65B9" }], id: 191 }, { t: "el", tag: "text", attrs: { class: "sheet-sub" }, children: [{ t: "txt", v: "\u53EA\u542B\u540D\u79F0\u3001\u9886\u57DF\u3001\u76EE\u6807\u4E0E\u5B50\u76EE\u6807\uFF0C\u4E0D\u542B\u7EC3\u4E60\u5FC3\u5F97" }], id: 192 }, { t: "el", tag: "view", attrs: { class: "field" }, children: [{ t: "el", tag: "text", attrs: { class: "field-label" }, children: [{ t: "txt", v: "\u9009\u62E9\u6280\u80FD" }], id: 194 }, { t: "el", tag: "picker", attrs: { mode: "selector", range: "{{recipeSkillNames}}", value: "{{recipeSkillIndex}}", bindchange: "onRecipeSkillChange" }, children: [{ t: "el", tag: "view", attrs: { class: "field-box field-pick" }, children: [{ t: "el", tag: "text", attrs: { class: "field-pick-val" }, children: [{ t: "txt", v: "{{recipeSkillNames[recipeSkillIndex]}}" }], id: 197 }, { t: "el", tag: "text", attrs: { class: "field-pick-arrow" }, children: [{ t: "txt", v: "\u25BE" }], id: 198 }], id: 196 }], id: 195 }], id: 193 }, { t: "el", tag: "view", attrs: { class: "recipe-preview" }, children: [{ t: "txt", v: "{{recipeText}}" }], id: 199 }, { t: "el", tag: "view", attrs: { class: "sheet-actions" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-btn ghost", bindtap: "closeRecipe", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u53D6\u6D88" }], id: 201 }, { t: "el", tag: "view", attrs: { class: "sheet-btn solid", bindtap: "confirmRecipe", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u590D\u5236\u914D\u65B9" }], id: 202 }], id: 200 }], id: 189 }], id: 188 }], id: 1 };
    }
  });

  // apps/miniprogram/pages/profile/profile.js
  var require_profile2 = __commonJS({
    "apps/miniprogram/pages/profile/profile.js"() {
      var store = require_store();
      var rules = require_rules();
      var view = require_atlas_view();
      var themeApply = require_theme_apply();
      var theme = require_theme();
      var ORDINALS = ["\u4E00\u7EA7", "\u4E8C\u7EA7", "\u4E09\u7EA7", "\u56DB\u7EA7", "\u4E94\u7EA7", "\u516D\u7EA7"];
      Page({
        data: {
          profile: {},
          stats: {},
          level: {},
          nextLevel: null,
          showEdit: false,
          editName: "",
          editTitle: "",
          showImport: false,
          importText: "",
          // FR-27：导入差异预览（粘贴后点预览才生成；未预览时 confirmImport 只提示先预览）
          importPreview: null,
          // FR-26：可恢复的已删除技能
          deletedSkills: [],
          version: "1.0",
          head: null,
          mirrorOn: false,
          themes: [],
          themeId: "ink",
          showLevels: false,
          levelText: "",
          levelRows: [],
          expRules: [],
          domainDist: null,
          // V2.0：成就印概览 + 成长卡片 / 技能配方（Q3：仅本地生成文本）
          awardCount: 0,
          sealList: [],
          showRecipe: false,
          recipeSkillNames: [],
          recipeSkillIndex: 0,
          recipeText: "",
          // 容量：只在接近微信单 key 1MB 上限时才说。平时不显示——
          // "已用 3%" 是纯噪音，用户既不关心也无从行动。
          storage: null,
          nameFocus: false,
          titleFocus: false,
          importFocus: false,
          themeClass: "theme-ink"
        },
        onShow: function() {
          themeApply.applyTo(this);
          this.refresh();
        },
        refresh: function() {
          var d = store.getState().data;
          var nodes = view.deriveNodes(d.skills);
          var badges = (d.badges || []).filter(function(b) {
            return b.kind === "achievement";
          });
          var awardCount = 0;
          for (var bi = 0; bi < badges.length; bi++) if (badges[bi].earned) awardCount++;
          function catEarned(cat) {
            for (var k = 0; k < badges.length; k++) if (badges[k].category === cat && badges[k].earned) return true;
            return false;
          }
          var sealList = [
            { glyph: "\u521D", name: "\u8D77\u6B65", lit: catEarned("start") },
            { glyph: "\u6052", name: "\u575A\u6301", lit: catEarned("persist") },
            { glyph: "\u4F0D", name: "\u70B9\u4EAE", lit: catEarned("light") },
            { glyph: "\u4E13", name: "\u7CBE\u8FDB", lit: catEarned("depth") }
          ];
          this.setData({
            profile: d.profile,
            stats: d.stats,
            awardCount,
            sealList,
            level: d.stats.level,
            nextLevel: d.stats.nextLevel,
            // 等级行：不再渲染 emoji，改成「见习者 · 二级」
            levelText: this.levelLine(d.stats.level, d.stats.levelIndex || 0),
            // 主指标收敛：这里不再重复一遍所有数字，只给一个"我在变强"的答案
            head: view.headStat(d.stats, d.skills, d.checkins),
            // 分组分布：9 组摊开，空的那块也留着——它本身就是信息
            domainDist: view.domainDistribution(nodes, d.groups, d.checkins),
            // 镜像是否真的在：不打空头支票，能显示才说"已开启自动兜底"
            mirrorOn: store.hasMirror(),
            // 主题：两套强调色，切换即时生效
            themes: theme.THEMES,
            themeId: d.theme || theme.DEFAULT_THEME,
            // 等级：把"怎么升级"讲清楚，否则等级只是个看不懂的标签
            levelRows: this.buildLevelRows(d.levels, d.stats),
            // 容量预警：接近 80% 才提示，平时不占位置
            storage: this.storageWarn(),
            // FR-26：回收站清单（空列表时不渲染区块）
            deletedSkills: store.listDeletedSkills().data || []
          });
        },
        // 存储容量：微信单 key 上限 1MB，接近时提前说，别等到写入失败才报错。
        // 换算成人能理解的说法（KB / 已用百分比），而不是甩一串字节数。
        storageWarn: function() {
          var res = store.getStorageInfo();
          if (res.error || !res.data) return null;
          var s = res.data;
          if (!s.warn) return null;
          return {
            over: !!s.overLimit,
            usedKB: Math.round(s.bytes / 1024),
            limitKB: Math.round(s.limit / 1024),
            percent: Math.min(100, Math.round(s.bytes / s.limit * 100)),
            text: s.overLimit ? "\u6570\u636E\u5DF2\u8D85\u51FA\u5355\u4E2A\u5B58\u50A8\u4E0A\u9650\uFF0C\u65B0\u7684\u8BB0\u5F55\u53EF\u80FD\u5B58\u4E0D\u8FDB\u53BB\u3002\u8BF7\u5148\u5BFC\u51FA\u5907\u4EFD\u3002" : "\u6570\u636E\u91CF\u5DF2\u63A5\u8FD1\u4E0A\u9650\uFF08" + Math.round(s.bytes / 1024) + "KB / " + Math.round(s.limit / 1024) + "KB\uFF09\uFF0C\u5EFA\u8BAE\u5BFC\u51FA\u5907\u4EFD\u3002"
          };
        },
        // 等级表：每一级要多少经验、还差多少、当前在哪一级。
        // 经验规则也一并列出——用户看到"275"时应该能自己算出它怎么来的。
        // 图标不再渲染 emoji：六级用「一级…六级」的中文序数说话，
        // 它比 🌱🌿🌳 更准确（emoji 谁大谁小全靠猜），也符合「墨与纸」不用彩色图形的约定。
        buildLevelRows: function(levels, stats) {
          var list = Array.isArray(levels) ? levels : [];
          var exp = stats && stats.exp || 0;
          var curIdx = stats && stats.levelIndex || 0;
          var rows = [];
          for (var i = 0; i < list.length; i++) {
            var lv = list[i];
            var nextMin = i + 1 < list.length ? list[i + 1].min : null;
            rows.push({
              key: "lv" + i,
              ordinal: ORDINALS[i] || i + 1 + " \u7EA7",
              name: lv.name,
              range: nextMin === null ? lv.min + " \u7ECF\u9A8C\u4EE5\u4E0A" : lv.min + " \u2013 " + (nextMin - 1) + " \u7ECF\u9A8C",
              state: i < curIdx ? "past" : i === curIdx ? "now" : "next",
              stateText: i < curIdx ? "\u5DF2\u8FC7" : i === curIdx ? "\u5F53\u524D" : "\u8FD8\u5DEE " + (lv.min - exp)
            });
          }
          return rows;
        },
        // 当前等级的一行文字：「见习者 · 二级」
        levelLine: function(level, idx) {
          var name = level && level.name || "\u521D\u5B66\u8005";
          return name + " \xB7 " + (ORDINALS[idx] || "\u4E00\u7EA7");
        },
        // 经验规则：写死不如从代码里来，但规则本身是常量，这里明确列出便于用户理解
        buildExpRules: function() {
          return [
            { key: "e1", text: "\u5B8C\u6210\u4E00\u4E2A\u5B50\u76EE\u6807", val: "+10" },
            { key: "e2", text: "\u70B9\u4EAE\u4E00\u4E2A\u6280\u80FD", val: "+50" },
            { key: "e3", text: "\u6253\u5361\u4E00\u6B21", val: "+5" }
          ];
        },
        toggleLevels: function() {
          this.setData({ showLevels: !this.data.showLevels, expRules: this.buildExpRules() });
        },
        // 切主题：写库 + 立即同步 tabBar；失败要说人话而不是静默
        onThemeTap: function(e) {
          var id = e.currentTarget.dataset.id;
          if (id === this.data.themeId) return;
          var res = themeApply.switchTo(id);
          if (!res.ok) {
            wx.showToast({ title: "\u5207\u6362\u5931\u8D25", icon: "none" });
            return;
          }
          themeApply.applyTo(this);
          this.setData({ themeId: res.theme });
        },
        openEdit: function() {
          this.setData({ showEdit: true, editName: this.data.profile.name || "", editTitle: this.data.profile.title || "", nameFocus: false, titleFocus: false });
        },
        closeEdit: function() {
          this.setData({ showEdit: false });
        },
        // 弹层内部空手势的落点，也是 chip 的「点掉选中」入口之外唯一的空处理器。
        // 必须是有名字的函数：catchtap="" 是空字符串，实测拦不住冒泡，
        // 点弹层里的空白/文字就会直接关掉弹层。
        noop: function() {
        },
        onEditName: function(e) {
          this.setData({ editName: e.detail.value });
        },
        onEditTitle: function(e) {
          this.setData({ editTitle: e.detail.value });
        },
        onNameFocus: function() {
          this.setData({ nameFocus: true });
        },
        onNameBlur: function() {
          this.setData({ nameFocus: false });
        },
        onTitleFocus: function() {
          this.setData({ titleFocus: true });
        },
        onTitleBlur: function() {
          this.setData({ titleFocus: false });
        },
        onImportFocus: function() {
          this.setData({ importFocus: true });
        },
        onImportBlur: function() {
          this.setData({ importFocus: false });
        },
        saveProfile: function() {
          if (!this.data.editName.trim()) {
            wx.showToast({ title: "\u8BF7\u8F93\u5165\u6635\u79F0", icon: "none" });
            return;
          }
          store.updateProfile({ name: this.data.editName.trim(), title: this.data.editTitle.trim() });
          this.setData({ showEdit: false });
          this.refresh();
          wx.showToast({ title: "\u5DF2\u4FDD\u5B58", icon: "none" });
        },
        // 导出备份：复制 JSON 到剪贴板。
        // 只有复制真的成功才记一次导出（M3 备份意识指标）——用户取消或复制失败不算备份过。
        onExport: function() {
          var res = store.exportData();
          wx.setClipboardData({
            data: res.data,
            success: function() {
              store.recordExport();
              wx.showModal({ title: "\u5DF2\u590D\u5236\u5907\u4EFD\u6570\u636E", content: "\u5907\u4EFD\u5185\u5BB9\u5DF2\u590D\u5236\u5230\u526A\u8D34\u677F\uFF0C\u8BF7\u7C98\u8D34\u4FDD\u5B58\u5230\u5907\u5FD8\u5F55\u6216\u6587\u4EF6\uFF0C\u4EE5\u4FBF\u65E5\u540E\u6062\u590D\u3002", showCancel: false });
            }
          });
        },
        openImport: function() {
          this.setData({ showImport: true, importText: "", importPreview: null, importFocus: false });
        },
        closeImport: function() {
          this.setData({ showImport: false, importPreview: null });
        },
        onImportInput: function(e) {
          this.setData({ importText: e.detail.value, importPreview: null });
        },
        // FR-27：粘贴后先预览差异，再决定是否覆盖导入
        onImportPreview: function() {
          var text = this.data.importText.trim();
          if (!text) {
            wx.showToast({ title: "\u8BF7\u7C98\u8D34\u5907\u4EFD\u5185\u5BB9", icon: "none" });
            return;
          }
          var res = store.previewImport(text);
          if (res.error) {
            wx.showToast({ title: rules.errorText(res.error), icon: "none" });
            this.setData({ importPreview: null });
            return;
          }
          this.setData({ importPreview: res.data });
        },
        confirmImport: function() {
          var self = this;
          if (!this.data.importText.trim()) {
            wx.showToast({ title: "\u8BF7\u7C98\u8D34\u5907\u4EFD\u5185\u5BB9", icon: "none" });
            return;
          }
          if (!this.data.importPreview) {
            wx.showToast({ title: "\u5148\u70B9\u300C\u9884\u89C8\u5DEE\u5F02\u300D\u770B\u770B\u4F1A\u53D8\u4EC0\u4E48", icon: "none" });
            return;
          }
          var pv = this.data.importPreview;
          wx.showModal({
            title: "\u8986\u76D6\u5BFC\u5165",
            content: "\u5C06\u7528\u5907\u4EFD\u8986\u76D6\u5F53\u524D\u5168\u90E8\u6570\u636E\uFF08\u6280\u80FD " + pv.current.skills + " \u2192 " + pv.backup.skills + "\uFF0C\u7EC3\u4E60 " + pv.current.checkins + " \u2192 " + pv.backup.checkins + "\uFF09\uFF0C\u786E\u8BA4\u7EE7\u7EED\uFF1F",
            confirmText: "\u8986\u76D6\u5BFC\u5165",
            confirmColor: themeApply.confirmColor(),
            success: function(r) {
              if (!r.confirm) return;
              var res = store.importData(self.data.importText);
              if (res.error) {
                wx.showToast({ title: rules.errorText(res.error), icon: "none" });
                return;
              }
              self.setData({ showImport: false, importPreview: null });
              self.refresh();
              wx.showToast({ title: "\u5BFC\u5165\u6210\u529F", icon: "none" });
            }
          });
        },
        // FR-26：恢复已删除的技能（连带恢复同次级联删除的练习与计划）
        onRestoreSkill: function(e) {
          var id = e.currentTarget.dataset.id;
          if (!id) return;
          var res = store.restoreSkill(id);
          if (res.error) {
            wx.showToast({ title: rules.errorText(res.error), icon: "none" });
            return;
          }
          this.refresh();
          wx.showToast({ title: "\u5DF2\u6062\u590D", icon: "none" });
        },
        onReset: function() {
          var self = this;
          wx.showModal({
            title: "\u6062\u590D\u793A\u4F8B\u6570\u636E",
            content: "\u5C06\u6E05\u7A7A\u5F53\u524D\u6570\u636E\u5E76\u6062\u590D\u4E3A\u5185\u7F6E\u793A\u4F8B\uFF0C\u786E\u8BA4\u7EE7\u7EED\uFF1F",
            confirmColor: themeApply.confirmColor(),
            success: function(r) {
              if (r.confirm) {
                store.resetToSeed();
                self.refresh();
                wx.showToast({ title: "\u5DF2\u6062\u590D\u793A\u4F8B", icon: "none" });
              }
            }
          });
        },
        onClear: function() {
          var self = this;
          wx.showModal({
            title: "\u6E05\u7A7A\u6240\u6709\u6570\u636E",
            content: "\u6B64\u64CD\u4F5C\u4E0D\u53EF\u6062\u590D\uFF0C\u786E\u8BA4\u6E05\u7A7A\u5168\u90E8\u6280\u80FD\u4E0E\u8BB0\u5F55\uFF1F",
            confirmColor: themeApply.confirmColor(),
            success: function(r) {
              if (r.confirm) {
                store.clearAll();
                self.refresh();
                wx.showToast({ title: "\u5DF2\u6E05\u7A7A", icon: "none" });
              }
            }
          });
        },
        // Q3：成长卡片与配方仅本地生成纯文本（不含心得），由用户自行发送
        onGrowthCard: function() {
          var res = store.buildGrowthCard();
          if (res.error) {
            wx.showToast({ title: "\u751F\u6210\u5931\u8D25", icon: "none" });
            return;
          }
          wx.setClipboardData({
            data: res.data,
            success: function() {
              wx.showToast({ title: "\u6210\u957F\u5361\u7247\u5DF2\u590D\u5236", icon: "none" });
            }
          });
        },
        openRecipe: function() {
          var nodes = view.deriveNodes(store.getState().data.skills);
          if (!nodes.length) {
            wx.showToast({ title: "\u8FD8\u6CA1\u6709\u6280\u80FD\u53EF\u5BFC\u51FA\u914D\u65B9", icon: "none" });
            return;
          }
          var names = [];
          for (var i = 0; i < nodes.length; i++) names.push(nodes[i].name);
          var first = store.buildRecipe(nodes[0].id);
          this.setData({
            showRecipe: true,
            recipeSkillNames: names,
            recipeSkillIndex: 0,
            recipeText: first.data || ""
          });
        },
        closeRecipe: function() {
          this.setData({ showRecipe: false });
        },
        onRecipeSkillChange: function(e) {
          var idx = parseInt(e.detail.value, 10) || 0;
          var nodes = view.deriveNodes(store.getState().data.skills);
          var text = nodes[idx] ? store.buildRecipe(nodes[idx].id).data || "" : "";
          this.setData({ recipeSkillIndex: idx, recipeText: text });
        },
        confirmRecipe: function() {
          var self = this;
          if (!this.data.recipeText) {
            wx.showToast({ title: "\u5148\u9009\u4E00\u9879\u6280\u80FD", icon: "none" });
            return;
          }
          wx.setClipboardData({
            data: this.data.recipeText,
            success: function() {
              self.setData({ showRecipe: false });
              wx.showToast({ title: "\u6280\u80FD\u914D\u65B9\u5DF2\u590D\u5236", icon: "none" });
            }
          });
        },
        goBadges: function() {
          wx.switchTab({ url: "/pages/badges/badges" });
        },
        // 练习记录是全屏页（非 tab），从「我的」进去看全部技能的历史
        goPractice: function() {
          wx.navigateTo({ url: "/pages/practice/practice" });
        },
        goTimeline: function() {
          wx.switchTab({ url: "/pages/timeline/timeline" });
        }
      });
    }
  });

  // apps/web/.gen/ast/catalog.json
  var require_catalog = __commonJS({
    "apps/web/.gen/ast/catalog.json"(exports, module) {
      module.exports = { t: "el", tag: "root", attrs: {}, children: [{ t: "el", tag: "view", attrs: { class: "{{themeClass}} page" }, children: [{ t: "el", tag: "view", attrs: { class: "catalog-head" }, children: [{ t: "el", tag: "text", attrs: { class: "catalog-title" }, children: [{ t: "txt", v: "\u6280\u80FD\u76EE\u5F55" }], id: 4 }, { t: "el", tag: "text", attrs: { class: "catalog-count" }, children: [{ t: "txt", v: "\u5171 {{totalCount}} \u9879" }], id: 5 }], id: 3 }, { t: "el", tag: "view", attrs: { class: "discover-banner" }, children: [{ t: "el", tag: "text", attrs: { class: "kicker" }, children: [{ t: "txt", v: "\u53D1\u73B0\u6280\u80FD \xB7 \u4E0D\u7528\u5148\u5EFA\u6863" }], id: 7 }, { t: "el", tag: "text", attrs: { class: "discover-title" }, children: [{ t: "txt", v: "\u6311\u4E00\u4EF6\u4ECA\u5929\u80FD\u4E0A\u624B\u7684\u4E8B" }], id: 8 }, { t: "el", tag: "text", attrs: { class: "discover-desc" }, children: [{ t: "txt", v: "\u5185\u7F6E {{commonCount}} \u6761\u7CBE\u9009\uFF0C\u9884\u89C8\u5B50\u76EE\u6807\u540E\u52A0\u5165\u56FE\u8C31\uFF0C\u6216\u76F4\u63A5\u8BD5\u7EC3\u4E00\u6B21" }], id: 9 }, { t: "el", tag: "view", attrs: { class: "scene-row" }, children: [{ t: "el", tag: "view", attrs: { class: "scene-chip {{activeScene === 'today' ? 'on' : ''}}", "data-id": "today", bindtap: "onSceneTap", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u4ECA\u5929\u60F3\u52A8\u624B" }], id: 11 }, { t: "el", tag: "view", attrs: { class: "scene-chip {{activeScene === 'quick' ? 'on' : ''}}", "data-id": "quick", bindtap: "onSceneTap", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "5 \u5206\u949F\u4E0A\u624B" }], id: 12 }, { t: "el", tag: "view", attrs: { class: "scene-chip {{activeScene === 'solo' ? 'on' : ''}}", "data-id": "solo", bindtap: "onSceneTap", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u4E00\u4E2A\u4EBA\u7EC3" }], id: 13 }], id: 10 }], id: 6 }, { t: "el", tag: "view", attrs: { class: "field" }, children: [{ t: "el", tag: "view", attrs: { class: "field-box field-pick" }, children: [{ t: "el", tag: "input", attrs: { class: "field-input", type: "text", value: "{{keyword}}", bindinput: "onSearch", placeholder: "\u641C\u6280\u80FD\u540D\u3001\u76EE\u6807\u3001\u9886\u57DF\u6216\u522B\u540D\uFF08PS / \u526A\u6620 / \u6574\u7406\u5E08\uFF09", "placeholder-class": "field-ph", "confirm-type": "search" }, children: [], id: 16 }, { t: "el", tag: "text", attrs: { class: "field-clear", "wx:if": "{{keyword}}", bindtap: "onClearSearch", "hover-class": "pressed" }, children: [{ t: "txt", v: "\u2715" }], id: 17 }], id: 15 }], id: 14 }, { t: "el", tag: "view", attrs: { class: "seg-bar" }, children: [{ t: "el", tag: "view", attrs: { class: "seg-tab {{activeStatus === item.id ? 'seg-tab-on' : ''}}", "wx:for": "{{statusTabs}}", "wx:key": "id", "data-id": "{{item.id}}", bindtap: "onStatusTap", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "{{item.name}}" }, { t: "el", tag: "text", attrs: { class: "seg-count" }, children: [{ t: "txt", v: "{{item.count}}" }], id: 20 }], id: 19 }], id: 18 }, { t: "el", tag: "scroll-view", attrs: { class: "chip-row", "scroll-x": true }, children: [{ t: "el", tag: "view", attrs: { class: "chip {{activeGroup === 'all' ? 'chip-active' : ''}}", "data-id": "all", bindtap: "onGroupTap", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u5168\u90E8\u5206\u7EC4" }], id: 22 }, { t: "el", tag: "view", attrs: { class: "chip {{activeGroup === item.id ? 'chip-active' : ''}}", "wx:for": "{{groups}}", "wx:key": "id", "data-id": "{{item.id}}", bindtap: "onGroupTap", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "{{item.name}}" }], id: 23 }], id: 21 }, { t: "el", tag: "view", attrs: { class: "quick-row" }, children: [{ t: "el", tag: "view", attrs: { class: "quick-chip {{activeQuick === 'mine' ? 'quick-on' : ''}}", "data-id": "mine", bindtap: "onQuickTap", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u6211\u7684\u5E38\u7528" }, { t: "el", tag: "text", attrs: { class: "quick-count" }, children: [{ t: "txt", v: "{{frequentCount}}" }], id: 26 }], id: 25 }, { t: "el", tag: "view", attrs: { class: "quick-chip {{activeQuick === 'lib' ? 'quick-on' : ''}}", "data-id": "lib", bindtap: "onQuickTap", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u5E38\u7528\u6280\u80FD\u5E93" }, { t: "el", tag: "text", attrs: { class: "quick-count" }, children: [{ t: "txt", v: "{{commonCount}}" }], id: 28 }], id: 27 }], id: 24 }, { t: "el", tag: "view", attrs: { class: "result-head", "wx:if": "{{totalCount > 0 || activeQuick === 'lib'}}" }, children: [{ t: "el", tag: "text", attrs: { class: "result-count" }, children: [{ t: "txt", v: "{{activeQuick === 'lib' ? '\u5E38\u7528\u6280\u80FD\u5E93 ' + commonCount + ' \u6761' : '\u627E\u5230 ' + resultCount + ' \u9879'}}" }], id: 30 }, { t: "el", tag: "text", attrs: { class: "result-reset", "wx:if": "{{hasFilter && activeQuick !== 'lib'}}", bindtap: "onReset", "hover-class": "pressed" }, children: [{ t: "txt", v: "\u6E05\u9664\u7B5B\u9009" }], id: 31 }], id: 29 }, { t: "el", tag: "block", attrs: { "wx:if": "{{activeQuick === 'lib'}}" }, children: [{ t: "el", tag: "view", attrs: { class: "group" }, children: [{ t: "el", tag: "view", attrs: { class: "group-head" }, children: [{ t: "el", tag: "text", attrs: { class: "group-name" }, children: [{ t: "txt", v: "\u6309\u5206\u7EC4\u6311" }], id: 35 }, { t: "el", tag: "text", attrs: { class: "group-count" }, children: [{ t: "txt", v: "{{commonCount}} \u6761\u7CBE\u9009" }], id: 36 }], id: 34 }, { t: "el", tag: "view", attrs: { class: "group-chip-wrap" }, children: [{ t: "el", tag: "view", attrs: { class: "group-chip {{libGroup === 'all' ? 'on' : ''}}", "data-id": "all", bindtap: "onLibGroupTap", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u5168\u90E8" }], id: 38 }, { t: "el", tag: "view", attrs: { class: "group-chip {{libGroup === item.id ? 'on' : ''}}", "wx:for": "{{groups}}", "wx:for-item": "item", "wx:key": "id", "data-id": "{{item.id}}", bindtap: "onLibGroupTap", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "el", tag: "view", attrs: { class: "group-chip-dot", style: "background:{{item.color}}" }, children: [], id: 40 }, { t: "el", tag: "text", attrs: {}, children: [{ t: "txt", v: "{{item.name}}" }], id: 41 }], id: 39 }], id: 37 }], id: 33 }, { t: "el", tag: "view", attrs: { class: "group", "wx:if": "{{libDomains.length > 0}}" }, children: [{ t: "el", tag: "view", attrs: { class: "group-head" }, children: [{ t: "el", tag: "text", attrs: { class: "group-name" }, children: [{ t: "txt", v: "\u7EC4\u5185\u9886\u57DF" }], id: 44 }, { t: "el", tag: "text", attrs: { class: "group-count" }, children: [{ t: "txt", v: "{{libCards.length}} \u6761" }], id: 45 }], id: 43 }, { t: "el", tag: "view", attrs: { class: "domain-chip-wrap" }, children: [{ t: "el", tag: "view", attrs: { class: "domain-chip {{libDomain === 'all' ? 'on' : ''}}", "data-id": "all", bindtap: "onLibDomainTap", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u5168\u90E8\u9886\u57DF" }], id: 47 }, { t: "el", tag: "view", attrs: { class: "domain-chip {{libDomain === item.id ? 'on' : ''}}", "wx:for": "{{libDomains}}", "wx:for-item": "item", "wx:key": "id", "data-id": "{{item.id}}", bindtap: "onLibDomainTap", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "{{item.name}}" }], id: 48 }], id: 46 }], id: 42 }, { t: "el", tag: "view", attrs: { class: "common-card", "wx:for": "{{libCards}}", "wx:for-item": "item", "wx:key": "id" }, children: [{ t: "el", tag: "view", attrs: { class: "common-card-head" }, children: [{ t: "el", tag: "text", attrs: { class: "common-card-name" }, children: [{ t: "txt", v: "{{item.name}}" }], id: 51 }, { t: "el", tag: "text", attrs: { class: "common-card-meta", style: "color:{{item.groupColor}}" }, children: [{ t: "txt", v: "{{item.domainName}} \xB7 {{item.levelGoal}}" }], id: 52 }], id: 50 }, { t: "el", tag: "text", attrs: { class: "common-card-goal" }, children: [{ t: "txt", v: "{{item.goal}}" }], id: 53 }, { t: "el", tag: "view", attrs: { class: "common-goals", "wx:if": "{{item.goals.length > 0}}" }, children: [{ t: "el", tag: "text", attrs: { class: "common-goal-line", "wx:for": "{{item.goals}}", "wx:for-item": "goal", "wx:key": "*this" }, children: [{ t: "txt", v: "\xB7 {{goal}}" }], id: 55 }], id: 54 }, { t: "el", tag: "view", attrs: { class: "v2-btn-row common-card-actions" }, children: [{ t: "el", tag: "view", attrs: { class: "v2-btn solid small", "data-id": "{{item.id}}", bindtap: "onCommonAdd", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u52A0\u5165\u6211\u7684\u56FE\u8C31" }], id: 57 }, { t: "el", tag: "view", attrs: { class: "v2-btn ghost small", "data-id": "{{item.id}}", bindtap: "onCommonTrial", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u5148\u8BD5\u7EC3 \u203A" }], id: 58 }], id: 56 }], id: 49 }, { t: "el", tag: "view", attrs: { class: "empty-card", "wx:if": "{{libCards.length === 0}}" }, children: [{ t: "el", tag: "text", attrs: { class: "empty-title" }, children: [{ t: "txt", v: "\u8FD9\u4E2A\u6761\u4EF6\u4E0B\u6CA1\u6709\u7CBE\u9009" }], id: 60 }, { t: "el", tag: "text", attrs: { class: "empty-desc" }, children: [{ t: "txt", v: "\u6362\u4E2A\u5206\u7EC4\u6216\u573A\u666F\u770B\u770B" }], id: 61 }, { t: "el", tag: "view", attrs: { class: "empty-seed", bindtap: "onDiscoverAll", "hover-class": "pressed" }, children: [{ t: "txt", v: "\u67E5\u770B\u5168\u90E8 {{commonCount}} \u6761\u7CBE\u9009" }], id: 62 }], id: 59 }, { t: "el", tag: "view", attrs: { class: "discover-more", "wx:else": true, bindtap: "onDiscoverAll", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u67E5\u770B\u5168\u90E8 {{commonCount}} \u6761\u7CBE\u9009 \u203A" }], id: 63 }], id: 32 }, { t: "el", tag: "block", attrs: { "wx:if": "{{activeQuick !== 'lib'}}" }, children: [{ t: "el", tag: "view", attrs: { class: "group", "wx:for": "{{sections}}", "wx:for-item": "section", "wx:key": "group" }, children: [{ t: "el", tag: "view", attrs: { class: "group-head" }, children: [{ t: "el", tag: "view", attrs: { class: "group-dot", style: "background:{{section.color}}" }, children: [], id: 67 }, { t: "el", tag: "text", attrs: { class: "group-name" }, children: [{ t: "txt", v: "{{section.name}}" }], id: 68 }, { t: "el", tag: "text", attrs: { class: "group-count" }, children: [{ t: "txt", v: "{{section.items.length}}" }], id: 69 }], id: 66 }, { t: "el", tag: "view", attrs: { class: "row", "wx:for": "{{section.items}}", "wx:for-item": "item", "wx:key": "id", "data-id": "{{item.id}}", bindtap: "goDetail", "hover-class": "pressed-soft", "hover-stay-time": "80" }, children: [{ t: "el", tag: "view", attrs: { class: "row-figure" }, children: [{ t: "el", tag: "image", attrs: { class: "row-motif", src: "{{item.motifSrc}}", mode: "aspectFit" }, children: [], id: 72 }], id: 71 }, { t: "el", tag: "view", attrs: { class: "row-body" }, children: [{ t: "el", tag: "view", attrs: { class: "row-head" }, children: [{ t: "el", tag: "text", attrs: { class: "row-name" }, children: [{ t: "txt", v: "{{item.name}}" }], id: 75 }, { t: "el", tag: "text", attrs: { class: "state-chip state-{{item.presentation.kind}}" }, children: [{ t: "txt", v: "{{item.presentation.label}}" }], id: 76 }], id: 74 }, { t: "el", tag: "text", attrs: { class: "row-meta" }, children: [{ t: "txt", v: "{{item.domainName}} \xB7 {{item.levelGoal}} \xB7 {{item.goalDone}}/{{item.goalTotal}} \u76EE\u6807" }], id: 77 }], id: 73 }, { t: "el", tag: "text", attrs: { class: "row-arrow" }, children: [{ t: "txt", v: "\u203A" }], id: 78 }], id: 70 }], id: 65 }], id: 64 }, { t: "el", tag: "view", attrs: { class: "empty-card", "wx:if": "{{activeQuick === 'mine' && frequentCount === 0 && totalCount > 0}}" }, children: [{ t: "el", tag: "text", attrs: { class: "empty-title" }, children: [{ t: "txt", v: "\u8FD8\u6CA1\u6709\u7EC3\u8FC7\u7684\u6280\u80FD" }], id: 80 }, { t: "el", tag: "text", attrs: { class: "empty-desc" }, children: [{ t: "txt", v: "\u7EC3\u8FC7\u4E00\u6B21\u5C31\u4F1A\u51FA\u73B0\u5728\u8FD9\u91CC\uFF0C\u6309\u6B21\u6570\u4ECE\u591A\u5230\u5C11\u6392" }], id: 81 }, { t: "el", tag: "view", attrs: { class: "state-chip state-active empty-reset", bindtap: "onReset", "hover-class": "pressed" }, children: [{ t: "txt", v: "\u770B\u5168\u90E8\u6280\u80FD" }], id: 82 }], id: 79 }, { t: "el", tag: "view", attrs: { class: "empty-card", "wx:if": "{{activeQuick !== 'lib' && activeQuick !== 'mine' && totalCount > 0 && resultCount === 0}}" }, children: [{ t: "el", tag: "text", attrs: { class: "empty-title" }, children: [{ t: "txt", v: "\u6CA1\u6709\u5339\u914D\u7684\u6280\u80FD" }], id: 84 }, { t: "el", tag: "text", attrs: { class: "empty-desc" }, children: [{ t: "txt", v: "\u6362\u4E2A\u5173\u952E\u8BCD\uFF0C\u6216\u6E05\u9664\u7B5B\u9009\u6761\u4EF6" }], id: 85 }, { t: "el", tag: "view", attrs: { class: "state-chip state-active empty-reset", bindtap: "onReset", "hover-class": "pressed" }, children: [{ t: "txt", v: "\u6E05\u9664\u7B5B\u9009" }], id: 86 }], id: 83 }, { t: "el", tag: "view", attrs: { class: "empty-card", "wx:if": "{{activeQuick === 'mine' && frequentCount > 0 && resultCount === 0}}" }, children: [{ t: "el", tag: "text", attrs: { class: "empty-title" }, children: [{ t: "txt", v: "\u5E38\u7528\u91CC\u6CA1\u6709\u5339\u914D\u7684\u6280\u80FD" }], id: 88 }, { t: "el", tag: "text", attrs: { class: "empty-desc" }, children: [{ t: "txt", v: "\u6362\u4E2A\u5173\u952E\u8BCD\uFF0C\u6216\u6E05\u9664\u7B5B\u9009\u6761\u4EF6" }], id: 89 }, { t: "el", tag: "view", attrs: { class: "state-chip state-active empty-reset", bindtap: "onReset", "hover-class": "pressed" }, children: [{ t: "txt", v: "\u6E05\u9664\u7B5B\u9009" }], id: 90 }], id: 87 }, { t: "el", tag: "view", attrs: { class: "empty-card", "wx:if": "{{totalCount === 0}}" }, children: [{ t: "el", tag: "text", attrs: { class: "empty-title" }, children: [{ t: "txt", v: "\u76EE\u5F55\u8FD8\u662F\u7A7A\u7684" }], id: 92 }, { t: "el", tag: "text", attrs: { class: "empty-desc" }, children: [{ t: "txt", v: "\u53BB\u5EFA\u7B2C\u4E00\u9879\u6280\u80FD\uFF0C\u5B83\u4F1A\u51FA\u73B0\u5728\u8FD9\u91CC" }], id: 93 }, { t: "el", tag: "view", attrs: { class: "empty-seed", bindtap: "goForm", "hover-class": "pressed" }, children: [{ t: "txt", v: "\u65B0\u5EFA\u6280\u80FD" }], id: 94 }], id: 91 }, { t: "el", tag: "view", attrs: { class: "bottom-space" }, children: [], id: 95 }], id: 2 }], id: 1 };
    }
  });

  // apps/miniprogram/pages/catalog/catalog.js
  var require_catalog2 = __commonJS({
    "apps/miniprogram/pages/catalog/catalog.js"() {
      var store = require_store();
      var view = require_atlas_view();
      var themeApply = require_theme_apply();
      Page({
        data: {
          themeClass: "theme-ink",
          keyword: "",
          activeGroup: "all",
          activeStatus: "all",
          // 「常用」快捷筛选：不是领域也不是标签，是视图口径——
          //   mine：我的常用（本地派生，按练习次数倒序，只含练过的技能）
          //   lib ：常用技能库（内置 70 条精选，按分组浏览，供不知道建什么的人参考）
          activeQuick: "",
          frequentCount: 0,
          commonGroups: [],
          commonCount: 0,
          // V2.0 发现技能（FR-29）：9 组 + 组内领域两级筛选、子目标预览卡片
          activeScene: "",
          libGroup: "life",
          libDomain: "all",
          libDomains: [],
          libCards: [],
          groups: [],
          statusTabs: [],
          sections: [],
          resultCount: 0,
          totalCount: 0,
          hasFilter: false
        },
        onLoad: function() {
          themeApply.applyTo(this);
        },
        onShow: function() {
          themeApply.applyTo(this);
          this.refresh();
        },
        // 所有派生纯函数集中在这里，输入只有 store 状态 + 筛选条件
        refresh: function() {
          var d = store.getState().data;
          var nodes = view.deriveNodes(d.skills);
          var groups = d.groups || store.GROUPS;
          var frequent = view.frequentNodes(nodes, d.checkins);
          var commonRaw = [];
          var commonAll = d.commonSkills || store.COMMON_SKILLS || [];
          for (var c0 = 0; c0 < commonAll.length; c0++) {
            var cs = commonAll[c0];
            var dom = null;
            for (var dj = 0; dj < (d.domains || []).length; dj++) if (d.domains[dj].id === cs.domain) dom = d.domains[dj];
            commonRaw.push({
              id: cs.id,
              name: cs.name,
              domain: cs.domain,
              group: dom ? dom.group : "other",
              domainName: dom ? dom.name : "\u5176\u4ED6",
              levelGoal: cs.levelGoal,
              goal: cs.goal
            });
          }
          var commonSections = view.groupNodes(commonRaw, groups);
          var SOLO_DOMAINS = {
            life: 1,
            cooking: 1,
            home: 1,
            health: 1,
            garden: 1,
            pet: 1,
            sports: 1,
            fitness: 1,
            art: 1,
            music: 1,
            handcraft: 1,
            writing: 1,
            language: 1
          };
          var groupColorMap = {};
          for (var g0 = 0; g0 < groups.length; g0++) groupColorMap[groups[g0].id] = groups[g0].color;
          var libAll = [];
          for (var c1 = 0; c1 < commonAll.length; c1++) {
            var cs1 = commonAll[c1];
            var dom1 = null;
            for (var dj1 = 0; dj1 < (d.domains || []).length; dj1++) if (d.domains[dj1].id === cs1.domain) dom1 = d.domains[dj1];
            var grp = dom1 ? dom1.group : "other";
            libAll.push({
              id: cs1.id,
              name: cs1.name,
              domain: cs1.domain,
              group: grp,
              domainName: dom1 ? dom1.name : "\u5176\u4ED6",
              groupColor: groupColorMap[grp] || "#7B7669",
              levelGoal: cs1.levelGoal,
              goal: cs1.goal,
              goals: (cs1.goals || []).slice(0, 2),
              aliases: (cs1.aliases || []).slice()
            });
          }
          var libGroup = this.data.libGroup;
          var libDomain = this.data.libDomain;
          var activeScene = this.data.activeScene;
          var libDomains = [], domainSeen = {};
          var libCards = [];
          for (var c2 = 0; c2 < libAll.length; c2++) {
            var item = libAll[c2];
            if (libGroup !== "all" && item.group !== libGroup) continue;
            if (!domainSeen[item.domain]) {
              domainSeen[item.domain] = 1;
              libDomains.push({ id: item.domain, name: item.domainName });
            }
            if (libDomain !== "all" && item.domain !== libDomain) continue;
            if (activeScene === "quick" && item.levelGoal !== "\u5165\u95E8") continue;
            if (activeScene === "solo" && !SOLO_DOMAINS[item.domain]) continue;
            libCards.push(item);
          }
          var keyword = this.data.keyword;
          var activeStatus = this.data.activeStatus;
          var activeGroup = this.data.activeGroup;
          var activeQuick = this.data.activeQuick;
          var searched = view.searchNodes(nodes, keyword);
          var statusFiltered = view.filterNodes(searched, "all", activeStatus);
          var groupFiltered = [];
          for (var gi = 0; gi < statusFiltered.length; gi++) {
            var node = statusFiltered[gi];
            if (activeGroup === "all" || node.group === activeGroup) groupFiltered.push(node);
          }
          var sections = view.groupNodes(groupFiltered, groups);
          var resultCount = groupFiltered.length;
          if (activeQuick === "mine") {
            var freqSearched = view.searchNodes(frequent, keyword);
            var freqFiltered = view.filterNodes(freqSearched, "all", activeStatus);
            var freqGrouped = [];
            for (var fi = 0; fi < freqFiltered.length; fi++) {
              if (activeGroup === "all" || freqFiltered[fi].group === activeGroup) freqGrouped.push(freqFiltered[fi]);
            }
            sections = view.groupNodes(freqGrouped, groups);
            resultCount = freqGrouped.length;
          }
          var counts = view.statusCounts(nodes);
          var statusTabs = view.tabsWithCounts([
            { id: "all", name: "\u5168\u90E8" },
            { id: "active", name: "\u5B66\u4E60\u4E2D" },
            { id: "done", name: "\u5DF2\u70B9\u4EAE" },
            { id: "locked", name: "\u672A\u89E3\u9501" }
          ], counts);
          this.setData({
            groups,
            statusTabs,
            sections,
            frequentCount: frequent.length,
            commonGroups: commonSections,
            commonCount: commonRaw.length,
            libDomains,
            libCards,
            resultCount,
            totalCount: nodes.length,
            hasFilter: !!(keyword || activeGroup !== "all" || activeStatus !== "all" || activeQuick)
          });
        },
        onSearch: function(e) {
          this.setData({ keyword: e.detail && e.detail.value || "" }, this.refresh);
        },
        onClearSearch: function() {
          this.setData({ keyword: "" }, this.refresh);
        },
        onGroupTap: function(e) {
          this.setData({ activeGroup: e.currentTarget.dataset.id || "all" }, this.refresh);
        },
        onStatusTap: function(e) {
          this.setData({ activeStatus: e.currentTarget.dataset.id || "all" }, this.refresh);
        },
        // 常用快捷筛选：再点一次取消
        onQuickTap: function(e) {
          var id = e.currentTarget.dataset.id || "";
          this.setData({ activeQuick: this.data.activeQuick === id ? "" : id }, this.refresh);
        },
        onReset: function() {
          this.setData({ keyword: "", activeGroup: "all", activeStatus: "all", activeQuick: "" }, this.refresh);
        },
        // 常用库条目点进新建表单（预填常用技能 id，表单 onLoad 时带入骨架）
        goFormCommon: function(e) {
          var id = e.currentTarget.dataset.id;
          wx.navigateTo({ url: "/pages/skill-form/skill-form?common=" + id });
        },
        // V2.0 发现技能：场景快捷条（真实字段筛选，不造假）
        onSceneTap: function(e) {
          var id = e.currentTarget.dataset.id || "";
          this.setData({
            activeScene: this.data.activeScene === id ? "" : id,
            activeQuick: "lib",
            libDomain: "all"
          }, this.refresh);
        },
        // 9 组 chip：切组时重置组内领域
        onLibGroupTap: function(e) {
          this.setData({ libGroup: e.currentTarget.dataset.id || "all", libDomain: "all" }, this.refresh);
        },
        onLibDomainTap: function(e) {
          this.setData({ libDomain: e.currentTarget.dataset.id || "all" }, this.refresh);
        },
        onDiscoverAll: function() {
          this.setData({ activeQuick: "lib", libGroup: "all", libDomain: "all", activeScene: "" }, this.refresh);
        },
        // FR-29：预览子目标后一键加入图谱（带入名称/领域/目标/子目标/别名，不强制进表单）
        onCommonAdd: function(e) {
          var id = e.currentTarget.dataset.id;
          var cs = store.commonSkillById(id);
          if (!cs) {
            wx.showToast({ title: "\u8FD9\u6761\u7CBE\u9009\u4E0D\u5B58\u5728", icon: "none" });
            return;
          }
          var skills = store.getState().data.skills || [];
          for (var i = 0; i < skills.length; i++) {
            if (skills[i].commonId === id && !skills[i].deletedAt) {
              wx.showToast({ title: "\u5DF2\u5728\u4F60\u7684\u56FE\u8C31\u91CC", icon: "none" });
              return;
            }
          }
          var res = store.addSkill({
            name: cs.name,
            domain: cs.domain,
            levelGoal: cs.levelGoal,
            goal: cs.goal,
            goals: (cs.goals || []).slice(),
            commonId: cs.id,
            aliases: (cs.aliases || []).slice()
          });
          if (res.error) {
            wx.showToast({ title: "\u52A0\u5165\u5931\u8D25", icon: "none" });
            return;
          }
          this.refresh();
          wx.showToast({ title: "\u5DF2\u52A0\u5165\u6211\u7684\u56FE\u8C31", icon: "none" });
        },
        // FR-31：先试练一次，不建档
        onCommonTrial: function(e) {
          var id = e.currentTarget.dataset.id;
          if (!id) return;
          wx.navigateTo({ url: "/pages/trial/trial?common=" + id });
        },
        goDetail: function(e) {
          var id = e.currentTarget.dataset.id;
          if (!id) return;
          wx.navigateTo({ url: "/pages/skill-detail/skill-detail?id=" + id });
        },
        goForm: function() {
          wx.navigateTo({ url: "/pages/skill-form/skill-form" });
        },
        goBack: function() {
          navBack();
        }
      });
      function navBack() {
        var pages = typeof getCurrentPages === "function" ? getCurrentPages() : [];
        if (pages.length > 1) wx.navigateBack();
        else wx.switchTab({ url: "/pages/index/index" });
      }
    }
  });

  // apps/web/.gen/ast/practice.json
  var require_practice = __commonJS({
    "apps/web/.gen/ast/practice.json"(exports, module) {
      module.exports = { t: "el", tag: "root", attrs: {}, children: [{ t: "el", tag: "view", attrs: { class: "{{themeClass}} page" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-head" }, children: [{ t: "el", tag: "text", attrs: { class: "sheet-kicker" }, children: [{ t: "txt", v: "\u7EC3\u4E60\u8BB0\u5F55" }], id: 5 }, { t: "el", tag: "text", attrs: { class: "sheet-tag" }, children: [{ t: "txt", v: "{{skillName}}" }], id: 6 }], id: 4 }, { t: "el", tag: "view", attrs: { class: "pr-stat-row" }, children: [{ t: "el", tag: "view", attrs: { class: "pr-stat" }, children: [{ t: "el", tag: "text", attrs: { class: "pr-num" }, children: [{ t: "txt", v: "{{summary.count}}" }], id: 9 }, { t: "el", tag: "text", attrs: { class: "pr-cap" }, children: [{ t: "txt", v: "\u6B21\u7EC3\u4E60" }], id: 10 }], id: 8 }, { t: "el", tag: "view", attrs: { class: "pr-stat" }, children: [{ t: "el", tag: "text", attrs: { class: "pr-num" }, children: [{ t: "txt", v: "{{summary.days}}" }], id: 12 }, { t: "el", tag: "text", attrs: { class: "pr-cap" }, children: [{ t: "txt", v: "\u5929\u6709\u7EC3\u4E60" }], id: 13 }], id: 11 }, { t: "el", tag: "view", attrs: { class: "pr-stat" }, children: [{ t: "el", tag: "text", attrs: { class: "pr-num" }, children: [{ t: "txt", v: "{{summary.minutes}}" }], id: 15 }, { t: "el", tag: "text", attrs: { class: "pr-cap" }, children: [{ t: "txt", v: "{{summary.minutesLabel}}" }], id: 16 }], id: 14 }], id: 7 }, { t: "el", tag: "text", attrs: { class: "pr-last", "wx:if": "{{summary.lastDate}}" }, children: [{ t: "txt", v: "\u6700\u8FD1\u4E00\u6B21 {{summary.lastDate}}" }], id: 17 }], id: 3 }, { t: "el", tag: "scroll-view", attrs: { class: "chip-row", "scroll-x": true }, children: [{ t: "el", tag: "view", attrs: { class: "chip {{skillId === item.id ? 'chip-active' : ''}}", "wx:for": "{{skillTabs}}", "wx:key": "id", "data-id": "{{item.id}}", bindtap: "onSkillTap", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "{{item.name}}" }], id: 19 }], id: 18 }, { t: "el", tag: "view", attrs: { class: "pr-log", "wx:if": "{{groups.length > 0}}" }, children: [{ t: "el", tag: "view", attrs: { class: "pr-group", "wx:for": "{{groups}}", "wx:key": "date" }, children: [{ t: "el", tag: "view", attrs: { class: "pr-date" }, children: [{ t: "el", tag: "text", attrs: { class: "pr-date-label" }, children: [{ t: "txt", v: "{{item.label}}" }], id: 23 }, { t: "el", tag: "text", attrs: { class: "pr-date-count" }, children: [{ t: "txt", v: "{{item.count}} \u6761{{item.minutes ? ' \xB7 ' + item.minutes + ' \u5206\u949F' : ''}}" }], id: 24 }], id: 22 }, { t: "el", tag: "view", attrs: { class: "pr-row", "wx:for": "{{item.items}}", "wx:for-item": "rec", "wx:key": "id" }, children: [{ t: "el", tag: "image", attrs: { class: "pr-motif", src: "{{rec.motifSrc}}", mode: "aspectFit" }, children: [], id: 26 }, { t: "el", tag: "view", attrs: { class: "pr-body" }, children: [{ t: "el", tag: "view", attrs: { class: "pr-row-head" }, children: [{ t: "el", tag: "text", attrs: { class: "pr-skill", "data-id": "{{rec.skillId}}", bindtap: "goDetail", "hover-class": "pressed-soft", "hover-stay-time": "80" }, children: [{ t: "txt", v: "{{rec.skillName}}" }], id: 29 }, { t: "el", tag: "text", attrs: { class: "pr-duration", "wx:if": "{{rec.duration}}" }, children: [{ t: "txt", v: "{{rec.duration}} \u5206" }], id: 30 }], id: 28 }, { t: "el", tag: "text", attrs: { class: "pr-content" }, children: [{ t: "txt", v: "{{rec.content || '\u5B8C\u6210\u4E00\u6B21\u7EC3\u4E60'}}" }], id: 31 }, { t: "el", tag: "text", attrs: { class: "pr-goal", "wx:if": "{{rec.goalText}}" }, children: [{ t: "txt", v: "\u5B50\u76EE\u6807 \xB7 {{rec.goalText}}" }], id: 32 }, { t: "el", tag: "text", attrs: { class: "pr-goal pr-goal-orphan", "wx:elif": "{{rec.orphanGoal}}" }, children: [{ t: "txt", v: "\u539F\u5B50\u76EE\u6807\u5DF2\u5220\u9664" }], id: 33 }, { t: "el", tag: "text", attrs: { class: "pr-note", "wx:if": "{{rec.note}}" }, children: [{ t: "txt", v: "{{rec.note}}" }], id: 34 }, { t: "el", tag: "view", attrs: { class: "pr-ops" }, children: [{ t: "el", tag: "text", attrs: { class: "pr-op", "data-id": "{{rec.id}}", bindtap: "openEdit", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u6539" }], id: 36 }, { t: "el", tag: "text", attrs: { class: "pr-op pr-op-danger", "data-id": "{{rec.id}}", catchtap: "onDeleteRecord", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u5220" }], id: 37 }], id: 35 }], id: 27 }], id: 25 }], id: 21 }, { t: "el", tag: "view", attrs: { class: "pr-more", "wx:if": "{{hasMore}}", bindtap: "loadMore", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "el", tag: "text", attrs: {}, children: [{ t: "txt", v: "\u518D\u770B {{pageSize}} \u6761" }], id: 39 }, { t: "el", tag: "text", attrs: { class: "pr-more-meta" }, children: [{ t: "txt", v: "\u5DF2\u770B {{visibleCount" }], id: 40 }], id: 38 }, { t: "el", tag: "view", attrs: { class: "empty-card", "wx:elif": "{{totalCount === 0 && summary.count > 0}}" }, children: [{ t: "el", tag: "text", attrs: { class: "empty-title" }, children: [{ t: "txt", v: "\u8FD9\u4E2A\u7B5B\u9009\u4E0B\u6CA1\u6709\u8BB0\u5F55" }], id: 42 }, { t: "el", tag: "text", attrs: { class: "empty-desc" }, children: [{ t: "txt", v: "\u6362\u56DE\u300C\u5168\u90E8\u300D\u770B\u770B" }], id: 43 }], id: 41 }, { t: "el", tag: "view", attrs: { class: "empty-card", "wx:else": true }, children: [{ t: "el", tag: "image", attrs: { class: "empty-illu", src: "/assets/empty/empty-no-practice.png", mode: "aspectFit" }, children: [], id: 45 }, { t: "el", tag: "text", attrs: { class: "empty-title", "wx:if": "{{skillId === 'all'}}" }, children: [{ t: "txt", v: "\u8FD8\u6CA1\u6709\u7EC3\u4E60\u8BB0\u5F55" }], id: 46 }, { t: "el", tag: "text", attrs: { class: "empty-title", "wx:else": true }, children: [{ t: "txt", v: "\u300C{{skillName}}\u300D\u8FD8\u6CA1\u6709\u7EC3\u4E60\u8BB0\u5F55" }], id: 47 }, { t: "el", tag: "text", attrs: { class: "empty-desc" }, children: [{ t: "txt", v: "\u6BCF\u6B21\u7EC3\u5B8C\u8BB0\u4E00\u7B14\uFF0C\u8FD9\u91CC\u4F1A\u6309\u65E5\u671F\u6512\u8D77\u6765\u3002\u4E2D\u65AD\u4E0D\u6E05\u96F6\u3002" }], id: 48 }], id: 44 }, { t: "el", tag: "view", attrs: { class: "bottom-space" }, children: [], id: 49 }], id: 20 }, { t: "el", tag: "view", attrs: { class: "pr-add-bar" }, children: [{ t: "el", tag: "view", attrs: { class: "pr-add-btn", bindtap: "openAdd", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\uFF0B \u8BB0\u4E00\u7B14\u7EC3\u4E60" }], id: 51 }], id: 50 }, { t: "el", tag: "view", attrs: { class: "{{themeClass}} mask", "wx:if": "{{showAdd}}", bindtap: "closeAdd" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-panel", catchtap: "noop" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-grip" }, children: [], id: 54 }, { t: "el", tag: "text", attrs: { class: "sheet-title" }, children: [{ t: "txt", v: "{{sheetTitle}}" }], id: 55 }, { t: "el", tag: "text", attrs: { class: "sheet-sub" }, children: [{ t: "txt", v: "{{sheetSub}}" }], id: 56 }, { t: "el", tag: "view", attrs: { class: "field", "wx:if": "{{skillId === 'all' && !editingId}}" }, children: [{ t: "el", tag: "text", attrs: { class: "field-label" }, children: [{ t: "txt", v: "\u6280\u80FD" }], id: 58 }, { t: "el", tag: "picker", attrs: { mode: "selector", range: "{{formSkillNames}}", value: "{{formSkillIndex}}", bindchange: "onFormSkillChange" }, children: [{ t: "el", tag: "view", attrs: { class: "field-box field-pick" }, children: [{ t: "el", tag: "text", attrs: { class: "field-pick-val" }, children: [{ t: "txt", v: "{{formSkillNames[formSkillIndex]}}" }], id: 61 }, { t: "el", tag: "text", attrs: { class: "field-pick-arrow" }, children: [{ t: "txt", v: "\u25BE" }], id: 62 }], id: 60 }], id: 59 }], id: 57 }, { t: "el", tag: "view", attrs: { class: "field" }, children: [{ t: "el", tag: "text", attrs: { class: "field-label" }, children: [{ t: "txt", v: "\u65E5\u671F" }], id: 64 }, { t: "el", tag: "picker", attrs: { mode: "date", value: "{{formDate}}", end: "{{today}}", bindchange: "onFormDateChange" }, children: [{ t: "el", tag: "view", attrs: { class: "field-box field-pick" }, children: [{ t: "el", tag: "text", attrs: { class: "field-pick-val" }, children: [{ t: "txt", v: "{{formDate}}" }], id: 67 }, { t: "el", tag: "text", attrs: { class: "field-pick-arrow" }, children: [{ t: "txt", v: "\u25BE" }], id: 68 }], id: 66 }], id: 65 }], id: 63 }, { t: "el", tag: "view", attrs: { class: "field" }, children: [{ t: "el", tag: "text", attrs: { class: "field-label" }, children: [{ t: "txt", v: "\u7EC3\u4E86\u4EC0\u4E48" }], id: 70 }, { t: "el", tag: "view", attrs: { class: "field-box {{contentFocus ? 'focused' : ''}}" }, children: [{ t: "el", tag: "input", attrs: { class: "field-input", placeholder: "\u4E00\u53E5\u8BDD\u8BF4\u6E05\u8FD9\u6B21\u7EC3\u4E86\u4EC0\u4E48", "placeholder-class": "field-ph", value: "{{formContent}}", bindinput: "onFormContent", bindfocus: "onContentFocus", bindblur: "onContentBlur", maxlength: "80", "confirm-type": "done", "cursor-spacing": "24" }, children: [], id: 72 }], id: 71 }], id: 69 }, { t: "el", tag: "view", attrs: { class: "field" }, children: [{ t: "el", tag: "text", attrs: { class: "field-label" }, children: [{ t: "txt", v: "\u65F6\u957F\uFF08\u5206\u949F\uFF0C\u53EF\u4E0D\u586B\uFF09" }], id: 74 }, { t: "el", tag: "view", attrs: { class: "field-box {{formFocus ? 'focused' : ''}}" }, children: [{ t: "el", tag: "input", attrs: { class: "field-input", type: "number", placeholder: "\u4F8B\u5982 30", "placeholder-class": "field-ph", value: "{{formDuration}}", bindinput: "onFormDuration", bindfocus: "onFormFocus", bindblur: "onFormBlur", "cursor-spacing": "24" }, children: [], id: 76 }], id: 75 }], id: 73 }, { t: "el", tag: "view", attrs: { class: "field", "wx:if": "{{formGoals.length > 0}}" }, children: [{ t: "el", tag: "text", attrs: { class: "field-label" }, children: [{ t: "txt", v: "\u5173\u8054\u5B50\u76EE\u6807" }], id: 78 }, { t: "el", tag: "picker", attrs: { mode: "selector", range: "{{formGoals}}", "range-key": "text", bindchange: "onFormGoal" }, children: [{ t: "el", tag: "view", attrs: { class: "field-box field-pick" }, children: [{ t: "el", tag: "text", attrs: { class: "field-pick-val" }, children: [{ t: "txt", v: "{{formGoalLabel}}" }], id: 81 }, { t: "el", tag: "text", attrs: { class: "field-pick-arrow" }, children: [{ t: "txt", v: "\u203A" }], id: 82 }], id: 80 }], id: 79 }], id: 77 }, { t: "el", tag: "view", attrs: { class: "field" }, children: [{ t: "el", tag: "text", attrs: { class: "field-label" }, children: [{ t: "txt", v: "\u5FC3\u5F97\uFF08\u53EF\u4E0D\u586B\uFF09" }], id: 84 }, { t: "el", tag: "view", attrs: { class: "field-box {{noteFocus ? 'focused' : ''}}" }, children: [{ t: "el", tag: "input", attrs: { class: "field-input", placeholder: "\u8FD9\u6B21\u6709\u4EC0\u4E48\u4F53\u4F1A", "placeholder-class": "field-ph", value: "{{formNote}}", bindinput: "onFormNote", bindfocus: "onNoteFocus", bindblur: "onNoteBlur", maxlength: "120", "confirm-type": "done", "cursor-spacing": "24" }, children: [], id: 86 }], id: 85 }], id: 83 }, { t: "el", tag: "view", attrs: { class: "sheet-actions" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-btn ghost", bindtap: "closeAdd", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u53D6\u6D88" }], id: 88 }, { t: "el", tag: "view", attrs: { class: "sheet-btn solid", bindtap: "confirmAdd", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "{{confirmLabel}}" }], id: 89 }], id: 87 }], id: 53 }], id: 52 }], id: 2 }], id: 1 };
    }
  });

  // apps/miniprogram/pages/practice/practice.js
  var require_practice2 = __commonJS({
    "apps/miniprogram/pages/practice/practice.js"() {
      var store = require_store();
      var view = require_atlas_view();
      var rules = require_rules();
      var themeApply = require_theme_apply();
      Page({
        data: {
          themeClass: "theme-ink",
          // 'all' = 全部技能；否则是某个技能的 id
          skillId: "all",
          skillName: "\u5168\u90E8\u6280\u80FD",
          // 技能切换 chip（第一个是全部）
          skillTabs: [],
          groups: [],
          summary: null,
          totalCount: 0,
          // 长列表分页：记录多了不能一次性渲染几百上千行（小程序长列表会卡）。
          // 首屏只渲染 30 条，点「再看 30 条」累加；汇总始终基于全量，不受截断影响。
          visibleCount: 30,
          pageSize: 30,
          hasMore: false,
          // 新增/编辑记录弹层
          showAdd: false,
          // FR-24：editingId 非空 = 编辑已有记录；空 = 新增
          editingId: "",
          sheetTitle: "\u8BB0\u4E00\u7B14\u7EC3\u4E60",
          sheetSub: "\u7EC3\u4E86\u4EC0\u4E48\u7559\u4E0B\u6765\uFF0C\u75D5\u8FF9\u624D\u4F1A\u957F\u51FA\u6765 \xB7 +5 \u7ECF\u9A8C",
          confirmLabel: "\u8BB0\u4E0B\u6765",
          formSkillIndex: 0,
          formSkillIds: [],
          formSkillNames: [],
          formGoals: [],
          formGoalLabel: "\u4E0D\u5173\u8054\u5B50\u76EE\u6807",
          formGoalId: "",
          formContent: "",
          formDuration: "",
          formNote: "",
          // FR-24：练习日期，默认今天；可补记以前，不能填未来
          formDate: "",
          today: "",
          formFocus: false,
          contentFocus: false,
          noteFocus: false,
          // 筛选：有心得 / 关联子目标
          activeFilter: "all"
        },
        onLoad: function(options) {
          var id = options && options.id || "all";
          this.setData({ skillId: id });
        },
        onShow: function() {
          themeApply.applyTo(this);
          this.refresh();
        },
        refresh: function() {
          var d = store.getState().data;
          var skills = d.skills || [];
          var self = this;
          var tabs = [{ id: "all", name: "\u5168\u90E8" }];
          var ids = [""];
          var names = ["\u5168\u90E8\u6280\u80FD"];
          for (var i = 0; i < skills.length; i++) {
            tabs.push({ id: skills[i].id, name: skills[i].name });
            ids.push(skills[i].id);
            names.push(skills[i].name);
          }
          var currentName = "\u5168\u90E8\u6280\u80FD";
          var currentSkill = null;
          for (var k = 0; k < skills.length; k++) {
            if (skills[k].id === this.data.skillId) {
              currentSkill = skills[k];
              currentName = skills[k].name;
              break;
            }
          }
          var want = this.data.skillId === "all" ? "" : this.data.skillId;
          var rows = view.practiceRows(d.checkins, skills, want);
          var filtered = rows;
          var f = this.data.activeFilter;
          if (f === "note") {
            filtered = rows.filter(function(r) {
              return !!r.note;
            });
          } else if (f === "goal") {
            filtered = rows.filter(function(r) {
              return !!r.goalText;
            });
          }
          var visible = filtered.slice(0, this.data.visibleCount);
          var groups = view.groupPractice(visible, store.todayStr());
          var summary = view.practiceSummary(rows);
          summary.minutesLabel = summary.minutes > 0 ? "\u603B\u5206\u949F" : "\u672A\u8BA1\u65F6";
          this.setData({
            skillTabs: tabs,
            formSkillIds: ids,
            formSkillNames: names,
            skillName: currentName,
            groups,
            hasMore: filtered.length > visible.length,
            summary,
            totalCount: filtered.length
          });
        },
        onSkillTap: function(e) {
          this.setData({ skillId: e.currentTarget.dataset.id, activeFilter: "all", visibleCount: this.data.pageSize }, this.refresh);
        },
        onFilter: function(e) {
          this.setData({ activeFilter: e.currentTarget.dataset.id, visibleCount: this.data.pageSize }, this.refresh);
        },
        loadMore: function() {
          this.setData({ visibleCount: this.data.visibleCount + this.data.pageSize }, this.refresh);
        },
        // 新增记录：弹层打开时把技能预选到当前正在看的那个（FR-24：日期默认今天）
        openAdd: function() {
          this._adding = false;
          this._deleting = false;
          var idx = 0;
          for (var i = 0; i < this.data.formSkillIds.length; i++) {
            if (this.data.formSkillIds[i] === this.data.skillId) {
              idx = i;
              break;
            }
          }
          var today = store.todayStr();
          this.setData({
            showAdd: true,
            editingId: "",
            sheetTitle: "\u8BB0\u4E00\u7B14\u7EC3\u4E60",
            sheetSub: "\u7EC3\u4E86\u4EC0\u4E48\u7559\u4E0B\u6765\uFF0C\u75D5\u8FF9\u624D\u4F1A\u957F\u51FA\u6765 \xB7 +5 \u7ECF\u9A8C",
            confirmLabel: "\u8BB0\u4E0B\u6765",
            formSkillIndex: idx,
            formGoals: [],
            formGoalId: "",
            formGoalLabel: "\u4E0D\u5173\u8054\u5B50\u76EE\u6807",
            formContent: "",
            formDuration: "",
            formNote: "",
            formDate: today,
            today,
            formFocus: false,
            contentFocus: false,
            noteFocus: false
          });
          this.syncGoals(idx);
        },
        // FR-24：打开编辑弹层，把该条记录现有内容灌进去（技能不可改：记录归属固定）
        openEdit: function(e) {
          var id = e.currentTarget.dataset.id;
          var d = store.getState().data;
          var rec = null;
          for (var i = 0; i < (d.checkins || []).length; i++) {
            if (d.checkins[i] && d.checkins[i].id === id) {
              rec = d.checkins[i];
              break;
            }
          }
          if (!rec) {
            wx.showToast({ title: "\u8FD9\u6761\u8BB0\u5F55\u4E0D\u5728\u4E86", icon: "none" });
            return;
          }
          this._adding = false;
          this._deleting = false;
          var idx = 0;
          for (var j = 0; j < this.data.formSkillIds.length; j++) {
            if (this.data.formSkillIds[j] === rec.skillId) {
              idx = j;
              break;
            }
          }
          var today = store.todayStr();
          var date = typeof rec.date === "string" && rec.date ? rec.date : today;
          if (date > today) date = today;
          this.setData({
            showAdd: true,
            editingId: id,
            sheetTitle: "\u6539\u8FD9\u6761\u7EC3\u4E60",
            sheetSub: "\u6539\u5B8C\u53EA\u5237\u65B0\u8FD9\u4E00\u6761\u7684\u4FEE\u6539\u65F6\u95F4\uFF0C\u5176\u4ED6\u8BB0\u5F55\u4E0D\u52A8",
            confirmLabel: "\u4FDD\u5B58\u4FEE\u6539",
            formSkillIndex: idx,
            formGoalId: rec.goalId || "",
            formContent: rec.content || "",
            formDuration: rec.duration ? String(rec.duration) : "",
            formNote: rec.note || "",
            formDate: date,
            today,
            formFocus: false,
            contentFocus: false,
            noteFocus: false
          });
          this.syncGoals(idx);
          var opts = [{ id: "", text: "\u4E0D\u5173\u8054\u5B50\u76EE\u6807" }].concat(this.data.formGoals || []);
          var picked = opts[0];
          for (var k = 0; k < opts.length; k++) if (opts[k].id === (rec.goalId || "")) {
            picked = opts[k];
            break;
          }
          this.setData({ formGoalLabel: picked.id ? picked.text : "\u4E0D\u5173\u8054\u5B50\u76EE\u6807", formGoalId: picked.id || "" });
        },
        // FR-25：删除一条练习记录（软删，可从时间线看到「删除练习记录」留痕）
        onDeleteRecord: function(e) {
          var id = e.currentTarget.dataset.id;
          if (!id) return;
          if (this._deleting) return;
          this._deleting = true;
          var self = this;
          wx.showModal({
            title: "\u5220\u9664\u7EC3\u4E60\u8BB0\u5F55",
            content: "\u5220\u9664\u540E\u4F1A\u4ECE\u8BB0\u5F55\u3001\u6C47\u603B\u548C\u75D5\u8FF9\u91CC\u6D88\u5931\uFF0C\u786E\u8BA4\u5220\u9664\uFF1F",
            confirmColor: themeApply.confirmColor(),
            success: function(r) {
              if (!r.confirm) {
                self._deleting = false;
                return;
              }
              var res = store.removeCheckin(id);
              if (res.error) {
                self._deleting = false;
                wx.showToast({ title: rules.errorText(res.error), icon: "none" });
                return;
              }
              self.refresh();
              wx.showToast({ title: "\u5DF2\u5220\u9664", icon: "none" });
              self._deleting = false;
            },
            fail: function() {
              self._deleting = false;
            }
          });
        },
        onFormDateChange: function(e) {
          this.setData({ formDate: e.detail.value });
        },
        closeAdd: function() {
          this.setData({ showAdd: false });
        },
        // 弹层内部空手势落点：catchtap="" 拦不住冒泡，点标题就关弹层
        noop: function() {
        },
        // 换技能时联动子目标：子目标属于技能，不属于记录
        onFormSkillChange: function(e) {
          var idx = parseInt(e.detail.value, 10);
          if (isNaN(idx) || idx < 0) idx = 0;
          this.setData({ formSkillIndex: idx, formGoalId: "", formGoalLabel: "\u4E0D\u5173\u8054\u5B50\u76EE\u6807" });
          this.syncGoals(idx);
        },
        syncGoals: function(idx) {
          var d = store.getState().data;
          var sid = this.data.formSkillIds[idx];
          var goals = [];
          if (sid) {
            for (var i = 0; i < d.skills.length; i++) {
              if (d.skills[i].id !== sid) continue;
              var gs = d.skills[i].goals || [];
              for (var j = 0; j < gs.length; j++) {
                goals.push({ id: gs[j].id, text: gs[j].text || "\uFF08\u672A\u586B\u5199\uFF09" });
              }
              break;
            }
          }
          this.setData({ formGoals: goals });
        },
        onFormGoal: function(e) {
          var idx = parseInt(e.detail.value, 10);
          var opts = [{ id: "", text: "\u4E0D\u5173\u8054\u5B50\u76EE\u6807" }].concat(this.data.formGoals || []);
          var picked = opts[idx] || opts[0];
          this.setData({ formGoalId: picked.id || "", formGoalLabel: picked.id ? picked.text : "\u4E0D\u5173\u8054\u5B50\u76EE\u6807" });
        },
        onFormContent: function(e) {
          this.setData({ formContent: e.detail.value });
        },
        onFormDuration: function(e) {
          this.setData({ formDuration: e.detail.value });
        },
        onFormNote: function(e) {
          this.setData({ formNote: e.detail.value });
        },
        onContentFocus: function() {
          this.setData({ contentFocus: true });
        },
        onContentBlur: function() {
          this.setData({ contentFocus: false });
        },
        onFormFocus: function() {
          this.setData({ formFocus: true });
        },
        onFormBlur: function() {
          this.setData({ formFocus: false });
        },
        onNoteFocus: function() {
          this.setData({ noteFocus: true });
        },
        onNoteBlur: function() {
          this.setData({ noteFocus: false });
        },
        confirmAdd: function() {
          if (this._adding) return;
          var payload = this.buildRecordPayload();
          if (!payload) return;
          var wasEditing = !!this.data.editingId;
          this._adding = true;
          var res = wasEditing ? store.updateCheckin(this.data.editingId, payload) : store.checkin(payload.skillId, payload);
          this.setData({ showAdd: false });
          if (res.error) {
            this._adding = false;
            wx.showToast({ title: rules.errorText(res.error), icon: "none" });
            return;
          }
          this.refresh();
          wx.showToast({ title: wasEditing ? "\u5DF2\u4FDD\u5B58\u4FEE\u6539" : "\u5DF2\u8BB0\u5F55 \xB7 +5\u7ECF\u9A8C", icon: "none" });
        },
        // 表单 → 记录 payload。校验不通过时就地提示并返回 null（与新增/编辑共用同一套规则）。
        buildRecordPayload: function() {
          var sid = this.data.formSkillIds[this.data.formSkillIndex];
          if (!sid) {
            wx.showToast({ title: "\u5148\u9009\u4E00\u9879\u6280\u80FD", icon: "none" });
            return null;
          }
          var wroteContent = this.data.formContent.trim();
          var wroteNote = this.data.formNote.trim();
          if (!wroteContent && !wroteNote) {
            wx.showToast({ title: "\u5199\u4E00\u53E5\u7EC3\u4E86\u4EC0\u4E48", icon: "none" });
            return null;
          }
          var minutes = parseInt(this.data.formDuration, 10);
          if (isNaN(minutes) || minutes < 0) minutes = 0;
          var date = this.data.formDate || store.todayStr();
          if (date > store.todayStr()) {
            wx.showToast({ title: "\u4E0D\u80FD\u8BB0\u5230\u672A\u6765\u7684\u65E5\u671F", icon: "none" });
            return null;
          }
          return {
            skillId: sid,
            content: wroteContent || wroteNote,
            note: wroteContent ? wroteNote : "",
            duration: minutes,
            goalId: this.data.formGoalId,
            date
          };
        },
        goDetail: function(e) {
          wx.navigateTo({ url: "/pages/skill-detail/skill-detail?id=" + e.currentTarget.dataset.id });
        }
      });
    }
  });

  // apps/web/.gen/ast/skill-form.json
  var require_skill_form = __commonJS({
    "apps/web/.gen/ast/skill-form.json"(exports, module) {
      module.exports = { t: "el", tag: "root", attrs: {}, children: [{ t: "el", tag: "view", attrs: { class: "{{themeClass}} page" }, children: [{ t: "el", tag: "view", attrs: { class: "form-card" }, children: [{ t: "el", tag: "view", attrs: { class: "common-entry", "wx:if": "{{!isEdit && commonTotal > 0}}", bindtap: "openCommon", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "el", tag: "view", attrs: { class: "common-entry-main" }, children: [{ t: "el", tag: "text", attrs: { class: "common-entry-title" }, children: [{ t: "txt", v: "\u4ECE\u5E38\u7528\u6280\u80FD\u5E93\u9009" }], id: 6 }, { t: "el", tag: "text", attrs: { class: "common-entry-sub" }, children: [{ t: "txt", v: "{{commonTotal}} \u6761\u7CBE\u9009 \xB7 \u6309\u5206\u7EC4\u6311\u4E00\u6761\uFF0C\u4E00\u952E\u5E26\u5165\u9AA8\u67B6" }], id: 7 }], id: 5 }, { t: "el", tag: "text", attrs: { class: "common-entry-arrow" }, children: [{ t: "txt", v: "\u203A" }], id: 8 }], id: 4 }, { t: "el", tag: "view", attrs: { class: "field field-first" }, children: [{ t: "el", tag: "view", attrs: { class: "field-label-row" }, children: [{ t: "el", tag: "text", attrs: { class: "field-label" }, children: [{ t: "txt", v: "\u6280\u80FD\u540D\u79F0" }], id: 11 }, { t: "el", tag: "text", attrs: { class: "field-req" }, children: [{ t: "txt", v: "\u5FC5\u586B" }], id: 12 }], id: 10 }, { t: "el", tag: "view", attrs: { class: "field-box {{nameFocus ? 'focused' : ''}}" }, children: [{ t: "el", tag: "input", attrs: { class: "field-input", placeholder: "\u4F8B\u5982\uFF1A\u6B63\u624B\u9AD8\u8FDC\u7403", "placeholder-class": "field-ph", value: "{{name}}", bindinput: "onNameInput", bindfocus: "onNameFocus", bindblur: "onNameBlur", maxlength: "20", "cursor-spacing": "24" }, children: [], id: 14 }, { t: "el", tag: "text", attrs: { class: "field-count" }, children: [{ t: "txt", v: "{{name.length}}/20" }], id: 15 }], id: 13 }], id: 9 }, { t: "el", tag: "view", attrs: { class: "field" }, children: [{ t: "el", tag: "view", attrs: { class: "field-label-row" }, children: [{ t: "el", tag: "text", attrs: { class: "field-label" }, children: [{ t: "txt", v: "\u56FE\u8C31\u4E0A\u7684\u5668\u5177" }], id: 18 }, { t: "el", tag: "text", attrs: { class: "motif-hint" }, children: [{ t: "txt", v: "{{motifChosen ? '\u4F60\u9009\u7684 \xB7 \u8986\u76D6\u81EA\u52A8' : '\u81EA\u52A8\uFF1A' + motifAutoName}}" }], id: 19 }], id: 17 }, { t: "el", tag: "text", attrs: { class: "field-note" }, children: [{ t: "txt", v: "\u6280\u80FD\u662F\u7528\u4E00\u4EF6\u4E1C\u897F\u7684\u65B9\u5F0F\u3002\u81EA\u52A8\u731C\u9519\u65F6\u53EF\u4EE5\u6362\uFF0C\u518D\u70B9\u4E00\u6B21\u6062\u590D\u81EA\u52A8\u3002" }], id: 20 }, { t: "el", tag: "scroll-view", attrs: { class: "motif-bar", "scroll-x": true, "scroll-into-view": "{{motifScrollTo}}", "scroll-with-animation": true }, children: [{ t: "el", tag: "view", attrs: { id: "m-{{item.id}}", class: "motif-cell {{(motifChosen ? motif : motifAuto) === item.id ? 'motif-selected' : ''}}", "wx:for": "{{motifs}}", "wx:key": "id", "data-id": "{{item.id}}", bindtap: "onMotifTap", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "el", tag: "image", attrs: { class: "motif-thumb", src: "/assets/motifs/{{item.id}}.png", mode: "aspectFit" }, children: [], id: 23 }, { t: "el", tag: "text", attrs: { class: "motif-name" }, children: [{ t: "txt", v: "{{item.name}}" }], id: 24 }], id: 22 }], id: 21 }], id: 16 }, { t: "el", tag: "view", attrs: { class: "field" }, children: [{ t: "el", tag: "view", attrs: { class: "field-label-row" }, children: [{ t: "el", tag: "text", attrs: { class: "field-label" }, children: [{ t: "txt", v: "\u6240\u5C5E\u9886\u57DF" }], id: 27 }, { t: "el", tag: "text", attrs: { class: "field-opt" }, children: [{ t: "txt", v: "\u5148\u9009\u5206\u7EC4\uFF0C\u518D\u9009\u9886\u57DF" }], id: 28 }], id: 26 }, { t: "el", tag: "scroll-view", attrs: { class: "group-row", "scroll-x": true }, children: [{ t: "el", tag: "view", attrs: { class: "group-chip {{activeGroup === item.id ? 'group-chip-on' : ''}}", "wx:for": "{{groups}}", "wx:key": "id", "data-id": "{{item.id}}", bindtap: "onGroupTap", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "el", tag: "view", attrs: { class: "group-chip-dot", style: "background:{{item.color}}" }, children: [], id: 31 }, { t: "el", tag: "text", attrs: { class: "group-chip-name" }, children: [{ t: "txt", v: "{{item.name}}" }], id: 32 }], id: 30 }], id: 29 }, { t: "el", tag: "picker", attrs: { mode: "selector", range: "{{groupDomains}}", "range-key": "name", value: "{{domainIndex}}", bindchange: "onDomainChange" }, children: [{ t: "el", tag: "view", attrs: { class: "field-box field-pick" }, children: [{ t: "el", tag: "view", attrs: { class: "pick-val-wrap" }, children: [{ t: "el", tag: "view", attrs: { class: "prereq-dot", style: "background:{{groupDomains[domainIndex].color}}" }, children: [], id: 36 }, { t: "el", tag: "text", attrs: { class: "field-pick-val" }, children: [{ t: "txt", v: "{{groupDomains[domainIndex].name}}" }], id: 37 }], id: 35 }, { t: "el", tag: "text", attrs: { class: "field-pick-arrow" }, children: [{ t: "txt", v: "\u25BE" }], id: 38 }], id: 34 }], id: 33 }], id: 25 }, { t: "el", tag: "view", attrs: { class: "field" }, children: [{ t: "el", tag: "text", attrs: { class: "field-label" }, children: [{ t: "txt", v: "\u76EE\u6807\u7B49\u7EA7" }], id: 40 }, { t: "el", tag: "view", attrs: { class: "level-row" }, children: [{ t: "el", tag: "view", attrs: { class: "level-chip {{levelGoal === item ? 'level-selected' : ''}}", "wx:for": "{{levelGoals}}", "wx:key": "*this", "data-level": "{{item}}", bindtap: "onLevelTap", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "{{item}}" }], id: 42 }], id: 41 }], id: 39 }, { t: "el", tag: "view", attrs: { class: "field" }, children: [{ t: "el", tag: "view", attrs: { class: "field-label-row" }, children: [{ t: "el", tag: "text", attrs: { class: "field-label" }, children: [{ t: "txt", v: "\u4ECE\u9AA8\u67B6\u5F00\u59CB" }], id: 45 }, { t: "el", tag: "text", attrs: { class: "field-opt" }, children: [{ t: "txt", v: "\u9009\u586B \xB7 \u53EF\u6539" }], id: 46 }], id: 44 }, { t: "el", tag: "text", attrs: { class: "field-note" }, children: [{ t: "txt", v: "\u4E0D\u77E5\u9053\u5B50\u76EE\u6807\u5199\u4EC0\u4E48\u5C31\u5148\u6311\u4E00\u4E2A\uFF0C\u56DB\u6761\u90FD\u80FD\u6539\u3002\u4E0D\u9009\u4E5F\u884C\u3002" }], id: 47 }, { t: "el", tag: "text", attrs: { class: "tpl-why", "wx:if": "{{!tplId && tplSuggestId && tplSuggestWhy}}" }, children: [{ t: "txt", v: "\u63A8\u8350\u300C{{tplSuggestName}}\u300D\xB7 {{tplSuggestWhy}}" }], id: 48 }, { t: "el", tag: "view", attrs: { class: "tpl-grid" }, children: [{ t: "el", tag: "view", attrs: { class: "tpl-cell {{tplId === item.id ? 'tpl-selected' : ''}}", "wx:for": "{{templates}}", "wx:key": "id", "data-id": "{{item.id}}", bindtap: "onTplTap", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "el", tag: "view", attrs: { class: "tpl-head" }, children: [{ t: "el", tag: "text", attrs: { class: "tpl-name" }, children: [{ t: "txt", v: "{{item.name}}" }], id: 52 }, { t: "el", tag: "text", attrs: { class: "tpl-badge", "wx:if": "{{!tplId && tplSuggestId === item.id}}" }, children: [{ t: "txt", v: "\u63A8\u8350" }], id: 53 }], id: 51 }, { t: "el", tag: "text", attrs: { class: "tpl-hint" }, children: [{ t: "txt", v: "{{item.hint}}" }], id: 54 }, { t: "el", tag: "text", attrs: { class: "tpl-count" }, children: [{ t: "txt", v: "{{item.goals.length}} \u6761\u5B50\u76EE\u6807" }], id: 55 }], id: 50 }], id: 49 }], id: 43 }, { t: "el", tag: "view", attrs: { class: "field" }, children: [{ t: "el", tag: "view", attrs: { class: "field-label-row" }, children: [{ t: "el", tag: "text", attrs: { class: "field-label" }, children: [{ t: "txt", v: "\u5B66\u4E60\u76EE\u6807" }], id: 58 }, { t: "el", tag: "text", attrs: { class: "field-count {{goal.length > 100 ? 'warn' : ''}}" }, children: [{ t: "txt", v: "{{goal.length}}/120" }], id: 59 }], id: 57 }, { t: "el", tag: "view", attrs: { class: "field-box field-area-box {{goalFocus ? 'focused' : ''}}" }, children: [{ t: "el", tag: "textarea", attrs: { class: "field-area", placeholder: "\u5230\u4EC0\u4E48\u7A0B\u5EA6\u7B97\u5B66\u4F1A\uFF1F\u5199\u53EF\u9A8C\u8BC1\u7684", "placeholder-class": "field-ph", value: "{{goal}}", bindinput: "onGoalInput", bindfocus: "onGoalFocus", bindblur: "onGoalBlur", maxlength: "120", "auto-height": true, "cursor-spacing": "24" }, children: [], id: 61 }], id: 60 }], id: 56 }, { t: "el", tag: "view", attrs: { class: "field" }, children: [{ t: "el", tag: "view", attrs: { class: "field-label-row" }, children: [{ t: "el", tag: "text", attrs: { class: "field-label" }, children: [{ t: "txt", v: "\u4E3A\u4EC0\u4E48\u5B66" }], id: 64 }, { t: "el", tag: "text", attrs: { class: "field-opt" }, children: [{ t: "txt", v: "\u9009\u586B" }], id: 65 }], id: 63 }, { t: "el", tag: "text", attrs: { class: "field-note" }, children: [{ t: "txt", v: "\u5FBD\u7AE0\u53EA\u662F\u63D0\u9192\uFF0C\u4E0D\u66FF\u4EE3\u4F60\u4E3A\u4EC0\u4E48\u51FA\u53D1\u3002" }], id: 66 }, { t: "el", tag: "view", attrs: { class: "field-box field-area-box {{whyFocus ? 'focused' : ''}}" }, children: [{ t: "el", tag: "textarea", attrs: { class: "field-area", placeholder: "\u5199\u7ED9\u81EA\u5DF1\u7684\u4E00\u53E5\u8BDD", "placeholder-class": "field-ph", value: "{{whyLearn}}", bindinput: "onWhyLearnInput", bindfocus: "onWhyFocus", bindblur: "onWhyBlur", maxlength: "120", "auto-height": true, "cursor-spacing": "24" }, children: [], id: 68 }], id: 67 }], id: 62 }, { t: "el", tag: "view", attrs: { class: "field" }, children: [{ t: "el", tag: "view", attrs: { class: "field-label-row" }, children: [{ t: "el", tag: "text", attrs: { class: "field-label" }, children: [{ t: "txt", v: "\u5B50\u76EE\u6807" }], id: 71 }, { t: "el", tag: "text", attrs: { class: "field-opt" }, children: [{ t: "txt", v: "{{goalInputs.length}} \u6761 \xB7 \u6700\u591A 12" }], id: 72 }], id: 70 }, { t: "el", tag: "text", attrs: { class: "field-note" }, children: [{ t: "txt", v: "\u6BCF\u6761\u90FD\u8981\u80FD\u5F53\u573A\u5224\u65AD\u300C\u505A\u5230\u4E86 / \u6CA1\u505A\u5230\u300D\u3002\u6700\u540E\u4E00\u6761\u5EFA\u8BAE\u662F\u80FD\u62FF\u7ED9\u522B\u4EBA\u770B\u7684\u6210\u54C1\u6216\u8868\u73B0\u3002" }], id: 73 }, { t: "el", tag: "view", attrs: { class: "goal-input-row", "wx:for": "{{goalInputs}}", "wx:key": "index" }, children: [{ t: "el", tag: "text", attrs: { class: "goal-num" }, children: [{ t: "txt", v: "{{index + 1}}" }], id: 75 }, { t: "el", tag: "view", attrs: { class: "goal-box" }, children: [{ t: "el", tag: "input", attrs: { class: "goal-input", placeholder: "\u4E00\u6761\u53EF\u52FE\u6389\u7684\u5B50\u76EE\u6807", "placeholder-class": "field-ph", value: "{{item}}", "data-index": "{{index}}", bindinput: "onGoalTextInput", maxlength: "40", "cursor-spacing": "24" }, children: [], id: 77 }], id: 76 }, { t: "el", tag: "view", attrs: { class: "goal-remove", "data-index": "{{index}}", bindtap: "removeGoalInput", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\xD7" }], id: 78 }], id: 74 }, { t: "el", tag: "view", attrs: { class: "add-goal", bindtap: "addGoalInput", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\uFF0B \u6DFB\u52A0\u4E00\u6761" }], id: 79 }], id: 69 }, { t: "el", tag: "view", attrs: { class: "prereq-section", "wx:if": "{{prereqOptions.length > 0}}" }, children: [{ t: "el", tag: "view", attrs: { class: "field-label-row" }, children: [{ t: "el", tag: "text", attrs: { class: "field-label" }, children: [{ t: "txt", v: "\u524D\u7F6E\u6280\u80FD" }], id: 82 }, { t: "el", tag: "text", attrs: { class: "field-opt" }, children: [{ t: "txt", v: "\u9009\u586B" }], id: 83 }], id: 81 }, { t: "el", tag: "text", attrs: { class: "field-note" }, children: [{ t: "txt", v: "\u9009\u4E86\u4E4B\u540E\uFF0C\u8981\u5148\u70B9\u4EAE\u8FD9\u4E9B\u624D\u80FD\u89E3\u9501\u5F53\u524D\u6280\u80FD\u3002" }], id: 84 }, { t: "el", tag: "view", attrs: { class: "prereq-grid" }, children: [{ t: "el", tag: "view", attrs: { class: "prereq-cell {{item.checked ? 'prereq-selected' : ''}}", "wx:for": "{{prereqOptions}}", "wx:key": "id", "data-index": "{{index}}", bindtap: "togglePrereq", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "el", tag: "view", attrs: { class: "prereq-dot", style: "background:{{item.color}}" }, children: [], id: 87 }, { t: "el", tag: "text", attrs: { class: "prereq-name" }, children: [{ t: "txt", v: "{{item.name}}" }], id: 88 }, { t: "el", tag: "text", attrs: { class: "prereq-tick", "wx:if": "{{item.checked}}" }, children: [{ t: "txt", v: "\u2713" }], id: 89 }], id: 86 }], id: 85 }], id: 80 }, { t: "el", tag: "view", attrs: { class: "bottom-space" }, children: [], id: 90 }], id: 3 }, { t: "el", tag: "view", attrs: { class: "save-bar" }, children: [{ t: "el", tag: "view", attrs: { class: "save-btn {{name ? '' : 'save-disabled'}}", bindtap: "onSave", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "{{isEdit ? '\u4FDD\u5B58\u4FEE\u6539' : '\u521B\u5EFA\u6280\u80FD'}}" }], id: 92 }], id: 91 }], id: 2 }, { t: "el", tag: "view", attrs: { class: "{{themeClass}} mask", "wx:if": "{{showCommon}}", bindtap: "closeCommon" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-panel common-panel", catchtap: "noop" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-grip" }, children: [], id: 95 }, { t: "el", tag: "text", attrs: { class: "sheet-title" }, children: [{ t: "txt", v: "\u5E38\u7528\u6280\u80FD\u5E93" }], id: 96 }, { t: "el", tag: "text", attrs: { class: "sheet-sub" }, children: [{ t: "txt", v: "\u6311\u4E00\u6761\u5E26\u5165\u540D\u79F0\u3001\u9886\u57DF\u3001\u76EE\u6807\u7B49\u7EA7\u4E0E\u5B50\u76EE\u6807\u9AA8\u67B6\uFF0C\u5E26\u5165\u540E\u90FD\u80FD\u6539\u3002" }], id: 97 }, { t: "el", tag: "scroll-view", attrs: { class: "chip-row common-groups", "scroll-x": true }, children: [{ t: "el", tag: "view", attrs: { class: "chip {{commonGroup === 'all' ? 'chip-active' : ''}}", "data-id": "all", bindtap: "onCommonGroupTap", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u5168\u90E8" }], id: 99 }, { t: "el", tag: "view", attrs: { class: "chip {{commonGroup === item.id ? 'chip-active' : ''}}", "wx:for": "{{groups}}", "wx:key": "id", "data-id": "{{item.id}}", bindtap: "onCommonGroupTap", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "{{item.name}}" }], id: 100 }], id: 98 }, { t: "el", tag: "scroll-view", attrs: { class: "common-list", "scroll-y": true }, children: [{ t: "el", tag: "view", attrs: { class: "common-item", "wx:for": "{{commonList}}", "wx:key": "id", "data-id": "{{item.id}}", bindtap: "onCommonPick", "hover-class": "pressed-soft", "hover-stay-time": "80" }, children: [{ t: "el", tag: "view", attrs: { class: "common-item-main" }, children: [{ t: "el", tag: "text", attrs: { class: "common-item-name" }, children: [{ t: "txt", v: "{{item.name}}" }], id: 104 }, { t: "el", tag: "text", attrs: { class: "common-item-meta" }, children: [{ t: "txt", v: "{{item.domainName}} \xB7 {{item.levelGoal}} \xB7 {{item.goals.length}} \u6761\u5B50\u76EE\u6807" }], id: 105 }], id: 103 }, { t: "el", tag: "text", attrs: { class: "common-item-goal" }, children: [{ t: "txt", v: "{{item.goal}}" }], id: 106 }], id: 102 }, { t: "el", tag: "view", attrs: { class: "empty-hint", "wx:if": "{{commonList.length === 0}}" }, children: [{ t: "txt", v: "\u8FD9\u4E2A\u5206\u7EC4\u4E0B\u6682\u65F6\u6CA1\u6709\u5E38\u7528\u6280\u80FD" }], id: 107 }], id: 101 }, { t: "el", tag: "view", attrs: { class: "sheet-actions" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-btn ghost", bindtap: "closeCommon", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u5173\u95ED" }], id: 109 }], id: 108 }], id: 94 }], id: 93 }], id: 1 };
    }
  });

  // apps/miniprogram/utils/templates.js
  var require_templates = __commonJS({
    "apps/miniprogram/utils/templates.js"(exports, module) {
      var TEMPLATES = [
        {
          id: "craft",
          name: "\u6280\u6CD5\u7EC3\u4E60",
          hint: "\u7403\u7C7B\u3001\u4E50\u5668\u3001\u4E66\u6CD5\u3001\u624B\u6CD5\u3001\u70F9\u996A",
          goal: "\u52A8\u4F5C\u7A33\u5B9A\u5230\u4E0D\u7528\u60F3\uFF0C\u80FD\u91CD\u590D\u505A\u51FA\u6807\u51C6\u7684\u6837\u5B50",
          levelGoal: "\u5165\u95E8",
          goals: [
            "\u627E\u4E00\u4E2A\u80FD\u7167\u7740\u7EC3\u7684\u6807\u51C6\u793A\u8303",
            "\u62C6\u6210 3 \u6B65\uFF0C\u6BCF\u6B65\u5355\u72EC\u7EC3\u5230\u80FD\u505A\u5BF9",
            "\u8FDE\u8D77\u6765\u505A\u5B8C\u6574\u4E00\u904D\uFF0C\u770B\u5F97\u51FA\u6807\u51C6\u5728\u54EA",
            "\u5728\u771F\u5B9E\u573A\u666F\u91CC\u7528\u51FA\u6765\u4E00\u6B21"
          ]
        },
        {
          id: "concept",
          name: "\u6982\u5FF5\u5230\u4EA7\u51FA",
          hint: "\u7F16\u7A0B\u3001\u8BED\u8A00\u3001\u7406\u8BBA\u3001\u5DE5\u5177",
          goal: "\u80FD\u7528\u5B83\u72EC\u7ACB\u505A\u51FA\u4E00\u4EF6\u5C0F\u4E8B\uFF0C\u800C\u4E0D\u53EA\u662F\u770B\u61C2",
          levelGoal: "\u8FDB\u9636",
          goals: [
            "\u4E0D\u770B\u8D44\u6599\uFF0C\u8BF4\u51FA 3 \u4E2A\u6838\u5FC3\u6982\u5FF5",
            "\u7167\u7740\u6559\u7A0B\u505A\u4E00\u904D\u6700\u5C0F\u4F8B\u5B50",
            "\u8131\u79BB\u6559\u7A0B\uFF0C\u72EC\u7ACB\u505A\u4E00\u4E2A\u81EA\u5DF1\u7684",
            "\u8BB2\u7ED9\u522B\u4EBA\u542C\u4E00\u6B21\uFF0C\u80FD\u7B54\u4E0A\u8FFD\u95EE"
          ]
        },
        {
          id: "work",
          name: "\u4F5C\u54C1\u4EA4\u4ED8",
          hint: "\u8BBE\u8BA1\u3001\u5199\u4F5C\u3001\u7ED8\u753B\u3001\u5F71\u50CF",
          goal: "\u80FD\u72EC\u7ACB\u4EA4\u51FA\u4E00\u4EF6\u62FF\u5F97\u51FA\u624B\u7684\u4E1C\u897F",
          levelGoal: "\u8FDB\u9636",
          goals: [
            "\u62C6 3 \u4E2A\u540C\u7C7B\u597D\u4F5C\u54C1\uFF0C\u8BF4\u6E05\u597D\u5728\u54EA",
            "\u590D\u523B\u5176\u4E2D\u4E00\u4EF6\uFF0C\u505A\u5230\u5927\u4F53\u50CF",
            "\u72EC\u7ACB\u505A\u4E00\u4EF6\uFF0C\u53EA\u7559\u81EA\u5DF1\u7684\u5224\u65AD",
            "\u7ED9 3 \u4E2A\u4EBA\u770B\uFF0C\u6536\u4E0B\u53CD\u9988\u6539\u4E00\u7248"
          ]
        },
        {
          id: "habit",
          name: "\u4E60\u60EF\u517B\u6210",
          hint: "\u8DD1\u6B65\u3001\u5065\u8EAB\u3001\u51A5\u60F3\u3001\u80CC\u5355\u8BCD\u3001\u65E9\u7761",
          goal: "\u628A\u5B83\u53D8\u6210\u4E0D\u7528\u4E0B\u51B3\u5FC3\u5C31\u4F1A\u505A\u7684\u4E8B",
          levelGoal: "\u5165\u95E8",
          goals: [
            "\u5B9A\u4E00\u4E2A\u4F4E\u5230\u4E0D\u4F1A\u5931\u8D25\u7684\u95E8\u69DB",
            "\u8FDE\u7EED 7 \u5929\u505A\u5230\uFF0C\u65AD\u4E86\u5F53\u5929\u8865",
            "\u8FDE\u7EED 21 \u5929\u505A\u5230\uFF0C\u81F3\u5C11 18 \u5929\u8FBE\u6807",
            "\u95E8\u69DB\u63D0\u9AD8\u4E00\u6863\uFF0C\u4ECD\u7136\u7A33\u5B9A\u505A\u5230"
          ]
        }
      ];
      var DOMAIN_DEFAULT = {
        frontend: "concept",
        backend: "concept",
        mobile: "concept",
        data: "concept",
        ai: "concept",
        design: "work",
        photo: "work",
        video: "work",
        language: "concept",
        writing: "work",
        softskill: "concept",
        mgmt: "concept",
        biz: "concept",
        life: "habit",
        cooking: "craft",
        home: "craft",
        health: "habit",
        garden: "habit",
        pet: "habit",
        sports: "craft",
        fitness: "habit",
        art: "craft",
        music: "craft",
        handcraft: "craft",
        other: "concept"
      };
      var NAME_HINTS = [
        {
          id: "craft",
          words: [
            "\u53D1\u7403",
            "\u6325\u62CD",
            "\u51FB\u7403",
            "\u6413\u7403",
            "\u62BD\u7403",
            "\u9AD8\u8FDC\u7403",
            "\u53CD\u624B",
            "\u6B63\u624B",
            "\u4E0A\u65CB",
            "\u4E0B\u65CB",
            "\u62C9\u7403",
            "\u6295\u7BEE",
            "\u8FD0\u7403",
            "\u5C04\u95E8",
            "\u8DD1\u59FF",
            "\u6CF3\u59FF",
            "\u7172\u6C64",
            "\u8001\u706B",
            "\u7092\u83DC",
            "\u505A\u83DC",
            "\u70E7\u83DC",
            "\u505A\u996D",
            "\u7CA4\u83DC",
            "\u5DDD\u83DC",
            "\u5BB6\u5E38\u83DC",
            "\u70F9\u996A",
            "\u53A8\u827A",
            "\u5200\u5DE5",
            "\u70D8\u7119",
            "\u63C9\u9762",
            "\u9762\u70B9",
            "\u70E4\u8089",
            "\u706B\u9505",
            "\u62C9\u82B1",
            "\u624B\u51B2",
            "\u6CE1\u8336",
            "\u5409\u4ED6",
            "\u94A2\u7434",
            "\u5C24\u514B\u91CC\u91CC",
            "\u5C0F\u63D0\u7434",
            "\u67B6\u5B50\u9F13",
            "\u4E66\u6CD5",
            "\u786C\u7B14",
            "\u7D20\u63CF",
            "\u6C34\u5F69",
            "\u6CB9\u753B",
            "\u5531\u6B4C",
            "\u53D1\u58F0",
            "\u8DF3\u821E",
            "\u526A\u7EB8",
            "\u7F1D\u7EAB",
            "\u63D2\u82B1",
            "\u82B1\u827A",
            "\u6536\u7EB3",
            "\u6574\u7406",
            "\u94A9\u7EC7",
            "\u7F16\u7EC7",
            "\u76AE\u5177",
            "\u6728\u5DE5",
            "\u9676\u827A",
            "\u56F4\u68CB",
            "\u9B54\u65B9"
          ]
        },
        {
          id: "concept",
          words: [
            "\u7F16\u7A0B",
            "\u4EE3\u7801",
            "\u8BED\u6CD5",
            "\u7B97\u6CD5",
            "\u6570\u636E\u7ED3\u6784",
            "\u6846\u67B6",
            "\u539F\u7406",
            "\u6570\u636E\u5E93",
            "\u7F51\u7EDC",
            "\u534F\u8BAE",
            "\u7CFB\u7EDF\u8BBE\u8BA1",
            "\u82F1\u8BED",
            "\u65E5\u8BED",
            "\u97E9\u8BED",
            "\u6CD5\u8BED",
            "\u5FB7\u8BED",
            "\u7FFB\u8BD1",
            "\u53E3\u8BED",
            "\u9605\u8BFB",
            "\u6570\u5B66",
            "\u7EDF\u8BA1",
            "\u6982\u7387",
            "\u903B\u8F91",
            "\u7406\u8BBA",
            "\u9762\u8BD5",
            "\u8003\u8BC1",
            "\u8003\u8BD5",
            "\u8FD0\u8425",
            "\u4EA7\u54C1",
            "\u8D22\u52A1",
            "\u4F1A\u8BA1",
            "\u6CD5\u5F8B"
          ]
        },
        {
          id: "work",
          words: [
            "\u4F5C\u54C1\u96C6",
            "\u6D77\u62A5",
            "\u63D2\u753B",
            "\u5C0F\u8BF4",
            "\u77ED\u7BC7",
            "\u6563\u6587",
            "\u6587\u7AE0",
            "\u5267\u672C",
            "\u89C6\u9891",
            "\u526A\u8F91",
            "\u6444\u5F71",
            "\u62CD\u7167",
            "\u4E13\u8F91",
            "\u54C1\u724C",
            "\u539F\u578B",
            "\u754C\u9762",
            "\u6392\u7248",
            "\u5C01\u9762",
            "\u6F2B\u753B",
            "\u52A8\u753B",
            "\u4FEE\u56FE",
            "\u8C03\u8272",
            "\u5199\u4F5C",
            "\u6587\u6848",
            "\u62A5\u544A",
            "\u516C\u6587"
          ]
        },
        {
          id: "habit",
          words: [
            "\u4E60\u60EF",
            "\u65E9\u7761",
            "\u65E9\u8D77",
            "\u51A5\u60F3",
            "\u80CC\u5355\u8BCD",
            "\u5355\u8BCD",
            "\u5065\u8EAB",
            "\u8DD1\u6B65",
            "\u6162\u8DD1",
            "\u4FEF\u5367\u6491",
            "\u5F15\u4F53\u5411\u4E0A",
            "\u62C9\u4F38",
            "\u559D\u6C34",
            "\u8BB0\u8D26",
            "\u65E5\u8BB0",
            "\u590D\u76D8",
            "\u79CD\u83DC",
            "\u56ED\u827A",
            "\u5BA0\u7269",
            "\u8BAD\u72AC",
            "\u517B\u732B",
            "\u517B\u72D7",
            "\u4F5C\u606F"
          ]
        }
      ];
      function list() {
        return TEMPLATES;
      }
      function findById(id) {
        for (var i = 0; i < TEMPLATES.length; i++) {
          if (TEMPLATES[i].id === id) return TEMPLATES[i];
        }
        return null;
      }
      function matchName(name) {
        if (typeof name !== "string") return null;
        var s = name.toLowerCase();
        if (!s.trim()) return null;
        var best = null;
        for (var i = 0; i < NAME_HINTS.length; i++) {
          var group = NAME_HINTS[i];
          for (var j = 0; j < group.words.length; j++) {
            var w = group.words[j];
            var at = s.indexOf(w.toLowerCase());
            if (at < 0) continue;
            var end = at + w.length;
            if (!best || w.length > best.keyword.length || w.length === best.keyword.length && end > best.end) {
              best = { id: group.id, keyword: w, end };
            }
          }
        }
        return best ? { id: best.id, keyword: best.keyword } : null;
      }
      function suggestDetail(domainId, name) {
        var hit = matchName(name);
        if (hit) return { id: hit.id, from: "name", keyword: hit.keyword };
        var d = domainId ? DOMAIN_DEFAULT[domainId] : null;
        if (d) return { id: d, from: "domain", keyword: "" };
        return null;
      }
      function suggestFor(domainId, name) {
        var d = suggestDetail(domainId, name);
        return d ? d.id : null;
      }
      function build(id) {
        var t = findById(id);
        if (!t) return null;
        return {
          id: t.id,
          name: t.name,
          hint: t.hint,
          levelGoal: t.levelGoal,
          // goal 字段是整段放进"学习目标"输入框的，必须是能独立成句的一句话
          goal: t.goal,
          // goals 复制一份，避免调用方 push/splice 改到模板本体
          goals: t.goals.slice()
        };
      }
      module.exports = {
        list,
        findById,
        matchName,
        suggestDetail,
        suggestFor,
        build,
        // 导出仅用于测试做卫生检查（关键词表不能有重复、不能有单字词）
        NAME_HINTS,
        DOMAIN_DEFAULT
      };
    }
  });

  // apps/miniprogram/utils/nav.js
  var require_nav = __commonJS({
    "apps/miniprogram/utils/nav.js"(exports, module) {
      function back(fallbackTab) {
        var stack = [];
        try {
          stack = getCurrentPages() || [];
        } catch (e) {
          stack = [];
        }
        if (stack.length > 1) {
          wx.navigateBack();
          return;
        }
        wx.switchTab({ url: "/" + (fallbackTab || "pages/index/index") });
      }
      function backLater(fallbackTab, delay) {
        var wait = typeof delay === "number" ? delay : 600;
        setTimeout(function() {
          back(fallbackTab);
        }, wait);
      }
      module.exports = {
        back,
        backLater
      };
    }
  });

  // apps/miniprogram/pages/skill-form/skill-form.js
  var require_skill_form2 = __commonJS({
    "apps/miniprogram/pages/skill-form/skill-form.js"() {
      var store = require_store();
      var view = require_atlas_view();
      var rules = require_rules();
      var themeApply = require_theme_apply();
      var tpl = require_templates();
      var nav = require_nav();
      var DEFAULT_ICON = "\u2B50";
      var MOTIFS = [
        { id: "badminton", name: "\u7FBD\u6BDB\u7403\u62CD" },
        { id: "pingpong", name: "\u4E52\u4E53\u7403\u62CD" },
        { id: "tennis", name: "\u7F51\u7403\u62CD" },
        { id: "pot", name: "\u7802\u9505" },
        { id: "cleaver", name: "\u83DC\u5200" },
        { id: "brush", name: "\u753B\u7B14" },
        { id: "shoe", name: "\u8DD1\u978B" },
        { id: "book", name: "\u4E66" },
        { id: "brace", name: "\u4EE3\u7801" },
        { id: "steps", name: "\u53F0\u9636" },
        { id: "generic", name: "\u901A\u7528" }
      ];
      Page({
        data: {
          id: "",
          isEdit: false,
          name: "",
          icon: DEFAULT_ICON,
          domain: "frontend",
          domains: [],
          // 领域 25 个，单层下拉太长：改成「先选分组（9 个横滑 chip）→ 再选该组下的领域（1–6 个）」两级。
          // domains 仍是全量（搜索/校验/测试用）；groupDomains 是当前分组下的子集；domainIndex 是组内下标。
          groups: [],
          activeGroup: "dev",
          groupDomains: [],
          commonTotal: 0,
          commonId: "",
          aliases: [],
          showCommon: false,
          commonGroup: "all",
          commonList: [],
          levelGoal: "\u5165\u95E8",
          levelGoals: ["\u5165\u95E8", "\u8FDB\u9636", "\u7CBE\u901A"],
          goal: "",
          whyLearn: "",
          motif: "",
          motifAuto: "generic",
          motifAutoName: "\u901A\u7528",
          motifChosen: false,
          motifs: MOTIFS,
          // 选中的器具可能排在很后面（默认领域=前端 → 代码在第 9 个），自动滚到可见位置
          motifScrollTo: "",
          nameFocus: false,
          goalFocus: false,
          whyFocus: false,
          goalInputs: ["", "", ""],
          // 起步骨架：首次建技能的人不知道子目标该写几条、写到什么颗粒度。
          // 模板只填骨架，四条全能改——不是替用户想，是给一个能改的起点。
          templates: tpl.list(),
          tplId: "",
          tplSuggestId: "",
          tplSuggestName: "",
          tplSuggestWhy: "",
          prereqOptions: [],
          selectedPrereqs: [],
          domainIndex: 0,
          themeClass: "theme-ink"
        },
        onShow: function() {
          themeApply.applyTo(this);
        },
        onLoad: function(options) {
          themeApply.applyTo(this);
          var state = store.getState().data;
          wx.setNavigationBarTitle({ title: options.id ? "\u7F16\u8F91\u6280\u80FD" : "\u65B0\u5EFA\u6280\u80FD" });
          var domains = state.domains;
          var groups = state.groups || store.GROUPS;
          var commonSkills = state.commonSkills || store.COMMON_SKILLS || [];
          var commonAll = [];
          for (var ci = 0; ci < commonSkills.length; ci++) {
            var cs = commonSkills[ci];
            var cd = null;
            for (var cj = 0; cj < domains.length; cj++) if (domains[cj].id === cs.domain) cd = domains[cj];
            commonAll.push({
              id: cs.id,
              name: cs.name,
              domain: cs.domain,
              domainName: cd ? cd.name : "\u5176\u4ED6",
              levelGoal: cs.levelGoal,
              goal: cs.goal,
              goals: cs.goals.slice(),
              aliases: cs.aliases.slice()
            });
          }
          this._commonAll = commonAll;
          var id = options.id || "";
          var self = this;
          var prereqOptions = [];
          for (var i = 0; i < state.skills.length; i++) {
            var s = state.skills[i];
            if (s.id === id) continue;
            prereqOptions.push({ id: s.id, name: s.name, color: s.domainColor || "#7B7669", checked: false });
          }
          if (id) {
            var found = null;
            for (var j = 0; j < state.skills.length; j++) if (state.skills[j].id === id) found = state.skills[j];
            if (found) {
              var inputs = [];
              for (var g = 0; g < found.goals.length; g++) inputs.push(found.goals[g].text);
              if (inputs.length === 0) inputs = [""];
              var selected = [];
              for (var p = 0; p < found.prereqIds.length; p++) selected.push(found.prereqIds[p]);
              for (var k = 0; k < prereqOptions.length; k++) {
                if (selected.indexOf(prereqOptions[k].id) >= 0) prereqOptions[k].checked = true;
              }
              var located = this.locateDomain(domains, groups, found.domain);
              this.setData({
                id,
                isEdit: true,
                name: found.name,
                icon: found.icon,
                domain: found.domain,
                domainIndex: located.index,
                activeGroup: located.group,
                groupDomains: located.list,
                groups,
                levelGoal: found.levelGoal,
                goal: found.goal,
                whyLearn: found.whyLearn || "",
                goalInputs: inputs,
                prereqOptions,
                selectedPrereqs: selected,
                domains,
                motif: found.motif || "",
                motifChosen: !!found.motif,
                motifAuto: found.motif || view.motifOf(found),
                motifAutoName: this.motifName(found.motif || view.motifOf(found)),
                motifScrollTo: "m-" + (found.motif || view.motifOf(found))
              });
              return;
            }
          }
          var auto = view.motifOf({ name: "", icon: this.data.icon, domain: this.data.domain });
          var loc = this.locateDomain(domains, groups, this.data.domain);
          this.setData({
            domains,
            prereqOptions,
            groups,
            activeGroup: loc.group,
            groupDomains: loc.list,
            domainIndex: loc.index,
            commonTotal: commonAll.length,
            motifAuto: auto,
            motifAutoName: this.motifName(auto),
            motifScrollTo: "m-" + auto
          });
          this.syncTplSuggest();
          if (options.common) {
            var picked = null;
            for (var pi2 = 0; pi2 < commonAll.length; pi2++) if (commonAll[pi2].id === options.common) picked = commonAll[pi2];
            if (picked) this.applyCommon(picked);
          }
        },
        // 推荐位随「名字 + 领域」一起变。名字命中的关键词比领域准得多，所以名字优先。
        // 有依据就把依据说出来（"名字里有「煲汤」"），没有依据就只说推荐、不编理由。
        syncTplSuggest: function(patch) {
          var name = patch && patch.name !== void 0 ? patch.name : this.data.name;
          var domain = patch && patch.domain !== void 0 ? patch.domain : this.data.domain;
          var d = tpl.suggestDetail(domain, name);
          var why = "";
          if (d && d.from === "name") why = "\u540D\u5B57\u91CC\u6709\u300C" + d.keyword + "\u300D";
          else if (d) why = "\u6309\u300C" + this.domainName(domain) + "\u300D\u9886\u57DF\u731C\u7684";
          this.setData({
            tplSuggestId: d ? d.id : "",
            tplSuggestName: d ? (tpl.findById(d.id) || {}).name || "" : "",
            tplSuggestWhy: why
          });
        },
        domainName: function(id) {
          var list = this.data.domains || [];
          for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i].name;
          return "\u5F53\u524D";
        },
        // 器具 id → 中文名，界面上不出现英文 id
        motifName: function(id) {
          for (var i = 0; i < MOTIFS.length; i++) if (MOTIFS[i].id === id) return MOTIFS[i].name;
          return "\u901A\u7528";
        },
        // 名称/图标/领域变了，重新算一次"系统会给你派什么"
        syncAutoMotif: function(patch) {
          var draft = {
            name: patch.name !== void 0 ? patch.name : this.data.name,
            icon: patch.icon !== void 0 ? patch.icon : this.data.icon,
            domain: patch.domain !== void 0 ? patch.domain : this.data.domain
          };
          var auto = view.motifOf(draft);
          this.setData({ motifAuto: auto, motifAutoName: this.motifName(auto), motifScrollTo: "m-" + (this.data.motifChosen ? this.data.motif : auto) });
        },
        onMotifTap: function(e) {
          var id = e.currentTarget.dataset.id;
          var same = this.data.motif === id;
          this.setData({ motif: same ? "" : id, motifChosen: !same, motifScrollTo: "m-" + (same ? this.data.motifAuto : id) });
        },
        onNameInput: function(e) {
          this.setData({ name: e.detail.value });
          this.syncAutoMotif({ name: e.detail.value });
          this.syncTplSuggest({ name: e.detail.value });
        },
        onNameFocus: function() {
          this.setData({ nameFocus: true });
        },
        onNameBlur: function() {
          this.setData({ nameFocus: false });
        },
        onGoalFocus: function() {
          this.setData({ goalFocus: true });
        },
        onGoalBlur: function() {
          this.setData({ goalFocus: false });
        },
        onWhyFocus: function() {
          this.setData({ whyFocus: true });
        },
        onWhyBlur: function() {
          this.setData({ whyFocus: false });
        },
        onGoalInput: function(e) {
          this.setData({ goal: e.detail.value });
        },
        onWhyLearnInput: function(e) {
          this.setData({ whyLearn: e.detail.value });
        },
        // 给定领域 id，算出它属于哪个分组、在组内排第几（两级选择用）
        locateDomain: function(domains, groups, domainId) {
          var list = domains || [];
          var gs = groups || [];
          var target = null;
          for (var i = 0; i < list.length; i++) if (list[i].id === domainId) target = list[i];
          var gid = target ? target.group : gs[0] ? gs[0].id : "dev";
          var sub = [];
          for (var j = 0; j < list.length; j++) if (list[j].group === gid) sub.push(list[j]);
          var idx = 0;
          for (var k = 0; k < sub.length; k++) if (sub[k].id === domainId) idx = k;
          return { group: gid, list: sub, index: idx };
        },
        // 第一级：切分组。当前领域若不在新组里，自动落到该组第一个领域。
        onGroupTap: function(e) {
          var gid = e.currentTarget.dataset.id;
          if (!gid || gid === this.data.activeGroup) return;
          var sub = [];
          var list = this.data.domains || [];
          for (var i = 0; i < list.length; i++) if (list[i].group === gid) sub.push(list[i]);
          if (!sub.length) return;
          var keep = -1;
          for (var k = 0; k < sub.length; k++) if (sub[k].id === this.data.domain) keep = k;
          var idx = keep >= 0 ? keep : 0;
          var d = sub[idx].id;
          this.setData({ activeGroup: gid, groupDomains: sub, domainIndex: idx, domain: d });
          this.syncTplSuggest({ domain: d });
          this.syncAutoMotif({ domain: d });
        },
        // 第二级：组内选领域（value 是 groupDomains 的下标）
        onDomainChange: function(e) {
          var idx = e.detail.value;
          var sub = this.data.groupDomains || [];
          if (!sub[idx]) return;
          var d = sub[idx].id;
          this.setData({ domainIndex: idx, domain: d });
          this.syncTplSuggest({ domain: d });
          this.syncAutoMotif({ domain: d });
        },
        // 直接按领域 id 选（常用库带入、测试与外部调用用）：自动定位分组与组内下标
        onDomainPick: function(domainId) {
          var list = this.data.domains || [];
          var hit = false;
          for (var i = 0; i < list.length; i++) if (list[i].id === domainId) hit = true;
          if (!hit) return;
          var loc = this.locateDomain(list, this.data.groups, domainId);
          this.setData({ activeGroup: loc.group, groupDomains: loc.list, domainIndex: loc.index, domain: domainId });
          this.syncTplSuggest({ domain: domainId });
          this.syncAutoMotif({ domain: domainId });
        },
        // ── 常用技能库 ───────────────────────────────────────────────
        noop: function() {
        },
        openCommon: function() {
          this.setData({ showCommon: true, commonGroup: "all", commonList: this.filterCommon("all") });
        },
        closeCommon: function() {
          this.setData({ showCommon: false });
        },
        filterCommon: function(group) {
          var all = this._commonAll || [];
          if (group === "all") return all.slice();
          var out = [];
          for (var i = 0; i < all.length; i++) {
            var d = this.domainOf(all[i].domain);
            if (d && d.group === group) out.push(all[i]);
          }
          return out;
        },
        domainOf: function(domainId) {
          var list = this.data.domains || [];
          for (var i = 0; i < list.length; i++) if (list[i].id === domainId) return list[i];
          return null;
        },
        onCommonGroupTap: function(e) {
          var gid = e.currentTarget.dataset.id || "all";
          this.setData({ commonGroup: gid, commonList: this.filterCommon(gid) });
        },
        onCommonPick: function(e) {
          var id = e.currentTarget.dataset.id;
          var all = this._commonAll || [];
          var item = null;
          for (var i = 0; i < all.length; i++) if (all[i].id === id) item = all[i];
          if (!item) return;
          var self = this;
          if (this.hasOwnContent() || this.data.name.trim()) {
            wx.showModal({
              title: "\u5957\u7528\u8FD9\u6761\u5E38\u7528\u6280\u80FD\uFF1F",
              content: "\u4F1A\u66FF\u6362\u5DF2\u586B\u7684\u540D\u79F0\u3001\u9886\u57DF\u3001\u5B66\u4E60\u76EE\u6807\u4E0E\u5B50\u76EE\u6807\uFF0C\u5176\u4ED6\u5B57\u6BB5\u4E0D\u52A8\u3002",
              confirmText: "\u66FF\u6362",
              success: function(res) {
                if (res.confirm) self.applyCommon(item);
              }
            });
            return;
          }
          this.applyCommon(item);
        },
        // 带入一条常用技能：名称、领域、目标等级、学习目标、子目标骨架。
        // 器具不写死（留给自动派生，用户可再改）；别名与来源记下来，搜索能命中「剪映」「PS」这类说法。
        applyCommon: function(item) {
          var loc = this.locateDomain(this.data.domains, this.data.groups, item.domain);
          this.setData({
            name: item.name,
            domain: item.domain,
            activeGroup: loc.group,
            groupDomains: loc.list,
            domainIndex: loc.index,
            levelGoal: item.levelGoal,
            goal: item.goal,
            goalInputs: item.goals.slice(),
            tplId: "",
            commonId: item.id,
            aliases: item.aliases.slice(),
            showCommon: false
          });
          this.syncTplSuggest({ name: item.name, domain: item.domain });
          this.syncAutoMotif({ name: item.name, domain: item.domain });
        },
        onLevelTap: function(e) {
          this.setData({ levelGoal: e.currentTarget.dataset.level });
        },
        // 用户已经手写了内容，再套模板就是覆盖。先问一句，别把人写的东西默默冲掉。
        // 但"当前内容就是上一步模板原样"不算手写——那样在四个骨架之间来回比，
        // 每点一次都要确认一次，等于把探索成本抬到没人愿意试。
        hasOwnContent: function() {
          if (this.data.tplId) {
            var cur = tpl.build(this.data.tplId);
            if (cur && cur.goal === (this.data.goal || "").trim() && JSON.stringify(cur.goals) === JSON.stringify(this.data.goalInputs)) {
              return false;
            }
          }
          if ((this.data.goal || "").trim()) return true;
          for (var i = 0; i < this.data.goalInputs.length; i++) {
            if ((this.data.goalInputs[i] || "").trim()) return true;
          }
          return false;
        },
        applyTemplate: function(id) {
          var built = tpl.build(id);
          if (!built) return;
          this.setData({
            tplId: id,
            goal: built.goal,
            levelGoal: built.levelGoal,
            // 模板给的每一行都进输入框，用户逐条改；不直接落库，保存前还能删。
            goalInputs: built.goals
          });
        },
        onTplTap: function(e) {
          var id = e.currentTarget.dataset.id;
          var self = this;
          if (!this.hasOwnContent()) {
            this.applyTemplate(id);
            return;
          }
          wx.showModal({
            title: "\u5957\u7528\u8FD9\u4E2A\u9AA8\u67B6\uFF1F",
            content: "\u4F1A\u66FF\u6362\u5DF2\u586B\u7684\u5B66\u4E60\u76EE\u6807\u548C\u5B50\u76EE\u6807\uFF0C\u5176\u4ED6\u5B57\u6BB5\u4E0D\u52A8\u3002",
            confirmText: "\u66FF\u6362",
            success: function(res) {
              if (res.confirm) self.applyTemplate(id);
            }
          });
        },
        onGoalTextInput: function(e) {
          var idx = e.currentTarget.dataset.index;
          var inputs = this.data.goalInputs.slice();
          inputs[idx] = e.detail.value;
          this.setData({ goalInputs: inputs });
        },
        addGoalInput: function() {
          if (this.data.goalInputs.length >= 12) {
            wx.showToast({ title: "\u6700\u591A 12 \u4E2A\u5B50\u76EE\u6807", icon: "none" });
            return;
          }
          this.setData({ goalInputs: this.data.goalInputs.concat([""]) });
        },
        removeGoalInput: function(e) {
          var idx = e.currentTarget.dataset.index;
          var inputs = this.data.goalInputs.slice();
          inputs.splice(idx, 1);
          if (inputs.length === 0) inputs = [""];
          this.setData({ goalInputs: inputs });
        },
        togglePrereq: function(e) {
          var idx = e.currentTarget.dataset.index;
          var opts = this.data.prereqOptions.slice();
          var id = opts[idx].id;
          var selected = this.data.selectedPrereqs.slice();
          if (opts[idx].checked) {
            opts[idx].checked = false;
            selected = selected.filter(function(x) {
              return x !== id;
            });
          } else {
            opts[idx].checked = true;
            selected.push(id);
          }
          this.setData({ prereqOptions: opts, selectedPrereqs: selected });
        },
        validate: function() {
          if (!this.data.name.trim()) {
            wx.showToast({ title: "\u8BF7\u8F93\u5165\u6280\u80FD\u540D\u79F0", icon: "none" });
            return false;
          }
          return true;
        },
        onSave: function() {
          var self = this;
          if (this._saving) return;
          if (!this.validate()) return;
          this._saving = true;
          var goals = [];
          for (var i = 0; i < this.data.goalInputs.length; i++) {
            var t = self.data.goalInputs[i].trim();
            if (t) goals.push(t);
          }
          var payload = {
            name: this.data.name.trim(),
            icon: this.data.icon,
            domain: this.data.domain,
            levelGoal: this.data.levelGoal,
            goal: this.data.goal.trim(),
            whyLearn: (this.data.whyLearn || "").trim(),
            motif: this.data.motif || "",
            goals,
            commonId: this.data.commonId || "",
            aliases: this.data.aliases || [],
            prereqIds: this.data.selectedPrereqs
          };
          var res;
          if (this.data.isEdit) res = store.updateSkill(this.data.id, payload);
          else res = store.addSkill(payload);
          if (res.error) {
            this._saving = false;
            wx.showToast({ title: rules.errorText(res.error), icon: "none" });
            return;
          }
          wx.showToast({ title: this.data.isEdit ? "\u5DF2\u4FDD\u5B58" : "\u6280\u80FD\u5DF2\u521B\u5EFA", icon: "none" });
          nav.backLater("pages/index/index");
        }
      });
    }
  });

  // apps/web/.gen/ast/skill-detail.json
  var require_skill_detail = __commonJS({
    "apps/web/.gen/ast/skill-detail.json"(exports, module) {
      module.exports = { t: "el", tag: "root", attrs: {}, children: [{ t: "el", tag: "view", attrs: { class: "{{themeClass}} page", "wx:if": "{{skill}}" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-head" }, children: [{ t: "el", tag: "text", attrs: { class: "sheet-kicker" }, children: [{ t: "txt", v: "\u5668\u6750" }], id: 5 }, { t: "el", tag: "text", attrs: { class: "sheet-tag" }, children: [{ t: "txt", v: "{{skill.domainName}} \xB7 {{skill.levelGoal}}" }], id: 6 }], id: 4 }, { t: "el", tag: "view", attrs: { class: "sheet-title-row" }, children: [{ t: "el", tag: "text", attrs: { class: "sheet-name" }, children: [{ t: "txt", v: "{{skill.name}}" }], id: 8 }, { t: "el", tag: "view", attrs: { class: "sheet-tags" }, children: [{ t: "el", tag: "text", attrs: { class: "state-chip state-{{skill.viewStatus === 'done' ? 'done' : (skill.viewStatus === 'locked' ? 'locked' : 'active')}}" }, children: [{ t: "txt", v: "{{skill.isDone ? '\u5DF2\u70B9\u4EAE' : (skill.isLocked ? '\u672A\u89E3\u9501' : '\u5B66\u4E60\u4E2D')}}" }], id: 10 }], id: 9 }], id: 7 }, { t: "el", tag: "text", attrs: { class: "sheet-goal", "wx:if": "{{skill.goal}}" }, children: [{ t: "txt", v: "{{skill.goal}}" }], id: 11 }, { t: "el", tag: "view", attrs: { class: "sheet-spec" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-figure" }, children: [{ t: "el", tag: "image", attrs: { class: "sheet-motif", src: "{{skill.motifSrc}}", mode: "aspectFit" }, children: [], id: 14 }], id: 13 }, { t: "el", tag: "view", attrs: { class: "param-list" }, children: [{ t: "el", tag: "view", attrs: { class: "param", "wx:for": "{{annotations}}", "wx:key": "key" }, children: [{ t: "el", tag: "text", attrs: { class: "param-key" }, children: [{ t: "txt", v: "{{item.label}}" }], id: 17 }, { t: "el", tag: "text", attrs: { class: "param-val" }, children: [{ t: "txt", v: "{{item.text}}" }], id: 18 }], id: 16 }], id: 15 }], id: 12 }], id: 3 }, { t: "el", tag: "view", attrs: { class: "card" }, children: [{ t: "el", tag: "text", attrs: { class: "card-label" }, children: [{ t: "txt", v: "\u76EE\u6807" }], id: 20 }, { t: "el", tag: "text", attrs: { class: "goal-text" }, children: [{ t: "txt", v: "{{skill.goal || '\u8FD8\u6CA1\u6709\u5199\u76EE\u6807'}}" }], id: 21 }, { t: "el", tag: "view", attrs: { class: "why-learn", "wx:if": "{{skill.whyLearn}}" }, children: [{ t: "el", tag: "text", attrs: { class: "why-label" }, children: [{ t: "txt", v: "\u4E3A\u4EC0\u4E48\u5B66" }], id: 23 }, { t: "el", tag: "text", attrs: { class: "why-text" }, children: [{ t: "txt", v: "{{skill.whyLearn}}" }], id: 24 }], id: 22 }, { t: "el", tag: "view", attrs: { class: "evidence-entry", "wx:if": "{{skill.isDone}}", bindtap: "onViewEvidence", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "el", tag: "text", attrs: {}, children: [{ t: "txt", v: "\u67E5\u770B\u70B9\u4EAE\u4F9D\u636E" }], id: 26 }, { t: "el", tag: "text", attrs: { class: "evidence-entry-arrow" }, children: [{ t: "txt", v: "\u203A" }], id: 27 }], id: 25 }], id: 19 }, { t: "el", tag: "view", attrs: { class: "card" }, children: [{ t: "el", tag: "view", attrs: { class: "trace-head" }, children: [{ t: "el", tag: "text", attrs: { class: "card-label" }, children: [{ t: "txt", v: "\u7EC3\u4E60\u75D5\u8FF9" }], id: 30 }, { t: "el", tag: "text", attrs: { class: "trace-num" }, children: [{ t: "txt", v: "{{traceDone}} \u5929 / \u8FD1 7 \u5468" }], id: 31 }], id: 29 }, { t: "el", tag: "view", attrs: { class: "trace-body" }, children: [{ t: "el", tag: "view", attrs: { class: "trace-grid" }, children: [{ t: "el", tag: "view", attrs: { class: "trace-cell", "wx:for": "{{trace}}", "wx:for-item": "cell", "wx:key": "date" }, children: [{ t: "el", tag: "view", attrs: { class: "trace-dot {{cell.on ? 'on' : ''}}" }, children: [], id: 35 }], id: 34 }], id: 33 }, { t: "el", tag: "view", attrs: { class: "trace-side" }, children: [{ t: "el", tag: "text", attrs: { class: "trace-side-num" }, children: [{ t: "txt", v: "{{traceDone}}" }], id: 37 }, { t: "el", tag: "text", attrs: { class: "trace-side-cap" }, children: [{ t: "txt", v: "\u5929\u70B9\u4EAE" }], id: 38 }], id: 36 }], id: 32 }, { t: "el", tag: "view", attrs: { class: "trace-more", bindtap: "goPractice", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "el", tag: "text", attrs: {}, children: [{ t: "txt", v: "{{practiceTotal > 5 ? '\u67E5\u770B\u5168\u90E8 ' + practiceTotal + ' \u6761\u7EC3\u4E60' : '\u67E5\u770B\u7EC3\u4E60\u8BB0\u5F55'}}" }], id: 40 }, { t: "el", tag: "text", attrs: { class: "trace-more-arrow" }, children: [{ t: "txt", v: "\u203A" }], id: 41 }], id: 39 }, { t: "el", tag: "view", attrs: { class: "practice-list", "wx:if": "{{practiceList.length > 0}}" }, children: [{ t: "el", tag: "view", attrs: { class: "practice-row", "wx:for": "{{practiceList}}", "wx:key": "id" }, children: [{ t: "el", tag: "text", attrs: { class: "practice-date" }, children: [{ t: "txt", v: "{{item.date}}" }], id: 44 }, { t: "el", tag: "view", attrs: { class: "practice-body" }, children: [{ t: "el", tag: "text", attrs: { class: "practice-content" }, children: [{ t: "txt", v: "{{item.content}}" }], id: 46 }, { t: "el", tag: "text", attrs: { class: "practice-extra", "wx:if": "{{item.duration || item.goalText}}" }, children: [{ t: "txt", v: "{{item.duration ? item.duration + ' \u5206\u949F' : ''}}{{item.duration && item.goalText ? ' \xB7 ' : ''}}{{item.goalText}}" }], id: 47 }, { t: "el", tag: "text", attrs: { class: "practice-note", "wx:if": "{{item.note}}" }, children: [{ t: "txt", v: "{{item.note}}" }], id: 48 }], id: 45 }], id: 43 }], id: 42 }], id: 28 }, { t: "el", tag: "view", attrs: { class: "card" }, children: [{ t: "el", tag: "view", attrs: { class: "trace-head" }, children: [{ t: "el", tag: "text", attrs: { class: "card-label" }, children: [{ t: "txt", v: "\u5B50\u76EE\u6807" }], id: 51 }, { t: "el", tag: "text", attrs: { class: "trace-num" }, children: [{ t: "txt", v: "{{skill.goalDone}} / {{skill.goalTotal}}" }], id: 52 }], id: 50 }, { t: "el", tag: "view", attrs: { class: "goal-item", "wx:for": "{{skill.goals}}", "wx:key": "id", "data-gid": "{{item.id}}", bindtap: "onToggleGoal", "hover-class": "pressed-soft", "hover-stay-time": "80" }, children: [{ t: "el", tag: "view", attrs: { class: "checkbox {{item.done ? 'checked' : ''}}" }, children: [{ t: "el", tag: "text", attrs: { "wx:if": "{{item.done}}" }, children: [{ t: "txt", v: "\u2713" }], id: 55 }], id: 54 }, { t: "el", tag: "text", attrs: { class: "goal-item-text {{item.done ? 'done' : ''}}" }, children: [{ t: "txt", v: "{{item.text}}" }], id: 56 }], id: 53 }, { t: "el", tag: "view", attrs: { class: "empty-goal", "wx:if": "{{skill.goals.length === 0}}", bindtap: "onEdit", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "el", tag: "text", attrs: { class: "empty-goal-text" }, children: [{ t: "txt", v: "\u8FD8\u6CA1\u6709\u5B50\u76EE\u6807\uFF0C\u70B9\u4EAE\u540E\u4F9D\u636E\u4F1A\u662F\u7A7A\u7684\u3002" }], id: 58 }, { t: "el", tag: "text", attrs: { class: "empty-goal-act" }, children: [{ t: "txt", v: "\u53BB\u8865\u51E0\u6761 \u203A" }], id: 59 }], id: 57 }], id: 49 }, { t: "el", tag: "view", attrs: { class: "card", "wx:if": "{{skill.prereqNames.length > 0}}" }, children: [{ t: "el", tag: "text", attrs: { class: "card-label" }, children: [{ t: "txt", v: "\u524D\u7F6E" }], id: 61 }, { t: "el", tag: "view", attrs: { class: "prereq-list" }, children: [{ t: "el", tag: "text", attrs: { class: "prereq-chip", "wx:for": "{{skill.prereqNames}}", "wx:key": "index" }, children: [{ t: "txt", v: "{{item}}" }], id: 63 }], id: 62 }, { t: "el", tag: "text", attrs: { class: "prereq-hint", "wx:if": "{{skill.isLocked}}" }, children: [{ t: "txt", v: "\u5B8C\u6210\u4EE5\u4E0A\u6280\u80FD\u540E\u5373\u53EF\u89E3\u9501" }], id: 64 }], id: 60 }, { t: "el", tag: "view", attrs: { class: "card", "wx:if": "{{relatedEvents.length > 0}}" }, children: [{ t: "el", tag: "text", attrs: { class: "card-label" }, children: [{ t: "txt", v: "\u6700\u8FD1" }], id: 66 }, { t: "el", tag: "view", attrs: { class: "mini-event", "wx:for": "{{relatedEvents}}", "wx:key": "id" }, children: [{ t: "el", tag: "text", attrs: { class: "mini-event-text" }, children: [{ t: "txt", v: "{{item.text}}" }], id: 68 }, { t: "el", tag: "text", attrs: { class: "mini-event-date" }, children: [{ t: "txt", v: "{{item.date}}" }], id: 69 }], id: 67 }], id: 65 }, { t: "el", tag: "view", attrs: { class: "bottom-space" }, children: [], id: 70 }], id: 2 }, { t: "el", tag: "view", attrs: { class: "{{themeClass}} action-bar", "wx:if": "{{skill}}" }, children: [{ t: "el", tag: "view", attrs: { class: "act-btn act-primary act-checkin", bindtap: "onCheckin", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u8BB0\u4E00\u6B21\u7EC3\u4E60" }], id: 72 }, { t: "el", tag: "view", attrs: { class: "act-btn act-ghost", "wx:if": "{{!skill.isDone && !skill.isLocked}}", bindtap: "onComplete", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u70B9\u4EAE" }], id: 73 }, { t: "el", tag: "view", attrs: { class: "act-btn act-ghost", "wx:if": "{{skill.isDone}}", bindtap: "onReopen", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u91CD\u65B0\u5F00\u542F" }], id: 74 }, { t: "el", tag: "view", attrs: { class: "act-btn act-ghost", bindtap: "onEdit", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u7F16\u8F91" }], id: 75 }, { t: "el", tag: "view", attrs: { class: "act-btn act-quiet", bindtap: "onDelete", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u5220\u9664" }], id: 76 }], id: 71 }, { t: "el", tag: "view", attrs: { class: "{{themeClass}} mask", "wx:if": "{{showNoteModal}}", bindtap: "closeNote" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-panel", catchtap: "noop" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-grip" }, children: [], id: 79 }, { t: "el", tag: "text", attrs: { class: "sheet-title" }, children: [{ t: "txt", v: "\u8BB0\u5F55\u8FD9\u6B21\u7EC3\u4E60" }], id: 80 }, { t: "el", tag: "text", attrs: { class: "sheet-sub" }, children: [{ t: "txt", v: "{{skill.name}} \xB7 \u8BB0\u5F55\u4E00\u6B21\u7EC3\u4E60 +5 \u7ECF\u9A8C" }], id: 81 }, { t: "el", tag: "view", attrs: { class: "field" }, children: [{ t: "el", tag: "text", attrs: { class: "field-label" }, children: [{ t: "txt", v: "\u7EC3\u4E86\u4EC0\u4E48" }], id: 83 }, { t: "el", tag: "view", attrs: { class: "field-box {{noteFocus ? 'focused' : ''}}" }, children: [{ t: "el", tag: "input", attrs: { class: "field-input", placeholder: "\u4E00\u53E5\u8BDD\u8BF4\u6E05\u8FD9\u6B21\u7EC3\u4E86\u4EC0\u4E48", "placeholder-class": "field-ph", value: "{{practiceContent}}", bindinput: "onPracticeContent", maxlength: "80", "confirm-type": "done", "cursor-spacing": "24" }, children: [], id: 85 }], id: 84 }], id: 82 }, { t: "el", tag: "view", attrs: { class: "field" }, children: [{ t: "el", tag: "text", attrs: { class: "field-label" }, children: [{ t: "txt", v: "\u65F6\u957F\uFF08\u5206\u949F\uFF0C\u53EF\u4E0D\u586B\uFF09" }], id: 87 }, { t: "el", tag: "view", attrs: { class: "field-box" }, children: [{ t: "el", tag: "input", attrs: { class: "field-input", type: "number", placeholder: "\u4F8B\u5982 30", "placeholder-class": "field-ph", value: "{{practiceDuration}}", bindinput: "onPracticeDuration", "cursor-spacing": "24" }, children: [], id: 89 }], id: 88 }], id: 86 }, { t: "el", tag: "view", attrs: { class: "field" }, children: [{ t: "el", tag: "text", attrs: { class: "field-label" }, children: [{ t: "txt", v: "\u5173\u8054\u5B50\u76EE\u6807" }], id: 91 }, { t: "el", tag: "picker", attrs: { mode: "selector", range: "{{practiceGoals}}", "range-key": "text", bindchange: "onPracticeGoal" }, children: [{ t: "el", tag: "view", attrs: { class: "field-box field-pick" }, children: [{ t: "el", tag: "text", attrs: { class: "field-pick-val" }, children: [{ t: "txt", v: "{{practiceGoalLabel}}" }], id: 94 }, { t: "el", tag: "text", attrs: { class: "field-pick-arrow" }, children: [{ t: "txt", v: "\u203A" }], id: 95 }], id: 93 }], id: 92 }], id: 90 }, { t: "el", tag: "view", attrs: { class: "field" }, children: [{ t: "el", tag: "text", attrs: { class: "field-label" }, children: [{ t: "txt", v: "\u5FC3\u5F97\uFF08\u53EF\u4E0D\u586B\uFF09" }], id: 97 }, { t: "el", tag: "view", attrs: { class: "field-box {{noteFocus ? 'focused' : ''}}" }, children: [{ t: "el", tag: "input", attrs: { class: "field-input", placeholder: "\u8FD9\u6B21\u6709\u4EC0\u4E48\u4F53\u4F1A", "placeholder-class": "field-ph", value: "{{noteValue}}", bindinput: "onNoteInput", bindfocus: "onNoteFocus", bindblur: "onNoteBlur", maxlength: "120", "confirm-type": "done", "cursor-spacing": "24" }, children: [], id: 99 }, { t: "el", tag: "text", attrs: { class: "field-count" }, children: [{ t: "txt", v: "{{noteValue.length}}/120" }], id: 100 }], id: 98 }], id: 96 }, { t: "el", tag: "view", attrs: { class: "sheet-actions" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-btn ghost", bindtap: "closeNote", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u53D6\u6D88" }], id: 102 }, { t: "el", tag: "view", attrs: { class: "sheet-btn solid", bindtap: "confirmCheckin", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u6253\u5361" }], id: 103 }], id: 101 }], id: 78 }], id: 77 }, { t: "el", tag: "view", attrs: { class: "{{themeClass}} mask", "wx:if": "{{showLight}}", bindtap: "closeLight" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-panel light-panel", catchtap: "noop" }, children: [{ t: "el", tag: "block", attrs: { "wx:if": "{{lightPhase === 'confirm'}}" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-grip" }, children: [], id: 107 }, { t: "el", tag: "text", attrs: { class: "sheet-kicker" }, children: [{ t: "txt", v: "\u70B9\u4EAE\u786E\u8BA4" }], id: 108 }, { t: "el", tag: "text", attrs: { class: "light-name" }, children: [{ t: "txt", v: "{{lightSummary.name}}" }], id: 109 }, { t: "el", tag: "text", attrs: { class: "light-goal", "wx:if": "{{lightSummary.goal}}" }, children: [{ t: "txt", v: "{{lightSummary.goal}}" }], id: 110 }, { t: "el", tag: "view", attrs: { class: "light-block" }, children: [{ t: "el", tag: "text", attrs: { class: "light-key" }, children: [{ t: "txt", v: "\u638C\u63E1\u6807\u51C6" }], id: 112 }, { t: "el", tag: "view", attrs: { class: "light-goals" }, children: [{ t: "el", tag: "view", attrs: { class: "light-goal-row", "wx:for": "{{lightSummary.goals}}", "wx:key": "id" }, children: [{ t: "el", tag: "text", attrs: { class: "light-tick {{item.done ? 'on' : ''}}" }, children: [{ t: "txt", v: "{{item.done ? '\u2713' : '\u25CB'}}" }], id: 115 }, { t: "el", tag: "text", attrs: { class: "light-goal-text {{item.done ? 'done' : ''}}" }, children: [{ t: "txt", v: "{{item.text || '\uFF08\u672A\u586B\u5199\uFF09'}}" }], id: 116 }], id: 114 }, { t: "el", tag: "text", attrs: { class: "light-empty", "wx:if": "{{lightSummary.goalTotal === 0}}" }, children: [{ t: "txt", v: "\u8FD9\u9879\u6280\u80FD\u6CA1\u6709\u5B50\u76EE\u6807\uFF0C\u70B9\u4EAE\u540E\u4F9D\u636E\u91CC\u6CA1\u6709\u53EF\u6838\u5BF9\u7684\u6761\u76EE" }], id: 117 }], id: 113 }], id: 111 }, { t: "el", tag: "view", attrs: { class: "light-block" }, children: [{ t: "el", tag: "text", attrs: { class: "light-key" }, children: [{ t: "txt", v: "\u7EC3\u4E60\u8BC1\u636E" }], id: 119 }, { t: "el", tag: "view", attrs: { class: "light-proof" }, children: [{ t: "el", tag: "text", attrs: { class: "light-proof-num" }, children: [{ t: "txt", v: "{{lightSummary.practiceCount}}" }], id: 121 }, { t: "el", tag: "text", attrs: { class: "light-proof-cap" }, children: [{ t: "txt", v: "\u6B21\u7EC3\u4E60 \xB7 {{lightSummary.practiceDays}} \u5929" }], id: 122 }], id: 120 }, { t: "el", tag: "text", attrs: { class: "light-proof-last", "wx:if": "{{lightSummary.lastPractice}}" }, children: [{ t: "txt", v: "\u6700\u540E\u4E00\u6B21 {{lightSummary.lastPractice}}" }], id: 123 }, { t: "el", tag: "text", attrs: { class: "light-proof-warn", "wx:if": "{{!lightSummary.hasEvidence}}" }, children: [{ t: "txt", v: "\u8FD8\u6CA1\u6709\u7EC3\u4E60\u8BB0\u5F55\uFF0C\u5B50\u76EE\u6807\u4E5F\u6CA1\u52FE\u3002\u70B9\u4EAE\u540E\u8FD9\u679A\u5370\u80CC\u540E\u6CA1\u6709\u4EFB\u4F55\u53EF\u8FFD\u6EAF\u7684\u4E1C\u897F\u3002" }], id: 124 }], id: 118 }, { t: "el", tag: "text", attrs: { class: "light-foot" }, children: [{ t: "txt", v: "\u70B9\u4EAE\u540E\uFF0C\u8FD9\u4E00\u523B\u7684\u5B50\u76EE\u6807\u4E0E\u524D\u7F6E\u4F1A\u88AB\u56FA\u5316\u6210\u5FEB\u7167\uFF0C\u4E8B\u540E\u4E0D\u4F1A\u88AB\u6539\u5199\u3002" }], id: 125 }, { t: "el", tag: "view", attrs: { class: "sheet-actions" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-btn ghost", bindtap: "closeLight", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u518D\u7EC3\u7EC3" }], id: 127 }, { t: "el", tag: "view", attrs: { class: "sheet-btn solid", bindtap: "confirmLight", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "{{lightSummary.hasEvidence ? '\u786E\u8BA4\u70B9\u4EAE' : '\u4ECD\u7136\u70B9\u4EAE'}}" }], id: 128 }], id: 126 }], id: 106 }, { t: "el", tag: "block", attrs: { "wx:else": true }, children: [{ t: "el", tag: "view", attrs: { class: "seal-stage" }, children: [{ t: "el", tag: "view", attrs: { class: "seal-stamp" }, children: [{ t: "el", tag: "text", attrs: { class: "seal-stamp-glyph" }, children: [{ t: "txt", v: "{{lightSealGlyph}}" }], id: 132 }], id: 131 }, { t: "el", tag: "text", attrs: { class: "seal-stamp-name" }, children: [{ t: "txt", v: "{{lightSummary.name}}" }], id: 133 }, { t: "el", tag: "text", attrs: { class: "seal-stamp-date" }, children: [{ t: "txt", v: "{{lightDate}} \u843D\u5370" }], id: 134 }, { t: "el", tag: "text", attrs: { class: "seal-stamp-note" }, children: [{ t: "txt", v: "\u5DF2\u6536\u85CF\u8FDB\u5370\u8C31 \xB7 \u70B9\u4EFB\u610F\u5904\u7EE7\u7EED" }], id: 135 }], id: 130 }], id: 129 }], id: 105 }], id: 104 }, { t: "el", tag: "view", attrs: { class: "{{themeClass}} mask", "wx:if": "{{showEvidence}}", bindtap: "closeEvidence" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-panel", catchtap: "noop" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-grip" }, children: [], id: 138 }, { t: "el", tag: "text", attrs: { class: "sheet-title" }, children: [{ t: "txt", v: "\u70B9\u4EAE\u4F9D\u636E" }], id: 139 }, { t: "el", tag: "text", attrs: { class: "sheet-sub" }, children: [{ t: "txt", v: "\u70B9\u4EAE\u90A3\u4E00\u523B\u7684\u5B50\u76EE\u6807\u4E0E\u524D\u7F6E\u5FEB\u7167\uFF0C\u4E8B\u540E\u4E0D\u4F1A\u88AB\u6539\u5199" }], id: 140 }, { t: "el", tag: "text", attrs: { class: "ev-headline", "wx:if": "{{evidence.headline}}" }, children: [{ t: "txt", v: "{{evidence.headline}}" }], id: 141 }, { t: "el", tag: "text", attrs: { class: "ev-history", "wx:if": "{{evidence.isHistory}}" }, children: [{ t: "txt", v: "\u8FD9\u9879\u6280\u80FD\u5F53\u524D\u5728\u91CD\u65B0\u5B66\u4E60\u4E2D\uFF0C\u4E0B\u9762\u662F\u4E0A\u4E00\u6B21\u843D\u5370\u65F6\u7559\u4E0B\u7684\u4F9D\u636E\u3002" }], id: 142 }, { t: "el", tag: "view", attrs: { class: "ev-list" }, children: [{ t: "el", tag: "view", attrs: { class: "ev-row" }, children: [{ t: "el", tag: "text", attrs: { class: "ev-key" }, children: [{ t: "txt", v: "\u70B9\u4EAE\u65F6\u95F4" }], id: 145 }, { t: "el", tag: "text", attrs: { class: "ev-val" }, children: [{ t: "txt", v: "{{evidence.litAt}}" }], id: 146 }], id: 144 }, { t: "el", tag: "view", attrs: { class: "ev-row", "wx:if": "{{evidence.whyLearn}}" }, children: [{ t: "el", tag: "text", attrs: { class: "ev-key" }, children: [{ t: "txt", v: "\u4E3A\u4EC0\u4E48\u5B66" }], id: 148 }, { t: "el", tag: "text", attrs: { class: "ev-val" }, children: [{ t: "txt", v: "{{evidence.whyLearn}}" }], id: 149 }], id: 147 }, { t: "el", tag: "view", attrs: { class: "ev-row", "wx:if": "{{evidence.prereqText}}" }, children: [{ t: "el", tag: "text", attrs: { class: "ev-key" }, children: [{ t: "txt", v: "\u524D\u7F6E\u6280\u80FD" }], id: 151 }, { t: "el", tag: "text", attrs: { class: "ev-val" }, children: [{ t: "txt", v: "{{evidence.prereqText}}" }], id: 152 }], id: 150 }, { t: "el", tag: "view", attrs: { class: "ev-goals" }, children: [{ t: "el", tag: "text", attrs: { class: "ev-key" }, children: [{ t: "txt", v: "\u70B9\u4EAE\u65F6\u5B50\u76EE\u6807" }], id: 154 }, { t: "el", tag: "view", attrs: { class: "ev-goal", "wx:for": "{{evidence.goals}}", "wx:key": "id" }, children: [{ t: "el", tag: "text", attrs: { class: "ev-tick" }, children: [{ t: "txt", v: "{{item.done ? '\u2713' : '\u25CB'}}" }], id: 156 }, { t: "el", tag: "text", attrs: { class: "ev-goal-text" }, children: [{ t: "txt", v: "{{item.text || '\uFF08\u672A\u586B\u5199\uFF09'}}" }], id: 157 }], id: 155 }, { t: "el", tag: "text", attrs: { class: "ev-goal-empty", "wx:if": "{{evidence.goals.length === 0}}" }, children: [{ t: "txt", v: "\u8FD9\u6B21\u70B9\u4EAE\u6CA1\u6709\u5B50\u76EE\u6807\u53EF\u6838\u5BF9" }], id: 158 }], id: 153 }], id: 143 }, { t: "el", tag: "view", attrs: { class: "sheet-actions" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-btn solid", bindtap: "closeEvidence", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u77E5\u9053\u4E86" }], id: 160 }], id: 159 }], id: 137 }], id: 136 }], id: 1 };
    }
  });

  // apps/miniprogram/pages/skill-detail/skill-detail.js
  var require_skill_detail2 = __commonJS({
    "apps/miniprogram/pages/skill-detail/skill-detail.js"() {
      var store = require_store();
      var view = require_atlas_view();
      var rules = require_rules();
      var themeApply = require_theme_apply();
      var nav = require_nav();
      Page({
        data: {
          skill: null,
          id: "",
          relatedEvents: [],
          trace: [],
          traceDone: 0,
          annotations: [],
          showNoteModal: false,
          noteValue: "",
          noteFocus: false,
          practiceContent: "",
          practiceDuration: "",
          practiceGoalId: "",
          practiceGoalLabel: "\u4E0D\u5173\u8054\u5B50\u76EE\u6807",
          practiceGoals: [],
          practiceList: [],
          practiceTotal: 0,
          // 点亮确认 + 落印：整个产品最重要的一个时刻，不走系统弹框。
          // 系统 modal 只能塞一段文字，摆不下「掌握标准 + 核对清单 + 练习证据」，
          // 而这三样正是「点亮」和「点个完成」的区别。
          showLight: false,
          lightPhase: "confirm",
          // confirm → sealed
          lightSummary: null,
          lightDate: "",
          lightSealGlyph: "",
          showEvidence: false,
          evidence: null,
          themeClass: "theme-ink"
        },
        onLoad: function(options) {
          this.setData({ id: options.id || "" });
          this._openCheckin = options && options.open === "checkin";
        },
        onShow: function() {
          themeApply.applyTo(this);
          this.refresh();
          if (this._openCheckin) {
            this._openCheckin = false;
            if (this.data.skill && !this.data.skill.isLocked) this.onCheckin();
          }
        },
        // 落印相有一个 2.2 秒的定时器。页面被销毁时不清掉，
        // 回调里还会对已销毁的页面 setData——轻则告警，重则下一次进页面串场。
        onUnload: function() {
          if (this._lightTimer) {
            clearTimeout(this._lightTimer);
            this._lightTimer = null;
          }
        },
        onHide: function() {
          if (this._lightTimer) {
            clearTimeout(this._lightTimer);
            this._lightTimer = null;
          }
        },
        refresh: function() {
          var state = store.getState().data;
          var id = this.data.id;
          var found = null;
          for (var i = 0; i < state.skills.length; i++) {
            if (state.skills[i].id === id) {
              found = state.skills[i];
              break;
            }
          }
          if (!found) {
            wx.showToast({ title: rules.errorText("NOT_FOUND"), icon: "none" });
            return;
          }
          var related = [];
          var events = state.events || [];
          for (var j = 0; j < events.length && related.length < 5; j++) {
            if (events[j].skillId === id) related.push(events[j]);
          }
          var dates = [];
          var checkins = state.checkins || [];
          for (var c = 0; c < checkins.length; c++) {
            if (checkins[c] && checkins[c].skillId === id && typeof checkins[c].date === "string") {
              dates.push(checkins[c].date);
            }
          }
          var trace = view.trace49(dates, this.todayStr());
          var done = 0;
          for (var t = 0; t < trace.length; t++) if (trace[t].on) done++;
          var practiceTotal = 0;
          for (var pt = 0; pt < checkins.length; pt++) {
            if (checkins[pt] && checkins[pt].skillId === id) practiceTotal++;
          }
          var practiceList = [];
          for (var pc = checkins.length - 1; pc >= 0 && practiceList.length < 5; pc--) {
            var ck = checkins[pc];
            if (!ck || ck.skillId !== id) continue;
            var gid = ck.goalId || "";
            var goalText = "";
            var gs = found.goals || [];
            for (var gg = 0; gg < gs.length; gg++) if (gs[gg].id === gid) goalText = gs[gg].text || "";
            practiceList.push({
              id: ck.id,
              date: ck.date,
              content: ck.content || "\u5B8C\u6210\u4E00\u6B21\u7EC3\u4E60",
              note: ck.note || "",
              duration: ck.duration || 0,
              goalText
            });
          }
          var motif = found.motif && typeof found.motif === "string" ? found.motif : view.motifOf(found);
          var decorated = {};
          for (var k in found) {
            if (found.hasOwnProperty(k)) decorated[k] = found[k];
          }
          decorated.motifSrc = view.motifPath(motif);
          decorated.annotations = view.annotationsOf(found, 0);
          this.setData({
            skill: decorated,
            relatedEvents: related,
            trace,
            traceDone: done,
            practiceList,
            practiceTotal,
            annotations: decorated.annotations
          });
        },
        todayStr: function() {
          var d = /* @__PURE__ */ new Date();
          var m = d.getMonth() + 1, dd = d.getDate();
          return d.getFullYear() + "-" + (m < 10 ? "0" + m : m) + "-" + (dd < 10 ? "0" + dd : dd);
        },
        onToggleGoal: function(e) {
          var goalId = e.currentTarget.dataset.gid;
          if (this.data.skill.isDone) {
            wx.showToast({ title: rules.errorText("ALREADY_DONE"), icon: "none" });
            return;
          }
          var res = store.toggleGoal(this.data.id, goalId);
          this.applyResult(res);
        },
        // 点亮是产品最重要的一个视觉时刻（蓝图 5.5），所以不走系统 modal：
        // 1) 系统 modal 的 content 不渲染换行，摆不下「掌握标准 + 子目标清单 + 练习证据」；
        // 2) 倾印需要动画落点，modal 里做不了；
        // 3) 原来「没有子目标也能点亮」只用一句警告带过，等于把无证据的点亮正常化。
        // 现在的做法：把「凭什么点亮」摊开给用户核对，缺证据时明说缺什么，但不硬拦——
        // 硬拦会把「我练了很多但没写子目标」的人挡在门外，那是另一种撒谎。
        onComplete: function() {
          if (this.data.skill.isLocked) {
            wx.showToast({ title: rules.errorText("LOCKED"), icon: "none" });
            return;
          }
          var d = store.getState().data;
          var id = this.data.id;
          var cks = d.checkins || [];
          var count = 0, lastDate = "", daySet = {}, days = 0;
          for (var i = 0; i < cks.length; i++) {
            var ck = cks[i];
            if (!ck || ck.skillId !== id) continue;
            count++;
            if (typeof ck.date === "string" && ck.date) {
              if (!daySet[ck.date]) {
                daySet[ck.date] = 1;
                days++;
              }
              if (ck.date > lastDate) lastDate = ck.date;
            }
          }
          var goals = this.data.skill && this.data.skill.goals || [];
          var doneGoals = 0;
          for (var g = 0; g < goals.length; g++) if (goals[g].done) doneGoals++;
          this.setData({
            showLight: true,
            lightPhase: "confirm",
            lightSealGlyph: view.glyphOf(this.data.skill.name),
            lightDate: store.todayStr(),
            lightSummary: {
              name: this.data.skill.name,
              goal: this.data.skill.goal || "",
              goalTotal: goals.length,
              goalDone: doneGoals,
              goals,
              practiceCount: count,
              practiceDays: days,
              lastPractice: lastDate,
              // 证据判断：练过，或子目标勾了一部分。两者都没有就是「零证据点亮」
              hasEvidence: count > 0 || doneGoals > 0
            }
          });
        },
        // 倾印：落库后切到 sealed 相，停留约 2.2 秒，用户点任意处进入档案
        confirmLight: function() {
          var self = this;
          if (this._lighting) return;
          this._lighting = true;
          var res = store.completeSkill(this.data.id);
          if (res.error) {
            this._lighting = false;
            wx.showToast({ title: rules.errorText(res.error), icon: "none" });
            return;
          }
          this.refresh();
          this.setData({ lightPhase: "sealed" });
          this._lightTimer = setTimeout(function() {
            if (self.data.showLight) self.closeLight();
          }, 2200);
        },
        closeLight: function() {
          if (this._lightTimer) {
            clearTimeout(this._lightTimer);
            this._lightTimer = null;
          }
          this._lighting = false;
          this.setData({ showLight: false, lightPhase: "confirm" });
        },
        onReopen: function() {
          var self = this;
          wx.showModal({
            title: "\u91CD\u65B0\u5F00\u542F",
            content: "\u5C06\u300C" + this.data.skill.name + "\u300D\u6062\u590D\u4E3A\u5B66\u4E60\u4E2D\uFF1F",
            confirmColor: themeApply.confirmColor(),
            success: function(r) {
              if (r.confirm) self.applyResult(store.reopenSkill(self.data.id));
            }
          });
        },
        onCheckin: function() {
          this._checking = false;
          var goals = this.data.skill && this.data.skill.goals ? this.data.skill.goals : [];
          var options = [{ id: "", text: "\u4E0D\u5173\u8054\u5B50\u76EE\u6807" }];
          var i;
          for (i = 0; i < goals.length && !goals[i].done; i++) options.push({ id: goals[i].id, text: goals[i].text });
          for (i = 0; i < goals.length && goals[i].done; i++) options.push({ id: goals[i].id, text: goals[i].text + "\uFF08\u5DF2\u5B8C\u6210\uFF09" });
          this.setData({
            showNoteModal: true,
            noteValue: "",
            noteFocus: false,
            practiceContent: "",
            practiceDuration: "",
            practiceGoalId: "",
            practiceGoalLabel: "\u4E0D\u5173\u8054\u5B50\u76EE\u6807",
            practiceGoals: options
          });
        },
        onNoteInput: function(e) {
          this.setData({ noteValue: e.detail.value });
        },
        onPracticeContent: function(e) {
          this.setData({ practiceContent: e.detail.value });
        },
        onPracticeDuration: function(e) {
          this.setData({ practiceDuration: e.detail.value });
        },
        onPracticeGoal: function(e) {
          var idx = parseInt(e.detail.value, 10);
          var opts = this.data.practiceGoals || [];
          var picked = opts[idx] || opts[0];
          this.setData({
            practiceGoalId: picked.id || "",
            practiceGoalLabel: picked.id ? picked.text : "\u4E0D\u5173\u8054\u5B50\u76EE\u6807"
          });
        },
        onNoteFocus: function() {
          this.setData({ noteFocus: true });
        },
        onNoteBlur: function() {
          this.setData({ noteFocus: false });
        },
        closeNote: function() {
          this.setData({ showNoteModal: false });
        },
        // 弹层内部空手势的落点。必须是有名字的函数：
        // catchtap="" 是空字符串，实测拦不住冒泡——点弹层标题或输入框空白处
        // 会直接冒到遮罩，弹层当场关掉，用户以为"点一下就没了"。
        noop: function() {
        },
        confirmCheckin: function() {
          if (this._checking) return;
          var wroteContent = this.data.practiceContent.trim();
          var wroteNote = this.data.noteValue.trim();
          if (!wroteContent && !wroteNote) {
            wx.showToast({ title: "\u5199\u4E00\u53E5\u7EC3\u4E86\u4EC0\u4E48", icon: "none" });
            return;
          }
          this._checking = true;
          var minutes = parseInt(this.data.practiceDuration, 10);
          if (isNaN(minutes) || minutes < 0) minutes = 0;
          var res = store.checkin(this.data.id, {
            content: wroteContent || wroteNote,
            note: wroteContent ? wroteNote : "",
            duration: minutes,
            goalId: this.data.practiceGoalId
          });
          if (res.error) {
            this._checking = false;
            wx.showToast({ title: rules.errorText(res.error), icon: "none" });
            return;
          }
          this.setData({ showNoteModal: false });
          this.applyResult(res, function() {
            wx.showToast({ title: "\u5DF2\u8BB0\u5F55 \xB7 +5\u7ECF\u9A8C", icon: "none" });
          });
        },
        // 点亮依据用自定义面板展示：system modal 的 content 不渲染换行，长文本会挤成一段。
        // 重开过的技能查的是最后一枚历史印章——否则"曾落印"点进去是一片空白。
        onViewEvidence: function() {
          var res = store.getBadgeEvidence(this.data.id);
          if (res.error) {
            wx.showToast({ title: rules.errorText("NO_EVIDENCE"), icon: "none" });
            return;
          }
          var ev = res.data;
          var pre = [];
          var list = ev.prerequisites || [];
          for (var j = 0; j < list.length; j++) pre.push((list[j].name || list[j].id) + "\uFF08" + list[j].status + "\uFF09");
          var total = res.total || 0;
          var headline = total > 1 ? "\u7B2C " + res.index + " \u6B21\u843D\u5370 \xB7 \u5171 " + total + " \u6B21" : "";
          this.setData({ showEvidence: true, evidence: {
            litAt: ev.litAt,
            whyLearn: ev.whyLearn || "",
            goals: ev.goals || [],
            prereqText: pre.join("\u3001"),
            headline,
            isHistory: !this.data.skill.isDone
          } });
        },
        closeEvidence: function() {
          this.setData({ showEvidence: false });
        },
        onEdit: function() {
          wx.navigateTo({ url: "/pages/skill-form/skill-form?id=" + this.data.id });
        },
        // 完整练习历史进全屏页，带当前技能 id 预筛——
        // 从详情页点进去只看这一项，从「我的」进去看全部。
        goPractice: function() {
          wx.navigateTo({ url: "/pages/practice/practice?id=" + this.data.id });
        },
        onDelete: function() {
          var self = this;
          if (this._deleting) return;
          this._deleting = true;
          wx.showModal({
            title: "\u5220\u9664\u6280\u80FD",
            content: "\u786E\u8BA4\u5220\u9664\u300C" + this.data.skill.name + "\u300D\uFF1F\u53EF\u5728\u300C\u6211\u7684 \u2192 \u6570\u636E \u2192 \u5DF2\u5220\u9664\u6280\u80FD\u300D\u6062\u590D\u3002",
            confirmColor: themeApply.confirmColor(),
            success: function(r) {
              if (!r.confirm) {
                self._deleting = false;
                return;
              }
              var res = store.removeSkill(self.data.id);
              if (res.error) {
                self._deleting = false;
                wx.showToast({ title: rules.errorText(res.error), icon: "none" });
                return;
              }
              wx.showToast({ title: "\u5DF2\u5220\u9664", icon: "none" });
              nav.backLater("pages/index/index");
            },
            // 弹框被系统收走（返回键/切后台）时也要放开，否则删除按钮永久失效
            fail: function() {
              self._deleting = false;
            }
          });
        },
        applyResult: function(res, cb) {
          if (res.error) {
            wx.showToast({ title: rules.errorText(res.error), icon: "none" });
            return;
          }
          this.refresh();
          if (cb) cb();
        }
      });
    }
  });

  // apps/web/.gen/ast/trial.json
  var require_trial = __commonJS({
    "apps/web/.gen/ast/trial.json"(exports, module) {
      module.exports = { t: "el", tag: "root", attrs: {}, children: [{ t: "el", tag: "view", attrs: { class: "{{themeClass}} page trial-page" }, children: [{ t: "el", tag: "view", attrs: { class: "trial-context" }, children: [{ t: "el", tag: "text", attrs: { class: "trial-back", bindtap: "onClose", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u2039 \u8FD4\u56DE" }], id: 4 }, { t: "el", tag: "text", attrs: { class: "trial-ctx-text" }, children: [{ t: "txt", v: "\u76EE\u5F55 \xB7 \u53D1\u73B0\u6280\u80FD" }], id: 5 }], id: 3 }, { t: "el", tag: "view", attrs: { class: "trial-sheet" }, children: [{ t: "el", tag: "view", attrs: { class: "sheet-grip" }, children: [], id: 7 }, { t: "el", tag: "text", attrs: { class: "kicker" }, children: [{ t: "txt", v: "{{isTrial ? '\u5148\u7EC3\u4E00\u6B21 \xB7 \u4E0D\u7528\u5148\u5EFA\u6863' : '\u8BB0\u4E00\u6B21\u7EC3\u4E60 \xB7 ' + domainName}}" }], id: 8 }, { t: "el", tag: "text", attrs: { class: "trial-name" }, children: [{ t: "txt", v: "{{skillName}}" }], id: 9 }, { t: "el", tag: "view", attrs: { class: "act-box" }, children: [{ t: "el", tag: "text", attrs: { class: "act-label" }, children: [{ t: "txt", v: "{{isTrial ? '\u7B2C\u4E00\u6761\u5B50\u76EE\u6807' : '\u8FD9\u6B21\u8981\u505A\u7684'}}" }], id: 11 }, { t: "el", tag: "text", attrs: { class: "act-content" }, children: [{ t: "txt", v: "{{actionTitle}}" }], id: 12 }, { t: "el", tag: "text", attrs: { class: "act-hint" }, children: [{ t: "txt", v: "{{actionHint}}" }], id: 13 }], id: 10 }, { t: "el", tag: "view", attrs: { class: "timer-box" }, children: [{ t: "el", tag: "view", attrs: { class: "timer-head", bindtap: "onTimerToggle", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "el", tag: "text", attrs: { class: "timer-num" }, children: [{ t: "txt", v: "{{timerText}}" }], id: 16 }, { t: "el", tag: "text", attrs: { class: "timer-state" }, children: [{ t: "txt", v: "{{timerRunning ? '\u70B9\u51FB\u6682\u505C' : '\u70B9\u51FB\u5F00\u59CB\u8BA1\u65F6'}}" }], id: 17 }], id: 15 }, { t: "el", tag: "view", attrs: { class: "v2-btn-row timer-chips" }, children: [{ t: "el", tag: "view", attrs: { class: "v2-btn ghost small {{duration === 5 ? 'on' : ''}}", "data-min": "5", bindtap: "onDurationTap", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "5 \u5206\u949F" }], id: 19 }, { t: "el", tag: "view", attrs: { class: "v2-btn ghost small {{duration === 10 ? 'on' : ''}}", "data-min": "10", bindtap: "onDurationTap", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "10 \u5206\u949F" }], id: 20 }, { t: "el", tag: "view", attrs: { class: "v2-btn ghost small {{duration === 15 ? 'on' : ''}}", "data-min": "15", bindtap: "onDurationTap", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "15 \u5206\u949F" }], id: 21 }, { t: "el", tag: "view", attrs: { class: "timer-reset", bindtap: "onTimerReset", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u91CD\u7F6E" }], id: 22 }], id: 18 }], id: 14 }, { t: "el", tag: "view", attrs: { class: "preview-box" }, children: [{ t: "el", tag: "text", attrs: { class: "preview-kicker" }, children: [{ t: "txt", v: "\u5373\u5C06\u8BB0\u4E0B" }], id: 24 }, { t: "el", tag: "view", attrs: { class: "preview-row" }, children: [{ t: "el", tag: "text", attrs: { class: "preview-key" }, children: [{ t: "txt", v: "\u5185\u5BB9" }], id: 26 }, { t: "el", tag: "text", attrs: { class: "preview-val" }, children: [{ t: "txt", v: "{{content || actionTitle}}" }], id: 27 }], id: 25 }, { t: "el", tag: "view", attrs: { class: "preview-row" }, children: [{ t: "el", tag: "text", attrs: { class: "preview-key" }, children: [{ t: "txt", v: "\u65E5\u671F / \u5F52\u5C5E" }], id: 29 }, { t: "el", tag: "text", attrs: { class: "preview-val" }, children: [{ t: "txt", v: "{{today}} \xB7 {{duration}} \u5206\u949F \xB7 {{isTrial ? '\u8BD5\u7EC3\uFF08\u53EF\u8F6C\u6B63\uFF09' : skillName}}" }], id: 30 }], id: 28 }], id: 23 }, { t: "el", tag: "text", attrs: { class: "trial-foot", "wx:if": "{{isTrial}}" }, children: [{ t: "txt", v: "\u8BD5\u7EC3\u5355\u5217\uFF0C\u4E0D\u8BA1\u5165\u6B63\u5F0F\u75D5\u8FF9\uFF1B\u52A0\u5165\u56FE\u8C31\u540E\u8F6C\u6B63" }], id: 31 }, { t: "el", tag: "text", attrs: { class: "trial-foot", "wx:else": true }, children: [{ t: "txt", v: "\u4E2D\u65AD\u4E0D\u6E05\u96F6\uFF0C49 \u683C\u75D5\u8FF9\u53EA\u8BB0\u5F55\uFF0C\u4E0D\u8BC4\u5224" }], id: 32 }, { t: "el", tag: "view", attrs: { class: "v2-btn-row trial-actions" }, children: [{ t: "el", tag: "view", attrs: { class: "v2-btn solid", bindtap: "onRecord", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u8BB0\u4E00\u7B14" }], id: 34 }, { t: "el", tag: "view", attrs: { class: "v2-btn ghost trial-alt", bindtap: "onClose", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u5148\u4E0D\u7EC3" }], id: 35 }], id: 33 }], id: 6 }], id: 2 }], id: 1 };
    }
  });

  // apps/miniprogram/pages/trial/trial.js
  var require_trial2 = __commonJS({
    "apps/miniprogram/pages/trial/trial.js"() {
      var store = require_store();
      var themeApply = require_theme_apply();
      var rules = require_rules();
      function pad(n) {
        return n < 10 ? "0" + n : "" + n;
      }
      Page({
        data: {
          themeClass: "theme-ink",
          commonId: "",
          skillId: "",
          skillName: "",
          domainName: "",
          levelGoal: "",
          actionTitle: "",
          actionHint: "",
          content: "",
          duration: 5,
          timerLeft: 300,
          timerText: "05:00",
          timerRunning: false,
          today: "",
          isTrial: true,
          recording: false
        },
        onLoad: function(options) {
          themeApply.applyTo(this);
          var d = store.getState().data;
          var today = store.todayStr();
          var opt = options || {};
          var commonId = opt.common || "";
          var skillId = opt.skill || "";
          var name = "", domainName = "", levelGoal = "", action = "", hint = "", isTrial = true;
          if (skillId) {
            var skills = d.skills || [];
            for (var i = 0; i < skills.length; i++) {
              if (skills[i].id === skillId && !skills[i].deletedAt) {
                name = skills[i].name;
                domainName = skills[i].domainName || "";
                levelGoal = skills[i].levelGoal || "";
                var goals = skills[i].goals || [];
                for (var j = 0; j < goals.length; j++) {
                  if (!goals[j].done && !goals[j].deletedAt) {
                    action = goals[j].text;
                    break;
                  }
                }
                isTrial = false;
                break;
              }
            }
            skillId = name ? skillId : "";
          }
          if (!skillId) {
            var cs = store.commonSkillById(commonId) || store.commonSkillById("c_home_cooking");
            commonId = cs.id;
            name = cs.name;
            for (var k = 0; k < store.DOMAINS.length; k++) {
              if (store.DOMAINS[k].id === cs.domain) {
                domainName = store.DOMAINS[k].name;
                break;
              }
            }
            levelGoal = cs.levelGoal || "\u5165\u95E8";
            action = cs.goals && cs.goals[0] || cs.goal || "";
            hint = "\u4ECA\u5929\u53EA\u505A\u4E00\u5C0F\u6B65\uFF1A\u5148\u7EC3\u300C" + action + "\u300D";
            isTrial = true;
          } else {
            hint = "\u4ECA\u5929\u53EA\u505A\u4E00\u5C0F\u6B65\uFF0C\u505A\u5B8C\u5C31\u7B97\u4E00\u6B21";
          }
          this.setData({
            commonId: isTrial ? commonId : "",
            skillId,
            skillName: name,
            domainName,
            levelGoal,
            actionTitle: action,
            actionHint: hint,
            content: action,
            today,
            isTrial,
            timerLeft: 300,
            timerText: "05:00"
          });
        },
        onUnload: function() {
          this.stopTimer();
        },
        onHide: function() {
          this.stopTimer();
        },
        stopTimer: function() {
          if (this._interval) {
            clearInterval(this._interval);
            this._interval = null;
          }
          this._timerRunning = false;
        },
        // 5/10/15 分钟档位，切换即重置计时
        onDurationTap: function(e) {
          var m = parseInt(e.currentTarget.dataset.min, 10);
          if (!m || m === this.data.duration) return;
          this.stopTimer();
          this.setData({ duration: m, timerLeft: m * 60, timerText: pad(m) + ":00", timerRunning: false });
        },
        onTimerToggle: function() {
          var self = this;
          if (this._timerRunning) {
            this.stopTimer();
            this.setData({ timerRunning: false });
            return;
          }
          this._timerRunning = true;
          this.setData({ timerRunning: true });
          this._interval = setInterval(function() {
            var left = self.data.timerLeft - 1;
            if (left <= 0) {
              self.stopTimer();
              self.setData({ timerLeft: 0, timerText: "00:00", timerRunning: false });
              wx.showToast({ title: "\u65F6\u95F4\u5230\uFF0C\u8BB0\u4E00\u7B14\u5427", icon: "none" });
              return;
            }
            self.setData({ timerLeft: left, timerText: pad(Math.floor(left / 60)) + ":" + pad(left % 60) });
          }, 1e3);
        },
        onTimerReset: function() {
          this.stopTimer();
          this.setData({ timerLeft: this.data.duration * 60, timerText: pad(this.data.duration) + ":00", timerRunning: false });
        },
        onContentInput: function(e) {
          this.setData({ content: e.detail.value });
        },
        // 防重入：Toast 期间连点会写出两条记录
        onRecord: function() {
          var self = this;
          if (this._recording) return;
          this._recording = true;
          var content = (this.data.content || "").trim() || this.data.actionTitle || "\u7EC3\u4E00\u6B21" + this.data.skillName;
          var duration = this.data.duration;
          var date = this.data.today || store.todayStr();
          var res;
          if (this.data.isTrial) {
            res = store.addTrial({ commonId: this.data.commonId, content, duration, date });
          } else {
            res = store.checkin(this.data.skillId, { content, duration, date });
          }
          this.stopTimer();
          this._recording = false;
          if (res.error) {
            wx.showToast({ title: rules.errorText(res.error), icon: "none" });
            return;
          }
          var q = this.data.isTrial ? "trial=" + res.data.id + "&common=" + this.data.commonId : "skill=" + this.data.skillId;
          wx.navigateTo({ url: "/pages/feedback/feedback?" + q });
        },
        onClose: function() {
          this.stopTimer();
          var pages = typeof getCurrentPages === "function" ? getCurrentPages() : [];
          if (pages.length > 1) wx.navigateBack();
          else wx.switchTab({ url: "/pages/catalog/catalog" });
        }
      });
    }
  });

  // apps/web/.gen/ast/feedback.json
  var require_feedback = __commonJS({
    "apps/web/.gen/ast/feedback.json"(exports, module) {
      module.exports = { t: "el", tag: "root", attrs: {}, children: [{ t: "el", tag: "view", attrs: { class: "{{themeClass}} page" }, children: [{ t: "el", tag: "view", attrs: { class: "fb-head" }, children: [{ t: "el", tag: "text", attrs: { class: "kicker" }, children: [{ t: "txt", v: "\u7EC3\u4E60\u5DF2\u8BB0\u4E0B" }], id: 4 }, { t: "el", tag: "text", attrs: { class: "fb-title" }, children: [{ t: "txt", v: "{{headline}}" }], id: 5 }], id: 3 }, { t: "el", tag: "view", attrs: { class: "fb-card" }, children: [{ t: "el", tag: "view", attrs: { class: "fb-grid-row" }, children: [{ t: "el", tag: "view", attrs: { class: "fb-grid" }, children: [{ t: "el", tag: "view", attrs: { class: "fb-cell", "wx:for": "{{trace}}", "wx:for-item": "cell", "wx:key": "date" }, children: [{ t: "el", tag: "view", attrs: { class: "fb-dot {{cell.on ? 'on' : ''}} {{cell.fresh ? 'fresh' : ''}} {{cell.preview ? 'preview' : ''}}" }, children: [], id: 10 }], id: 9 }], id: 8 }, { t: "el", tag: "view", attrs: { class: "fb-stat" }, children: [{ t: "el", tag: "text", attrs: { class: "fb-streak" }, children: [{ t: "txt", v: "\u8FDE\u7EED {{streak}} \u5929" }], id: 12 }, { t: "el", tag: "text", attrs: { class: "fb-stat-cap" }, children: [{ t: "txt", v: "{{isTrial ? '\u8BD5\u7EC3 \xB7 \u6682\u4E0D\u8BA1\u5165' : '+1 \u683C\u75D5\u8FF9'}}" }], id: 13 }], id: 11 }], id: 7 }, { t: "el", tag: "view", attrs: { class: "fb-line" }, children: [], id: 14 }, { t: "el", tag: "view", attrs: { class: "fb-prog-row" }, children: [{ t: "el", tag: "text", attrs: { class: "fb-prog-label" }, children: [{ t: "txt", v: "\u6280\u80FD\u8FDB\u5EA6" }], id: 16 }, { t: "el", tag: "text", attrs: { class: "fb-prog-text" }, children: [{ t: "txt", v: "{{skillName}} \xB7 \u5B50\u76EE\u6807 {{goalDone}}/{{goalTotal}}{{goalLeft > 0 ? '\uFF0C\u8DDD\u70B9\u4EAE\u8FD8\u5DEE ' + goalLeft + ' \u6B65' : '\uFF0C\u5B50\u76EE\u6807\u5DF2\u5168\u5B8C\u6210'}}" }], id: 17 }], id: 15 }, { t: "el", tag: "view", attrs: { class: "fb-prog-row", "wx:if": "{{nextBadge}}" }, children: [{ t: "el", tag: "text", attrs: { class: "fb-prog-label" }, children: [{ t: "txt", v: "\u4E0B\u4E00\u679A\u5370" }], id: 19 }, { t: "el", tag: "text", attrs: { class: "fb-prog-text" }, children: [{ t: "txt", v: "{{nextBadge.name}} \xB7 {{nextBadge.desc}}\uFF08{{nextBadge.current}}/{{nextBadge.target}}\uFF09" }], id: 20 }], id: 18 }], id: 6 }, { t: "el", tag: "view", attrs: { class: "conv-card", "wx:if": "{{isTrial}}" }, children: [{ t: "el", tag: "text", attrs: { class: "kicker" }, children: [{ t: "txt", v: "\u8BD5\u7EC3\u8BB0\u5F55 \xB7 \u5355\u5217" }], id: 22 }, { t: "el", tag: "text", attrs: { class: "conv-text" }, children: [{ t: "txt", v: "\u628A\u300C{{skillName}}\u300D\u52A0\u5165\u6211\u7684\u56FE\u8C31\uFF0C\u7EE7\u7EED\u8FD9\u6761\u75D5\u8FF9\uFF1F" }], id: 23 }, { t: "el", tag: "view", attrs: { class: "v2-btn-row conv-actions" }, children: [{ t: "el", tag: "view", attrs: { class: "v2-btn solid small", bindtap: "onConvert", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u52A0\u5165\u56FE\u8C31" }], id: 25 }, { t: "el", tag: "view", attrs: { class: "v2-btn ghost small conv-alt", bindtap: "onAgain", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u5148\u770B\u770B" }], id: 26 }], id: 24 }], id: 21 }, { t: "el", tag: "view", attrs: { class: "fb-more" }, children: [{ t: "el", tag: "text", attrs: { class: "fb-more-label" }, children: [{ t: "txt", v: "\u4ECA\u5929\u8FD8\u53EF\u4EE5" }], id: 28 }, { t: "el", tag: "view", attrs: { class: "v2-btn-row" }, children: [{ t: "el", tag: "view", attrs: { class: "v2-btn ghost small", bindtap: "onAgain", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u518D\u7EC3\u4E00\u6761 \u203A" }], id: 30 }, { t: "el", tag: "view", attrs: { class: "v2-btn ghost small", bindtap: "onTimeline", "hover-class": "pressed", "hover-stay-time": "80" }, children: [{ t: "txt", v: "\u770B\u65F6\u95F4\u7EBF \u203A" }], id: 31 }], id: 29 }, { t: "el", tag: "text", attrs: { class: "fb-more-note" }, children: [{ t: "txt", v: "\u660E\u5929\u300C\u4ECA\u65E5\u4E00\u7EC3\u300D\u4F1A\u4F18\u5148\u63A5\u4E0A\u8FD9\u6B21\u7EC3\u8FC7\u7684\u6280\u80FD" }], id: 32 }], id: 27 }, { t: "el", tag: "text", attrs: { class: "fb-foot" }, children: [{ t: "txt", v: "\u4E2D\u65AD\u4E0D\u6E05\u96F6\uFF0C49 \u683C\u75D5\u8FF9\u53EA\u8BB0\u5F55\uFF0C\u4E0D\u8BC4\u5224" }], id: 33 }], id: 2 }], id: 1 };
    }
  });

  // apps/miniprogram/pages/feedback/feedback.js
  var require_feedback2 = __commonJS({
    "apps/miniprogram/pages/feedback/feedback.js"() {
      var store = require_store();
      var view = require_atlas_view();
      var themeApply = require_theme_apply();
      var rules = require_rules();
      Page({
        data: {
          themeClass: "theme-ink",
          trialId: "",
          commonId: "",
          skillId: "",
          isTrial: false,
          skillName: "",
          headline: "",
          trace: [],
          traceDone: 0,
          streak: 0,
          goalDone: 0,
          goalTotal: 0,
          goalLeft: 0,
          nextBadge: null,
          converting: false
        },
        onLoad: function(options) {
          themeApply.applyTo(this);
          var opt = options || {};
          this.setData({
            trialId: opt.trial || "",
            commonId: opt.common || "",
            skillId: opt.skill || "",
            isTrial: !!(opt.trial || opt.common)
          });
          this.refresh();
        },
        refresh: function() {
          var d = store.getState().data;
          var stats = d.stats || {};
          var today = store.todayStr();
          var trial = null, common = null, skill = null;
          if (this.data.trialId) {
            var trials = store.getTrials().data || [];
            for (var i = 0; i < trials.length; i++) if (trials[i].id === this.data.trialId) trial = trials[i];
          }
          if (this.data.commonId) common = store.commonSkillById(this.data.commonId);
          if (this.data.skillId) {
            var skills = d.skills || [];
            for (var j = 0; j < skills.length; j++) if (skills[j].id === this.data.skillId && !skills[j].deletedAt) skill = skills[j];
          }
          var name = trial || common ? common ? common.name : "\u8BD5\u7EC3" : skill ? skill.name : "\u8FD9\u6B21\u7EC3\u4E60";
          var goals = trial || common ? common && common.goals || [] : skill && skill.goals || [];
          var goalDone = 0;
          for (var g = 0; g < goals.length; g++) if (goals[g].done) goalDone++;
          var dates = [];
          var checkins = rules.aliveList(d.checkins);
          for (var c = 0; c < checkins.length; c++) {
            if (!skill || checkins[c].skillId === skill.id) dates.push(checkins[c].date);
          }
          var trace = view.trace49(dates, today);
          for (var t = 0; t < trace.length; t++) {
            if (trace[t].date === today) {
              trace[t].fresh = !trial;
              trace[t].preview = !!trial;
            }
          }
          var traceDone = 0;
          for (var k = 0; k < trace.length; k++) if (trace[k].on) traceDone++;
          var badges = d.badges || [];
          var nextBadge = null;
          for (var b = 0; b < badges.length; b++) {
            if (badges[b].kind === "achievement" && !badges[b].earned) {
              nextBadge = badges[b];
              break;
            }
          }
          this.setData({
            isTrial: !!(trial || this.data.commonId),
            skillName: name,
            headline: trial || this.data.commonId ? "\u8BD5\u7EC3\u5DF2\u8BB0\u4E0B" : "\u4ECA\u5929\u53C8\u7559\u4E0B\u4E00\u683C\u75D5\u8FF9",
            trace,
            traceDone,
            streak: stats.streak || 0,
            goalDone,
            goalTotal: goals.length,
            goalLeft: Math.max(0, goals.length - goalDone),
            nextBadge
          });
        },
        // Q2：试练转正——加入图谱并把同一笔练习转成正记录，不重复计数
        onConvert: function() {
          var self = this;
          if (this.data.converting) return;
          this._converting = true;
          var cs = store.commonSkillById(this.data.commonId);
          if (!cs) {
            this._converting = false;
            wx.showToast({ title: "\u8FD9\u6761\u7CBE\u9009\u4E0D\u5B58\u5728", icon: "none" });
            return;
          }
          var added = store.addSkill({
            name: cs.name,
            domain: cs.domain,
            levelGoal: cs.levelGoal,
            goal: cs.goal,
            goals: (cs.goals || []).slice(),
            commonId: cs.id,
            aliases: (cs.aliases || []).slice()
          });
          if (added.error) {
            this._converting = false;
            wx.showToast({ title: "\u52A0\u5165\u5931\u8D25", icon: "none" });
            return;
          }
          var newSkill = null;
          var st = store.getState().data.skills || [];
          for (var i = 0; i < st.length; i++) if (st[i].commonId === cs.id && !st[i].deletedAt) newSkill = st[i];
          var res = this.data.trialId ? store.convertTrial(this.data.trialId, newSkill.id) : { error: null };
          this._converting = false;
          if (res.error) {
            wx.showToast({ title: "\u8F6C\u6B63\u5931\u8D25", icon: "none" });
            return;
          }
          this.setData({ trialId: "", commonId: "", isTrial: false, skillId: newSkill.id }, this.refresh);
          wx.showToast({ title: "\u5DF2\u52A0\u5165\u5E76\u8F6C\u6B63", icon: "none" });
        },
        onAgain: function() {
          var pages = typeof getCurrentPages === "function" ? getCurrentPages() : [];
          if (pages.length > 1) wx.navigateBack();
          else wx.switchTab({ url: "/pages/index/index" });
        },
        onTimeline: function() {
          wx.switchTab({ url: "/pages/timeline/timeline" });
        },
        onBack: function() {
          var pages = typeof getCurrentPages === "function" ? getCurrentPages() : [];
          if (pages.length > 1) wx.navigateBack();
          else wx.switchTab({ url: "/pages/index/index" });
        }
      });
    }
  });

  // apps/web/.gen/entry.js
  var runtime = require_runtime();
  var reg = require_registry();
  var meta = [{ "id": "index", "route": "pages/index/index", "title": "\u56FE\u8C31", "tab": true }, { "id": "plan", "route": "pages/plan/plan", "title": "\u8BA1\u5212", "tab": true }, { "id": "badges", "route": "pages/badges/badges", "title": "\u5FBD\u7AE0", "tab": true }, { "id": "timeline", "route": "pages/timeline/timeline", "title": "\u65F6\u95F4\u7EBF", "tab": true }, { "id": "profile", "route": "pages/profile/profile", "title": "\u6211\u7684", "tab": true }, { "id": "catalog", "route": "pages/catalog/catalog", "title": "\u6280\u80FD\u76EE\u5F55", "tab": false }, { "id": "practice", "route": "pages/practice/practice", "title": "\u7EC3\u4E60\u8BB0\u5F55", "tab": false }, { "id": "skill-form", "route": "pages/skill-form/skill-form", "title": "\u7F16\u8F91\u6280\u80FD", "tab": false }, { "id": "skill-detail", "route": "pages/skill-detail/skill-detail", "title": "\u6280\u80FD\u8BE6\u60C5", "tab": false }, { "id": "trial", "route": "pages/trial/trial", "title": "\u5148\u7EC3\u4E00\u6B21", "tab": false }, { "id": "feedback", "route": "pages/feedback/feedback", "title": "\u7EC3\u4E60\u5DF2\u8BB0\u4E0B", "tab": false }];
  var asts = {};
  asts["index"] = require_ast();
  reg.begin("index");
  require_index();
  asts["plan"] = require_plan();
  reg.begin("plan");
  require_plan2();
  asts["badges"] = require_badges();
  reg.begin("badges");
  require_badges2();
  asts["timeline"] = require_timeline();
  reg.begin("timeline");
  require_timeline2();
  asts["profile"] = require_profile();
  reg.begin("profile");
  require_profile2();
  asts["catalog"] = require_catalog();
  reg.begin("catalog");
  require_catalog2();
  asts["practice"] = require_practice();
  reg.begin("practice");
  require_practice2();
  asts["skill-form"] = require_skill_form();
  reg.begin("skill-form");
  require_skill_form2();
  asts["skill-detail"] = require_skill_detail();
  reg.begin("skill-detail");
  require_skill_detail2();
  asts["trial"] = require_trial();
  reg.begin("trial");
  require_trial2();
  asts["feedback"] = require_feedback();
  reg.begin("feedback");
  require_feedback2();
  runtime.boot(meta, asts);
})();
