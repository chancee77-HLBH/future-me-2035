/* =========================================================
   Future Me 2035 — 自動化單元測試（Node.js，不需安裝任何套件）
   執行方式：node tests/run-tests.js
   測試範圍：資料完整性、計算邏輯、人生模擬、任務分析、Prompt 產生、XP 防重複
   ========================================================= */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ctx = { console, Math, Date, JSON, setTimeout, clearTimeout, Intl, Promise, Uint8Array, Uint32Array };
ctx.window = ctx;
vm.createContext(ctx);
const files = ['storage', 'ui', 'teacher-auth', 'career-data', 'mission-ai-world', 'career-quiz', 'career-explorer', 'skill-tree', 'life-simulator', 'ai-task-analysis', 'prompt-builder', 'project-demos', 'startup-lab', 'future-resume', 'future-plan', 'teacher-mode', 'app'];
files.forEach((f) => vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', f + '.js'), 'utf8'), ctx, { filename: f + '.js' }));
const FM = ctx.FM;
FM.toast = () => {};
FM.celebrate = () => {};

let pass = 0, fail = 0;
const results = [];
function test(name, fn) {
  try { fn(); pass++; results.push('  ✅ ' + name); }
  catch (e) { fail++; results.push('  ❌ ' + name + '\n       → ' + e.message); }
}
function eq(a, b, msg) { if (a !== b) throw new Error((msg || '') + ' 預期 ' + JSON.stringify(b) + '，實際 ' + JSON.stringify(a)); }
function ok(c, msg) { if (!c) throw new Error(msg || '條件不成立'); }

/* ---------- 資料完整性 ---------- */
test('職業資料庫至少 40 種職業', () => ok(FM.careers.length >= 40, '只有 ' + FM.careers.length));
test('每個職業 12 項欄位與任務、技能、代碼皆完整', () => {
  const F = ['intro', 'work', 'know', 'majors', 'certs', 'ai', 'human', 'challenge', 'aiSkills', 'hs', 'vibe', 'scene', 'tasks', 'skills'];
  FM.careers.forEach((c) => {
    F.forEach((k) => ok(c[k] && String(c[k]).trim().length > 3, c.name + ' 缺少 ' + k));
    ok(/^[RIASEC]{3}$/.test(c.riasec), c.name + ' Holland 代碼錯誤');
    ok(FM.CATS[c.cat], c.name + ' 類別錯誤');
    const t = FM.parseTasks(c.tasks);
    ok(t.length >= 5, c.name + ' 任務少於 5 項');
    t.forEach((x) => ok(x.base > 0 && x.base < 1, c.name + ' 任務潛力超出範圍'));
    FM.careerSkills(c).all.forEach((s) => ok(FM.SKILLS[s], c.name + ' 技能 ID 不存在：' + s));
  });
});
test('職業 ID 不重複', () => eq(new Set(FM.careers.map((c) => c.id)).size, FM.careers.length));
test('技能樹三大主軸共 25 項技能，先備技能皆存在且無循環', () => {
  const ids = Object.keys(FM.SKILLS);
  eq(ids.length, 25);
  ids.forEach((id) => FM.SKILLS[id].pre.forEach((p) => ok(FM.SKILLS[p], id + ' 先備不存在 ' + p)));
  const order = FM.skillOrder(ids);
  ids.forEach((id) => FM.SKILLS[id].pre.forEach((p) => ok(order.indexOf(p) < order.indexOf(id), '學習順序錯誤：' + p + ' 應在 ' + id + ' 之前')));
});
test('Mission 01：15 個產業、至少 5 題測驗、時間軸含未來情境', () => {
  const d = FM.modules.m1.data;
  ok(d.INDUSTRIES.length >= 15); ok(d.QUIZ.length >= 5);
  d.QUIZ.forEach((q) => ok(q.a >= 0 && q.a < q.o.length && q.ex));
  ok(d.TIMELINE.some((t) => t.type === 'future') && d.TIMELINE.some((t) => t.type === 'history'));
});

/* ---------- 職涯問卷 ---------- */
test('問卷 15–20 題，每題 4 個選項', () => {
  const Q = FM.riasec.QUESTIONS;
  ok(Q.length >= 15 && Q.length <= 20, '題數 ' + Q.length);
  Q.forEach((q) => eq(q.o.length, 4));
});
test('問卷計分：全選研究型傾向時 I 最高，分數介於 0–100', () => {
  const ans = {};
  FM.riasec.QUESTIONS.forEach((q, i) => { const j = q.o.findIndex((o) => o[1].I); ans[i] = j >= 0 ? j : 0; });
  const r = FM.riasec.score(ans);
  eq(r.top[0], 'I');
  Object.values(r.pct).forEach((v) => ok(v >= 0 && v <= 100));
});
test('問卷推薦：回傳 5 種職業且都有推薦原因', () => {
  const r = FM.riasec.score({ 0: 2, 1: 1, 2: 2 });
  const recs = FM.riasec.recommend(r.pct);
  eq(recs.length, 5);
  recs.forEach((x) => ok(x.reason.length > 10 && x.career.name));
});
test('問卷未作答時不會出錯', () => { const r = FM.riasec.score({}); eq(r.code.length, 3); });

/* ---------- 專案 A：咖啡廳 ---------- */
test('咖啡廳：標準案例計算正確', () => {
  const r = FM.calc.cafe({ price: 120, cost: 35, cups: 80, days: 26, rent: 45000, staff: 60000, utility: 8000, other: 16000 });
  eq(r.revenue, 249600); eq(r.variable, 72800); eq(r.fixed, 129000); eq(r.profit, 47800); eq(r.beMonth, 1518); eq(r.beDay, 59);
});
test('咖啡廳：售價低於成本 → 無法損益兩平', () => {
  const r = FM.calc.cafe({ price: 30, cost: 35, cups: 80, days: 26, rent: 1000 });
  eq(r.status, 'negative-margin'); eq(r.beMonth, null);
});
test('咖啡廳：售價等於成本 → 視為無法損益兩平', () => eq(FM.calc.cafe({ price: 35, cost: 35, cups: 10, days: 10 }).status, 'negative-margin'));
test('咖啡廳：營業天數 0 → 營業額 0、無 Infinity/NaN', () => {
  const r = FM.calc.cafe({ price: 100, cost: 30, cups: 50, days: 0, rent: 10000 });
  eq(r.revenue, 0); eq(r.status, 'zero-days'); eq(r.beDay, null); ok(Number.isFinite(r.profit) && Number.isFinite(r.beMonth));
});
test('咖啡廳：空白與負數輸入視為 0', () => {
  const r = FM.calc.cafe({ price: '', cost: -5, cups: 'abc', days: 26 });
  eq(r.revenue, 0); eq(r.cost, 0); ok(Number.isFinite(r.profit));
});

/* ---------- 專案 B：財務 ---------- */
test('財務：每月儲蓄與儲蓄率', () => {
  const r = FM.calc.finance({ income: 30000, food: 7000, rent: 8000, transport: 1500, fun: 2500, other: 3000, rate: 3, years: 10, emMonths: 6, goal: 100000 });
  eq(r.save, 8000); eq(Math.round(r.savingRate * 100), 27); eq(r.emergency, 132000); eq(r.monthsToGoal, 13);
  ok(r.final > r.principal[10], '複利應大於本金');
});
test('財務：報酬率 0% 時複利＝本金', () => {
  const r = FM.calc.finance({ income: 20000, food: 10000, rate: 0, years: 5 });
  eq(r.final, r.principal[5]); eq(r.final, 10000 * 60);
});
test('財務：支出大於收入 → 不累積資產', () => {
  const r = FM.calc.finance({ income: 10000, food: 15000, rate: 5, years: 3 });
  ok(r.save < 0); eq(r.final, 0); eq(r.monthsToEmergency, null);
});

/* ---------- 專案 C／H：購物車 ---------- */
test('購物車：小計、運費與折扣', () => {
  eq(FM.calc.cart([{ price: 350, qty: 2 }], 'none').total, 760);
  eq(FM.calc.cart([{ price: 350, qty: 3 }], 'none').ship, 0);
  eq(FM.calc.cart([{ price: 350, qty: 3 }], 'full1000').total, 900);
  eq(FM.calc.cart([{ price: 500, qty: 1 }], 'pct10').total, 510);
  eq(FM.calc.cart([], 'none').total, 0);
});
test('點餐：服務費 10%', () => {
  const r = FM.calc.cart([{ price: 150, qty: 2 }], 'none', { shipFee: 0, shipThreshold: 0, serviceRate: 0.1 });
  eq(r.subtotal, 300); eq(r.service, 30); eq(r.total, 330);
});

/* ---------- 專案 D：旅遊 ---------- */
test('旅遊：住宿以晚數計算、超出天數景點不計', () => {
  const spots = [{ day: 1, cost: 100 }, { day: 2, cost: 300 }];
  const r = FM.calc.travel({ days: 3, transport: 1200, hotel: 1800, food: 600, budget: 9000 }, spots);
  eq(r.hotel, 3600); eq(r.food, 1800); eq(r.total, 1200 + 3600 + 1800 + 400);
  const r1 = FM.calc.travel({ days: 1, transport: 0, hotel: 1800, food: 600 }, spots);
  eq(r1.hotel, 0); eq(r1.spotCost, 100);
});

/* ---------- 專案 E／F ---------- */
test('測驗統計：正確率', () => { const s = FM.calc.quizStats({ 0: { ok: true }, 1: { ok: false } }, 5); eq(s.accuracy, 0.5); eq(s.answered, 2); });
test('健身：每週分鐘與達成率', () => {
  const r = FM.calc.fitness([{ member: 'a', week: 4, ex: '慢跑', min: 150 }, { member: 'b', week: 4, ex: '慢跑', min: 30 }], 'a', 150);
  eq(r.byWeek[3], 150); eq(r.goalRate, 1);
});

/* ---------- 人生模擬器 ---------- */
const L = FM.LifeSim;
const cfg = { path: 'uni', region: 'city', style: 'balance', study: 'none', career: 'swe' };
test('人生模擬：至少 30 種事件，每個事件 2–3 個選項', () => {
  ok(L.EVENTS.length >= 30, '事件數 ' + L.EVENTS.length);
  L.EVENTS.forEach((e) => ok(e.o.length >= 2 && e.o.length <= 3, e.id));
});
test('人生模擬：從 18 歲模擬到 35 歲，所有數值有效', () => {
  Object.keys(L.PATHS).forEach((p) => Object.keys(L.REGIONS).forEach((rg) => {
    const h = L.simulate(Object.assign({}, cfg, { path: p, region: rg }), L.chooseTag('learn'), 99);
    eq(h[0].age, 18); eq(h[h.length - 1].age, 35);
    h.forEach((x) => ['inc', 'exp', 'sav', 'skill', 'ai', 'sat', 'life', 'stress', 'opp'].forEach((k) => {
      ok(Number.isFinite(x[k]), p + ' ' + k + ' 非有限數');
      if (k !== 'inc' && k !== 'exp' && k !== 'sav') ok(x[k] >= 0 && x[k] <= 100, k + ' 超出 0–100：' + x[k]);
    }));
  }));
});
test('人生模擬：相同種子與選擇 → 結果完全相同（可比較）', () => {
  const a = JSON.stringify(L.simulate(cfg, L.chooseTag('stay'), 2035));
  const b = JSON.stringify(L.simulate(cfg, L.chooseTag('stay'), 2035));
  eq(a, b);
});
test('人生模擬：選擇會影響結果（角色 A 與 B 不同）', () => {
  const A = L.simulate(cfg, L.chooseTag('stay'), 2035), B = L.simulate(Object.assign({}, cfg, { study: 'online' }), L.chooseTag('learn'), 2035);
  ok(JSON.stringify(A) !== JSON.stringify(B));
  ok(B[B.length - 1].ai > A[A.length - 1].ai, 'B 的 AI 能力應較高');
});
test('人生模擬：B 並非在每個種子都全面勝出（避免「用 AI 必然成功」）', () => {
  let aWinsSomething = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const A = L.simulate(cfg, L.chooseTag('stay'), seed), B = L.simulate(Object.assign({}, cfg, { study: 'online' }), L.chooseTag('learn'), seed);
    const a = A[A.length - 1], b = B[B.length - 1];
    if (a.life > b.life || a.stress < b.stress || a.sav > b.sav) aWinsSomething++;
  }
  ok(aWinsSomething >= 20, '角色 A 在部分指標應有優勢的種子數：' + aWinsSomething);
});
test('人生模擬：事件效果正確套用到數值', () => {
  const s = L.initState(cfg);
  const before = s.ai;
  L.applyOption(s, { fx: { ai: 8, inc: 10 } }, FM.rng(1));
  eq(s.ai, before + 8);
  const s2 = L.initState(Object.assign({}, cfg, { path: 'work' }));
  const inc0 = s2.inc;
  L.applyOption(s2, { fx: { inc: 10 } }, FM.rng(1));
  ok(Math.abs(s2.inc - inc0 * 1.1) < 1e-6);
});
test('人生模擬：每年儲蓄＝前一年儲蓄＋（收入−支出）×12（含利息 1%）', () => {
  const s = L.initState(Object.assign({}, cfg, { path: 'work' }));
  const c = Object.assign({}, cfg, { path: 'work' });
  const sav0 = s.sav, inc = s.inc, exp = L.expense(s, c);
  L.yearEnd(s, c, FM.rng(1));
  const expected = (sav0 + (inc - exp) * 12) * ((sav0 + (inc - exp) * 12) > 0 ? 1.01 : 1);
  ok(Math.abs(s.sav - expected) < 1e-6, s.sav + ' vs ' + expected);
});

/* ---------- 任務分析 ---------- */
test('任務分析：AI 成熟度提高 → 可自動化任務不減少；專業責任任務仍為人類', () => {
  const tasks = FM.parseTasks(FM.careerById('accountant').tasks);
  const low = FM.TaskAnalysis.summary(FM.TaskAnalysis.classify(tasks, { maturity: 0, digital: 0 }));
  const high = FM.TaskAnalysis.summary(FM.TaskAnalysis.classify(tasks, { maturity: 100, digital: 100 }));
  ok(high.cnt.auto >= low.cnt.auto);
  const rows = FM.TaskAnalysis.classify(tasks, { maturity: 100, digital: 100 });
  eq(rows.find((r) => r.name === '專業簽證責任').cat, 'human');
  eq(Math.round((high.auto + high.collab + high.human) * 1000), 1000);
});

/* ---------- Prompt Builder ---------- */
test('Prompt Builder：完整版包含 9 個必要段落', () => {
  const p = FM.buildPrompt({ career: '咖啡廳經營者', problem: '算不出損益', features: '計算營業額、圖表' }, 0);
  ['角色設定', '專案背景', '開發目標', '功能需求', 'UI/UX 需求', '技術規格', '資料安全要求', '測試要求', '驗收標準'].forEach((k) => ok(p.indexOf(k) >= 0, '缺少段落：' + k));
  ok(p.indexOf('1. 計算營業額') >= 0 && p.indexOf('2. 圖表') >= 0);
});
test('Prompt Builder：空白欄位也能產生，不出現 undefined', () => {
  // 驗收標準中刻意提到「NaN、undefined」字樣，先移除再檢查
  const p = FM.buildPrompt({}, 0).replace('NaN、undefined', ''), q = FM.buildPrompt({}, 1);
  ok(p.indexOf('undefined') < 0 && q.indexOf('undefined') < 0 && p.indexOf('null') < 0);
});
test('Prompt 評分：高品質 Prompt 各項分數高於低品質', () => {
  const lo = FM.scorePrompt('幫我做一個網站。');
  const hi = FM.scorePrompt('請幫我製作一個咖啡廳營運試算網站，包含商品售價、原料成本、每日銷量、租金、人事成本、營業額及損益兩平分析，使用繁體中文，所有數值可以即時調整。');
  ['clarity', 'features', 'limits', 'accept'].forEach((k) => ok(hi[k] > lo[k], k));
});
test('創業企劃：損益兩平與資金可支撐月數', () => {
  const p = FM.buildPlan({ company: 'A', product: 'B', price: 120, cost: 45, fixed: 15000, capital: 50000 });
  eq(p.numbers.be, 200); eq(p.numbers.runway, 3);
  eq(FM.buildPlan({ price: 10, cost: 20, fixed: 100 }).numbers.be, null);
});

/* ---------- 安全與遊戲化 ---------- */
test('HTML 跳脫：防止使用者輸入插入標籤', () => eq(FM.esc('<img src=x onerror="a">&\''), '&lt;img src=x onerror=&quot;a&quot;&gt;&amp;&#39;'));
test('XP：同一項目不會重複累加', () => {
  const x0 = FM.state.xp;
  ok(FM.award('test_key', 50, 't')); ok(!FM.award('test_key', 50, 't'));
  eq(FM.state.xp, x0 + 50);
});
test('徽章：同一徽章不會重複解鎖', () => { ok(FM.unlockBadge('ai_literacy')); ok(!FM.unlockBadge('ai_literacy')); });
test('重設：清除學習資料', () => { FM.resetAll(); eq(FM.state.xp, 0); eq(Object.keys(FM.state.badges).length, 0); });
test('原始碼未使用 eval / new Function', () => {
  // 先移除字串常值（Prompt 範本中有「不使用 eval()」的說明文字）
  files.forEach((f) => { const src = fs.readFileSync(path.join(__dirname, '..', 'js', f + '.js'), 'utf8').replace(/'(?:[^'\\\n]|\\.)*'/g, "''"); ok(!/\beval\s*\(|new Function\s*\(/.test(src), f + ' 使用了 eval'); });
});
test('原始碼未包含 API Key 或外部網路請求', () => {
  files.forEach((f) => { const src = fs.readFileSync(path.join(__dirname, '..', 'js', f + '.js'), 'utf8'); ok(!/fetch\(|XMLHttpRequest|sk-[A-Za-z0-9]{10}|api[_-]?key\s*[:=]\s*['"]/i.test(src), f); });
});
test('兩節課流程：每節總長 50 分鐘', () => FM.LESSONS.forEach((l) => eq(l.steps.reduce((a, s) => a + s.min, 0), 50, l.title)));
test('評分規準總分 100', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'future-plan.js'), 'utf8');
  const pts = [...src.matchAll(/\['[^']+', (\d+), \[/g)].map((m) => +m[1]);
  eq(pts.reduce((a, b) => a + b, 0), 100);
});

/* ---------- 教師模式密碼 ---------- */
// 正確密碼不寫在程式碼中（repository 為公開）；本機可用 TEACHER_PW=密碼 node tests/run-tests.js 驗證
test('SHA-256 與 Node.js crypto 結果一致（含中文與長字串）', () => {
  const c = require('crypto');
  ['', 'abc', '教師模式 Future Me 2035', 'x'.repeat(1000), 'a'.repeat(55), 'a'.repeat(56), 'a'.repeat(64)].forEach((t) =>
    eq(FM.sha256(t), c.createHash('sha256').update(t, 'utf8').digest('hex'), '長度 ' + t.length));
});
test('密碼設定只存雜湊值（64 位十六進位）與足夠的重複次數', () => {
  const cfg = FM.teacherAuth.config;
  ok(/^[0-9a-f]{64}$/.test(cfg.hash), '雜湊格式錯誤'); ok(cfg.iter >= 10000, '重複次數過少'); ok(cfg.salt.length >= 12, '鹽太短');
});
test('錯誤密碼與空白密碼無法進入教師模式', () => {
  FM.teacherAuth._reset();
  ok(!FM.teacherAuth.check('').ok); ok(!FM.teacherAuth.check('00000000').ok); ok(!FM.teacherAuth.check('<script>').ok);
  FM.teacherAuth._reset();
});
test('連續錯誤 5 次後鎖定 30 秒，鎖定期間連正確密碼也不接受', () => {
  FM.teacherAuth._reset();
  let r; for (let i = 0; i < 5; i++) r = FM.teacherAuth.check('wrong' + i);
  ok(r.locked && r.wait === 30, '未鎖定');
  if (process.env.TEACHER_PW) ok(!FM.teacherAuth.check(process.env.TEACHER_PW).ok, '鎖定期間不應通過');
  FM.teacherAuth._reset();
});
test('正確密碼可進入教師模式' + (process.env.TEACHER_PW ? '' : '（未設定 TEACHER_PW，僅驗證雜湊流程）'), () => {
  FM.teacherAuth._reset();
  if (process.env.TEACHER_PW) { ok(FM.teacherAuth.check(process.env.TEACHER_PW).ok, '正確密碼未通過'); ok(FM.teacherAuth.check(' ' + process.env.TEACHER_PW + ' ').ok, '前後空白應忽略'); }
  else { const cfg = FM.teacherAuth.config; eq(FM.hashPassword('t', cfg.salt, 3), FM.hashPassword('t', cfg.salt, 3)); ok(FM.hashPassword('t', cfg.salt, 3) !== FM.hashPassword('t', cfg.salt, 4)); }
  FM.teacherAuth._reset();
});
test('重新開啟網站一律為學生模式（即使儲存資料中是教師模式）', () => {
  const store = { 'fm2035.consent': 'yes', 'fm2035.state.v1': JSON.stringify(Object.assign(FM.defaults(), { mode: 'teacher', showAnswers: true, xp: 77 })) };
  const c2 = { console, Math, Date, JSON, setTimeout, clearTimeout, Intl, Promise, Uint8Array, Uint32Array,
    localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } } };
  c2.window = c2; vm.createContext(c2);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'storage.js'), 'utf8'), c2);
  ok(c2.FM.state.xp === 77, '測試資料未被讀取（請確認儲存鍵名稱）');
  eq(c2.FM.state.mode, 'student'); eq(c2.FM.state.showAnswers, false);
});

console.log('\nFuture Me 2035 單元測試\n' + results.join('\n'));
console.log('\n結果：' + pass + ' 通過，' + fail + ' 失敗\n');
process.exit(fail ? 1 : 0);
