/* =========================================================
   Mission 02｜Discover Yourself — 職涯興趣探索問卷
   參考 Holland RIASEC 架構設計的「課堂探索工具」，
   不是正式心理測驗或專業職涯鑑定。推薦結果為規則式計算。
   ========================================================= */
(function () {
  'use strict';
  const FM = (window.FM = window.FM || {});
  const esc = FM.esc;

  const RIASEC = {
    R: { name: '實作型', en: 'Realistic', icon: '🔧', color: '#F59E0B',
      traits: '喜歡動手操作、使用工具與設備，重視具體成果，偏好看得見、摸得到的工作。',
      strengths: '動手實作、空間與機械理解、耐心與專注、解決實際問題',
      improve: '口語表達與簡報、團隊溝通、把經驗整理成文字',
      majors: '機械工程、電機工程、土木工程、農業相關、運動科學、餐飲廚藝',
      ai: '智慧製造與機器人、物聯網感測資料、AI 影像檢測、智慧農業',
      res: '動手做專題、自造者空間（Maker）、技藝競賽、實作型線上課程',
      act: '參加機器人或科學社團、修理或組裝小物、參與技藝課程、做一個實體作品' },
    I: { name: '研究型', en: 'Investigative', icon: '🔬', color: '#22D3EE',
      traits: '好奇心強，喜歡觀察、分析與探究原因，享受解開難題與學習新知識。',
      strengths: '邏輯分析、獨立思考、資料判讀、持續鑽研',
      improve: '把複雜想法說得讓別人聽懂、團隊合作、接受不完美就先行動',
      majors: '資訊工程、醫學、生命科學、物理、化學、數學、統計、心理學',
      ai: 'AI 資料分析、科學研究輔助、模型評估、AI 查證與研究方法',
      res: '科普書籍與影片、科展與專題研究、開放式線上課程、學術營隊',
      act: '做一個小型研究或科展、參加數理或資訊競賽、閱讀科普書並寫心得、學習資料分析' },
    A: { name: '藝術型', en: 'Artistic', icon: '🎨', color: '#F472B6',
      traits: '富有想像力與創意，喜歡自由表達，重視美感、原創與獨特性。',
      strengths: '創意發想、美感判斷、表達與說故事、跳脫框架思考',
      improve: '時間與進度管理、接受回饋修改作品、基礎商業與著作權觀念',
      majors: '設計、建築、傳播、多媒體動畫、音樂、戲劇、文學、外語',
      ai: 'AI 圖像與影音生成、創意發想輔助、互動設計原型、內容創作',
      res: '作品集平台、創作社群、設計與藝術工作坊、競賽與展覽',
      act: '建立個人作品集、參加創作或設計比賽、為社團設計海報或影片、嘗試 AI 創作並思考著作權' },
    S: { name: '社會型', en: 'Social', icon: '🤝', color: '#10B981',
      traits: '關心他人，喜歡幫助、教導與合作，擅長傾聽並在互動中獲得成就感。',
      strengths: '同理心、溝通協調、團隊合作、照顧與引導他人',
      improve: '設定界線與照顧自己、數據與邏輯分析、在衝突中做決定',
      majors: '教育、護理、社會工作、心理、醫學相關、運動保健、觀光餐旅',
      ai: 'AI 輔助教學與衛教、個人化學習、服務流程優化、AI 倫理與照護',
      res: '志工服務、營隊輔導員、同儕輔導訓練、服務學習課程',
      act: '參加志工服務、擔任小老師或營隊隊輔、加入服務性社團、練習傾聽與帶領討論' },
    E: { name: '企業型', en: 'Enterprising', icon: '🚀', color: '#8B5CF6',
      traits: '喜歡領導、說服與推動事情，勇於冒險，重視影響力與目標達成。',
      strengths: '領導與決策、說服與表達、行動力、整合資源',
      improve: '細節與風險評估、傾聽不同意見、耐心處理重複性工作',
      majors: '企業管理、行銷、財務金融、法律、公共行政、國際企業',
      ai: 'AI 創業與一人公司、AI 行銷、商業數據分析、AI 專案管理',
      res: '創業與商業競賽、辯論與模擬聯合國、商業個案、領導力營隊',
      act: '擔任幹部或活動總召、參加商業企劃競賽、在校內辦一次義賣、練習簡報與辯論' },
    C: { name: '事務型', en: 'Conventional', icon: '🗂️', color: '#3B82F6',
      traits: '做事有條理、細心可靠，喜歡清楚的規則與流程，擅長整理資料與規劃。',
      strengths: '細心精確、組織規劃、資料整理、遵守流程與承諾',
      improve: '面對變化的彈性、創意發想、主動表達意見',
      majors: '會計、資訊管理、統計、財務金融、公共行政、物流管理',
      ai: '工作流程自動化、AI 資料整理、數位文書與流程管理、資料品質管理',
      res: '試算表與資料處理課程、證照學習、專案管理入門',
      act: '負責社團帳目或資料管理、學習試算表與簡單自動化、規劃活動流程表、練習整理筆記系統' }
  };
  const ORDER = ['R', 'I', 'A', 'S', 'E', 'C'];

  /* 18 題；每個選項對應一或兩個興趣向度的分數 */
  const QUESTIONS = [
    { cat: '個人興趣', q: '放假時，你最想做哪件事？', o: [['組裝模型、修東西或做手作', { R: 2 }], ['看科普影片或研究一個好奇的主題', { I: 2 }], ['畫畫、寫作、拍影片或玩音樂', { A: 2 }], ['和朋友聚會或參加志工活動', { S: 2 }]] },
    { cat: '擅長科目', q: '你比較喜歡或擅長哪類科目？', o: [['數學、物理、化學等需要推理的科目', { I: 2 }], ['美術、音樂、國文寫作', { A: 2 }], ['公民、歷史等討論社會議題的科目', { S: 1, E: 1 }], ['生活科技、體育、需要動手的課', { R: 2 }]] },
    { cat: '喜歡的活動', q: '學校辦活動，你最想負責哪個工作？', o: [['擔任總召，規劃並帶領大家', { E: 2 }], ['管理預算、整理報名資料與流程表', { C: 2 }], ['設計海報、布置會場或拍攝紀錄', { A: 2 }], ['搭設器材、處理音響燈光', { R: 2 }]] },
    { cat: '工作環境', q: '你理想中的工作環境是？', o: [['戶外、工廠或實驗室，可以動手操作', { R: 2 }], ['安靜、可以專心思考研究的空間', { I: 2 }], ['熱鬧、可以和很多人互動的地方', { S: 1, E: 1 }], ['制度清楚、分工明確的辦公室', { C: 2 }]] },
    { cat: '人際互動', q: '小組報告時，你通常扮演什麼角色？', o: [['協調大家意見、照顧每個人的感受', { S: 2 }], ['上台報告、說服大家接受我們的想法', { E: 2 }], ['負責查資料、分析內容的正確性', { I: 2 }], ['整理檔案、控管進度與格式', { C: 2 }]] },
    { cat: '創造力', q: '看到一個很無聊的教室布告欄，你會？', o: [['想一個全新的主題重新設計', { A: 2 }], ['提議發起活動，號召同學一起改造', { E: 2 }], ['把資訊分類整理，讓它清楚好讀', { C: 2 }], ['動手修好壞掉的框架和釘子', { R: 2 }]] },
    { cat: '邏輯思考', q: '遇到一道沒看過的難題，你的反應是？', o: [['很興奮，想要拆解問題找出規律', { I: 2 }], ['找同學一起討論，互相幫忙', { S: 2 }], ['先找有沒有類似的範例或步驟可以照做', { C: 2 }], ['直接動手試試看，邊做邊調整', { R: 2 }]] },
    { cat: '問題解決', q: '班上同學起爭執，你比較可能？', o: [['聽雙方說法，幫忙找到彼此能接受的方式', { S: 2 }], ['站出來主持討論，讓事情有結論', { E: 2 }], ['分析爭執的原因，想出合理的規則', { I: 1, C: 1 }], ['用幽默或創意的方式化解氣氛', { A: 2 }]] },
    { cat: '理想生活', q: '你嚮往哪一種生活方式？', o: [['自由彈性，可以發揮創意、做自己喜歡的作品', { A: 2 }], ['穩定規律，生活與工作都有清楚的安排', { C: 2 }], ['有挑戰、有機會帶領團隊或經營自己的事業', { E: 2 }], ['能幫助別人、對社會有貢獻', { S: 2 }]] },
    { cat: '工作價值觀', q: '對你來說，工作最重要的是？', o: [['能不斷學習新知、解決困難問題', { I: 2 }], ['能看到自己親手做出的成果', { R: 2 }], ['能影響別人、達成目標', { E: 2 }], ['能幫助別人、讓別人變得更好', { S: 2 }]] },
    { cat: '對未來的期待', q: '十年後，你希望別人怎麼形容你？', o: [['很有創意、作品很有特色的人', { A: 2 }], ['可靠細心、交給他就放心的人', { C: 2 }], ['技術很強、什麼都會修會做的人', { R: 2 }], ['見解深入、懂很多知識的人', { I: 2 }]] },
    { cat: '喜歡的活動', q: '如果可以參加一個營隊，你會選？', o: [['機器人或自造者營', { R: 2 }], ['醫學、科學或程式營', { I: 2 }], ['設計、影像或音樂創作營', { A: 2 }], ['創業或領袖營', { E: 2 }]] },
    { cat: 'AI 與科技', q: '如果有 AI 助理，你最想用它來做什麼？', o: [['幫我把想法變成圖像、影片或故事', { A: 2 }], ['幫我分析資料、解答我好奇的問題', { I: 2 }], ['幫我整理行程、筆記和待辦事項', { C: 2 }], ['幫我規劃創業點子或活動企劃', { E: 2 }]] },
    { cat: '人際互動', q: '你比較喜歡哪種工作方式？', o: [['大部分時間和人面對面互動', { S: 2 }], ['和團隊討論後，各自專心完成任務', { I: 1, C: 1 }], ['自己安排節奏，自由創作', { A: 2 }], ['在現場實際操作、四處走動', { R: 2 }]] },
    { cat: '問題解決', q: '社團經費不夠，你會怎麼做？', o: [['去找贊助或辦義賣籌錢', { E: 2 }], ['仔細檢查預算，找出可以省的地方', { C: 2 }], ['自己動手做道具，減少採購', { R: 2 }], ['想一個有創意的募款活動', { A: 1, E: 1 }]] },
    { cat: '工作價值觀', q: '哪一種成就感最吸引你？', o: [['被感謝：「謝謝你幫助了我」', { S: 2 }], ['被肯定：「這個發現很厲害」', { I: 2 }], ['被欣賞：「這個作品好有感覺」', { A: 2 }], ['被信任：「這件事交給你最放心」', { C: 2 }]] },
    { cat: '工作環境', q: '你比較喜歡哪種任務？', o: [['步驟明確、能準確完成的任務', { C: 2 }], ['需要說服別人、談判協商的任務', { E: 2 }], ['需要照顧、教導或陪伴他人的任務', { S: 2 }], ['需要操作工具或設備的任務', { R: 2 }]] },
    { cat: '對未來的期待', q: '你最想在未來解決哪一類問題？', o: [['讓城市、交通或設備運作得更好', { R: 1, I: 1 }], ['讓人們更健康、更快樂', { S: 2 }], ['創造新的商業模式或產品', { E: 2 }], ['讓世界更美、更有趣', { A: 2 }]] }
  ];

  /** 計算六大向度分數（0–100） */
  function score(answers) {
    const raw = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
    const max = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
    QUESTIONS.forEach((q, i) => {
      ORDER.forEach((k) => { max[k] += Math.max(0, ...q.o.map((o) => o[1][k] || 0)); });
      const a = answers[i];
      if (a !== undefined && q.o[a]) Object.entries(q.o[a][1]).forEach(([k, v]) => { raw[k] += v; });
    });
    const pct = {};
    ORDER.forEach((k) => { pct[k] = max[k] ? Math.round((raw[k] / max[k]) * 100) : 0; });
    const top = ORDER.slice().sort((a, b) => pct[b] - pct[a] || ORDER.indexOf(a) - ORDER.indexOf(b));
    return { raw, pct, top, code: top.slice(0, 3).join('') };
  }

  /** 依興趣分數推薦職業（規則式）並產生推薦原因 */
  function recommend(pct, n = 5) {
    const w = [1, 0.6, 0.3];
    return FM.careers.map((c) => {
      const letters = c.riasec.split('');
      const s = letters.reduce((acc, L, i) => acc + (pct[L] || 0) * w[i], 0) / 1.9;
      return { c, s };
    }).sort((a, b) => b.s - a.s).slice(0, n).map(({ c, s }) => {
      const parts = c.riasec.split('').slice(0, 2).map((L) => '「' + RIASEC[L].name + '」（你的分數 ' + pct[L] + '）');
      return { career: c, match: Math.round(s), reason: '這個職業主要需要 ' + parts.join(' 與 ') + ' 的特質。' + c.intro };
    });
  }

  FM.riasec = { RIASEC, ORDER, QUESTIONS, score, recommend };

  /* ---------------- 介面 ---------------- */
  let qi = 0, view = null;

  function render(root) {
    const st = FM.state.riasec;
    if (view === null) view = st.done ? 'result' : 'intro';
    const m = FM.mission('m2');
    root.innerHTML = FM.missionHead(m, '透過 18 道情境題，認識自己的興趣傾向，並找到可能適合探索的職業與科系。') +
      '<div class="mt">' + FM.callout('warn', '📝', '<p><b>重要說明：</b>本問卷參考 Holland RIASEC 職業興趣架構設計，是<b>課堂探索工具</b>，不是正式心理測驗或專業職涯鑑定。結果只是「可以探索的方向」，不代表你只能選這些職業。興趣會隨經驗改變，歡迎多次重新探索。</p><p class="small">問卷不詢問性別、家庭背景等資料，推薦也不會依這些條件做限制。</p>') + '</div>' +
      FM.tnote('15 分鐘活動', '<ul class="dots"><li>請學生用自己的裝置作答（約 6–8 分鐘）。</li><li>邀請 2–3 位自願的學生分享「最高的兩個向度」與一個推薦職業的原因。</li><li>提醒：每個人都是六種類型的組合，沒有好壞之分。</li></ul>') +
      '<div id="qArea" class="mt"></div>';
    draw(root);
  }

  function draw(root) {
    const area = FM.$('#qArea', root);
    if (view === 'intro') {
      area.innerHTML = '<div class="card q-card center"><div style="font-size:3rem">🧭</div><h2>準備好認識自己了嗎？</h2><p class="muted">共 ' + QUESTIONS.length + ' 題，選擇最接近你的選項即可，沒有對錯。可以用鍵盤 1–4 選擇、← → 切換題目。</p>' +
        '<div class="row" style="justify-content:center">' + ORDER.map((k) => '<span class="chip">' + RIASEC[k].icon + ' ' + RIASEC[k].name + '</span>').join('') + '</div>' +
        '<button class="btn btn-primary btn-lg mt" data-act="start">開始探索 →</button></div>';
    } else if (view === 'quiz') {
      const q = QUESTIONS[qi];
      const a = FM.state.riasec.answers[qi];
      const answered = Object.keys(FM.state.riasec.answers).length;
      area.innerHTML = '<div class="card q-card"><div class="row between"><span class="chip chip-cyan">' + esc(q.cat) + '</span><span class="muted">第 ' + (qi + 1) + ' / ' + QUESTIONS.length + ' 題</span></div>' +
        '<div class="progress mt"><span style="width:' + (answered / QUESTIONS.length) * 100 + '%"></span></div>' +
        '<h2 class="mt" style="font-size:1.35rem">' + esc(q.q) + '</h2>' +
        '<div class="q-opts" role="radiogroup" aria-label="選項">' + q.o.map((o, j) => '<button class="q-opt' + (a === j ? ' sel' : '') + '" role="radio" aria-checked="' + (a === j) + '" data-ans="' + j + '"><span class="k">' + (j + 1) + '</span>' + esc(o[0]) + '</button>').join('') + '</div>' +
        '<div class="row between mt"><button class="btn" data-act="prev"' + (qi === 0 ? ' disabled' : '') + '>← 上一題</button>' +
        (answered === QUESTIONS.length ? '<button class="btn btn-success" data-act="finish">查看探索結果 ✨</button>' : '<span class="muted small">已完成 ' + answered + ' 題</span>') +
        '<button class="btn" data-act="next"' + (qi === QUESTIONS.length - 1 ? ' disabled' : '') + '>下一題 →</button></div></div>';
    } else {
      area.innerHTML = resultHtml();
    }
  }

  function resultHtml() {
    const r = score(FM.state.riasec.answers);
    const recs = recommend(r.pct);
    const t1 = RIASEC[r.top[0]], t2 = RIASEC[r.top[1]], low = RIASEC[r.top[5]];
    const majors = Array.from(new Set(recs.flatMap((x) => FM.split(x.career.majors)).slice(0, 10)));
    const skills = Array.from(new Set(recs.flatMap((x) => FM.split(x.career.know)))).slice(0, 10);
    return '<div class="grid g2">' +
      '<div class="card"><div class="card-title"><h3>六大興趣向度雷達圖</h3><span class="spacer"></span>' + FM.ruleTag('規則式計算') + '</div>' +
      FM.charts.radar(ORDER.map((k) => RIASEC[k].name), ORDER.map((k) => r.pct[k]), { title: '六大興趣向度雷達圖' }) +
      '<div class="row" style="justify-content:center">' + ORDER.map((k) => '<span class="chip">' + RIASEC[k].icon + ' ' + RIASEC[k].name + ' <b>' + r.pct[k] + '</b></span>').join('') + '</div></div>' +
      '<div class="card glow"><div class="kicker" style="color:var(--accent-text);font-weight:800;letter-spacing:.15em">YOUR INTEREST CODE</div>' +
      '<div style="font-size:3rem;font-weight:900" class="grad-text">' + r.code + '</div>' +
      '<p><b>' + t1.icon + ' ' + t1.name + '（' + t1.en + '）</b>：' + esc(t1.traits) + '</p>' +
      '<p><b>' + t2.icon + ' ' + t2.name + '（' + t2.en + '）</b>：' + esc(t2.traits) + '</p>' +
      '<div class="grid g2"><div class="detail-sec"><h4>💪 你的可能優勢</h4>' + FM.ul(t1.strengths) + '</div><div class="detail-sec"><h4>🌱 可以加強的能力</h4>' + FM.ul(t1.improve + '、' + low.strengths.split('、')[0] + '（' + low.name + '的長處）') + '</div></div></div>' +
      '</div>' +

      '<div class="section"><div class="section-title"><h2>可能適合探索的五種職業</h2>' + FM.ruleTag() + '</div>' +
      '<p class="muted small">依照你的興趣分數與職業的 Holland 代碼計算相符程度。這是「規則式推薦」，不是 AI 生成，也不是能力評估——任何職業都值得你去了解。</p>' +
      '<div class="grid auto-fill">' + recs.map((x, i) => '<div class="card career-card"><div class="cc-top"><span class="cc-icon">' + x.career.icon + '</span><div><h4>' + (i + 1) + '. ' + esc(x.career.name) + '</h4><span class="cc-cat">' + FM.CATS[x.career.cat].name + '｜代碼 ' + x.career.riasec + '</span></div></div>' +
        '<div class="meter mt" title="興趣相符度"><span style="width:' + x.match + '%"></span></div><div class="small faint">興趣相符度 ' + x.match + '%</div>' +
        '<p class="small"><b>推薦原因：</b>' + esc(x.reason) + '</p><p class="small"><b>AI 應用方向：</b>' + esc(FM.split(x.career.ai).slice(0, 3).join('、')) + '</p>' +
        '<div class="cc-actions"><a class="btn btn-sm" href="#/m3/' + x.career.id + '">查看職業圖鑑</a><button class="btn btn-sm" data-skill="' + x.career.id + '">設為技能樹目標</button></div></div>').join('') + '</div></div>' +

      '<div class="section grid g3">' +
      '<div class="detail-sec"><h4>🎓 相關大學科系</h4>' + FM.ul(majors) + '</div>' +
      '<div class="detail-sec"><h4>📘 相關專業知識與技能</h4>' + FM.ul(skills) + '</div>' +
      '<div class="detail-sec"><h4>🤖 AI 應用方向</h4>' + FM.ul(t1.ai + '、' + t2.ai) + '</div>' +
      '<div class="detail-sec"><h4>📚 建議學習資源類型</h4>' + FM.ul(t1.res + '、' + t2.res.split('、')[0]) + '</div>' +
      '<div class="detail-sec"><h4>🏫 高中階段可以嘗試的活動</h4>' + FM.ul(t1.act + '、' + t2.act.split('、')[0]) + '</div>' +
      '<div class="detail-sec"><h4>🔭 也可以探索</h4><p class="small mb0">與你最不同的類型是「' + low.name + '」。試著了解一個「' + low.name + '」的職業，可能會有意外的發現：' + esc(FM.split(low.majors).slice(0, 3).join('、')) + '。</p></div>' +
      '</div>' +
      '<div class="row mt2"><button class="btn" data-act="edit">✏️ 修改答案</button><button class="btn btn-danger" data-act="restart">🔄 重新探索</button><a class="btn btn-primary" href="#/m3">前往未來職業圖鑑 →</a></div>';
  }

  function bind(root) {
    root.addEventListener('click', (e) => {
      const b = e.target.closest('[data-act],[data-ans],[data-skill]');
      if (!b) return;
      const st = FM.state.riasec;
      if (b.dataset.ans !== undefined) {
        st.answers[qi] = +b.dataset.ans;
        FM.save();
        if (qi < QUESTIONS.length - 1) { qi++; }
        draw(root); return;
      }
      if (b.dataset.skill) { FM.state.skills.career = b.dataset.skill; FM.save(); FM.toast('已設為技能樹目標職業', 'ok'); location.hash = '#/m4'; return; }
      const act = b.dataset.act;
      if (act === 'start') { view = 'quiz'; qi = firstUnanswered(); }
      else if (act === 'prev') qi = Math.max(0, qi - 1);
      else if (act === 'next') qi = Math.min(QUESTIONS.length - 1, qi + 1);
      else if (act === 'finish') {
        st.done = true; view = 'result';
        FM.award('m2_done', 60, '完成職涯興趣探索');
        FM.markDone('m2'); FM.unlockBadge('future_explorer');
      } else if (act === 'edit') { view = 'quiz'; qi = 0; }
      else if (act === 'restart') { st.answers = {}; st.done = false; view = 'quiz'; qi = 0; }
      FM.save();
      draw(root);
      if (act === 'finish') window.scrollTo({ top: 0 });
    });
  }
  function firstUnanswered() {
    for (let i = 0; i < QUESTIONS.length; i++) if (FM.state.riasec.answers[i] === undefined) return i;
    return 0;
  }

  /** 鍵盤操作：1–4 選擇、←→ 換題 */
  function onKey(e) {
    if (view !== 'quiz' || location.hash.indexOf('#/m2') !== 0) return;
    if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
    const root = document.getElementById('view');
    if (/^[1-4]$/.test(e.key)) { const btn = FM.$('[data-ans="' + (+e.key - 1) + '"]', root); if (btn) btn.click(); }
    else if (e.key === 'ArrowRight' && !e.altKey) { const b = FM.$('[data-act="next"]', root); if (b && !b.disabled) b.click(); }
    else if (e.key === 'ArrowLeft' && !e.altKey) { const b = FM.$('[data-act="prev"]', root); if (b && !b.disabled) b.click(); }
  }
  if (typeof document !== 'undefined') document.addEventListener('keydown', onKey);

  FM.register('m2', {
    render(root) { render(root); bind(root); },
    demo() {
      const demo = [2, 1, 2, 1, 2, 0, 0, 3, 0, 0, 0, 2, 0, 2, 3, 2, 1, 3];
      FM.state.riasec.answers = {}; demo.forEach((v, i) => { FM.state.riasec.answers[i] = v; });
      FM.state.riasec.done = true; view = 'result';
    },
    resetView() { view = null; }
  });
})();
