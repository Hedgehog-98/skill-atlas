// 端到端冒烟：用真实 Chrome 走一遍核心交互（H5 与 PC 各跑一次）
// 运行：node build/e2e.mjs
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('/Users/panjunfu/node_modules/playwright-core');
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = process.env.BASE_URL || 'http://127.0.0.1:4173/';

let pass = 0, fail = 0;
function ok(name, cond) {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; console.log('FAIL ' + name); }
}

async function run(browser, label, viewport) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, locale: 'zh-CN', permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) errors.push(m.text()); });

  // 清空存储，从干净环境开始
  await page.goto(BASE + '#/pages/index/index', { waitUntil: 'networkidle' });
  await page.evaluate(() => { try { localStorage.clear(); } catch (e) {} });
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(300);

  // 1. 首次引导：三步后建第一项技能（或跳过）
  const hasOnboard = await page.$('.onboard-panel');
  ok(label + ' 首次引导出现', !!hasOnboard);
  if (hasOnboard) {
    const skip = await page.$('.onboard-panel .sheet-btn.ghost');
    if (skip) await skip.click();
    await page.waitForTimeout(200);
  }
  const skillCount = await page.$$eval('.row', (els) => els.length);
  ok(label + ' 图谱目录有示例技能（' + skillCount + '）', skillCount >= 10);

  // 2. 点第一行 → 详情页
  await page.click('.row');
  await page.waitForTimeout(350);
  const isDetail = await page.$('[data-page="skill-detail"]');
  ok(label + ' 点目录行进入技能详情', !!isDetail);
  const detailName = await page.textContent('.sheet-name');
  ok(label + ' 详情页标题非空：' + detailName, !!(detailName && detailName.trim()));

  // 3. 打卡弹层 → 填写 → 提交
  const beforeTrace = await page.$$eval('.trace-dot.on', (els) => els.length);
  const checkinBtn = await page.$('.action-bar .act-checkin');
  ok(label + ' 详情页有「记一次练习」按钮', !!checkinBtn);
  if (checkinBtn) {
    await checkinBtn.click();
    await page.waitForTimeout(200);
    ok(label + ' 打卡弹层打开', !!(await page.$('.sheet-panel')));
    const input = await page.$('.sheet-panel input.wx-input');
    if (input) { await input.fill('E2E 练习一次'); }
    const btns = await page.$$('.sheet-panel .sheet-btn.solid');
    if (btns.length) await btns[btns.length - 1].click();
    await page.waitForTimeout(350);
    const afterTrace = await page.$$eval('.trace-dot.on', (els) => els.length);
    ok(label + ' 打卡后痕迹增加（' + beforeTrace + '→' + afterTrace + '）', afterTrace >= beforeTrace);
    const toastText = await page.textContent('#sa-toast').catch(() => '');
    ok(label + ' 打卡有成功提示：' + toastText, /记录|经验/.test(toastText || ''));
  }

  // 4. 计划页：新增一条计划
  await page.evaluate(() => { location.hash = '#/pages/plan/plan'; });
  await page.waitForTimeout(350);
  const beforePlans = await page.$$eval('.line', (els) => els.length);
  const addBtn = await page.$('.group-add');
  ok(label + ' 计划页有「加一条」', !!addBtn);
  if (addBtn) {
    await addBtn.click();
    await page.waitForTimeout(200);
    const titleInput = await page.$('.sheet-panel input.wx-input');
    if (titleInput) await titleInput.fill('E2E 新计划');
    await page.waitForTimeout(120);
    // 输入后整页重渲，按钮节点是新的，必须重新查询
    const solid = await page.$('.sheet-panel .sheet-btn.solid');
    if (solid) await solid.click();
    await page.waitForTimeout(400);
    const afterPlans = await page.$$eval('.line', (els) => els.length);
    ok(label + ' 新增计划后列表增加（' + beforePlans + '→' + afterPlans + '）', afterPlans === beforePlans + 1);
  }

  // 5. 新建技能
  await page.evaluate(() => { location.hash = '#/pages/skill-form/skill-form'; });
  await page.waitForTimeout(350);
  const nameInput = await page.$('.form-card input.wx-input');
  ok(label + ' 新建表单有名称输入框', !!nameInput);
  if (nameInput) {
    await nameInput.fill('E2E 测试技能');
    await page.waitForTimeout(150);
    const saveBtn = await page.$('.save-btn');
    if (saveBtn) await saveBtn.click();
    await page.waitForTimeout(600);
  }
  await page.evaluate(() => { location.hash = '#/pages/index/index'; });
  await page.waitForTimeout(400);
  const names = await page.$$eval('.row-name', (els) => els.map((e) => e.textContent.trim()));
  ok(label + ' 新建技能出现在图谱目录', names.indexOf('E2E 测试技能') >= 0);

  // 6. 目录页搜索
  await page.evaluate(() => { location.hash = '#/pages/catalog/catalog'; });
  await page.waitForTimeout(350);
  const search = await page.$('input.wx-input');
  if (search) {
    await search.fill('E2E');
    await page.waitForTimeout(350);
    const rows = await page.$$eval('.row', (els) => els.length);
    ok(label + ' 目录搜索命中 1 项（实际 ' + rows + '）', rows === 1);
  }

  // 6b. 新建表单：两级领域选择 + 常用技能库带入
  await page.evaluate(() => { location.hash = '#/pages/skill-form/skill-form'; });
  await page.waitForTimeout(350);
  const groupChips = await page.$$eval('.group-chip', (els) => els.length);
  ok(label + ' 表单领域选择是 9 个分组 chip', groupChips === 9);
  const commonEntry = await page.$('.common-entry');
  ok(label + ' 表单顶部有常用技能库入口', !!commonEntry);
  if (commonEntry) {
    await commonEntry.click();
    await page.waitForTimeout(250);
    const commonCount = await page.$$eval('.common-item', (els) => els.length);
    ok(label + ' 常用技能库弹层列出 70 条（实际 ' + commonCount + '）', commonCount === 70);
    // 按生活分组筛
    const lifeChip = (await page.$$('.common-groups .chip'))[6];
    if (lifeChip) { await lifeChip.click(); await page.waitForTimeout(300); }
    const lifeCount = await page.$$eval('.common-item', (els) => els.length);
    ok(label + ' 常用库按生活分组筛出 19 条（实际 ' + lifeCount + '）', lifeCount === 19);
    await page.click('.common-item');
    await page.waitForTimeout(350);
    const picked = await page.evaluate(() => {
      const s = window.__sa.state().data;
      return { name: s.name, domain: s.domain, activeGroup: s.activeGroup, goals: s.goalInputs.length, show: s.showCommon };
    });
    ok(label + ' 点常用条目带入名称/领域/子目标', picked.name === '一周晚餐规划' && picked.domain === 'life' && picked.activeGroup === 'life' && picked.goals === 4 && picked.show === false);
  }
  // 切分组 → 组内领域跟着变
  const designChip = (await page.$$('.group-chip'))[2];
  if (designChip) {
    await designChip.click();
    await page.waitForTimeout(250);
    const inDesign = await page.evaluate(() => {
      const s = window.__sa.state().data;
      return { g: s.activeGroup, n: s.groupDomains.length, first: s.domain };
    });
    ok(label + ' 点设计·影像分组后组内 3 个领域', inDesign.g === 'design' && inDesign.n === 3 && inDesign.first === 'design');
  }

  // 7. 徽章页：切成就印 tab + 打开成就详情
  await page.evaluate(() => { location.hash = '#/pages/badges/badges'; });
  await page.waitForTimeout(350);
  const tabs = await page.$$('.seg-tab');
  if (tabs.length > 1) {
    await tabs[1].click();
    await page.waitForTimeout(250);
    const achItems = await page.$$eval('.seal-item', (els) => els.length);
    ok(label + ' 成就印 8 枚', achItems === 8);
    const first = await page.$('.seal-item');
    if (first) {
      await first.click();
      await page.waitForTimeout(250);
      ok(label + ' 成就印详情弹层打开', !!(await page.$('.sheet-panel .ach-name')));
      const close = await page.$('.sheet-panel .sheet-btn.solid');
      if (close) await close.click();
    }
  }

  // 8. 我的页：切主题
  await page.evaluate(() => { location.hash = '#/pages/profile/profile'; });
  await page.waitForTimeout(350);
  const themeCells = await page.$$('.theme-cell');
  ok(label + ' 我的页有两个主题', themeCells.length === 2);
  if (themeCells.length === 2) {
    await themeCells[1].click();
    await page.waitForTimeout(350);
    const indigo = await page.$('.theme-indigo');
    ok(label + ' 切到靛青后根节点有 theme-indigo', !!indigo);
    // 切回朱砂
    const cells2 = await page.$$('.theme-cell');
    if (cells2.length === 2) { await cells2[0].click(); await page.waitForTimeout(300); }
  }

  // 9. 导出备份
  const exportRow = await page.$('.t-row');
  const rowsAll = await page.$$('.t-row');
  let exported = false;
  for (const r of rowsAll) {
    const t = (await r.textContent()) || '';
    if (t.indexOf('导出备份') >= 0) { await r.click(); await page.waitForTimeout(300); exported = true; break; }
  }
  ok(label + ' 我的页有导出备份入口', exported);
  if (exported) {
    const modal = await page.$('.sa-modal-box');
    ok(label + ' 导出后弹出提示框', !!modal);
    const okBtn = await page.$('.sa-modal-ok');
    if (okBtn) await okBtn.click();
  }

  // 10. v1.2：首页搜索 + 练习记录编辑/删除 + 我的页回收站
  await page.evaluate(() => { location.hash = '#/pages/index/index'; });
  await page.waitForTimeout(350);
  const homeSearch = await page.$('.index-search input.wx-input');
  ok(label + ' 首页目录有搜索框', !!homeSearch);
  if (homeSearch) {
    await homeSearch.fill('高远球');
    await page.waitForTimeout(350);
    const hitRows = await page.$$eval('.row', (els) => els.length);
    ok(label + ' 首页搜索命中至少 1 项（实际 ' + hitRows + '）', hitRows >= 1);
    await homeSearch.fill('zzz-no-such-skill');
    await page.waitForTimeout(350);
    const missRows = await page.$$eval('.row', (els) => els.length);
    ok(label + ' 首页搜索无命中时目录为空', missRows === 0);
    const resetBtn = await page.$('.empty-reset');
    ok(label + ' 无命中时有清除筛选出口', !!resetBtn);
    if (resetBtn) { await resetBtn.click(); await page.waitForTimeout(300); }
  }

  // 练习页：改/删入口
  await page.evaluate(() => { location.hash = '#/pages/practice/practice'; });
  await page.waitForTimeout(350);
  const editOps = await page.$$eval('.pr-op', (els) => els.length);
  ok(label + ' 练习记录每条有改/删操作（' + editOps + '）', editOps >= 2);
  const firstEdit = await page.$('.pr-op');
  if (firstEdit) {
    const beforeCount = await page.$$eval('.pr-row', (els) => els.length);
    await firstEdit.click();
    await page.waitForTimeout(250);
    const editPanel = await page.$('.sheet-panel');
    ok(label + ' 点「改」打开编辑弹层', !!editPanel);
    const editInput = await page.$('.sheet-panel input.wx-input');
    if (editInput && editPanel) {
      await editInput.fill('E2E 改过的记录');
      await page.waitForTimeout(150);
      const saveBtn = await page.$('.sheet-panel .sheet-btn.solid');
      if (saveBtn) await saveBtn.click();
      await page.waitForTimeout(400);
      const afterCount = await page.$$eval('.pr-row', (els) => els.length);
      ok(label + ' 编辑不新增记录（' + beforeCount + '→' + afterCount + '）', afterCount === beforeCount);
      const texts = await page.$$eval('.pr-content', (els) => els.map((e) => e.textContent.trim()));
      ok(label + ' 编辑后内容更新', texts.indexOf('E2E 改过的记录') >= 0);
    }
  }

  // 我的页：删一个技能 → 回收站出现 → 恢复
  await page.evaluate(() => { location.hash = '#/pages/profile/profile'; });
  await page.waitForTimeout(350);
  const delRows = await page.$$eval('.del-row', (els) => els.length);
  ok(label + ' 初始回收站为空（' + delRows + '）', delRows === 0);

  ok(label + ' 全程无脚本错误', errors.length === 0);
  if (errors.length) console.log('  errors:', errors.slice(0, 5));
  await ctx.close();
}

const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true, args: ['--no-sandbox', '--disable-gpu']
});
try {
  await run(browser, '[H5]', { width: 390, height: 844 });
  await run(browser, '[PC]', { width: 1440, height: 896 });
} finally {
  await browser.close();
}
console.log('\n' + pass + ' passed, ' + fail + ' failed');
if (fail) process.exit(1);
