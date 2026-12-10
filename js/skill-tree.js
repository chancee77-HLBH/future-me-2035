/* =========================================================
   Mission 04｜Unlock Your Skills — RPG 風格職涯技能樹
   技能進度為學生「自我評估」，不代表正式能力認證。
   ========================================================= */
(function () {
  'use strict';
  const FM = (window.FM = window.FM || {});
  const esc = FM.esc;

  const BRANCHES = {
    domain: { name: '專業知識', en: 'Domain Knowledge', icon: '📘', color: '#F59E0B' },
    ai: { name: 'AI 應用能力', en: 'AI Literacy', icon: '⚡', color: '#22D3EE' },
    human: { name: '人類核心能力', en: 'Human Skills', icon: '🫀', color: '#10B981' }
  };

  /* id: [branch, name, icon, 說明, 重要性, 先備技能, 高中任務, 大學任務, 職場任務] */
  const RAW = {
    d_industry: ['domain', '產業專業', '🏭', '理解目標產業如何運作：工作流程、專業術語、法規與顧客需求。', '專業知識讓你能判斷 AI 的答案是否正確、是否適用於真實情境。', '', '閱讀產業新聞、訪談一位從業人員', '修習核心專業課程、參與實習', '累積實務經驗、成為領域專家'],
    d_math: ['domain', '數學與邏輯', '📐', '運用數字、統計與邏輯推理分析問題。', '看懂數據與圖表、判斷 AI 的分析是否合理的基礎。', '', '把數學與統計學紮實、練習用試算表分析資料', '修習統計、程式邏輯或量化分析課程', '用數據支持決策並向他人說明'],
    d_biz: ['domain', '商業知識', '💼', '理解成本、營收、行銷與顧客價值等商業概念。', '不論在哪個產業，都需要理解自己的工作如何創造價值。', 'd_math', '參加商業企劃競賽、學習記帳與成本計算', '修習管理、行銷、財務入門課程', '參與專案預算與商業決策'],
    d_it: ['domain', '資訊科技', '💻', '理解電腦、網路、資料與軟體運作的基本原理。', '能更有效地使用 AI 工具，也能理解資安風險與技術限制。', 'd_math', '修習資訊科技課、嘗試基礎程式設計', '修習程式設計、資料庫或資訊管理課程', '能與工程團隊溝通並導入數位工具'],
    d_lang: ['domain', '語言能力', '🌏', '中文表達與英文等外語的閱讀、寫作與溝通能力。', '清楚的語言能力＝清楚的 Prompt；英文也能讓你取得更多第一手資訊。', '', '大量閱讀、練習寫作與英文', '閱讀原文資料、參與國際交流', '跨國溝通、撰寫專業文件'],
    d_cert: ['domain', '專業證照', '📜', '依職業需要取得的法定執照或專業認證。', '許多專業（醫療、法律、會計等）必須有執照才能執業，並承擔法律責任。', 'd_industry', '了解目標職業需要哪些證照與報考條件', '修習相關課程並準備考試', '取得執照並持續進修'],
    a_prompt: ['ai', 'Prompt Engineering', '✍️', '用清楚、結構化的語言向 AI 描述角色、背景、任務、限制與輸出格式。', '同樣的 AI，Prompt 品質決定結果品質。', 'd_lang', '用 Prompt Builder 練習寫出結構化指令', '在專題中系統性比較不同 Prompt 的效果', '建立團隊的 Prompt 範本庫'],
    a_data: ['ai', 'AI 資料整理', '🗃️', '用 AI 協助整理、分類、摘要與分析資料。', '大量節省整理資料的時間，讓你專注在判斷與決策。', 'd_math', '用 AI 摘要一篇文章並自己核對', '用 AI 協助分析專題資料', '設計資料整理流程並確保品質'],
    a_content: ['ai', 'AI 內容生成', '📝', '用 AI 產生文字、簡報、企劃等內容草稿，並由人修改與確認。', '加快產出速度，但需要判斷品質、真實性與著作權。', 'a_prompt', '用 AI 產生報告大綱並自己改寫', '在專題中使用 AI 並註明使用方式', '建立內容審核與品質標準'],
    a_image: ['ai', 'AI 圖像生成', '🖼️', '用 AI 產生或編輯圖像、設計素材與視覺概念。', '快速產生視覺概念，但需理解著作權、肖像權與原創性。', 'a_prompt', '嘗試用 AI 產生海報概念並說明修改理由', '在設計作業中比較 AI 與手繪的優缺點', '在符合著作權規範下應用於工作'],
    a_code: ['ai', 'AI 程式開發', '👨‍💻', '在 AI 協助下閱讀、撰寫、測試與修改程式。', '讓你能理解並檢查 AI 產生的程式，而不是只會複製貼上。', 'd_it', '學習基礎程式概念並請 AI 解釋程式碼', '修習程式課程，用 AI 輔助完成專題', '用 AI 提升開發效率並審查程式品質'],
    a_vibe: ['ai', 'Vibe Coding', '⚡', '用自然語言描述需求，讓 AI 產生可運作的數位工具原型，再測試與修改。', '把想法快速變成可以展示與驗證的產品原型。', 'a_prompt,d_it', '用 Prompt Builder 做出第一個網站原型', '用 Vibe Coding 做出課程或社團工具', '為工作打造自動化小工具'],
    a_agent: ['ai', 'AI Agent', '🦾', '讓 AI 依目標規劃步驟、使用工具並執行多步驟任務，人負責監督。', '未來工作可能是「指揮多個 AI 助理」，需要學會分派與監督。', 'a_prompt,a_auto', '了解 AI Agent 的概念與風險', '在受控環境中嘗試 AI Agent 工具', '設計並監督 AI Agent 工作流程'],
    a_auto: ['ai', '工作流程自動化', '🔁', '把重複性工作設計成自動化流程。', '節省大量重複工作的時間，把精力留給有價值的事。', 'a_data,d_it', '找出生活中重複的工作，想想如何自動化', '用工具串接資料流程完成專題', '重新設計工作流程並評估風險'],
    a_verify: ['ai', '資料查證', '🔍', '檢查 AI 產生的內容是否正確：找原始來源、交叉比對、辨識幻覺。', 'AI 會出錯，查證能力是安全使用 AI 的關鍵。', 'h_critical', '練習為 AI 的回答找出原始來源', '在報告中標示資料來源並交叉查證', '建立團隊查證流程並對內容負責'],
    a_ethics: ['ai', 'AI 安全與倫理', '⚖️', '了解個資保護、著作權、偏誤、資訊安全與 AI 使用規範。', '避免傷害他人、洩漏資料或違法，是專業工作者的責任。', 'a_verify', '學習哪些資料不能輸入 AI 工具', '參與 AI 倫理議題討論', '遵守並協助制定組織 AI 使用規範'],
    h_create: ['human', '創造力', '💡', '提出新想法、用不同角度解決問題。', 'AI 擅長重組既有內容，真正新穎、有意義的創意仍來自人。', '', '參加創作或發明活動', '跨領域合作專題', '提出創新的產品或解決方案'],
    h_critical: ['human', '批判性思考', '🧐', '質疑、分析與評估資訊，形成有根據的判斷。', '面對大量 AI 內容，判斷什麼是真的、什麼是好的更加重要。', '', '練習辨識假新聞與錯誤推論', '撰寫有論證的報告', '在決策中權衡證據與風險'],
    h_comm: ['human', '溝通能力', '🗣️', '清楚表達想法、傾聽他人並調整說法。', '說清楚需求是寫好 Prompt 的基礎，也是與人合作的核心。', '', '上台報告、參加辯論或演講', '主持小組討論、做專題簡報', '與客戶和跨部門溝通'],
    h_team: ['human', '團隊合作', '🤝', '與不同背景的人分工、協調並共同完成目標。', '複雜的工作需要團隊，AI 也成為團隊的一部分。', 'h_comm', '參與社團與小組專題', '跨系合作專題', '在跨職能團隊中協作'],
    h_empathy: ['human', '同理心', '🫶', '理解他人的感受與需求。', '設計產品、照顧病人、服務顧客都需要理解人。', '', '參加志工服務、練習傾聽', '進行使用者訪談或服務學習', '以使用者與顧客為中心工作'],
    h_lead: ['human', '領導能力', '🧭', '設定方向、激勵他人並為結果負責。', 'AI 能執行任務，但需要人設定目標、做決策與承擔責任。', 'h_comm,h_team', '擔任幹部或活動負責人', '帶領專題團隊', '帶領專案與團隊'],
    h_solve: ['human', '問題解決能力', '🧩', '定義問題、找出原因、提出並測試解決方案。', '先定義對問題，AI 才能幫上忙。', 'h_critical', '用「問題→原因→方案→測試」完成一個小專題', '在專題中反覆測試與改進', '解決真實工作中的複雜問題'],
    h_adapt: ['human', '適應能力', '🌊', '面對變化時調整心態與方法。', '科技變化快速，能適應的人更能抓住新機會。', 'h_learn', '嘗試新的學習方式與活動', '參與實習或交換，適應新環境', '在組織變革中調整角色'],
    h_learn: ['human', '自主學習', '📚', '主動設定學習目標、找資源並持續進步。', 'AI 時代的技能更新很快，終身學習是最重要的能力之一。', '', '設定一個自學目標並完成', '用多元資源自主學習新技能', '持續進修，規劃自己的學習路徑']
  };

  const SKILLS = {};
  Object.entries(RAW).forEach(([id, r]) => {
    SKILLS[id] = { id, branch: r[0], name: r[1], icon: r[2], desc: r[3], why: r[4], pre: r[5] ? r[5].split(',') : [], hs: r[6], uni: r[7], work: r[8] };
  });
  FM.SKILLS = SKILLS;

  /** 先備深度（用來排列層級與學習順序） */
  function depth(id, seen = {}) {
    if (seen[id]) return 0;
    seen[id] = true;
    const s = SKILLS[id];
    return s.pre.length ? 1 + Math.max(...s.pre.map((p) => depth(p, seen))) : 0;
  }
  /** 建議學習順序：依先備深度排序 */
  function order(ids) { return ids.slice().sort((a, b) => depth(a) - depth(b)); }
  FM.skillOrder = order;

  let sel = null;

  function currentCareer() {
    let id = FM.state.skills.career;
    if (!id || !FM.careerById(id)) {
      if (FM.state.favorites[0]) id = FM.state.favorites[0];
      else if (FM.state.riasec.done && FM.riasec) id = FM.riasec.recommend(FM.riasec.score(FM.state.riasec.answers).pct, 1)[0].career.id;
      else id = 'swe';
      FM.state.skills.career = id;
    }
    return FM.careerById(id);
  }

  function render(root) {
    const m = FM.mission('m4');
    const career = currentCareer();
    root.innerHTML = FM.missionHead(m, '選擇目標職業，點亮你的技能樹。點選節點查看技能說明、先備知識與各階段學習任務，並標記自己已具備的技能，找出技能缺口。') +
      '<div class="mt">' + FM.callout('info', 'ℹ️', '技能進度為<b>你的自我評估</b>，用來幫助規劃學習，不代表經過正式能力認證。') + '</div>' +
      FM.tnote('使用建議', '<p>請學生選擇 Mission 02 推薦或自己收藏的職業。提醒：「核心」標記的是該職業特別重要的技能；所有職業都需要 Prompt、查證、倫理、批判思考、溝通與自主學習。</p>') +
      '<div class="card mt"><div class="row"><label for="stCareer"><b>🎯 目標職業：</b></label><select class="select" id="stCareer" style="max-width:320px">' +
      Object.entries(FM.CATS).map(([k, v]) => '<optgroup label="' + v.name + '">' + FM.careers.filter((c) => c.cat === k).map((c) => '<option value="' + c.id + '"' + (c.id === career.id ? ' selected' : '') + '>' + c.icon + ' ' + esc(c.name) + '</option>').join('') + '</optgroup>').join('') +
      '</select><span class="spacer" style="flex:1"></span><span class="chip chip-violet">紫框＝與職業相關</span><span class="chip chip-green">綠色＝已具備</span><span class="chip">淡色＝延伸技能</span></div></div>' +
      '<div class="grid mt split" style="grid-template-columns:minmax(0,2.2fr) minmax(280px,1fr);align-items:start" id="stLayout">' +
      '<div class="tree-wrap" id="treeWrap"><svg class="tree-svg" id="treeSvg" aria-hidden="true"></svg><div class="tree-cols" id="treeCols"></div></div>' +
      '<div class="stack" id="stSide"></div></div>';
    drawTree(root);
    drawSide(root);
    bind(root);
  }

  function drawTree(root) {
    const career = currentCareer();
    const cs = FM.careerSkills(career);
    const owned = FM.state.skills.owned;
    FM.$('#treeCols', root).innerHTML = Object.entries(BRANCHES).map(([bk, b]) => {
      const ids = Object.keys(SKILLS).filter((id) => SKILLS[id].branch === bk);
      const tiers = {};
      ids.forEach((id) => { const d = Math.min(depth(id), 3); (tiers[d] = tiers[d] || []).push(id); });
      return '<div class="tree-col"><h3 style="color:' + b.color + '">' + b.icon + ' ' + b.name + '<br><small class="faint">' + b.en + '</small></h3>' +
        Object.keys(tiers).sort().map((t) => '<div class="tier">' + tiers[t].map((id) => {
          const s = SKILLS[id];
          const rel = cs.all.indexOf(id) >= 0, core = cs.core.indexOf(id) >= 0;
          const cls = ['skill-node', rel ? 'rel' : 'dim', core ? 'core' : '', owned[id] ? 'owned' : '', sel === id ? 'sel' : ''].join(' ');
          return '<button class="' + cls + '" data-skill-id="' + id + '" aria-pressed="' + !!owned[id] + '" aria-label="' + esc(s.name) + (owned[id] ? '（已具備）' : '') + '"><span class="sn-i" aria-hidden="true">' + s.icon + '</span>' + esc(s.name) + '</button>';
        }).join('') + '</div>').join('') + '</div>';
    }).join('');
    requestAnimationFrame(() => drawLinks(root));
  }

  /** 依節點位置畫出先備技能連線 */
  function drawLinks(root) {
    const wrap = FM.$('#treeWrap', root), svg = FM.$('#treeSvg', root);
    if (!wrap || !svg) return;
    const box = wrap.getBoundingClientRect();
    const owned = FM.state.skills.owned;
    const cs = FM.careerSkills(currentCareer());
    let paths = '';
    Object.values(SKILLS).forEach((s) => {
      s.pre.forEach((p) => {
        const a = FM.$('[data-skill-id="' + p + '"]', root), b = FM.$('[data-skill-id="' + s.id + '"]', root);
        if (!a || !b) return;
        const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
        const x1 = ra.left + ra.width / 2 - box.left, y1 = ra.bottom - box.top;
        const x2 = rb.left + rb.width / 2 - box.left, y2 = rb.top - box.top;
        const my = (y1 + y2) / 2;
        const cls = owned[p] && owned[s.id] ? 'lit' : cs.all.indexOf(s.id) >= 0 ? 'rel' : '';
        paths += '<path class="' + cls + '" d="M' + x1 + ',' + y1 + ' C' + x1 + ',' + my + ' ' + x2 + ',' + my + ' ' + x2 + ',' + y2 + '"/>';
      });
    });
    svg.innerHTML = paths;
  }

  function drawSide(root) {
    const career = currentCareer();
    const cs = FM.careerSkills(career);
    const owned = FM.state.skills.owned;
    const have = cs.all.filter((id) => owned[id]);
    const gaps = order(cs.all.filter((id) => !owned[id]));
    const pct = Math.round((have.length / cs.all.length) * 100);
    let detail = '<div class="card"><p class="muted mb0">👆 點選任一技能節點，查看說明與學習任務。</p></div>';
    if (sel && SKILLS[sel]) {
      const s = SKILLS[sel];
      const core = cs.core.indexOf(sel) >= 0, rel = cs.all.indexOf(sel) >= 0;
      const imp = core ? '核心技能：「' + career.name + '」特別需要這項能力。' : rel ? '通用技能：幾乎所有職業都需要。' : '延伸技能：不是此職業的重點，但能帶來跨領域優勢。';
      detail = '<div class="card glow"><div class="card-title"><span style="font-size:1.8rem">' + s.icon + '</span><div><h3>' + esc(s.name) + '</h3><span class="small" style="color:' + BRANCHES[s.branch].color + '">' + BRANCHES[s.branch].name + '</span></div></div>' +
        '<p>' + esc(s.desc) + '</p><div class="detail-sec"><h4>⭐ 重要性</h4><p class="small mb0">' + esc(s.why) + '<br><b>' + esc(imp) + '</b></p></div>' +
        '<div class="detail-sec mt"><h4>🔗 先備知識</h4>' + (s.pre.length ? '<div class="row">' + s.pre.map((p) => '<button class="chip ' + (owned[p] ? 'chip-green' : '') + '" data-skill-id="' + p + '">' + (owned[p] ? '✓ ' : '') + esc(SKILLS[p].name) + '</button>').join('') + '</div>' : '<p class="small mb0">無，可以直接開始！</p>') + '</div>' +
        '<div class="detail-sec mt"><h4>🗺️ 學習任務</h4><ul class="dots small"><li><b>高中：</b>' + esc(s.hs) + '</li><li><b>大學：</b>' + esc(s.uni) + '</li><li><b>職場：</b>' + esc(s.work) + '</li></ul></div>' +
        '<button class="btn btn-block mt ' + (owned[sel] ? '' : 'btn-success') + '" data-toggle="' + sel + '">' + (owned[sel] ? '取消標記' : '✓ 我已具備這項技能（自我評估）') + '</button></div>';
    }
    FM.$('#stSide', root).innerHTML = detail +
      '<div class="card"><div class="card-title"><h3>' + career.icon + ' ' + esc(career.name) + ' 技能進度</h3></div>' +
      '<div class="row between"><span class="small muted">已具備 ' + have.length + ' / ' + cs.all.length + ' 項相關技能</span><b style="color:var(--accent-text)">' + pct + '%</b></div><div class="meter green mt"><span style="width:' + pct + '%"></span></div>' +
      '<h4 class="mt">🧭 我的技能缺口與建議學習順序</h4>' +
      (gaps.length ? '<ol class="small" style="padding-left:1.3em;margin:0">' + gaps.map((id) => '<li><button class="star-btn" style="border:0;padding:2px 0;color:var(--text)" data-skill-id="' + id + '">' + SKILLS[id].icon + ' ' + esc(SKILLS[id].name) + (cs.core.indexOf(id) >= 0 ? ' <span class="chip chip-violet small">核心</span>' : '') + '</button></li>').join('') + '</ol>' : '<p class="small" style="color:var(--green)">🎉 你已標記所有相關技能！可以挑戰延伸技能。</p>') +
      '<p class="small faint mt mb0">排序依據：先備技能較少的排前面（規則式建議）。</p></div>';
  }

  function bind(root) {
    FM.$('#stCareer', root).addEventListener('change', (e) => {
      FM.state.skills.career = e.target.value; sel = null; FM.save(); drawTree(root); drawSide(root);
    });
    root.addEventListener('click', (e) => {
      const n = e.target.closest('[data-skill-id]');
      if (n) { sel = n.dataset.skillId; drawTree(root); drawSide(root); return; }
      const t = e.target.closest('[data-toggle]');
      if (t) {
        const id = t.dataset.toggle;
        const owned = FM.state.skills.owned;
        if (owned[id]) delete owned[id];
        else {
          owned[id] = true;
          FM.award('m4_sk_' + id, 10, '解鎖技能：' + SKILLS[id].name);
        }
        const cs = FM.careerSkills(currentCareer());
        if (cs.all.filter((x) => owned[x]).length >= 5) { FM.markDone('m4'); FM.unlockBadge('skill_architect'); }
        FM.save();
        drawTree(root); drawSide(root);
        if (owned[id]) {
          const node = FM.$('.tree-cols [data-skill-id="' + id + '"]', root);
          if (node && !FM.reduced()) node.classList.add('unlock');
        }
      }
    });
    const onResize = () => { if (document.body.contains(root)) drawLinks(root); else window.removeEventListener('resize', onResize); };
    window.addEventListener('resize', onResize);
  }

  FM.register('m4', {
    render,
    demo() {
      FM.state.skills.career = 'cafe_owner';
      FM.state.skills.owned = { d_lang: true, h_comm: true, h_create: true, a_prompt: true, h_team: true, d_math: true };
    }
  });
})();
