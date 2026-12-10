/* =========================================================
   teacher-mode.js — 教師展示模式
   注意：這只是「教學介面切換」，不是具有權限驗證的管理後台。
   ========================================================= */
(function () {
  'use strict';
  const FM = (window.FM = window.FM || {});
  const esc = FM.esc;

  /* ---------- 兩節課教學流程 ---------- */
  FM.LESSONS = [
    { title: '第一節：AI 時代的未來職涯（50 分鐘）', steps: [
      { t: '0–5', min: 5, route: 'home', name: '課程開場', task: '提問：「如果你可以不用先學會寫程式，就做出一個網站，你想創造什麼？」「未來企業為什麼需要聘用你，而不是只使用 AI？」' },
      { t: '5–15', min: 10, route: 'm1', name: 'AI 與未來職場', task: '展示科技發展時間軸、AI 產業應用、傳統工作與 AI 協作比較。' },
      { t: '15–25', min: 10, route: 'm2', name: '探索自我', task: '學生完成職涯探索問卷，查看興趣雷達圖與職業推薦。' },
      { t: '25–35', min: 10, route: 'm3', name: '未來職業圖鑑', task: '選擇幾種學生感興趣的職業，分析工作內容、相關科系與 AI 應用。' },
      { t: '35–45', min: 10, route: 'm6', name: 'AI 職業挑戰與人生模擬', task: '展示任務自動化情境（Mission 06），再用示範角色 A／B 進行人生模擬（Mission 05）。' },
      { t: '45–50', min: 5, route: 'm10', name: '第一節課反思', task: '學生思考：自己未來應該培養哪些能力？先填寫反思問題 1–3。' }] },
    { title: '第二節：Vibe Coding 與 AI 創造力（50 分鐘）', steps: [
      { t: '0–10', min: 10, route: 'm7/learn', name: '介紹 Vibe Coding', task: '說明流程圖、進行「找出 AI 錯誤」小挑戰、播放模擬開發介面。' },
      { t: '10–20', min: 10, route: 'm7/projects', name: '教師現場示範', task: '使用咖啡廳創業模擬器示範；邀請學生提出修改需求，教師把需求輸入 Claude，展示真正的 AI 輔助開發。' },
      { t: '20–35', min: 15, route: 'm7/builder', name: '學生專案實作', task: '個人或分組：選職業 → 找問題 → Prompt Builder → 複製到 AI 工具 → 生成原型 → 測試一項功能 → 提出一項修改需求。' },
      { t: '35–45', min: 10, route: 'assess', name: '學生作品展示', task: '分享：職業、問題、使用的 AI 工具、完成的作品、發現的問題、可以改善的地方。' },
      { t: '45–50', min: 5, route: 'm9', name: '未來行動計畫', task: '完成 2035 未來履歷或 Mission 10 的簡短行動計畫。' }] }
  ];

  /* ---------- 各章節教學備註 ---------- */
  const NOTES = {
    home: { time: '5 分鐘', key: '引起動機：想像 2035 年的自己。', talk: '「十年後你 25 到 28 歲，AI 可能像今天的手機一樣普遍。今天我們不是要學會所有 AI 工具，而是思考：你想成為什麼樣的人，以及 AI 能怎麼幫你。」', q: ['如果不用先學會寫程式就能做網站，你想創造什麼？', '未來企業為什麼需要聘用你，而不是只使用 AI？'], act: '請 2–3 位學生分享答案，寫在白板上，課程最後再回顧。' },
    m1: { time: '10 分鐘', key: 'AI 改變的是「任務」；專業 × AI × 人類能力缺一不可。', talk: '「每一次科技革命都讓某些工作消失，也創造新的工作。重點不是 AI 會不會來，而是我們怎麼和它合作。」', q: ['你覺得哪個產業最不會受 AI 影響？為什麼？', '為什麼 AI 不能為醫療或法律決策負責？'], act: '讓學生選出自己最有興趣的產業卡片，比較「傳統 vs AI」。用滑桿示範「相乘」模型。' },
    m2: { time: '10 分鐘', key: '興趣探索是起點，不是限制；本問卷不是正式心理測驗。', talk: '「每個人都是六種類型的組合，結果只是提供探索方向，不代表你只能做某些工作。」', q: ['結果有讓你驚訝的地方嗎？', '推薦職業中，哪一個你以前從沒想過？'], act: '學生個人作答，完成後與鄰座分享最高的兩個向度。' },
    m3: { time: '10 分鐘', key: '每個職業都有 AI 能協助與人類必須負責的部分。', talk: '「看看『人類仍需負責』這一欄，那就是 AI 時代你的核心價值。」', q: ['兩個看似不相關的職業，有沒有共同需要的能力？', '讀一則職場情境：你會怎麼做？'], act: '使用比較功能並排 2–3 種職業；最後朗讀一則職場問題情境並討論。' },
    m4: { time: '延伸活動', key: '技能缺口是學習地圖，不是能力評價。', talk: '「先從先備技能少的開始，一步一步點亮技能樹。」', q: ['你已經具備哪些能力？有什麼證據？', '你想在一年內點亮哪一項技能？'], act: '學生標記至少 5 項已具備的技能，並寫下最想學的一項。' },
    m5: { time: '5 分鐘', key: '持續學習提高選擇權，但不保證成功；收入不等於人生成功。', talk: '「A 和 B 遇到的事件一模一樣，差別在於每次的選擇。」', q: ['如果你是 A，哪一個選擇最值得改變？', 'B 付出了什麼代價？'], act: '展示示範角色比較，換一個種子再比較一次。' },
    m6: { time: '5 分鐘', key: '「AI 可能先改變職業中的某些任務，而不是直接消滅整個職業。」', talk: '「把 AI 成熟度拉到最高，專業簽證責任還是在人類這邊。再把你的 AI 能力拉高，你的角色就從被取代者變成監督者。」', q: ['你的理想職業中，哪些任務最可能被自動化？', '你可以怎麼提升自己在這個職業的價值？'], act: '示範會計師，再讓學生選自己的職業調整滑桿。' },
    m7: { time: '35 分鐘（第二節）', key: '不會寫程式也能做出原型，但要會描述需求、測試與判斷。', talk: '「AI 寫程式很快，但它不知道你真正要什麼——這要靠你說清楚，再靠你檢查。」', q: ['低品質與高品質 Prompt 差在哪裡？', '如果 AI 的程式算錯了，你怎麼發現？'], act: '教師示範咖啡廳模擬器 → 學生用 Prompt Builder 產生 Prompt → 貼到 AI 工具 → 測試與修改。' },
    m8: { time: '延伸活動', key: 'AI 能放大效率，但創業者要負責判斷與執行。', talk: '「一人公司不是一個人什麼都不做，而是一個人帶領一群 AI 工具，對所有結果負責。」', q: ['哪一個 AI 團隊成員的工作最需要人類審核？', '面對挑戰時，你的判斷依據是什麼？'], act: '分組完成創業企劃，並討論 2 個創業挑戰。' },
    m9: { time: '5 分鐘', key: '未來履歷寫的是「目標」，不是假裝已經擁有。', talk: '「把目標寫具體，就能看見從現在到 2035 年的路。」', q: ['你的 2035 年職涯定位是什麼？', '為了這個目標，高中可以先做哪一件事？'], act: '學生使用暱稱完成未來履歷，可列印或另存 PDF。' },
    m10: { time: '5 分鐘', key: '生涯規劃是持續探索與修正的過程。', talk: '「今天的答案不是最終答案。每一次新經驗，都可以讓你重新調整方向。」', q: ['今天我發現了什麼？', '我接下來一個月可以採取什麼行動？'], act: '完成至少 3 題反思，產生職涯探索報告。' },
    assess: { time: '15 分鐘（作品展示）', key: '評分重點在問題解決與 AI 協作，不在程式碼複雜度。', talk: '「請分享你想解決的問題，以及你和 AI 合作時發現了什麼。」', q: ['你的作品解決了誰的什麼問題？', 'AI 哪裡做得好、哪裡出錯？'], act: '邀請 3–4 組分享，教師使用評分規準試算分數。' },
    routes: { time: '—', key: '課程路線與操作手冊。', talk: '依班級狀況選擇「100 分鐘精華路線」或「完整自由探索路線」。', q: [], act: '課前建議先按「一鍵載入示範資料」確認投影效果。' },
    refs: { time: '—', key: '資料來源與 AI 使用說明。', talk: '提醒學生：本網站所有數值都有標示是模擬、規則式或真實資料。', q: ['為什麼網站要標示資料來源與模擬性質？'], act: '可作為資訊素養延伸討論。' },
    badges: { time: '—', key: '學習成果總覽。', talk: 'XP 只用於鼓勵完成學習任務，不做排名。', q: [], act: '' }
  };

  let timer = { left: 300, total: 300, running: false, id: null };
  let minimized = false;

  function routeKey() { return (location.hash.replace(/^#\/?/, '') || 'home').split('/')[0]; }
  function fullHash() { return location.hash.replace(/^#\/?/, '') || 'home'; }

  function fmtTime(s) { const a = Math.abs(s); return (s < 0 ? '-' : '') + String(Math.floor(a / 60)).padStart(2, '0') + ':' + String(a % 60).padStart(2, '0'); }

  FM.renderTeacherPanel = function () {
    const panel = document.getElementById('teacherPanel');
    if (!panel) return;
    if (!FM.isTeacher() || FM.state.panelHidden) { panel.hidden = true; return; }
    panel.hidden = false;
    panel.classList.toggle('min', minimized);
    const key = routeKey();
    const n = NOTES[key] || NOTES.home;
    const cur = fullHash();
    const routes = [['home', '首頁']].concat(FM.MISSIONS.map((m) => [m.id, 'Mission ' + m.num + '｜' + m.zh]), [['assess', '課堂任務與評量'], ['routes', '課程路線與手冊'], ['refs', '參考資料'], ['badges', '學習成果']]);
    panel.innerHTML = '<div class="tp-head"><span aria-hidden="true">🎓</span><b>教師控制面板</b><button data-tp="min" aria-label="' + (minimized ? '展開' : '收合') + '面板" title="收合／展開">' + (minimized ? '▢' : '—') + '</button><button data-tp="hide" aria-label="隱藏面板" title="隱藏面板（可從右上角再開啟）">✕</button></div>' +
      '<div class="tp-body">' +
      '<div class="tp-sec"><h4>⏱ 課堂倒數計時器</h4><div class="timer" id="tpTimer" aria-live="off">' + fmtTime(timer.left) + '</div>' +
      '<div class="row" style="justify-content:center">' + [3, 5, 10, 15].map((m) => '<button class="btn btn-sm" data-tm="' + m + '">' + m + ' 分</button>').join('') + '</div>' +
      '<div class="row mt" style="justify-content:center"><button class="btn btn-sm btn-primary" data-tp="toggle">' + (timer.running ? '⏸ 暫停' : '▶ 開始') + '</button><button class="btn btn-sm" data-tp="treset">⟲ 重設</button></div></div>' +
      '<div class="tp-sec"><h4>📌 本章教學重點｜建議 ' + esc(n.time) + '</h4><p style="margin-bottom:6px"><b>' + esc(n.key) + '</b></p><p class="small muted">💬 建議講解：' + esc(n.talk) + '</p>' +
      (n.q.length ? '<p class="small" style="margin-bottom:2px"><b>❓ 課堂提問</b></p>' + FM.ul(n.q, 'dots small') : '') +
      (n.act ? '<p class="small mt"><b>🧩 互動活動：</b>' + esc(n.act) + '</p>' : '') + '</div>' +
      '<div class="tp-sec"><h4>🧭 跳轉章節</h4><select class="select" id="tpJump" aria-label="跳轉至任意章節">' + routes.map(([r, t]) => '<option value="' + r + '"' + (r === key ? ' selected' : '') + '>' + esc(t) + '</option>').join('') + '</select>' +
      '<div class="row mt"><button class="btn btn-sm" data-tp="prev">← 上一頁</button><button class="btn btn-sm" data-tp="next">下一頁 →</button></div></div>' +
      '<div class="tp-sec"><h4>🛠 展示工具</h4><div class="row">' +
      '<button class="btn btn-sm" data-tp="fontdown" aria-label="縮小字體">A−</button><button class="btn btn-sm" data-tp="fontup" aria-label="放大字體">A＋</button><span class="small muted">字體 ' + Math.round((FM.state.fontScale || 1) * 100) + '%</span>' +
      '<button class="btn btn-sm" data-tp="full">⛶ 全螢幕</button></div><div class="row mt">' +
      '<button class="btn btn-sm btn-success" data-tp="demo">📥 一鍵載入示範資料</button><button class="btn btn-sm btn-warn" data-tp="resetsim">⟲ 一鍵重設模擬器</button></div>' +
      '<label class="check mt"><input type="checkbox" data-tp="answers"' + (FM.state.showAnswers ? ' checked' : '') + '> 顯示測驗答案（教師模式）</label>' +
      '<label class="check mt"><input type="checkbox" data-tp="motion"' + (FM.state.reduceMotion ? ' checked' : '') + '> 減少動畫效果</label></div>' +
      FM.LESSONS.map((L) => '<div class="tp-sec"><h4>📚 ' + esc(L.title) + '</h4>' + L.steps.map((s) => '<button class="lesson-step' + (cur === s.route || (cur.split('/')[0] === s.route.split('/')[0] && s.route.indexOf('/') < 0) ? ' current' : '') + '" data-lesson="' + esc(s.route) + '" data-min="' + s.min + '" title="' + esc(s.task) + '"><span class="lt">' + s.t + ' 分</span><span><b>' + esc(s.name) + '</b><br><span class="small muted">' + esc(s.task) + '</span></span></button>').join('') + '</div>').join('') +
      '<p class="small faint">教師模式只是教學介面切換，不是具有權限驗證的管理後台。</p></div>';
  };

  function tick() {
    timer.left -= 1;
    const el = document.getElementById('tpTimer');
    if (el) {
      el.textContent = fmtTime(timer.left);
      el.classList.toggle('warn', timer.left <= 60 && timer.left > 0);
      el.classList.toggle('over', timer.left <= 0);
    }
    if (timer.left === 0) FM.toast('⏰ 時間到！', 'warn', 4000);
  }
  function setTimer(min) { timer.total = timer.left = min * 60; }
  function toggleTimer() {
    if (timer.running) { clearInterval(timer.id); timer.running = false; }
    else { timer.id = setInterval(tick, 1000); timer.running = true; }
  }

  /** 一鍵載入示範資料（不給予 XP，避免與學生學習紀錄混淆） */
  FM.loadDemo = function () {
    Object.values(FM.modules).forEach((m) => { if (m.demo) { try { m.demo(); } catch (e) { console.error(e); } } });
    FM.save();
    FM.toast('已載入示範資料（咖啡廳經營者情境）', 'ok');
    FM.rerender();
  };
  FM.resetSims = function () {
    Object.values(FM.modules).forEach((m) => { if (m.resetSim) { try { m.resetSim(); } catch (e) { console.error(e); } } });
    FM.state.projects = {};
    FM.save();
    FM.toast('已重設所有模擬器與迷你專案', 'ok');
    FM.rerender();
  };

  if (typeof document !== 'undefined') {
    document.addEventListener('click', (e) => {
      const panel = document.getElementById('teacherPanel');
      if (!panel || !panel.contains(e.target)) return;
      const t = e.target;
      const tm = t.closest('[data-tm]');
      if (tm) { setTimer(+tm.dataset.tm); FM.renderTeacherPanel(); return; }
      const ls = t.closest('[data-lesson]');
      if (ls) { setTimer(+ls.dataset.min); location.hash = '#/' + ls.dataset.lesson; return; }
      const b = t.closest('button[data-tp]');
      if (!b) return;
      switch (b.dataset.tp) {
        case 'min': minimized = !minimized; break;
        case 'hide': FM.state.panelHidden = true; FM.save(); break;
        case 'toggle': toggleTimer(); break;
        case 'treset': clearInterval(timer.id); timer.running = false; timer.left = timer.total; break;
        case 'prev': FM.step(-1); return;
        case 'next': FM.step(1); return;
        case 'fontup': FM.setFont((FM.state.fontScale || 1) + 0.1); break;
        case 'fontdown': FM.setFont((FM.state.fontScale || 1) - 0.1); break;
        case 'full': FM.toggleFull(); return;
        case 'demo': FM.loadDemo(); break;
        case 'resetsim': FM.resetSims(); break;
      }
      FM.renderTeacherPanel();
    });
    document.addEventListener('change', (e) => {
      const panel = document.getElementById('teacherPanel');
      if (!panel || !panel.contains(e.target)) return;
      if (e.target.id === 'tpJump') { location.hash = '#/' + e.target.value; return; }
      const c = e.target.closest('[data-tp]');
      if (!c) return;
      if (c.dataset.tp === 'answers') { FM.state.showAnswers = c.checked; FM.save(); FM.rerender(); }
      if (c.dataset.tp === 'motion') { FM.state.reduceMotion = c.checked; document.body.classList.toggle('reduce-motion', c.checked); FM.save(); }
    });
  }

  FM.TEACHER_NOTES = NOTES;
})();
