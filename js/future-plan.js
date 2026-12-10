/* =========================================================
   Mission 10｜Design Your Future — 我的未來行動計畫
   + 課堂任務與評量頁（我的未來職業 × AI 創造挑戰）
   ========================================================= */
(function () {
  'use strict';
  const FM = (window.FM = window.FM || {});
  const esc = FM.esc;

  const REFL = [
    ['found', '今天我發現了什麼？'],
    ['aihelp', 'AI 可以如何幫助我的未來職業？'],
    ['notai', '哪些能力是我不能完全依賴 AI 的？'],
    ['solve', '我想使用 AI 解決什麼問題？'],
    ['month', '我接下來一個月可以採取什麼行動？']
  ];
  const GOALS = [['hs', '高中階段行動計畫'], ['y1', '未來一年學習目標'], ['y3', '未來三年發展目標'], ['vision', '2035 年的職涯願景']];

  /** 彙整所有任務的學習結果 */
  function gather() {
    const s = FM.state;
    const out = {};
    if (s.riasec.done && FM.riasec) {
      const r = FM.riasec.score(s.riasec.answers);
      out.code = r.code;
      out.traits = r.top.slice(0, 2).map((k) => FM.riasec.RIASEC[k].name + '：' + FM.riasec.RIASEC[k].traits);
      out.recs = FM.riasec.recommend(r.pct, 3).map((x) => x.career);
    }
    const favs = s.favorites.map(FM.careerById).filter(Boolean);
    const careers = [];
    favs.concat(out.recs || []).forEach((c) => { if (careers.indexOf(c) < 0) careers.push(c); });
    out.careers = careers.slice(0, 5);
    const target = FM.careerById(s.skills.career) || careers[0] || null;
    out.target = target;
    out.majors = Array.from(new Set(careers.flatMap((c) => FM.split(c.majors)))).slice(0, 6);
    if (target) {
      const cs = FM.careerSkills(target);
      out.owned = cs.all.filter((id) => s.skills.owned[id]).map((id) => FM.SKILLS[id].name);
      out.gaps = FM.skillOrder(cs.all.filter((id) => !s.skills.owned[id])).map((id) => FM.SKILLS[id].name);
      out.aiDir = FM.split(target.ai);
      out.hsPlan = FM.split(target.hs);
    }
    const pf = s.prompt.fields || {};
    out.vibe = pf.site ? pf.site + '：' + (pf.problem || '') : target ? target.vibe : '';
    const rf = (s.resume && s.resume.f) || {};
    out.resume = rf.career ? (rf.nick || '我') + '｜2035 目標職業：' + rf.career + (rf.major ? '｜目標科系：' + rf.major : '') : '';
    return out;
  }

  function defaultGoals(g) {
    const t = g.target;
    return {
      hs: t ? FM.split(t.hs).slice(0, 3).join('；') : '完成 Mission 02 興趣探索，選出 1–2 個想深入了解的職業',
      y1: g.gaps && g.gaps.length ? '學習「' + g.gaps.slice(0, 2).join('」與「') + '」，並完成一個 Vibe Coding 作品' : '完成一個 Vibe Coding 作品並分享給同學',
      y3: t ? '確認升學方向（例如：' + FM.split(t.majors)[0] + '），累積相關作品與經驗' : '確認升學方向並累積作品集',
      vision: t ? '成為能結合專業與 AI 的「' + t.name + '」，' + FM.split(t.human)[0] + '是我的核心價值' : '成為能結合專業、AI 與人類核心能力的工作者'
    };
  }

  function reportHtml(g) {
    const s = FM.state;
    const goals = Object.assign(defaultGoals(g), s.plan.goals || {});
    const sec = (n, t, body) => '<div class="detail-sec report-sec"><h4>' + n + '. ' + t + '</h4>' + body + '</div>';
    const none = (txt, link) => '<p class="small faint mb0">' + txt + (link ? ' <a href="' + link + '">前往完成 →</a>' : '') + '</p>';
    return '<div class="card" id="reportDoc"><div class="row between"><div><div class="kicker" style="color:var(--accent-text);font-weight:800;letter-spacing:.15em">FUTURE ME 2035 · CAREER REPORT</div><h2 class="mb0">我的個人化職涯探索報告</h2></div>' + FM.ruleTag('彙整你的學習紀錄') + '</div>' +
      '<p class="small faint">報告內容由你在各任務中的作答與紀錄自動彙整（規則式），不是 AI 生成，也不是正式的職涯鑑定。</p><div class="grid g2 mt">' +
      sec(1, '個人興趣特徵', g.code ? '<p class="mb0"><b class="grad-text" style="font-size:1.4rem">' + g.code + '</b></p>' + FM.ul(g.traits) : none('尚未完成興趣探索。', '#/m2')) +
      sec(2, '感興趣的職業', g.careers.length ? '<div class="row">' + g.careers.map((c) => '<span class="chip">' + c.icon + ' ' + esc(c.name) + '</span>').join('') + '</div>' : none('尚未收藏或探索職業。', '#/m3')) +
      sec(3, '建議探索的科系', g.majors.length ? FM.ul(g.majors) : none('完成職業探索後顯示。')) +
      sec(4, '個人技能樹', g.target ? '<p class="small mb0">目標職業：<b>' + esc(g.target.name) + '</b>（已具備 ' + g.owned.length + ' 項，待加強 ' + g.gaps.length + ' 項）</p>' : none('尚未設定技能樹目標。', '#/m4')) +
      sec(5, '目前具備的能力（自我評估）', g.owned && g.owned.length ? '<div class="row">' + g.owned.map((x) => '<span class="chip chip-green">✓ ' + esc(x) + '</span>').join('') + '</div>' : none('尚未在技能樹中標記。', '#/m4')) +
      sec(6, '未來需要加強的能力', g.gaps && g.gaps.length ? FM.ul(g.gaps.slice(0, 8)) : none('完成技能樹後顯示。')) +
      sec(7, 'AI 應用方向', g.aiDir ? FM.ul(g.aiDir) : none('設定目標職業後顯示。')) +
      sec(8, 'Vibe Coding 專案構想', g.vibe ? '<p class="small mb0">' + esc(g.vibe) + '</p>' : none('使用 Prompt Builder 後顯示。', '#/m7/builder')) +
      sec(9, '未來履歷', g.resume ? '<p class="small mb0">' + esc(g.resume) + '</p>' : none('尚未建立未來履歷。', '#/m9')) +
      GOALS.map(([k, t], i) => sec(10 + i, t, '<textarea class="textarea" data-goal="' + k + '" maxlength="300" style="min-height:70px">' + esc(goals[k]) + '</textarea>')).join('') +
      '</div></div>';
  }

  function render(root) {
    const m = FM.mission('m10');
    const g = gather();
    root.innerHTML = FM.missionHead(m, '整合前面所有任務的學習結果，產生你的個人化職涯探索報告，並寫下接下來的行動計畫。生涯規劃不是一次性的決定，而是持續探索、學習與修正的過程。') +
      FM.tnote('第一節 45–50 分鐘／第二節 45–50 分鐘', '<p class="mb0">請學生至少回答五個反思問題中的三題。第二節結束前可完成整份報告並列印或另存 PDF。</p>') +
      '<div class="mt" id="reportWrap">' + reportHtml(g) + '</div>' +
      '<div class="card mt"><h3>💭 課程反思</h3><form id="reflForm" class="stack mt" onsubmit="return false">' +
      REFL.map(([k, q]) => '<div class="field"><label>' + q + '</label><textarea class="textarea" name="' + k + '" maxlength="500" style="min-height:70px" placeholder="寫下你的想法…">' + esc(FM.state.plan.refl[k] || '') + '</textarea></div>').join('') +
      '</form><div class="row mt"><button class="btn btn-primary btn-lg" data-finish>🎯 完成我的未來行動計畫</button><button class="btn" data-print>🖨️ 列印／另存 PDF 報告</button><button class="btn" data-txt>⬇️ 下載文字報告</button></div></div>' +
      '<div id="completeArea" class="mt"></div>';
    if (FM.state.plan.completed) showComplete(root);

    root.addEventListener('input', (e) => {
      const gl = e.target.closest('[data-goal]');
      if (gl) { FM.state.plan.goals = FM.state.plan.goals || {}; FM.state.plan.goals[gl.dataset.goal] = gl.value.slice(0, 300); FM.save(); return; }
      if (e.target.closest('#reflForm')) { FM.state.plan.refl = FM.readForm(FM.$('#reflForm', root), 500); FM.save(); }
    });
    root.addEventListener('click', (e) => {
      if (e.target.closest('[data-finish]')) {
        const r = FM.state.plan.refl = FM.readForm(FM.$('#reflForm', root), 500);
        const answered = REFL.filter(([k]) => r[k] && r[k].length >= 2).length;
        if (answered < 3) { FM.toast('請至少回答 3 個反思問題（目前 ' + answered + ' 題）', 'warn'); return; }
        FM.state.plan.completed = true;
        FM.award('m10_done', 100, '完成未來行動計畫');
        FM.markDone('m10'); FM.unlockBadge('future_designer');
        FM.save();
        showComplete(root);
        FM.$('#completeArea', root).scrollIntoView({ behavior: FM.reduced() ? 'auto' : 'smooth' });
      }
      if (e.target.closest('[data-print]')) {
        const doc = document.createElement('div');
        doc.appendChild(FM.$('#reportDoc', root).cloneNode(true));
        const refl = document.createElement('div');
        refl.className = 'card';
        refl.innerHTML = '<h3>課程反思</h3>' + REFL.map(([k, q]) => '<p><b>' + q + '</b><br>' + esc(FM.state.plan.refl[k] || '（未填寫）') + '</p>').join('');
        doc.appendChild(refl);
        // 把可編輯欄位轉為純文字以便列印
        FM.$$('textarea', doc).forEach((ta) => { const p = document.createElement('p'); p.textContent = FM.state.plan.goals && FM.state.plan.goals[ta.dataset.goal] || ta.textContent; ta.replaceWith(p); });
        FM.printEl(doc);
      }
      if (e.target.closest('[data-txt]')) { FM.download('future-me-2035-report.txt', reportText()); FM.toast('已下載文字報告', 'ok'); }
    });
  }

  function reportText() {
    const g = gather();
    const goals = Object.assign(defaultGoals(g), FM.state.plan.goals || {});
    const L = ['【Future Me 2035 個人化職涯探索報告】', '（由學習紀錄規則式彙整，非 AI 生成、非正式職涯鑑定）', '',
      '1. 個人興趣特徵：' + (g.code ? g.code + '｜' + g.traits.join('；') : '尚未完成'),
      '2. 感興趣的職業：' + (g.careers.map((c) => c.name).join('、') || '尚未選擇'),
      '3. 建議探索的科系：' + (g.majors.join('、') || '—'),
      '4. 技能樹目標職業：' + (g.target ? g.target.name : '—'),
      '5. 目前具備的能力（自我評估）：' + ((g.owned || []).join('、') || '—'),
      '6. 需要加強的能力：' + ((g.gaps || []).join('、') || '—'),
      '7. AI 應用方向：' + ((g.aiDir || []).join('、') || '—'),
      '8. Vibe Coding 專案構想：' + (g.vibe || '—'),
      '9. 未來履歷：' + (g.resume || '—')];
    GOALS.forEach(([k, t], i) => L.push((10 + i) + '. ' + t + '：' + goals[k]));
    L.push('', '【課程反思】');
    REFL.forEach(([k, q]) => L.push('◆ ' + q, '  ' + (FM.state.plan.refl[k] || '（未填寫）')));
    return L.join('\n');
  }

  function showComplete(root) {
    const got = FM.BADGES.filter((b) => FM.state.badges[b.id]);
    const lv = FM.levelInfo();
    const colors = ['#8B5CF6', '#22D3EE', '#3B82F6', '#10B981', '#F59E0B', '#F472B6'];
    let conf = '';
    if (!FM.reduced()) for (let i = 0; i < 50; i++) conf += '<i style="left:' + Math.random() * 100 + '%;background:' + colors[i % 6] + ';animation-delay:' + (Math.random() * 1.2).toFixed(2) + 's"></i>';
    FM.$('#completeArea', root).innerHTML = '<div class="complete-hero"><div class="confetti">' + conf + '</div><div style="font-size:4rem">🚀</div><div class="kicker" style="color:var(--accent-text);letter-spacing:.25em;font-weight:800">MISSION COMPLETE</div>' +
      '<h1 class="grad-text">你的未來，由你設計。</h1><p class="muted">恭喜完成 Future Me 2035 課程！記得：生涯規劃會隨著經驗不斷調整，歡迎隨時回來重新探索。</p>' +
      '<div class="row" style="justify-content:center"><span class="chip chip-cyan">Lv.' + lv.lv + ' ' + lv.title + '</span><span class="chip chip-violet">' + FM.state.xp + ' XP</span><span class="chip chip-green">🏅 ' + got.length + ' / ' + FM.BADGES.length + ' 徽章</span><span class="chip">✅ ' + Object.keys(FM.state.done).length + ' / 10 任務</span></div>' +
      '<div class="grid auto-fill-sm mt">' + FM.BADGES.map((b) => '<div class="badge-tile' + (FM.state.badges[b.id] ? ' got' : '') + '"><div class="bi">' + b.icon + '</div><b>' + esc(b.name) + '</b><small>' + esc(b.zh) + '</small></div>').join('') + '</div></div>';
  }

  FM.register('m10', {
    render,
    demo() {
      FM.state.plan.refl = { found: '原來 AI 會先改變工作中的「任務」，而不是直接取代整個職業。', aihelp: '可以幫我分析營運數據、寫社群文案，讓我有更多時間研發新產品。', notai: '咖啡的風味判斷、與顧客的互動和經營決策。', solve: '用 AI 做一個咖啡廳損益試算工具。', month: '用 Prompt Builder 完成第一個作品，並請家人試用給回饋。' };
    },
    reportText
  });

  /* =========================================================
     課堂任務與評量：我的未來職業 × AI 創造挑戰
     ========================================================= */
  const SUB = [
    ['career', '職業名稱', 'input'], ['problem', '工作問題', 'textarea'], ['pname', '專案名稱', 'input'], ['features', '專案功能', 'textarea'],
    ['prompt', '使用的 Prompt', 'textarea'], ['link', '作品連結或操作畫面說明', 'input'], ['tests', '測試紀錄（測了什麼？結果？發現的問題？修改需求？）', 'textarea'], ['reflect', '學習心得', 'textarea']
  ];
  const RUBRIC = [
    ['與未來職業的關聯性', 25, ['作品能解決該職業真實且重要的問題，並清楚說明情境', '作品與職業相關，問題描述清楚', '與職業有關，但問題較籠統', '與職業的關聯不明確']],
    ['問題分析與解決能力', 25, ['清楚定義使用者、痛點與成功標準，方案切中問題', '問題與方案大致清楚', '有方案但問題分析不足', '缺乏問題分析']],
    ['AI 指令及協作能力', 20, ['Prompt 結構完整（角色、背景、功能、限制、驗收），並有效迭代修改', 'Prompt 包含多數要素，有一次修改', 'Prompt 簡略，少有修改', '未提供 Prompt 或過於模糊']],
    ['作品功能與實用性', 15, ['核心功能可操作且經測試，特殊情況有處理', '主要功能可操作', '部分功能可操作', '作品無法操作']],
    ['創意與表達能力', 10, ['構想新穎，展示清楚有說服力', '有創意，表達清楚', '表達尚可', '表達不清']],
    ['AI 使用倫理與資料驗證', 5, ['主動查證 AI 內容、說明 AI 使用方式，且無個資與安全風險', '有基本查證與說明', '查證不足', '有個資或安全疑慮']]
  ];
  const SELF = ['我的作品和我想從事的職業有關', '我能說清楚使用者是誰、問題是什麼', '我的 Prompt 有角色、背景、功能、限制與驗收標準', '我至少測試了一項功能，並記錄結果', '我至少提出一項修改需求給 AI', '我沒有在 AI 工具中輸入任何個人或敏感資料', '我檢查過 AI 產生的內容是否正確', '我能說出作品還可以如何改進'];

  function renderAssess(root) {
    const a = FM.state.assess;
    a.f = a.f || {}; a.self = a.self || {}; a.score = a.score || {};
    root.innerHTML = '<header class="mission-head"><div class="kicker">CLASS PROJECT</div><h1>我的未來職業 × AI 創造挑戰</h1><div class="zh">課堂專案任務與評量</div>' +
      '<p class="goal"><b>任務說明：</b>「假設你已經從事自己理想中的職業，請使用 AI 開發一個能夠協助你工作的數位工具。」</p><div class="head-icon" aria-hidden="true">🏆</div></header>' +
      '<div class="grid g2 mt" style="align-items:start"><div class="card"><h3>📤 學生提交內容</h3><p class="small muted">填寫後可下載文字檔或列印繳交。資料只存在你的瀏覽器中，<b>請勿填寫個人資料</b>。</p><form id="subForm" class="stack" onsubmit="return false">' +
      SUB.map(([k, l, t]) => '<div class="field"><label>' + l + '</label>' + (t === 'textarea' ? '<textarea class="textarea" name="' + k + '" maxlength="1500" style="min-height:70px">' + esc(a.f[k] || '') + '</textarea>' : '<input class="input" name="' + k + '" maxlength="200" value="' + esc(a.f[k] || '') + '">') + '</div>').join('') +
      '</form><div class="row mt"><button class="btn btn-sm" data-fillprompt>帶入我的 Prompt Builder 內容</button><button class="btn btn-primary btn-sm" data-subdl>⬇️ 下載繳交文字檔</button><button class="btn btn-sm" data-subprint>🖨️ 列印</button></div></div>' +
      '<div class="stack"><div class="card"><h3>✅ 學生自我檢核表</h3>' + SELF.map((t, i) => '<label class="check" style="display:flex;margin:8px 0"><input type="checkbox" data-self="' + i + '"' + (a.self[i] ? ' checked' : '') + '> ' + esc(t) + '</label>').join('') + '<div class="small muted" id="selfCount"></div></div>' +
      '<div class="card"><h3>🗓️ 實作流程（第二節 20–35 分鐘）</h3><ol class="small" style="padding-left:1.3em;margin:0"><li>選擇職業</li><li>找出工作問題</li><li>使用 <a href="#/m7/builder">Prompt Builder</a></li><li>將 Prompt 複製至 AI 工具</li><li>生成網站原型</li><li>測試至少一項功能</li><li>提出至少一項修改需求</li></ol>' +
      '<h4 class="mt">🎤 作品展示（35–45 分鐘）分享重點</h4>' + FM.ul('選擇的職業、想解決的問題、使用的 AI 工具、完成的作品、發現的問題、未來可以改善的地方') + '</div></div></div>' +
      '<div class="card mt"><div class="row between"><h3 class="mb0">📏 教師評分規準（總分 100）</h3><span class="small muted">程式碼的複雜程度不是主要評分依據</span></div><div class="table-wrap mt"><table class="table"><thead><tr><th>評分向度</th><th class="num">配分</th><th>優秀（90–100%）</th><th>良好（70–89%）</th><th>基礎（50–69%）</th><th>待加強（&lt;50%）</th><th class="num">得分</th></tr></thead><tbody>' +
      RUBRIC.map(([n, pts, lv], i) => '<tr><th>' + n + '</th><td class="num">' + pts + '</td>' + lv.map((x) => '<td class="small">' + x + '</td>').join('') + '<td><input class="input" type="number" min="0" max="' + pts + '" data-score="' + i + '" value="' + (a.score[i] != null ? a.score[i] : '') + '" style="width:76px" aria-label="' + n + '得分"></td></tr>').join('') +
      '</tbody></table></div><div class="row between mt"><span class="small faint">教師可直接在此試算分數（僅存於此瀏覽器，不會上傳）。</span><b style="font-size:1.4rem">總分：<span id="scoreTotal">0</span> / 100</b></div></div>';
    const total = () => {
      let t = 0;
      FM.$$('[data-score]', root).forEach((el) => {
        const i = +el.dataset.score, max = RUBRIC[i][1];
        let v = el.value === '' ? null : FM.clamp(Math.round(FM.num(el.value)), 0, max);
        if (v !== null && String(v) !== el.value) el.value = v;
        a.score[i] = v; t += v || 0;
      });
      FM.$('#scoreTotal', root).textContent = t;
      FM.$('#selfCount', root).textContent = '已完成 ' + Object.values(a.self).filter(Boolean).length + ' / ' + SELF.length + ' 項';
      FM.save();
    };
    root.addEventListener('input', (e) => {
      if (e.target.closest('#subForm')) { a.f = FM.readForm(FM.$('#subForm', root), 1500); FM.save(); }
      if (e.target.closest('[data-score]')) total();
    });
    root.addEventListener('change', (e) => { const c = e.target.closest('[data-self]'); if (c) { a.self[c.dataset.self] = c.checked; if (Object.values(a.self).filter(Boolean).length === SELF.length) FM.award('assess_self', 30, '完成自我檢核表'); total(); } });
    root.addEventListener('click', (e) => {
      if (e.target.closest('[data-fillprompt]')) {
        const pf = FM.state.prompt.fields || {};
        const map = { career: pf.career, problem: pf.problem, pname: pf.site, features: pf.features, prompt: FM.buildPrompt(pf, FM.state.prompt.variant || 0) };
        FM.$$('#subForm [name]', root).forEach((el) => { if (map[el.name] && !el.value) el.value = map[el.name]; });
        a.f = FM.readForm(FM.$('#subForm', root), 1500); FM.save(); FM.toast('已帶入（只填入空白欄位）', 'ok');
      }
      if (e.target.closest('[data-subdl]')) { FM.download('my-ai-project-submission.txt', subText()); FM.award('assess_sub', 40, '完成課堂專案繳交'); }
      if (e.target.closest('[data-subprint]')) {
        const d = document.createElement('div');
        d.className = 'card';
        d.innerHTML = '<h2>我的未來職業 × AI 創造挑戰</h2>' + SUB.map(([k, l]) => '<p><b>' + l + '：</b><br>' + esc(a.f[k] || '').replace(/\n/g, '<br>') + '</p>').join('');
        FM.printEl(d);
      }
    });
    total();
  }
  function subText() {
    const a = FM.state.assess;
    return ['【我的未來職業 × AI 創造挑戰】繳交內容', ''].concat(SUB.map(([k, l]) => '■ ' + l + '\n' + ((a.f && a.f[k]) || '（未填寫）') + '\n')).concat(['■ 自我檢核', SELF.map((t, i) => (a.self && a.self[i] ? '[✓] ' : '[ ] ') + t).join('\n')]).join('\n');
  }

  FM.register('assess', { render: renderAssess, title: '課堂任務與評量', icon: '🏆' });
})();
