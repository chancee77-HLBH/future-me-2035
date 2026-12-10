/* =========================================================
   project-demos.js — Vibe Coding 實際專案展示區（專案 A–H）
   每個專案都是可真正操作的迷你網站。所有資料皆為虛構或教學模擬。
   計算邏輯以純函式撰寫（FM.calc.*），方便自動化測試。
   ========================================================= */
(function () {
  'use strict';
  const FM = (window.FM = window.FM || {});
  const esc = FM.esc, num = FM.num, money = FM.money;
  const calc = (FM.calc = FM.calc || {});

  /* ======================= 純計算函式 ======================= */

  /** 專案 A：咖啡廳損益 */
  calc.cafe = function (p) {
    const price = Math.max(0, num(p.price)), cost = Math.max(0, num(p.cost));
    const cups = Math.max(0, num(p.cups)), days = FM.clamp(num(p.days), 0, 31);
    const fixed = ['rent', 'staff', 'utility', 'other'].reduce((a, k) => a + Math.max(0, num(p[k])), 0);
    const monthCups = cups * days;
    const revenue = price * monthCups;
    const variable = cost * monthCups;
    const total = variable + fixed;
    const profit = revenue - total;
    const margin = price - cost;
    let beMonth = null, beDay = null, status = 'ok';
    if (margin <= 0) status = 'negative-margin';
    else {
      beMonth = Math.ceil(fixed / margin);
      if (days > 0) beDay = Math.ceil(fixed / margin / days);
      else status = 'zero-days';
    }
    return { price, cost, cups, days, fixed, monthCups, revenue, variable, total, profit, margin, beMonth, beDay, status };
  };

  /** 專案 B：個人財務（複利模擬，每月投入、月複利） */
  calc.finance = function (p) {
    const income = Math.max(0, num(p.income));
    const cats = ['food', 'rent', 'transport', 'fun', 'other'];
    const exp = {}; cats.forEach((k) => { exp[k] = Math.max(0, num(p[k])); });
    const totalExp = cats.reduce((a, k) => a + exp[k], 0);
    const save = income - totalExp;
    const rate = FM.clamp(num(p.rate), 0, 20) / 100;
    const years = FM.clamp(Math.round(num(p.years, 10)), 1, 40);
    const emergency = totalExp * FM.clamp(num(p.emMonths, 6), 0, 24);
    const goal = Math.max(0, num(p.goal));
    const contrib = Math.max(0, save);
    const balance = [0], principal = [0];
    let b = 0, pr = 0;
    for (let y = 1; y <= years; y++) {
      for (let m = 0; m < 12; m++) { b = b * (1 + rate / 12) + contrib; pr += contrib; }
      balance.push(Math.round(b)); principal.push(Math.round(pr));
    }
    return {
      income, exp, totalExp, save, savingRate: income > 0 ? save / income : 0, emergency,
      monthsToEmergency: contrib > 0 ? Math.ceil(emergency / contrib) : null,
      monthsToGoal: contrib > 0 ? Math.ceil(goal / contrib) : null,
      balance, principal, years, final: balance[years], interest: balance[years] - principal[years]
    };
  };

  /** 專案 C／H：購物車與折扣 */
  calc.cart = function (lines, discount, opt = {}) {
    const subtotal = lines.reduce((a, l) => a + Math.max(0, num(l.price)) * Math.max(0, Math.floor(num(l.qty))), 0);
    const count = lines.reduce((a, l) => a + Math.max(0, Math.floor(num(l.qty))), 0);
    let off = 0;
    if (discount === 'pct10') off = Math.round(subtotal * 0.1);
    else if (discount === 'full1000' && subtotal >= 1000) off = 150;
    const shipThreshold = opt.shipThreshold == null ? 800 : opt.shipThreshold;
    const shipFee = opt.shipFee == null ? 60 : opt.shipFee;
    let ship = subtotal === 0 ? 0 : subtotal >= shipThreshold || discount === 'freeship' ? 0 : shipFee;
    const service = opt.serviceRate ? Math.round((subtotal - off) * opt.serviceRate) : 0;
    const total = Math.max(0, subtotal - off) + ship + service;
    return { subtotal, count, off, ship, service, total };
  };

  /** 專案 D：旅遊預算 */
  calc.travel = function (p, spots) {
    const days = FM.clamp(Math.round(num(p.days, 1)), 1, 30);
    const nights = Math.max(0, days - 1);
    const transport = Math.max(0, num(p.transport));
    const hotel = Math.max(0, num(p.hotel)) * nights;
    const food = Math.max(0, num(p.food)) * days;
    const spotCost = (spots || []).filter((s) => s.day <= days).reduce((a, s) => a + Math.max(0, num(s.cost)), 0);
    const total = transport + hotel + food + spotCost;
    const budget = Math.max(0, num(p.budget));
    return { days, nights, transport, hotel, food, spotCost, total, perDay: total / days, budget, remain: budget - total };
  };

  /** 專案 E：測驗統計 */
  calc.quizStats = function (records, n) {
    const answered = Object.keys(records).length;
    const correct = Object.values(records).filter((r) => r.ok).length;
    return { answered, correct, accuracy: answered ? correct / answered : 0, total: n };
  };

  /** 專案 F：訓練統計 */
  calc.fitness = function (records, memberId, goal) {
    const mine = records.filter((r) => r.member === memberId);
    const byWeek = [1, 2, 3, 4].map((w) => mine.filter((r) => r.week === w).reduce((a, r) => a + num(r.min), 0));
    const byEx = {};
    mine.forEach((r) => { byEx[r.ex] = (byEx[r.ex] || 0) + num(r.min); });
    const total = byWeek.reduce((a, b) => a + b, 0);
    return { byWeek, byEx, total, goalRate: goal > 0 ? byWeek[3] / goal : 0 };
  };

  /* ======================= 專案中繼資料 ======================= */
  const P = {
    A: { name: '咖啡廳創業模擬器', icon: '☕', career: '咖啡廳經營者、創業者', problem: '開店前不知道要賣多少杯才不會虧錢；漲價、租金變化時無法快速評估影響。',
      prompt: '請扮演熟悉餐飲經營的前端工程師，製作「咖啡廳創業損益模擬器」單一 HTML 網站（繁體中文）。輸入：每杯售價、每杯原料成本、每日銷售杯數、每月營業天數、租金、人事成本、水電費、其他固定成本。輸出：每月營業額、每月總成本、每月損益、損益兩平銷售量（每月與每日）、收入與成本圖表。所有數值即時更新。特殊情況：售價低於或等於變動成本時顯示警告且不計算損益兩平；營業天數為 0 時不可除以 0；負數視為 0。不得蒐集個資。請附 5 個測試案例。',
      logic: '營業額＝售價 × 每日杯數 × 營業天數；變動成本＝原料成本 × 總杯數；固定成本＝租金＋人事＋水電＋其他；損益＝營業額 − 變動成本 − 固定成本；每杯邊際貢獻＝售價 − 原料成本；損益兩平杯數＝固定成本 ÷ 邊際貢獻（無條件進位）。',
      tests: ['售價 120、成本 35、每日 80 杯、26 天、固定成本 129,000 → 營業額 249,600、損益 47,800、損益兩平每日 59 杯', '把售價改成 30（低於成本 35）→ 顯示「每賣一杯都虧損」警告', '營業天數改為 0 → 營業額 0，不出現 NaN 或 Infinity', '把任一欄位清空 → 視為 0，結果正常', '把每日杯數加倍 → 圖表與損益立即更新'],
      ext: '加入多種商品組合、淡旺季變化、設備投資回收期、匯出報表', skills: 'd_biz,d_math,a_vibe,h_solve' },
    B: { name: '個人財務管理工具', icon: '💰', career: '財務分析師、會計師、任何人', problem: '不清楚每個月的錢花到哪裡，也不知道儲蓄與複利長期會帶來什麼差異。',
      prompt: '請製作「個人財務管理教育工具」單一 HTML 網站（繁體中文）。輸入每月收入、五類支出（餐飲、房租、交通、娛樂、其他）、儲蓄目標、緊急預備金月數、年報酬率假設與年數。輸出：每月可儲蓄金額、儲蓄率、緊急預備金目標與達成月數、支出分類圓環圖、資產成長（複利 vs 純本金）折線圖。需清楚標示「財務教育模擬，不提供個人化投資建議」。處理支出大於收入的情況。',
      logic: '每月儲蓄＝收入 − 總支出；緊急預備金＝每月總支出 × 月數；複利：每月餘額＝上月餘額 ×（1＋年報酬率 ÷ 12）＋每月儲蓄，與「只存本金」比較。',
      tests: ['收入 30,000、支出合計 22,000 → 每月儲蓄 8,000、儲蓄率 27%', '支出大於收入 → 顯示警告，資產成長為 0', '報酬率 0% → 複利線與本金線重疊', '年數 10 年、報酬 3% → 最終金額大於本金', '緊急預備金 6 個月 → 目標＝支出 × 6'],
      ext: '加入每月記帳紀錄、預算超支提醒、多個儲蓄目標', skills: 'd_math,d_biz,a_data,h_critical' },
    C: { name: '電商創業網站', icon: '🛒', career: '電商經營者、行銷企劃', problem: '想開一家手作小店，需要商品展示、購物車與營收統計來評估經營狀況。',
      prompt: '請製作「手作小店電商網站原型」單一 HTML（繁體中文），使用虛構商品資料。功能：商品展示、分類篩選、關鍵字搜尋、加入購物車、數量調整、移除商品、訂單金額計算（小計、折扣、運費、總計）、折扣模擬（九折、滿千折 150、免運）、模擬結帳後更新營收統計（訂單數、營收、熱銷商品）。不得進行真實付款或蒐集任何付款與個人資料。',
      logic: '小計＝Σ 單價 × 數量；九折＝小計 × 10%；滿 1,000 折 150；小計滿 800 免運，否則運費 60；總計＝小計 − 折扣＋運費。',
      tests: ['加入 2 件 350 元商品 → 小計 700、運費 60、總計 760', '再加 1 件 → 小計 1,050，免運', '使用「滿千折 150」→ 總計 900', '數量減到 0 → 商品從購物車移除', '搜尋「杯」→ 只顯示相關商品'],
      ext: '加入庫存管理、商品評價、優惠券有效期限', skills: 'd_biz,a_vibe,a_content,h_empathy' },
    D: { name: '旅遊行程規劃工具', icon: '🧳', career: '旅遊規劃師', problem: '幫旅客排行程時，常常算錯預算或漏排景點。',
      prompt: '請製作「旅遊行程與預算規劃工具」單一 HTML（繁體中文）。輸入旅遊天數、交通預算、每晚住宿、每日餐飲、總預算；可新增景點（名稱、第幾天、費用）並刪除。輸出：每日行程列表、各類花費、總預算試算、每日平均花費、是否超出預算。天數縮短時，超出天數的景點不計入並提示。',
      logic: '住宿＝每晚住宿 ×（天數 − 1）；餐飲＝每日餐飲 × 天數；總花費＝交通＋住宿＋餐飲＋景點費用；剩餘＝總預算 − 總花費。',
      tests: ['3 天、交通 1,200、住宿 1,800、餐飲 600 → 住宿 3,600、餐飲 1,800', '新增第 2 天景點 300 元 → 總花費增加 300', '天數改為 1 → 第 2 天景點不計入並提示', '總預算小於花費 → 顯示超支警告', '刪除景點 → 金額即時更新'],
      ext: '加入地圖、交通時間估算、多人分帳', skills: 'd_lang,a_vibe,a_verify,h_empathy' },
    E: { name: '教師互動式測驗平台', icon: '📝', career: '教師', problem: '想在課堂即時知道學生是否理解觀念，並給予解析。',
      prompt: '請製作「互動式課堂測驗平台」單一 HTML（繁體中文）。功能：逐題顯示選擇題、作答後即時評分與答案解析、記錄每題作答結果、顯示學習成果統計（已答題數、正確率、各題對錯）、重新作答。題目資料以 JSON 陣列存放方便老師修改。不蒐集學生姓名。',
      logic: '每題記錄 { 選擇, 是否正確 }；正確率＝答對題數 ÷ 已答題數；作答後鎖定該題避免重複計分。',
      tests: ['答對第 1 題 → 顯示綠色與解析，正確率 100%', '答錯第 2 題 → 顯示正確答案，正確率 50%', '已作答的題目不能重複作答', '按「重新作答」→ 統計歸零', '全部作答後顯示完成訊息'],
      ext: '加入計時、題庫隨機、匯出成績（以座號代替姓名）', skills: 'a_vibe,a_content,h_empathy,h_comm' },
    F: { name: '健身教練管理工具', icon: '🏋️', career: '健身教練', problem: '學員多時，很難掌握每個人的訓練紀錄與進度。',
      prompt: '請製作「健身教練學員管理工具」單一 HTML（繁體中文），只使用虛構學員資料。功能：學員清單、運動項目、運動時間、新增與刪除訓練紀錄（第幾週）、設定每週目標分鐘數、每週訓練進度圖表與目標達成率。不蒐集真實健康資訊，也不提供醫療診斷。',
      logic: '每週總分鐘＝該週所有紀錄分鐘數加總；目標達成率＝第 4 週分鐘 ÷ 每週目標；依運動項目分類加總。',
      tests: ['為學員 A 新增第 4 週慢跑 30 分鐘 → 第 4 週總分鐘增加 30', '目標 150 分鐘、第 4 週 150 → 達成率 100%', '切換學員 → 圖表顯示該學員資料', '刪除紀錄 → 圖表即時更新', '分鐘數輸入負數或空白 → 不新增並提示'],
      ext: '加入飲食紀錄（虛構）、提醒訊息、匯出週報', skills: 'a_data,a_vibe,h_empathy,h_comm' },
    G: { name: '個人品牌作品集網站', icon: '🌟', career: '設計師、內容創作者、任何求職者', problem: '想快速做出一個能展示自己能力與作品的網站。',
      prompt: '請製作「個人品牌作品集網站產生器」單一 HTML（繁體中文）。輸入暱稱、職稱、自我介紹、專業技能、作品（每行一項）、職涯目標；提供 4 種配色與 3 種版面配置（卡片、單欄、側欄）切換，右側即時預覽。所有輸入在顯示前必須跳脫處理，避免插入 HTML。請勿要求真實姓名或聯絡方式。',
      logic: '每次輸入或切換設定時，重新產生預覽；使用 textContent 或跳脫函式插入文字，避免 XSS。',
      tests: ['修改暱稱 → 預覽即時更新', '切換配色 → 預覽顏色改變', '切換版面為側欄 → 版面配置改變', '在介紹輸入 <b>測試</b> → 以純文字顯示，不會變粗體', '作品欄位每一行 → 產生一張作品卡片'],
      ext: '加入作品圖片（本機預覽）、多語版本、匯出 HTML', skills: 'a_vibe,a_content,h_create,h_comm' },
    H: { name: '餐廳智慧點餐系統', icon: '🍱', career: '廚師、餐廳經營者', problem: '尖峰時段點餐容易出錯，也不容易統計每天的營業額。',
      prompt: '請製作「餐廳點餐系統原型」單一 HTML（繁體中文），使用虛構菜單。功能：菜單分類（主餐、飲料、甜點）、點選商品、購物車、數量調整、金額計算（含 10% 服務費）、訂單摘要、送出訂單後更新模擬營業額（訂單數、營收、最熱賣品項）。不進行真實付款。',
      logic: '小計＝Σ 單價 × 數量；服務費＝小計 × 10%（四捨五入）；總計＝小計＋服務費；送出訂單後累加至營業統計並清空購物車。',
      tests: ['點 2 份 150 元主餐 → 小計 300、服務費 30、總計 330', '切換分類「飲料」→ 只顯示飲料', '數量減為 0 → 從購物車移除', '購物車為空時不能送出訂單', '送出 2 筆訂單 → 訂單數 2、營收累加'],
      ext: '加入桌號、廚房出餐狀態、尖峰時段分析', skills: 'd_biz,a_vibe,a_auto,h_team' }
  };

  let cur = 'A';

  function pst(key, def) {
    FM.state.projects = FM.state.projects || {};
    if (!FM.state.projects[key]) FM.state.projects[key] = JSON.parse(JSON.stringify(def));
    return FM.state.projects[key];
  }
  function useProject(id) {
    const u = pst('used', {});
    if (!u[id]) {
      u[id] = true;
      FM.award('proj_use_' + id, 15, '操作專案 ' + id + '：' + P[id].name);
      if (Object.keys(u).length >= 3) { FM.unlockBadge('vibe_coder'); if (FM.checkM7Done) FM.checkM7Done(); }
      FM.save();
    }
  }

  function render(root) {
    root.innerHTML = FM.callout('ok', '🧪', '以下 8 個迷你網站都是<b>真的可以操作</b>的範例，示範「一個職業問題 → 一份 Prompt → 一個可用工具」。實際操作任意 3 個專案即可解鎖 <b>Vibe Coder</b> 徽章。所有資料皆為虛構或教學模擬。') +
      '<div class="grid auto-fill-sm mt">' + Object.entries(P).map(([k, p]) => '<button class="tile' + (k === cur ? ' active' : '') + '" data-proj="' + k + '"><div class="ti">' + p.icon + '</div><h4>專案 ' + k + '</h4><p>' + esc(p.name) + '</p>' + (pst('used', {})[k] ? '<span class="status" style="color:var(--green)">✓</span>' : '') + '</button>').join('') + '</div>' +
      '<div id="projBody" class="mt"></div>';
    drawProject(root);
    root.addEventListener('click', (e) => {
      const b = e.target.closest('[data-proj]');
      if (!b) return;
      cur = b.dataset.proj;
      FM.$$('[data-proj]', root).forEach((x) => x.classList.toggle('active', x.dataset.proj === cur));
      drawProject(root);
    });
  }

  function drawProject(root) {
    const p = P[cur];
    const done = pst('tests', {})[cur] || {};
    // 每次切換專案都換成新的容器，避免事件監聽重複累積
    const oldBody = FM.$('#projBody', root);
    const body = document.createElement('div');
    body.id = 'projBody'; body.className = 'mt';
    oldBody.replaceWith(body);
    body.innerHTML = '<div class="grid split" style="grid-template-columns:minmax(0,1.6fr) minmax(280px,1fr);align-items:start">' +
      '<div class="demo-shell"><div class="demo-bar"><span class="ide-dots"><i style="background:#F43F5E"></i><i style="background:#F59E0B"></i><i style="background:#10B981"></i></span><span class="url">project-' + cur.toLowerCase() + '.html（範例網站）</span>' + FM.simTag('虛構資料') + '</div><div class="demo-body" id="demoApp"></div></div>' +
      '<div class="stack"><div class="card"><h3>' + p.icon + ' 專案 ' + cur + '｜' + esc(p.name) + '</h3>' +
      '<div class="detail-sec"><h4>👤 職業背景</h4><p class="small mb0">' + esc(p.career) + '</p></div>' +
      '<div class="detail-sec mt"><h4>❓ 實際工作問題</h4><p class="small mb0">' + esc(p.problem) + '</p></div>' +
      '<details class="acc mt"><summary>📜 完整 Prompt</summary><div class="acc-body"><div class="prompt-box">' + esc(p.prompt) + '</div><button class="btn btn-sm mt" data-copyprompt>📋 複製 Prompt</button></div></details>' +
      '<details class="acc"><summary>🧠 核心程式邏輯說明</summary><div class="acc-body"><p class="small mb0">' + esc(p.logic) + '</p></div></details>' +
      '<details class="acc" open><summary>🧪 測試案例（自己動手驗證）</summary><div class="acc-body">' + p.tests.map((t, i) => '<label class="check small" style="display:flex;margin:6px 0;align-items:flex-start"><input type="checkbox" data-test="' + i + '"' + (done[i] ? ' checked' : '') + '> <span>' + esc(t) + '</span></label>').join('') + '</div></details>' +
      '<details class="acc"><summary>🚀 可以延伸的功能</summary><div class="acc-body">' + FM.ul(p.ext) + '</div></details>' +
      '<div class="detail-sec"><h4>🌳 對應的職涯技能</h4><div class="row">' + p.skills.split(',').map((s) => '<span class="chip chip-violet">' + esc(FM.SKILLS[s] ? FM.SKILLS[s].name : s) + '</span>').join('') + '</div></div></div></div></div>';
    const app = FM.$('#demoApp', body);
    APPS[cur](app);
    // 使用捕獲階段：迷你專案點擊後會重繪，冒泡階段時目標元素可能已被移除
    body.addEventListener('input', (e) => { if (e.target.closest('#demoApp')) useProject(cur); }, true);
    body.addEventListener('click', (e) => { if (e.target.closest('#demoApp button')) useProject(cur); }, true);
    body.addEventListener('click', (e) => {
      if (e.target.closest('[data-copyprompt]')) FM.copyText(p.prompt).then((ok) => FM.toast(ok ? '已複製 Prompt' : '複製失敗，請手動選取', ok ? 'ok' : 'warn'));
    });
    body.addEventListener('change', (e) => {
      const cb = e.target.closest('[data-test]');
      if (!cb) return;
      const t = pst('tests', {});
      t[cur] = t[cur] || {};
      t[cur][cb.dataset.test] = cb.checked;
      if (p.tests.every((_, i) => t[cur][i])) FM.award('proj_test_' + cur, 25, '完成專案 ' + cur + ' 全部測試案例');
      FM.save();
    });
  }

  /* ======================= 各專案介面 ======================= */
  const numField = (name, label, val, step = 1, unit = '') => '<div class="field"><label>' + label + (unit ? '（' + unit + '）' : '') + '</label><input class="input" type="number" inputmode="decimal" name="' + name + '" value="' + esc(val) + '" min="0" step="' + step + '"></div>';

  const APPS = {};

  APPS.A = function (el) {
    const d = pst('A', { price: 120, cost: 35, cups: 80, days: 26, rent: 45000, staff: 60000, utility: 8000, other: 16000 });
    el.innerHTML = '<h3>☕ 咖啡廳創業模擬器</h3><form class="form-grid" id="fA" onsubmit="return false">' +
      numField('price', '每杯售價', d.price, 1, '元') + numField('cost', '每杯原料成本', d.cost, 1, '元') +
      '<div class="field"><label>每日銷售杯數：<b id="cupsV">' + d.cups + '</b> 杯</label><input type="range" name="cups" min="0" max="400" value="' + d.cups + '"></div>' +
      numField('days', '每月營業天數', d.days, 1, '天') + numField('rent', '租金', d.rent, 100, '元/月') + numField('staff', '人事成本', d.staff, 100, '元/月') +
      numField('utility', '水電費', d.utility, 100, '元/月') + numField('other', '其他固定成本', d.other, 100, '元/月') + '</form><div id="oA" class="mt"></div>';
    const upd = () => {
      const f = FM.readForm(FM.$('#fA', el));
      Object.assign(d, f); FM.save();
      FM.$('#cupsV', el).textContent = f.cups;
      const r = calc.cafe(f);
      let warn = '';
      if (r.status === 'negative-margin') warn = FM.callout('bad', '⚠️', '<b>售價（' + money(r.price) + '）沒有高於每杯成本（' + money(r.cost) + '），每賣一杯都會虧損！</b>無法達到損益兩平，請調整售價或成本。');
      else if (r.status === 'zero-days') warn = FM.callout('warn', '⚠️', '營業天數為 0，本月沒有營業收入。');
      const maxC = Math.max(20, r.cups * 2, (r.beDay || 0) * 1.5);
      const xs = Array.from({ length: 11 }, (_, i) => Math.round((maxC * i) / 10));
      el.querySelector('#oA').innerHTML = warn + '<div class="grid g2 mt">' +
        '<div class="stat"><div class="k">每月營業額</div><div class="v">' + money(r.revenue) + '</div></div>' +
        '<div class="stat"><div class="k">每月總成本</div><div class="v">' + money(r.total) + '</div><div class="d">變動 ' + money(r.variable) + '＋固定 ' + money(r.fixed) + '</div></div>' +
        '<div class="stat ' + (r.profit >= 0 ? 'pos' : 'neg') + '"><div class="k">每月損益</div><div class="v">' + money(r.profit) + '</div></div>' +
        '<div class="stat hl"><div class="k">損益兩平銷售量</div><div class="v">' + (r.beDay != null ? FM.fmt(r.beDay) + ' 杯/日' : r.beMonth != null ? FM.fmt(r.beMonth) + ' 杯/月' : '無法達成') + '</div><div class="d">' + (r.beMonth != null ? '每月 ' + FM.fmt(r.beMonth) + ' 杯' : '售價需高於成本') + '</div></div></div>' +
        '<h4 class="mt">📈 每日杯數 vs 每月收入與成本</h4>' + FM.charts.line([
          { name: '每月營業額', color: '#22D3EE', values: xs.map((x) => r.price * x * r.days) },
          { name: '每月總成本', color: '#F59E0B', values: xs.map((x) => r.cost * x * r.days + r.fixed) }], xs.map((x) => x + '杯'), { title: '收入與成本圖表', h: 240 }) +
        '<p class="small faint">兩條線交叉處就是損益兩平點。數值為教學模擬。</p>';
    };
    el.addEventListener('input', upd); upd();
  };

  APPS.B = function (el) {
    const d = pst('B', { income: 30000, food: 7000, rent: 8000, transport: 1500, fun: 2500, other: 3000, goal: 100000, emMonths: 6, rate: 3, years: 10 });
    el.innerHTML = '<h3>💰 個人財務管理工具</h3>' + FM.callout('warn', '⚠️', '財務教育模擬：報酬率只是假設，實際投資有風險，<b>不提供個人化投資建議</b>。') +
      '<form class="form-grid mt" id="fB" onsubmit="return false">' + numField('income', '每月收入', d.income, 500, '元') + numField('food', '餐飲支出', d.food, 100, '元') + numField('rent', '房租', d.rent, 100, '元') +
      numField('transport', '交通', d.transport, 100, '元') + numField('fun', '娛樂', d.fun, 100, '元') + numField('other', '其他支出', d.other, 100, '元') +
      numField('goal', '儲蓄目標', d.goal, 1000, '元') + numField('emMonths', '緊急預備金', d.emMonths, 1, '個月') + numField('rate', '年報酬率假設', d.rate, 0.5, '%') + numField('years', '模擬年數', d.years, 1, '年') + '</form><div id="oB" class="mt"></div>';
    const upd = () => {
      const f = FM.readForm(FM.$('#fB', el));
      Object.assign(d, f); FM.save();
      const r = calc.finance(f);
      const names = { food: '餐飲', rent: '房租', transport: '交通', fun: '娛樂', other: '其他' };
      el.querySelector('#oB').innerHTML = (r.save < 0 ? FM.callout('bad', '⚠️', '<b>支出大於收入，每月短缺 ' + money(-r.save) + '。</b>請檢視可以調整的支出項目。') : '') +
        '<div class="grid g2 mt"><div class="stat ' + (r.save >= 0 ? 'pos' : 'neg') + '"><div class="k">每月可儲蓄</div><div class="v">' + money(r.save) + '</div><div class="d">儲蓄率 ' + Math.round(r.savingRate * 100) + '%</div></div>' +
        '<div class="stat"><div class="k">緊急預備金目標</div><div class="v">' + money(r.emergency) + '</div><div class="d">' + (r.monthsToEmergency != null ? '約 ' + r.monthsToEmergency + ' 個月可達成' : '目前無法累積') + '</div></div>' +
        '<div class="stat"><div class="k">達成儲蓄目標</div><div class="v">' + (r.monthsToGoal != null ? r.monthsToGoal + ' 個月' : '—') + '</div></div>' +
        '<div class="stat hl"><div class="k">' + r.years + ' 年後資產（模擬）</div><div class="v">' + money(r.final) + '</div><div class="d">其中複利效果 ' + money(r.interest) + '</div></div></div>' +
        '<div class="grid g2 mt"><div><h4>支出分類</h4>' + FM.charts.donut(Object.keys(names).map((k, i) => ({ name: names[k], value: r.exp[k], color: FM.charts.colors[i] })), { center: FM.short(r.totalExp), sub: '每月支出' }) + '</div>' +
        '<div><h4>資產成長</h4>' + FM.charts.line([{ name: '複利成長', color: '#10B981', values: r.balance }, { name: '只存本金', color: '#94A3B8', values: r.principal, dash: true }], r.balance.map((_, i) => '第' + i + '年'), { h: 240 }) + '</div></div>';
    };
    el.addEventListener('input', upd); upd();
  };

  const PRODUCTS = [
    { id: 1, n: '手作陶瓷馬克杯', c: '生活', p: 350, i: '☕' }, { id: 2, n: '植物染帆布袋', c: '包包', p: 420, i: '👜' }, { id: 3, n: '木製手機架', c: '生活', p: 280, i: '📱' },
    { id: 4, n: '手繪明信片組', c: '文具', p: 150, i: '💌' }, { id: 5, n: '皮革筆袋', c: '文具', p: 480, i: '✏️' }, { id: 6, n: '編織零錢包', c: '包包', p: 260, i: '👛' },
    { id: 7, n: '香氛蠟燭', c: '生活', p: 390, i: '🕯️' }, { id: 8, n: '手作筆記本', c: '文具', p: 220, i: '📒' }
  ];
  APPS.C = function (el) {
    const d = pst('C', { cart: {}, disc: 'none', orders: 0, revenue: 0, sold: {} });
    let cat = '全部', kw = '';
    el.innerHTML = '<h3>🛒 手作小店（虛構商品）</h3><div class="row"><input class="input" id="cKw" placeholder="🔍 搜尋商品" style="flex:1;min-width:150px" maxlength="20"><div class="row" id="cCats"></div></div>' +
      '<div class="grid g2 mt" style="align-items:start"><div class="grid auto-fill-sm" id="cList"></div><div class="card flat" id="cCart"></div></div><div id="cStats" class="mt"></div>';
    const draw = () => {
      FM.$('#cCats', el).innerHTML = ['全部', '生活', '包包', '文具'].map((c) => '<button class="chip" data-c="' + c + '" aria-pressed="' + (c === cat) + '">' + c + '</button>').join('');
      const list = PRODUCTS.filter((p) => (cat === '全部' || p.c === cat) && p.n.indexOf(kw) >= 0);
      FM.$('#cList', el).innerHTML = list.length ? list.map((p) => '<div class="card flat product" style="padding:12px"><div class="pimg">' + p.i + '</div><b class="small">' + esc(p.n) + '</b><span class="small muted">' + p.c + '｜' + money(p.p) + '</span><button class="btn btn-sm btn-primary" data-add="' + p.id + '">加入購物車</button></div>').join('') : '<p class="muted">找不到商品</p>';
      const lines = Object.entries(d.cart).map(([id, q]) => { const p = PRODUCTS.find((x) => x.id === +id); return { p, qty: q, price: p.p }; });
      const r = calc.cart(lines, d.disc);
      FM.$('#cCart', el).innerHTML = '<h4>🧺 購物車（' + r.count + '）</h4>' + (lines.length ? lines.map((l) => '<div class="row between small" style="margin:6px 0"><span>' + l.p.i + ' ' + esc(l.p.n) + '</span><span class="qty"><button data-q="' + l.p.id + '" data-d="-1" aria-label="減少">−</button><span>' + l.qty + '</span><button data-q="' + l.p.id + '" data-d="1" aria-label="增加">＋</button></span></div>').join('') : '<p class="small muted">購物車是空的</p>') +
        '<div class="field mt"><label>折扣模擬</label><select class="select" id="cDisc"><option value="none">不使用</option><option value="pct10"' + (d.disc === 'pct10' ? ' selected' : '') + '>全館九折</option><option value="full1000"' + (d.disc === 'full1000' ? ' selected' : '') + '>滿 1,000 折 150</option><option value="freeship"' + (d.disc === 'freeship' ? ' selected' : '') + '>免運券</option></select></div>' +
        '<div class="small mt">小計 ' + money(r.subtotal) + '<br>折扣 −' + money(r.off) + '<br>運費 ' + money(r.ship) + (r.subtotal > 0 && r.subtotal < 800 ? '（滿 800 免運）' : '') + '</div><div style="font-size:1.4rem;font-weight:900">總計 ' + money(r.total) + '</div>' +
        '<button class="btn btn-success btn-block mt" data-checkout' + (lines.length ? '' : ' disabled') + '>模擬結帳（不會真的付款）</button>';
      const top = Object.entries(d.sold).sort((a, b) => b[1] - a[1])[0];
      FM.$('#cStats', el).innerHTML = '<div class="grid g3"><div class="stat"><div class="k">模擬訂單數</div><div class="v">' + d.orders + '</div></div><div class="stat hl"><div class="k">模擬營收</div><div class="v">' + money(d.revenue) + '</div></div><div class="stat"><div class="k">熱銷商品</div><div class="v" style="font-size:1rem">' + (top ? esc(PRODUCTS.find((x) => x.id === +top[0]).n) + ' × ' + top[1] : '—') + '</div></div></div>';
    };
    el.addEventListener('input', (e) => { if (e.target.id === 'cKw') { kw = e.target.value.trim(); draw(); } });
    el.addEventListener('change', (e) => { if (e.target.id === 'cDisc') { d.disc = e.target.value; FM.save(); draw(); } });
    el.addEventListener('click', (e) => {
      const t = e.target;
      if (t.closest('[data-c]')) { cat = t.closest('[data-c]').dataset.c; draw(); return; }
      if (t.closest('[data-add]')) { const id = t.closest('[data-add]').dataset.add; d.cart[id] = (d.cart[id] || 0) + 1; FM.save(); draw(); return; }
      const q = t.closest('[data-q]');
      if (q) { const id = q.dataset.q; d.cart[id] = (d.cart[id] || 0) + (+q.dataset.d); if (d.cart[id] <= 0) delete d.cart[id]; FM.save(); draw(); return; }
      if (t.closest('[data-checkout]')) {
        const lines = Object.entries(d.cart).map(([id, qq]) => ({ price: PRODUCTS.find((x) => x.id === +id).p, qty: qq }));
        const r = calc.cart(lines, d.disc);
        d.orders++; d.revenue += r.total;
        Object.entries(d.cart).forEach(([id, qq]) => { d.sold[id] = (d.sold[id] || 0) + qq; });
        d.cart = {}; FM.save(); draw();
        FM.toast('模擬訂單完成！沒有進行任何真實付款', 'ok');
      }
    });
    draw();
  };

  APPS.D = function (el) {
    const d = pst('D', { days: 3, transport: 1200, hotel: 1800, food: 600, budget: 9000, spots: [{ day: 1, name: '老街散步', cost: 0 }, { day: 2, name: '博物館', cost: 300 }, { day: 2, name: '夜市小吃', cost: 400 }, { day: 3, name: '單車環湖', cost: 250 }] });
    el.innerHTML = '<h3>🧳 旅遊行程規劃工具</h3><form class="form-grid" id="fD" onsubmit="return false">' + numField('days', '旅遊天數', d.days, 1, '天') + numField('budget', '總預算', d.budget, 100, '元') + numField('transport', '交通預算', d.transport, 100, '元') + numField('hotel', '每晚住宿', d.hotel, 100, '元') + numField('food', '每日餐飲', d.food, 50, '元') + '</form>' +
      '<div class="card flat mt"><h4>📍 新增景點</h4><div class="row"><input class="input" id="sN" placeholder="景點名稱" maxlength="30" style="flex:2;min-width:120px"><input class="input" id="sD" type="number" min="1" value="1" style="width:90px" aria-label="第幾天"><input class="input" id="sC" type="number" min="0" value="0" style="width:110px" aria-label="費用"><button class="btn btn-primary btn-sm" data-addspot>新增</button></div></div><div id="oD" class="mt"></div>';
    const upd = () => {
      Object.assign(d, FM.readForm(FM.$('#fD', el))); FM.save();
      const r = calc.travel(d, d.spots);
      const out = d.spots.filter((s) => s.day > r.days);
      let plan = '';
      for (let i = 1; i <= r.days; i++) {
        const sp = d.spots.map((s, idx) => Object.assign({ idx }, s)).filter((s) => s.day === i);
        plan += '<div class="detail-sec" style="margin-bottom:8px"><h4>Day ' + i + '</h4>' + (sp.length ? sp.map((s) => '<div class="row between small"><span>📍 ' + esc(s.name) + '</span><span>' + money(num(s.cost)) + ' <button class="star-btn" data-del="' + s.idx + '" aria-label="刪除">✕</button></span></div>').join('') : '<p class="small faint mb0">尚未安排景點</p>') + '</div>';
      }
      FM.$('#oD', el).innerHTML = (out.length ? FM.callout('warn', 'ℹ️', '有 ' + out.length + ' 個景點安排在第 ' + (r.days + 1) + ' 天之後，目前不計入預算。') : '') +
        '<div class="grid g2 mt" style="align-items:start"><div>' + plan + '</div><div><div class="table-wrap"><table class="table"><tbody>' +
        '<tr><th>交通</th><td class="num">' + money(r.transport) + '</td></tr><tr><th>住宿（' + r.nights + ' 晚）</th><td class="num">' + money(r.hotel) + '</td></tr><tr><th>餐飲（' + r.days + ' 天）</th><td class="num">' + money(r.food) + '</td></tr><tr><th>景點</th><td class="num">' + money(r.spotCost) + '</td></tr><tr><th>總花費</th><td class="num"><b>' + money(r.total) + '</b></td></tr><tr><th>每日平均</th><td class="num">' + money(r.perDay) + '</td></tr></tbody></table></div>' +
        '<div class="stat mt ' + (r.remain >= 0 ? 'pos' : 'neg') + '"><div class="k">' + (r.remain >= 0 ? '預算剩餘' : '超出預算') + '</div><div class="v">' + money(Math.abs(r.remain)) + '</div></div></div></div>';
    };
    el.addEventListener('input', (e) => { if (e.target.closest('#fD')) upd(); });
    el.addEventListener('click', (e) => {
      if (e.target.closest('[data-addspot]')) {
        const n = FM.$('#sN', el).value.trim().slice(0, 30);
        if (!n) { FM.toast('請輸入景點名稱', 'warn'); return; }
        d.spots.push({ name: n, day: FM.clamp(Math.round(num(FM.$('#sD', el).value, 1)), 1, 30), cost: Math.max(0, num(FM.$('#sC', el).value)) });
        FM.$('#sN', el).value = ''; upd();
      }
      const del = e.target.closest('[data-del]');
      if (del) { d.spots.splice(+del.dataset.del, 1); upd(); }
    });
    upd();
  };

  const QBANK = [
    { q: '下列哪一個資料「不應該」貼到公開 AI 工具？', o: ['公開新聞', '自己的作文草稿', '同學的身分證字號', '數學題目'], a: 2, ex: '他人的身分證字號屬於敏感個資，不應輸入 AI 工具。' },
    { q: 'AI 回答引用了一篇找不到的研究，最可能是？', o: ['網路太慢', 'AI 幻覺', '研究被刪除了', 'AI 一定是對的'], a: 1, ex: '生成式 AI 可能編造看似真實的內容，稱為「幻覺」。' },
    { q: '測試網站時，哪一種輸入最能找出錯誤？', o: ['只輸入正常數字', '輸入 0、空白、負數等特殊值', '都不要輸入', '只看程式碼'], a: 1, ex: '邊界值與錯誤輸入最容易讓程式出錯。' },
    { q: '把 API Key 寫在前端網頁程式中，會有什麼風險？', o: ['網頁變漂亮', '任何人都可能看到並盜用', '網站變快', '沒有風險'], a: 1, ex: '前端程式碼可被任何人檢視，金鑰會外洩。' },
    { q: 'AI 能取代職業中的「所有」任務嗎？', o: ['可以，全部', '通常先改變部分任務，責任與判斷仍需要人', '完全不能做任何事', 'AI 會承擔法律責任'], a: 1, ex: 'AI 多半先影響重複性任務，專業判斷與責任仍需要人。' }
  ];
  APPS.E = function (el) {
    const d = pst('E', { rec: {} });
    const draw = () => {
      const st = calc.quizStats(d.rec, QBANK.length);
      const reveal = FM.isTeacher() && FM.state.showAnswers;
      el.innerHTML = '<h3>📝 課堂互動測驗：AI 素養小考</h3><div class="grid g3"><div class="stat"><div class="k">已作答</div><div class="v">' + st.answered + ' / ' + st.total + '</div></div><div class="stat pos"><div class="k">答對</div><div class="v">' + st.correct + '</div></div><div class="stat hl"><div class="k">正確率</div><div class="v">' + Math.round(st.accuracy * 100) + '%</div></div></div>' +
        QBANK.map((q, i) => { const r = d.rec[i]; return '<div class="card flat mt"><b>' + (i + 1) + '. ' + esc(q.q) + '</b> ' + (r ? (r.ok ? '<span class="chip chip-green">✓ 正確</span>' : '<span class="chip chip-orange">✗ 錯誤</span>') : '') + '<div class="q-opts" style="grid-template-columns:repeat(auto-fit,minmax(160px,1fr))">' + q.o.map((o, j) => '<button class="q-opt' + (r && j === q.a ? ' correct' : r && j === r.pick ? ' wrong' : !r && reveal && j === q.a ? ' reveal' : '') + '" data-eq="' + i + '" data-ea="' + j + '"' + (r ? ' disabled' : '') + '><span class="k">' + 'ABCD'[j] + '</span>' + esc(o) + '</button>').join('') + '</div>' + (r ? '<p class="small mt mb0">💡 ' + esc(q.ex) + '</p>' : '') + '</div>'; }).join('') +
        (st.answered === st.total ? FM.callout('ok', '🎉', '全部完成！正確率 ' + Math.round(st.accuracy * 100) + '%。') : '') +
        '<div class="row mt"><button class="btn btn-sm" data-ereset>重新作答</button></div>' +
        '<h4 class="mt">📊 各題作答紀錄</h4>' + FM.charts.bars(QBANK.map((q, i) => ({ label: '第' + (i + 1) + '題', value: d.rec[i] ? (d.rec[i].ok ? 1 : 0) : 0, color: d.rec[i] ? (d.rec[i].ok ? '#10B981' : '#F43F5E') : '#64748B' })), { h: 180, fmt: (v) => (v ? '✓' : '') });
    };
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-eq]');
      if (b) { const i = +b.dataset.eq, j = +b.dataset.ea; if (!d.rec[i]) { d.rec[i] = { pick: j, ok: j === QBANK[i].a }; FM.save(); draw(); } return; }
      if (e.target.closest('[data-ereset]')) { d.rec = {}; FM.save(); draw(); }
    });
    draw();
  };

  const MEMBERS = [{ id: 'a', n: '學員 A（虛構）' }, { id: 'b', n: '學員 B（虛構）' }, { id: 'c', n: '學員 C（虛構）' }];
  const EXS = ['慢跑', '重量訓練', '瑜珈', '游泳', '單車'];
  APPS.F = function (el) {
    const d = pst('F', { m: 'a', goals: { a: 150, b: 120, c: 90 }, rec: [{ member: 'a', week: 1, ex: '慢跑', min: 60 }, { member: 'a', week: 2, ex: '重量訓練', min: 80 }, { member: 'a', week: 3, ex: '慢跑', min: 100 }, { member: 'a', week: 4, ex: '瑜珈', min: 90 }, { member: 'b', week: 1, ex: '游泳', min: 45 }, { member: 'b', week: 3, ex: '單車', min: 70 }, { member: 'c', week: 2, ex: '瑜珈', min: 40 }] });
    const draw = () => {
      const goal = d.goals[d.m];
      const r = calc.fitness(d.rec, d.m, goal);
      el.innerHTML = '<h3>🏋️ 健身教練管理工具</h3>' + FM.callout('warn', '⚠️', '所有學員皆為虛構資料；本工具不蒐集真實健康資訊，也不提供醫療診斷。') +
        '<div class="row mt">' + MEMBERS.map((m) => '<button class="chip" data-m="' + m.id + '" aria-pressed="' + (m.id === d.m) + '">' + m.n + '</button>').join('') + '</div>' +
        '<div class="grid g2 mt" style="align-items:start"><div class="card flat"><h4>➕ 新增訓練紀錄</h4><div class="form-grid"><div class="field"><label>運動項目</label><select class="select" id="fEx">' + EXS.map((x) => '<option>' + x + '</option>').join('') + '</select></div><div class="field"><label>第幾週</label><select class="select" id="fWk">' + [1, 2, 3, 4].map((w) => '<option value="' + w + '"' + (w === 4 ? ' selected' : '') + '>第 ' + w + ' 週</option>').join('') + '</select></div><div class="field"><label>運動時間（分鐘）</label><input class="input" id="fMin" type="number" min="1" max="600" value="30"></div><div class="field"><label>每週目標（分鐘）</label><input class="input" id="fGoal" type="number" min="0" max="2000" value="' + goal + '"></div></div><button class="btn btn-primary btn-sm mt" data-addrec>新增紀錄</button></div>' +
        '<div><div class="grid g2"><div class="stat"><div class="k">4 週總訓練</div><div class="v">' + r.total + ' 分</div></div><div class="stat ' + (r.goalRate >= 1 ? 'pos' : 'hl') + '"><div class="k">第 4 週目標達成</div><div class="v">' + Math.round(r.goalRate * 100) + '%</div></div></div>' +
        '<div class="meter green mt"><span style="width:' + Math.min(100, r.goalRate * 100) + '%"></span></div></div></div>' +
        '<h4 class="mt">📈 每週訓練進度</h4>' + FM.charts.bars([1, 2, 3, 4].map((w, i) => ({ label: '第' + w + '週', value: r.byWeek[i], color: r.byWeek[i] >= goal ? '#10B981' : '#22D3EE' })), { h: 200, fmt: (v) => Math.round(v) + '分' }) +
        '<h4>📋 訓練紀錄</h4><div class="table-wrap"><table class="table"><thead><tr><th>週</th><th>項目</th><th class="num">分鐘</th><th></th></tr></thead><tbody>' +
        d.rec.map((x, i) => Object.assign({ i }, x)).filter((x) => x.member === d.m).sort((a, b) => a.week - b.week).map((x) => '<tr><td>第 ' + x.week + ' 週</td><td>' + esc(x.ex) + '</td><td class="num">' + x.min + '</td><td><button class="star-btn" data-delrec="' + x.i + '" aria-label="刪除">✕</button></td></tr>').join('') + '</tbody></table></div>';
    };
    el.addEventListener('click', (e) => {
      const m = e.target.closest('[data-m]'); if (m) { d.m = m.dataset.m; FM.save(); draw(); return; }
      if (e.target.closest('[data-addrec]')) {
        const min = Math.round(num(FM.$('#fMin', el).value, 0));
        if (min <= 0 || min > 600) { FM.toast('請輸入 1–600 分鐘', 'warn'); return; }
        const ex = FM.$('#fEx', el).value;
        d.rec.push({ member: d.m, week: FM.clamp(+FM.$('#fWk', el).value, 1, 4), ex: EXS.indexOf(ex) >= 0 ? ex : '慢跑', min });
        d.goals[d.m] = Math.max(0, Math.round(num(FM.$('#fGoal', el).value, d.goals[d.m])));
        FM.save(); draw(); return;
      }
      const del = e.target.closest('[data-delrec]'); if (del) { d.rec.splice(+del.dataset.delrec, 1); FM.save(); draw(); }
    });
    el.addEventListener('change', (e) => { if (e.target.id === 'fGoal') { d.goals[d.m] = Math.max(0, Math.round(num(e.target.value, 0))); FM.save(); draw(); } });
    draw();
  };

  const THEMES = { violet: ['#6D28D9', '#EDE9FE', '#1E1B4B'], ocean: ['#0369A1', '#E0F2FE', '#0C4A6E'], forest: ['#15803D', '#DCFCE7', '#14532D'], sunset: ['#C2410C', '#FFEDD5', '#7C2D12'] };
  APPS.G = function (el) {
    const d = pst('G', { name: '小宇（暱稱）', title: '未來的 UI/UX 設計師', intro: '我喜歡觀察人們怎麼使用 App，想設計讓每個人都覺得好用的產品。', skills: '使用者訪談、介面設計、Vibe Coding 原型、簡報表達', works: '校慶報名網站原型\n社團海報系列\n班級作業追蹤器', goal: '2035 年成為能結合心理學與 AI 的體驗設計師', theme: 'violet', layout: 'card' });
    el.innerHTML = '<h3>🌟 個人品牌作品集產生器</h3><div class="grid g2" style="align-items:start"><form class="stack" id="fG" onsubmit="return false">' +
      [['name', '暱稱（請勿填真實姓名）', 'input'], ['title', '職稱／目標身分', 'input'], ['intro', '自我介紹', 'textarea'], ['skills', '專業技能（用「、」分隔）', 'input'], ['works', '作品（每行一項）', 'textarea'], ['goal', '職涯目標', 'input']].map(([k, l, t]) => '<div class="field"><label>' + l + '</label>' + (t === 'textarea' ? '<textarea class="textarea" name="' + k + '" maxlength="300" style="min-height:70px">' + esc(d[k]) + '</textarea>' : '<input class="input" name="' + k + '" maxlength="60" value="' + esc(d[k]) + '">') + '</div>').join('') +
      '<div class="row"><div class="field" style="flex:1"><label>配色</label><select class="select" name="theme">' + Object.keys(THEMES).map((k) => '<option value="' + k + '"' + (k === d.theme ? ' selected' : '') + '>' + { violet: '紫羅蘭', ocean: '海洋藍', forest: '森林綠', sunset: '夕陽橘' }[k] + '</option>').join('') + '</select></div>' +
      '<div class="field" style="flex:1"><label>版面配置</label><select class="select" name="layout">' + [['card', '卡片'], ['single', '單欄'], ['side', '側欄']].map(([k, n]) => '<option value="' + k + '"' + (k === d.layout ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></div></div></form>' +
      '<div><div class="small muted" style="margin-bottom:6px">👀 即時預覽</div><div id="gPrev" class="portfolio-preview"></div></div></div>';
    const upd = () => {
      Object.assign(d, FM.readForm(FM.$('#fG', el), 300));
      if (!THEMES[d.theme]) d.theme = 'violet';
      FM.save();
      const [c, bg, dark] = THEMES[d.theme];
      const works = String(d.works).split('\n').map((x) => x.trim()).filter(Boolean);
      const skills = FM.split(d.skills);
      const head = '<div style="background:' + c + ';color:#fff;padding:22px"><div style="font-size:1.5rem;font-weight:900">' + esc(d.name || '你的暱稱') + '</div><div style="opacity:.9">' + esc(d.title) + '</div></div>';
      const about = '<div><h4 style="color:' + c + ';margin:0 0 4px">關於我</h4><p style="margin:0">' + esc(d.intro) + '</p></div>';
      const sk = '<div><h4 style="color:' + c + ';margin:0 0 4px">專業技能</h4>' + skills.map((s) => '<span style="display:inline-block;margin:2px;padding:2px 10px;border-radius:99px;background:#fff;border:1px solid ' + c + ';color:' + dark + ';font-size:.8rem">' + esc(s) + '</span>').join('') + '</div>';
      const wk = '<div><h4 style="color:' + c + ';margin:0 0 4px">作品展示</h4><div style="display:grid;grid-template-columns:' + (d.layout === 'card' ? 'repeat(auto-fill,minmax(120px,1fr))' : '1fr') + ';gap:8px">' + works.map((w) => '<div style="background:#fff;border-radius:10px;padding:10px;border-left:4px solid ' + c + ';font-size:.85rem">🗂️ ' + esc(w) + '</div>').join('') + '</div></div>';
      const goal = '<div><h4 style="color:' + c + ';margin:0 0 4px">職涯目標 <span style="font-size:.7rem;border:1px dashed #B45309;color:#B45309;border-radius:99px;padding:0 6px">目標</span></h4><p style="margin:0">' + esc(d.goal) + '</p></div>';
      const box = FM.$('#gPrev', el);
      box.style.background = bg; box.style.color = '#0F172A';
      box.innerHTML = d.layout === 'side'
        ? head + '<div style="display:grid;grid-template-columns:minmax(0,150px) minmax(0,1fr);gap:14px;padding:16px"><div style="display:grid;gap:12px;align-content:start">' + sk + goal + '</div><div style="display:grid;gap:12px;align-content:start">' + about + wk + '</div></div>'
        : head + '<div style="display:grid;gap:14px;padding:16px">' + about + sk + wk + goal + '</div>';
    };
    el.addEventListener('input', upd); el.addEventListener('change', upd); upd();
  };

  const MENU = [
    { id: 1, n: '照燒雞腿飯', c: '主餐', p: 150, i: '🍗' }, { id: 2, n: '番茄海鮮麵', c: '主餐', p: 180, i: '🍝' }, { id: 3, n: '蔬食咖哩', c: '主餐', p: 140, i: '🍛' },
    { id: 4, n: '冬瓜檸檬', c: '飲料', p: 50, i: '🍋' }, { id: 5, n: '鮮奶茶', c: '飲料', p: 60, i: '🧋' }, { id: 6, n: '黑咖啡', c: '飲料', p: 55, i: '☕' },
    { id: 7, n: '焦糖布丁', c: '甜點', p: 70, i: '🍮' }, { id: 8, n: '抹茶蛋糕', c: '甜點', p: 90, i: '🍰' }
  ];
  APPS.H = function (el) {
    const d = pst('H', { cart: {}, orders: [], cat: '主餐' });
    const draw = () => {
      const lines = Object.entries(d.cart).map(([id, q]) => { const m = MENU.find((x) => x.id === +id); return { m, qty: q, price: m.p }; });
      const r = calc.cart(lines, 'none', { shipFee: 0, shipThreshold: 0, serviceRate: 0.1 });
      const revenue = d.orders.reduce((a, o) => a + o.total, 0);
      const cnt = {}; d.orders.forEach((o) => Object.entries(o.items).forEach(([id, q]) => { cnt[id] = (cnt[id] || 0) + q; }));
      const top = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0];
      el.innerHTML = '<h3>🍱 餐廳智慧點餐系統（虛構菜單）</h3><div class="row">' + ['主餐', '飲料', '甜點'].map((c) => '<button class="chip" data-hc="' + c + '" aria-pressed="' + (c === d.cat) + '">' + c + '</button>').join('') + '</div>' +
        '<div class="grid g2 mt" style="align-items:start"><div class="grid auto-fill-sm">' + MENU.filter((m) => m.c === d.cat).map((m) => '<button class="tile" data-hadd="' + m.id + '" style="padding:12px"><div class="ti">' + m.i + '</div><h4 class="small">' + esc(m.n) + '</h4><p>' + money(m.p) + '</p></button>').join('') + '</div>' +
        '<div class="card flat"><h4>🧾 訂單摘要</h4>' + (lines.length ? lines.map((l) => '<div class="row between small" style="margin:6px 0"><span>' + l.m.i + ' ' + esc(l.m.n) + ' ' + money(l.m.p) + '</span><span class="qty"><button data-hq="' + l.m.id + '" data-d="-1" aria-label="減少">−</button><span>' + l.qty + '</span><button data-hq="' + l.m.id + '" data-d="1" aria-label="增加">＋</button></span></div>').join('') : '<p class="small muted">尚未點餐</p>') +
        '<div class="small mt">小計 ' + money(r.subtotal) + '｜服務費 10% ' + money(r.service) + '</div><div style="font-size:1.4rem;font-weight:900">總計 ' + money(r.total) + '</div>' +
        '<button class="btn btn-success btn-block mt" data-hsend' + (lines.length ? '' : ' disabled') + '>送出訂單</button></div></div>' +
        '<h4 class="mt">📊 今日模擬營業額</h4><div class="grid g3"><div class="stat"><div class="k">訂單數</div><div class="v">' + d.orders.length + '</div></div><div class="stat hl"><div class="k">營業額</div><div class="v">' + money(revenue) + '</div></div><div class="stat"><div class="k">最熱賣</div><div class="v" style="font-size:1rem">' + (top ? esc(MENU.find((m) => m.id === +top[0]).n) + ' × ' + top[1] : '—') + '</div></div></div>' +
        (d.orders.length ? '<button class="btn btn-sm mt" data-hclear>清除今日訂單</button>' : '');
    };
    el.addEventListener('click', (e) => {
      const t = e.target;
      const c = t.closest('[data-hc]'); if (c) { d.cat = c.dataset.hc; FM.save(); draw(); return; }
      const a = t.closest('[data-hadd]'); if (a) { const id = a.dataset.hadd; d.cart[id] = (d.cart[id] || 0) + 1; FM.save(); draw(); return; }
      const q = t.closest('[data-hq]'); if (q) { const id = q.dataset.hq; d.cart[id] = (d.cart[id] || 0) + (+q.dataset.d); if (d.cart[id] <= 0) delete d.cart[id]; FM.save(); draw(); return; }
      if (t.closest('[data-hsend]')) {
        const lines = Object.entries(d.cart).map(([id, qq]) => ({ price: MENU.find((x) => x.id === +id).p, qty: qq }));
        if (!lines.length) return;
        const r = calc.cart(lines, 'none', { shipFee: 0, shipThreshold: 0, serviceRate: 0.1 });
        d.orders.push({ items: Object.assign({}, d.cart), total: r.total });
        d.cart = {}; FM.save(); draw(); FM.toast('訂單已送出（模擬）', 'ok'); return;
      }
      if (t.closest('[data-hclear]')) { d.orders = []; FM.save(); draw(); }
    });
    draw();
  };

  FM.Projects = { render, meta: P, setCurrent(k) { if (P[k]) cur = k; } };
})();
