/* =========================================================
   app.js — 主程式：版面、路由、首頁、資源頁、HUD、鍵盤操作
   ========================================================= */
(function () {
  'use strict';
  const FM = (window.FM = window.FM || {});
  const esc = FM.esc;

  const ORDER = ['home'].concat(FM.MISSIONS.map((m) => m.id), ['assess', 'routes', 'refs', 'badges']);
  const EXTRA = {
    assess: { icon: '🏆', title: '課堂任務與評量' },
    routes: { icon: '🗺️', title: '課程路線與操作手冊' },
    refs: { icon: '📑', title: '參考資料與 AI 使用說明' },
    badges: { icon: '🏅', title: '成就與學習成果' }
  };
  let current = 'home';

  /* ---------------- 路由 ---------------- */
  function parseHash() {
    const parts = (location.hash.replace(/^#\/?/, '') || 'home').split('/').filter(Boolean);
    const route = ORDER.indexOf(parts[0]) >= 0 ? parts[0] : 'home';
    return { route, params: parts.slice(1).map((p) => decodeURIComponent(p).slice(0, 40)) };
  }
  function titleOf(r) {
    if (r === 'home') return '首頁';
    const m = FM.mission(r);
    if (m) return 'Mission ' + m.num + '｜' + m.zh;
    return EXTRA[r] ? EXTRA[r].title : r;
  }

  FM.rerender = function () { renderRoute(false); };
  FM.step = function (d) {
    const i = ORDER.indexOf(current);
    const n = ORDER[FM.clamp(i + d, 0, ORDER.length - 1)];
    if (n !== current) location.hash = '#/' + n;
  };

  function renderRoute(scroll = true) {
    const { route, params } = parseHash();
    const changed = route !== current;
    current = route;
    const view = document.getElementById('view');
    view.innerHTML = '';
    const page = document.createElement('div');
    view.appendChild(page);
    try {
      if (route === 'home') renderHome(page);
      else if (route === 'routes') renderRoutes(page);
      else if (route === 'refs') renderRefs(page);
      else if (route === 'badges') renderBadges(page);
      else if (FM.modules[route]) FM.modules[route].render(page, params);
    } catch (err) {
      console.error(err);
      page.innerHTML = FM.callout('bad', '⚠️', '<p><b>這個頁面發生錯誤。</b>請重新整理頁面；若仍無法使用，可到「成就與學習成果」頁清除學習資料。</p>');
    }
    if (FM.mission(route)) FM.markVisited(route);
    if (scroll && changed) {
      view.classList.remove('enter'); void view.offsetWidth; view.classList.add('enter');
      window.scrollTo(0, 0);
      document.getElementById('main').focus({ preventScroll: true });
    }
    document.title = titleOf(route) + '｜Future Me 2035';
    updateChrome();
    closeDrawer();
  }

  /* ---------------- 導覽與 HUD ---------------- */
  function buildNav() {
    const nav = document.getElementById('nav');
    const link = (r, icon, label, num) => '<a href="#/' + r + '" data-route="' + r + '" title="' + esc(label) + '"><span class="nav-icon" aria-hidden="true">' + icon + '</span>' + (num ? '<span class="nav-num">' + num + '</span>' : '') + '<span class="nav-label">' + esc(label) + '</span><span class="nav-check" data-check="' + r + '"></span></a>';
    nav.innerHTML = '<div class="nav-group">課程</div>' + link('home', '🏠', '首頁 Dashboard') +
      '<div class="nav-group">十個學習任務</div>' + FM.MISSIONS.map((m) => link(m.id, m.icon, m.zh, m.num)).join('') +
      '<div class="nav-group">課堂與資源</div>' + Object.entries(EXTRA).map(([r, x]) => link(r, x.icon, x.title)).join('');
  }
  function updateChrome() {
    const s = FM.state;
    FM.$$('#nav a').forEach((a) => {
      const on = a.dataset.route === current;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    FM.$$('[data-check]').forEach((el) => { el.textContent = s.done[el.dataset.check] ? '✓' : ''; });
    const done = FM.MISSIONS.filter((m) => s.done[m.id]).length;
    document.getElementById('progText').textContent = done + ' / 10';
    document.getElementById('progBar').style.width = done * 10 + '%';
    document.getElementById('progRole').setAttribute('aria-valuenow', done);
    const lv = FM.levelInfo();
    document.getElementById('hudLevel').textContent = 'Lv.' + lv.lv;
    document.getElementById('hudLevel').title = '學習等級：' + lv.title;
    document.getElementById('hudXp').textContent = s.xp;
    document.getElementById('hudBadges').textContent = Object.keys(s.badges).length;
    document.getElementById('modeLabel').textContent = FM.isTeacher() ? '教師模式' : '學生模式';
    document.body.classList.toggle('teacher', FM.isTeacher());
    const i = ORDER.indexOf(current);
    const prev = document.getElementById('btnPrev'), next = document.getElementById('btnNext');
    prev.disabled = i <= 0; next.disabled = i >= ORDER.length - 1;
    prev.textContent = '← ' + (i > 0 ? (FM.mission(ORDER[i - 1]) ? '上一章' : '上一頁') : '上一章');
    next.textContent = (i < ORDER.length - 1 ? (FM.mission(ORDER[i + 1]) ? '下一章' : '下一頁') : '下一章') + ' →';
    document.getElementById('pagerInfo').textContent = titleOf(current) + (i < ORDER.length - 1 ? '　→　' + titleOf(ORDER[i + 1]) : '');
    applyFont();
    if (FM.renderTeacherPanel) FM.renderTeacherPanel();
  }

  /* ---------------- 偏好設定 ---------------- */
  function applyTheme() { document.documentElement.setAttribute('data-theme', FM.state.theme === 'light' ? 'light' : 'dark'); }
  function applyFont() {
    const scale = FM.clamp(FM.state.fontScale || 1, 0.8, 1.6) * (FM.isTeacher() ? 1.12 : 1);
    document.documentElement.style.setProperty('--font-scale', scale.toFixed(2));
  }
  FM.setFont = function (v) { FM.state.fontScale = Math.round(FM.clamp(v, 0.8, 1.6) * 10) / 10; FM.save(); applyFont(); };
  FM.toggleFull = function () {
    const d = document;
    if (!d.fullscreenElement) { (d.documentElement.requestFullscreen ? d.documentElement.requestFullscreen() : Promise.reject()).catch(() => FM.toast('此瀏覽器不支援全螢幕，請按 F11', 'warn')); }
    else if (d.exitFullscreen) d.exitFullscreen();
  };
  /** 切換模式：進入教師模式需輸入密碼；切回學生模式不需要 */
  function setMode(mode) {
    if (mode === 'teacher' && !FM.isTeacher()) { askTeacherPassword(); return; }
    applyMode(mode);
  }
  function askTeacherPassword() {
    FM.modal('🔒 進入教師模式', '<p class="small muted" style="margin-top:0">請輸入教師密碼。學生請繼續使用學生模式。</p>' +
      '<form id="tpwForm" autocomplete="off"><div class="field"><label for="tpwInput">教師密碼</label>' +
      '<input class="input" id="tpwInput" type="password" name="pw" inputmode="numeric" autocomplete="off" required maxlength="64" aria-describedby="tpwMsg"></div>' +
      '<p id="tpwMsg" class="small" role="alert" style="min-height:1.4em;margin:6px 0 10px"></p>' +
      '<div class="row"><button class="btn btn-primary" type="submit">確認</button><button class="btn btn-ghost" type="button" data-close>取消</button></div></form>', {
      onOpen(m) {
        const form = m.querySelector('#tpwForm'), input = form.querySelector('input'), msg = m.querySelector('#tpwMsg'), btn = form.querySelector('[type=submit]');
        input.focus();
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          btn.disabled = true; msg.textContent = '驗證中…'; msg.style.color = '';
          setTimeout(() => {   // 讓「驗證中」先顯示，再進行雜湊計算
            const r = FM.teacherAuth.check(input.value);
            btn.disabled = false;
            if (r.ok) { FM.closeModal(); applyMode('teacher'); return; }
            input.value = ''; input.focus();
            msg.style.color = 'var(--red)';
            msg.textContent = r.locked ? '錯誤次數過多，請 ' + r.wait + ' 秒後再試。' : '密碼錯誤，還可以再試 ' + r.left + ' 次。';
          }, 30);
        });
      }
    });
  }
  function applyMode(mode) {
    FM.state.mode = mode === 'teacher' ? 'teacher' : 'student';
    if (mode !== 'teacher') FM.state.showAnswers = false;
    if (mode === 'teacher') FM.state.panelHidden = false;
    FM.save();
    FM.toast(mode === 'teacher' ? '已切換為教師展示模式' : '已切換為學生探索模式', 'ok');
    FM.rerender();
  }
  function openDrawer() { document.getElementById('app').classList.add('nav-open'); document.getElementById('scrim').hidden = false; document.getElementById('btnMenu').setAttribute('aria-expanded', 'true'); }
  function closeDrawer() { document.getElementById('app').classList.remove('nav-open'); document.getElementById('scrim').hidden = true; document.getElementById('btnMenu').setAttribute('aria-expanded', 'false'); }

  /* ---------------- 首頁 ---------------- */
  function citySvg() {
    const r = FM.rng(2035);
    let x = 0, b = '';
    while (x < 1200) {
      const w = 40 + r() * 70, h = 60 + r() * 200;
      b += '<rect x="' + x.toFixed(0) + '" y="' + (300 - h).toFixed(0) + '" width="' + w.toFixed(0) + '" height="' + h.toFixed(0) + '" fill="url(#bg)" stroke="rgba(139,92,246,.45)"/>';
      for (let wy = 300 - h + 12; wy < 290; wy += 18) for (let wx = x + 8; wx < x + w - 8; wx += 14) if (r() > 0.55) b += '<rect x="' + wx.toFixed(0) + '" y="' + wy.toFixed(0) + '" width="5" height="7" fill="' + (r() > 0.7 ? '#F472B6' : '#22D3EE') + '" opacity="' + (0.4 + r() * 0.5).toFixed(2) + '"/>';
      if (r() > 0.75) b += '<line x1="' + (x + w / 2).toFixed(0) + '" y1="' + (300 - h).toFixed(0) + '" x2="' + (x + w / 2).toFixed(0) + '" y2="' + (280 - h).toFixed(0) + '" stroke="#22D3EE"/><circle cx="' + (x + w / 2).toFixed(0) + '" cy="' + (280 - h).toFixed(0) + '" r="2.5" fill="#F472B6"/>';
      x += w + 4 + r() * 10;
    }
    return '<svg class="hero-city" viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1E1B4B"/><stop offset="1" stop-color="#0B1020"/></linearGradient></defs>' + b + '</svg>';
  }

  function renderHome(page) {
    const s = FM.state;
    const done = FM.MISSIONS.filter((m) => s.done[m.id]).length;
    const lv = FM.levelInfo();
    const badges = Object.keys(s.badges).length;
    const nextM = FM.MISSIONS.find((m) => !s.done[m.id]) || FM.MISSIONS[0];
    const roles = [['👩‍⚕️', 0, 10], ['👨‍💻', 120, 0], ['🎨', 230, 30], ['☕', 40, 120], ['⚖️', 170, 100], ['🌾', 250, 150]];
    page.innerHTML =
      '<section class="hero" aria-label="課程介紹">' + '<div class="hero-sun" aria-hidden="true"></div><div class="hero-grid" aria-hidden="true"></div>' + citySvg() +
      '<div class="floating-roles" aria-hidden="true">' + roles.map((r, i) => '<span style="left:' + r[1] + 'px;top:' + r[2] + 'px;animation-delay:' + i * 0.6 + 's">' + r[0] + '</span>').join('') + '</div>' +
      '<div class="year-counter" aria-hidden="true"><div class="yc" id="yearCounter">2026</div><small>TIME TRAVEL → 2035</small></div>' +
      '<span class="eyebrow">✦ AI CAREER EXPLORATION LAB</span>' +
      '<h1>FUTURE ME <span class="yr">2035</span></h1><div class="sub">AI 未來職涯實驗室</div>' +
      '<p class="intro">想像一下，現在是 2035 年。你已經進入職場，AI 成為生活與工作的一部分。你會從事什麼職業？你擁有哪些能力？你又會如何利用 AI 創造自己的未來？</p>' +
      '<div class="slogans"><span>你的未來，由你設計。</span><span>不是每個人都需要成為程式設計師，但每個人都可以利用 AI 放大自己的專業能力。</span></div>' +
      '<div class="row"><a class="btn btn-primary btn-lg" href="#/' + nextM.id + '">🚀 ' + (done ? '繼續探索：Mission ' + nextM.num : '開始探索') + '</a><a class="btn btn-lg" style="background:rgba(255,255,255,.08);color:#fff;border-color:rgba(255,255,255,.25)" href="#/routes">🗺️ 課程路線</a></div>' +
      '</section>' +

      '<section class="section"><div class="section-title"><span class="kicker">SELECT MODE</span><h2>選擇進入模式</h2></div><div class="mode-cards">' +
      '<button class="mode-card' + (FM.isTeacher() ? ' sel' : '') + '" data-mode="teacher"><div class="mi">🎓</div><h3>教師展示模式 <span class="small muted">🔒 需密碼</span></h3><p class="muted small mb0">適合投影全班教學：放大字體、顯示教學重點與課堂提問、倒數計時器、一鍵載入示範資料、跳轉任意章節、顯示測驗答案。</p></button>' +
      '<button class="mode-card' + (s.mode === 'student' ? ' sel' : '') + '" data-mode="student"><div class="mi">🧑‍🚀</div><h3>學生探索模式</h3><p class="muted small mb0">適合學生用自己的電腦完成任務與互動活動，累積 XP 與徽章，最後產出個人職涯探索報告。不會顯示教師備註。</p></button></div>' +
      (FM.isTeacher() ? '<div class="row mt"><button class="btn btn-success" data-home="demo">📥 一鍵載入示範資料</button><button class="btn" data-home="panel">🎛️ 顯示教師控制面板</button><span class="small muted">示範資料以「咖啡廳經營者」為情境，不會增加 XP。</span></div>' : '') + '</section>' +

      '<section class="section"><div class="section-title"><span class="kicker">DASHBOARD</span><h2>我的學習儀表板</h2></div><div class="grid g4">' +
      '<div class="card"><div class="stat" style="background:none;border:0;padding:0"><div class="k">課程進度</div><div class="v grad-text" style="font-size:2.4rem"><span id="dDone">0</span> / 10</div><div class="d">已完成任務</div></div><div class="meter mt"><span style="width:' + done * 10 + '%"></span></div></div>' +
      '<div class="card"><div class="stat" style="background:none;border:0;padding:0"><div class="k">經驗值 XP</div><div class="v" style="font-size:2.4rem;color:var(--accent-text)"><span id="dXp">0</span></div><div class="d">Lv.' + lv.lv + ' ' + lv.title + '（下一級還差 ' + (lv.per - lv.into) + ' XP）</div></div><div class="meter mt"><span style="width:' + (lv.into / lv.per) * 100 + '%"></span></div></div>' +
      '<div class="card"><div class="stat" style="background:none;border:0;padding:0"><div class="k">成就徽章</div><div class="v" style="font-size:2.4rem;color:var(--orange)"><span id="dBadge">0</span> / ' + FM.BADGES.length + '</div><div class="d">' + (badges ? FM.BADGES.filter((b) => s.badges[b.id]).map((b) => b.icon).join(' ') : '完成任務即可解鎖') + '</div></div></div>' +
      '<div class="card"><div class="stat" style="background:none;border:0;padding:0"><div class="k">探索職業</div><div class="v" style="font-size:2.4rem;color:var(--green)"><span id="dCareer">0</span></div><div class="d">資料庫共 ' + FM.careers.length + ' 種職業</div></div></div>' +
      '</div></section>' +

      '<section class="section"><div class="section-title"><span class="kicker">10 MISSIONS</span><h2>十個學習任務</h2><span class="muted small">依序完成，或自由選擇有興趣的任務</span></div><div class="grid auto-fill">' +
      FM.MISSIONS.map((m) => '<a class="tile mission-card' + (s.done[m.id] ? ' done' : '') + '" href="#/' + m.id + '"><span class="mnum">MISSION ' + m.num + '</span><span class="men">' + esc(m.en) + '</span><span class="mzh">' + esc(m.zh) + '</span><span class="micon" aria-hidden="true">' + m.icon + '</span></a>').join('') + '</div></section>' +

      '<section class="section grid g2"><div class="card glow"><h3>🧪 核心概念</h3><p style="font-size:1.15rem;font-weight:800">未來職場競爭力 ＝ 專業知識 × AI 應用能力 × 人類核心能力</p><p class="small muted mb0">這是一個幫助思考的教學概念模型，而不是具有實證基礎的數學公式。本網站中的模擬數值、推薦結果與比例，都會清楚標示為 ' + FM.simTag() + ' 或 ' + FM.ruleTag() + '。</p></div>' +
      '<div class="card"><h3>⏱️ 兩種學習路線</h3><ul class="checks"><li><b>100 分鐘精華課程路線：</b>兩節課完成 AI 職場、自我探索、職業圖鑑、Vibe Coding 實作與行動計畫。</li><li><b>完整自由探索路線：</b>十個任務全部完成，包含技能樹、一人 AI 公司、未來履歷等延伸活動。</li></ul><a class="btn btn-sm mt" href="#/routes">查看完整路線與操作手冊 →</a></div></section>';

    FM.countUp(FM.$('#dDone', page), done, 700);
    FM.countUp(FM.$('#dXp', page), s.xp, 1000);
    FM.countUp(FM.$('#dBadge', page), badges, 700);
    FM.countUp(FM.$('#dCareer', page), s.viewed.length, 700);
    const yc = FM.$('#yearCounter', page);
    if (FM.reduced()) yc.textContent = '2035';
    else { let y = 2026; const id = setInterval(() => { y++; yc.textContent = y; if (y >= 2035 || !document.body.contains(yc)) clearInterval(id); }, 220); }
    page.addEventListener('click', (e) => {
      const m = e.target.closest('[data-mode]');
      if (m) { setMode(m.dataset.mode); return; }
      const h = e.target.closest('[data-home]');
      if (h && h.dataset.home === 'demo') FM.loadDemo();
      if (h && h.dataset.home === 'panel') { FM.state.panelHidden = false; FM.save(); FM.renderTeacherPanel(); }
    });
  }

  /* ---------------- 課程路線與操作手冊 ---------------- */
  function renderRoutes(page) {
    page.innerHTML = '<header class="mission-head"><div class="kicker">COURSE ROUTES</div><h1>課程路線與操作手冊</h1><div class="zh">100 分鐘精華課程路線 ／ 完整自由探索路線</div><p class="goal">完整網站的所有模組不需要在兩節課內全部完成，其他功能可作為延伸學習使用。</p><div class="head-icon" aria-hidden="true">🗺️</div></header>' +
      '<section class="section"><div class="section-title"><span class="kicker">ROUTE 1</span><h2>⚡ 100 分鐘精華課程路線</h2></div><div class="grid g2">' +
      FM.LESSONS.map((L) => '<div class="card"><h3>' + esc(L.title) + '</h3><div class="table-wrap"><table class="table"><thead><tr><th>時間</th><th>活動</th><th>網站頁面</th></tr></thead><tbody>' +
        L.steps.map((st) => '<tr><td style="white-space:nowrap"><b>' + st.t + '</b> 分</td><td><b>' + esc(st.name) + '</b><br><span class="small muted">' + esc(st.task) + '</span></td><td><a class="btn btn-sm" href="#/' + st.route + '">前往</a></td></tr>').join('') +
        '</tbody></table></div></div>').join('') + '</div></section>' +
      '<section class="section"><div class="section-title"><span class="kicker">ROUTE 2</span><h2>🌌 完整自由探索路線（約 3–4 小時，可分次完成）</h2></div><div class="grid auto-fill">' +
      FM.MISSIONS.map((m, i) => '<a class="tile" href="#/' + m.id + '"><div class="ti">' + m.icon + '</div><h4>' + (i + 1) + '. ' + esc(m.zh) + '</h4><p>' + ['15 分鐘｜AI 基礎與測驗', '15 分鐘｜18 題興趣探索', '20 分鐘｜深入 5 種職業', '15 分鐘｜點亮技能樹', '20 分鐘｜模擬到 35 歲', '15 分鐘｜任務拆解分析', '40 分鐘｜Prompt 與 8 個專案', '20 分鐘｜創業企劃與挑戰', '15 分鐘｜未來履歷', '15 分鐘｜報告與反思'][i] + '</p></a>').join('') + '</div></section>' +
      '<section class="section grid g2"><div class="card"><h3>🎓 教師操作手冊（重點）</h3><ol class="small" style="padding-left:1.3em">' +
      ['課前：用 Chrome 開啟網站，點右上角「學生模式」切換為「教師模式」。', '按「一鍵載入示範資料」，確認投影畫面與字體大小（教師面板 A−／A＋）。', '教師控制面板：倒數計時器、本章教學重點、課堂提問、跳轉章節、上一頁／下一頁。', '點選面板中的課程步驟，會自動跳到對應頁面並設定倒數時間。', '勾選「顯示測驗答案」可在 Mission 01 與專案 E 預先標示正確答案。', '「一鍵重設模擬器」會清除人生模擬、任務分析、迷你專案等互動狀態。', '全螢幕：按右上角 ⛶ 或鍵盤 F 鍵；Alt＋←／→ 切換章節。', '教師模式只是介面切換，沒有權限驗證，請勿當作成績管理系統。'].map((x) => '<li>' + x + '</li>').join('') + '</ol></div>' +
      '<div class="card"><h3>🧑‍🚀 學生操作手冊（重點）</h3><ol class="small" style="padding-left:1.3em">' +
      ['首次進入時，可選擇是否在「這台電腦的瀏覽器」儲存學習進度（不含個資）。', '從首頁選擇「學生探索模式」，依照任務卡片或左側導覽列進行。', '完成任務會獲得 XP 與徽章；同一個任務不會重複累加 XP。', '請使用暱稱，不要在任何欄位輸入真實姓名、電話、地址等個人資料。', 'Vibe Coding：用 Prompt Builder 產生 Prompt → 複製 → 貼到老師指定的 AI 工具。', 'Mission 09 履歷與 Mission 10 報告可以「列印」→ 目的地選「另存為 PDF」。', '使用公用電腦時，課後可到「成就與學習成果」頁清除資料。'].map((x) => '<li>' + x + '</li>').join('') + '</ol></div></section>';
  }

  /* ---------------- 參考資料與 AI 使用說明 ---------------- */
  function renderRefs(page) {
    const refs = [
      ['World Economic Forum', 'The Future of Jobs Report（2025 年版，2025 年 1 月發布）', 'https://www.weforum.org/publications/the-future-of-jobs-report-2025/', '全球雇主調查，涵蓋技能需求與職務變化趨勢'],
      ['International Labour Organization', 'Generative AI and Jobs: A global analysis of potential effects on job quantity and quality（ILO Working Paper 96，2023）', 'https://www.ilo.org/publications/generative-ai-and-jobs-global-analysis-potential-effects-job-quantity-and', '以「任務」為單位分析生成式 AI 對職業的潛在影響'],
      ['OECD', 'OECD Employment Outlook 2023: Artificial Intelligence and the Labour Market', 'https://www.oecd.org/en/publications/oecd-employment-outlook-2023_08785bba-en.html', 'OECD 國家 AI 與勞動市場、技能相關研究'],
      ['勞動部勞動力發展署', '職業訓練與就業服務相關資訊', 'https://www.wda.gov.tw/', '台灣職業訓練、技能檢定資訊'],
      ['台灣就業通', '職業與職缺資訊、職涯探索工具', 'https://www.taiwanjobs.gov.tw/', '台灣官方就業服務平台'],
      ['勞動部', '職類別薪資調查等勞動統計', 'https://www.mol.gov.tw/', '如需薪資資料，請查閱官方統計並注意年份與統計範圍'],
      ['行政院主計總處', '薪資與生產力、人力資源調查等統計', 'https://www.dgbas.gov.tw/', '台灣官方總體統計'],
      ['教育部', '教育政策與學校資訊', 'https://www.edu.tw/', '升學與課程相關官方資訊'],
      ['ColleGo! 大學選才與高中育才輔助系統', '大學學群、學類與校系資訊', 'https://collego.edu.tw/', '探索大學科系的官方輔助系統'],
      ['考選部', '專門職業及技術人員考試資訊', 'https://wwwc.moex.gov.tw/', '醫師、律師、會計師等國家考試的報考資格以此為準']
    ];
    page.innerHTML = '<header class="mission-head"><div class="kicker">REFERENCES</div><h1>參考資料與 AI 使用說明</h1><div class="zh">資料來源、內容性質與資訊安全</div><p class="goal">本網站重視內容正確性。以下說明哪些是參考資料、哪些是規則式推薦，哪些是教學模擬。</p><div class="head-icon" aria-hidden="true">📑</div></header>' +
      '<div class="mt">' + FM.callout('warn', '⚠️', '<p><b>查證狀態說明：</b>本網站開發時<b>未進行線上即時查證</b>，以下參考資料的名稱、年份與連結係依開發者既有知識整理，<b>使用前請教師點擊連結確認最新版本與內容</b>。</p><p class="mb0">因此本網站<b>沒有引用任何具體統計數字或薪資數據</b>，職業與產業內容皆為定性說明；所有數值（收入、成本、比例）均為清楚標示的教學模擬。</p>') + '</div>' +
      '<section class="section"><div class="section-title"><h2>📚 參考資料來源</h2></div><div class="table-wrap"><table class="table"><thead><tr><th>機構</th><th>報告或資料名稱</th><th>範圍說明</th><th>連結</th></tr></thead><tbody>' +
      refs.map((r) => '<tr><td><b>' + esc(r[0]) + '</b></td><td>' + esc(r[1]) + '</td><td class="small">' + esc(r[3]) + '</td><td><a href="' + esc(r[2]) + '" target="_blank" rel="noopener noreferrer">開啟 ↗</a></td></tr>').join('') +
      '</tbody></table></div></section>' +
      '<section class="section"><div class="section-title"><h2>🏷️ 內容性質標示</h2></div><div class="grid g2">' +
      '<div class="card"><p>' + FM.factTag('已發生的歷史') + '</p><p class="small mb0">科技時間軸中已發生的事件（年份為大致時間）。</p></div>' +
      '<div class="card"><p>' + FM.futureTag() + '</p><p class="small mb0">2035 年等未來內容，是情境想像，不是預測或事實。</p></div>' +
      '<div class="card"><p>' + FM.ruleTag() + '</p><p class="small mb0">職涯推薦、Prompt 評分、技能學習順序、報告彙整等，由網站內建的規則與模板計算，<b>不是大型語言模型（LLM）</b>，也不是正式心理測驗或專業鑑定。</p></div>' +
      '<div class="card"><p>' + FM.simTag() + '</p><p class="small mb0">人生模擬器的收入與事件、任務自動化比例、迷你專案的金額等，都是教學用模擬數值，不代表真實市場薪資、失業率或職業被取代機率。</p></div></div></section>' +
      '<section class="section grid g2"><div class="card"><h3>🤖 AI 使用說明</h3>' + FM.ul(['本網站本身不呼叫任何 AI API，所有功能都可以離線使用。', 'Prompt Builder 只產生文字指令；真正的生成式 AI 實作需由使用者自行複製到 Claude、ChatGPT 或 Gemini 等外部工具。', 'Vibe Coding 模擬開發介面為「預製教學模擬」，不是真正的即時 AI 程式生成。', '本網站的程式與內容在 AI（Claude）協助下開發，並經過測試；仍可能有疏漏，歡迎教師回報修正。', 'AI 生成的內容可能出現錯誤（幻覺）、偏誤或著作權問題，一定要查證、測試與人工審核。'], 'checks') + '</div>' +
      '<div class="card"><h3>🔒 個人資料與資訊安全</h3>' + FM.ul(['不需要註冊帳號，不要求真實姓名、身分證字號、地址或電話。', '學習紀錄只在你同意後儲存於「這台電腦的瀏覽器」（LocalStorage），不會傳送到任何伺服器或第三方。', '網站設定了內容安全政策（CSP），禁止網頁發出任何網路資料請求。', '所有使用者輸入在顯示前都會經過跳脫處理，避免惡意程式碼插入；不使用 eval。', '模擬開發介面的網站預覽在受限制的 sandbox iframe 中執行。', '請勿將他人或自己的敏感資料輸入任何 AI 工具；不要把 API Key 寫進前端程式。', '著作權：使用 AI 生成的圖文時，注意是否與他人作品過度相似，並說明 AI 使用方式。'], 'checks') + '</div></section>';
  }

  /* ---------------- 成就與學習成果 ---------------- */
  function renderBadges(page) {
    const s = FM.state, lv = FM.levelInfo();
    page.innerHTML = '<header class="mission-head"><div class="kicker">ACHIEVEMENTS</div><h1>成就與學習成果</h1><div class="zh">XP 只用於鼓勵完成學習任務，不做排名</div><p class="goal">這裡沒有排行榜，也不會比較不同同學的職涯選擇。每個人的未來都獨一無二。</p><div class="head-icon" aria-hidden="true">🏅</div></header>' +
      '<div class="grid g3 mt"><div class="stat hl"><div class="k">學習等級</div><div class="v">Lv.' + lv.lv + ' ' + lv.title + '</div><div class="d">每 ' + lv.per + ' XP 升一級</div></div><div class="stat"><div class="k">總經驗值</div><div class="v">' + s.xp + ' XP</div></div><div class="stat pos"><div class="k">完成任務</div><div class="v">' + Object.keys(s.done).filter((k) => FM.mission(k)).length + ' / 10</div></div></div>' +
      '<section class="section"><div class="section-title"><h2>🏅 成就徽章</h2></div><div class="grid auto-fill-sm">' + FM.BADGES.map((b) => '<div class="badge-tile' + (s.badges[b.id] ? ' got' : '') + '"><div class="bi">' + b.icon + '</div><b>' + esc(b.name) + '</b><small>' + esc(b.zh) + '</small><br><a class="small" href="#/' + b.mission + '">' + (s.badges[b.id] ? '已解鎖 ✓' : '前往任務 →') + '</a></div>').join('') + '</div></section>' +
      '<section class="section"><div class="section-title"><h2>📋 任務完成狀態</h2></div><div class="grid auto-fill">' + FM.MISSIONS.map((m) => '<a class="tile" href="#/' + m.id + '"><span class="status" style="color:' + (s.done[m.id] ? 'var(--green)' : 'var(--faint)') + '">' + (s.done[m.id] ? '✓ 已完成' : s.visited[m.id] ? '進行中' : '尚未開始') + '</span><div class="ti">' + m.icon + '</div><h4>Mission ' + m.num + '</h4><p>' + esc(m.zh) + '</p></a>').join('') + '</div></section>' +
      '<section class="section"><div class="card"><h3>💾 學習資料管理</h3><p class="small muted">目前儲存狀態：<b>' + (FM.consent === 'yes' ? '已同意，學習進度儲存在此瀏覽器' : '未儲存（重新整理頁面後進度會消失）') + '</b></p>' +
      '<div class="row"><button class="btn btn-sm" data-data="consent">' + (FM.consent === 'yes' ? '停止儲存並刪除已存資料' : '同意在此瀏覽器儲存進度') + '</button><button class="btn btn-sm btn-danger" data-data="reset">🗑️ 清除所有學習資料</button></div>' +
      '<p class="small faint mt mb0">清除後，XP、徽章、問卷、模擬紀錄、履歷與報告都會被刪除，無法復原。使用公用電腦時建議課後清除。</p></div></section>';
    page.addEventListener('click', (e) => {
      const b = e.target.closest('[data-data]');
      if (!b) return;
      if (b.dataset.data === 'consent') { FM.setConsent(FM.consent !== 'yes'); FM.toast(FM.consent === 'yes' ? '已開始儲存學習進度' : '已停止儲存並刪除瀏覽器中的資料', 'ok'); renderRoute(false); }
      if (b.dataset.data === 'reset') {
        FM.modal('確認清除所有學習資料？', '<p>這會刪除此瀏覽器中的 XP、徽章、問卷答案、模擬紀錄、履歷與報告，<b>無法復原</b>。</p><div class="row"><button class="btn btn-danger" id="confirmReset">確認清除</button><button class="btn" data-close>取消</button></div>', { size: 'sm', onOpen(m) { m.querySelector('#confirmReset').addEventListener('click', () => { FM.resetAll(); Object.values(FM.modules).forEach((x) => { if (x.resetSim) x.resetSim(); if (x.resetView) x.resetView(); }); FM.closeModal(); FM.toast('已清除所有學習資料', 'ok'); renderRoute(false); }); } });
      }
    });
  }

  /* ---------------- 同意視窗 ---------------- */
  function showConsent() {
    if (FM.consent) return;
    const box = document.getElementById('consent');
    box.hidden = false;
    box.innerHTML = '<div class="row" style="align-items:flex-start;flex-wrap:nowrap"><span style="font-size:1.6rem" aria-hidden="true">💾</span><div><b>要在這台電腦的瀏覽器中儲存你的學習進度嗎？</b><p class="small muted" style="margin:4px 0 10px">只會儲存 XP、徽章、問卷答案等非敏感學習資料，<b>不含任何個人資料，也不會傳送到網路</b>。不同意也可以完整使用，只是重新整理後進度會消失。之後可在「成就與學習成果」頁變更。</p>' +
      '<div class="row"><button class="btn btn-primary btn-sm" data-consent="yes">同意儲存</button><button class="btn btn-sm" data-consent="no">不要儲存</button></div></div></div>';
    box.addEventListener('click', (e) => {
      const b = e.target.closest('[data-consent]');
      if (!b) return;
      FM.setConsent(b.dataset.consent === 'yes');
      box.hidden = true;
      FM.toast(b.dataset.consent === 'yes' ? '已開始儲存學習進度' : '不會儲存學習進度', 'ok');
    });
  }

  /* ---------------- 初始化 ---------------- */
  function init() {
    buildNav();
    applyTheme();
    if (FM.state.reduceMotion) document.body.classList.add('reduce-motion');
    if (FM.state.sidebarCollapsed) document.getElementById('app').classList.add('collapsed');
    document.getElementById('btnTheme').addEventListener('click', () => { FM.state.theme = FM.state.theme === 'light' ? 'dark' : 'light'; FM.save(); applyTheme(); });
    document.getElementById('btnMode').addEventListener('click', () => setMode(FM.isTeacher() ? 'student' : 'teacher'));
    document.getElementById('btnFull').addEventListener('click', FM.toggleFull);
    document.getElementById('btnPrev').addEventListener('click', () => FM.step(-1));
    document.getElementById('btnNext').addEventListener('click', () => FM.step(1));
    document.getElementById('btnMenu').addEventListener('click', () => (document.getElementById('app').classList.contains('nav-open') ? closeDrawer() : openDrawer()));
    document.getElementById('scrim').addEventListener('click', closeDrawer);
    document.getElementById('btnCollapse').addEventListener('click', () => {
      const app = document.getElementById('app');
      app.classList.toggle('collapsed');
      FM.state.sidebarCollapsed = app.classList.contains('collapsed');
      FM.save();
    });
    document.addEventListener('keydown', (e) => {
      const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
      if (e.altKey && e.key === 'ArrowRight') { e.preventDefault(); FM.step(1); }
      else if (e.altKey && e.key === 'ArrowLeft') { e.preventDefault(); FM.step(-1); }
      else if (!typing && !e.ctrlKey && !e.metaKey && (e.key === 'f' || e.key === 'F')) FM.toggleFull();
      else if (e.key === 'Escape') closeDrawer();
    });
    window.addEventListener('hashchange', () => renderRoute(true));
    FM.on('change', () => { if (document.getElementById('hudXp')) updateHud(); });
    renderRoute(true);
    showConsent();
  }
  function updateHud() {
    const s = FM.state;
    const done = FM.MISSIONS.filter((m) => s.done[m.id]).length;
    document.getElementById('progText').textContent = done + ' / 10';
    document.getElementById('progBar').style.width = done * 10 + '%';
    document.getElementById('hudLevel').textContent = 'Lv.' + FM.levelInfo().lv;
    document.getElementById('hudXp').textContent = s.xp;
    document.getElementById('hudBadges').textContent = Object.keys(s.badges).length;
    FM.$$('[data-check]').forEach((el) => { el.textContent = s.done[el.dataset.check] ? '✓' : ''; });
  }

  if (typeof document !== 'undefined' && document.getElementById('app')) init();
})();
