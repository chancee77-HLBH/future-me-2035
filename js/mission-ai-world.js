/* =========================================================
   Mission 01｜Welcome to the Future — AI 時代的未來世界
   ========================================================= */
(function () {
  'use strict';
  const FM = (window.FM = window.FM || {});
  const esc = FM.esc;

  const CONCEPTS = [
    { icon: '🤖', t: '什麼是人工智慧（AI）？', b: '讓電腦表現出「看起來有智慧」的能力，例如辨識圖片、理解語言、做出預測或決策。現代 AI 多半是從大量資料中「學習規律」，而不是由人一條一條寫好規則。', ex: '手機相簿自動辨識人臉、地圖預測塞車時間。' },
    { icon: '✨', t: '什麼是生成式 AI？', b: '能「產生新內容」的 AI，例如文字、圖片、程式碼、音樂或影片。它根據學到的語言與圖像規律，預測最可能接續的內容，所以看起來很流暢，但不保證正確。', ex: '請 AI 寫一封信、畫一張海報、寫一段網頁程式。' },
    { icon: '⚙️', t: 'AI 與傳統自動化有什麼不同？', b: '傳統自動化依照「固定規則」執行重複工作（如果 A 就做 B）；AI 能處理較模糊、多變的情況，例如理解一段沒有固定格式的文字。但 AI 的結果帶有不確定性，需要人檢查。', ex: '自動販賣機＝傳統自動化；能聽懂各種說法的客服機器人＝AI。' },
    { icon: '🔄', t: 'AI 如何改變工作流程？', b: '工作被拆成許多「任務」，AI 先接手其中重複、資料量大的部分（整理、草稿、初步分析），人轉向定義問題、判斷、溝通與負責。工作流程從「人做全部」變成「人設計流程＋AI 協作＋人審核」。', ex: '行銷企劃：過去花 3 小時寫文案初稿，現在 AI 給 5 個版本，人花時間挑選、修改與確認品牌調性。' },
    { icon: '🏭', t: 'AI 如何影響各行各業？', b: '不只是科技業。金融、醫療、法律、教育、餐飲、農業、物流都在導入 AI。影響方式通常是「改變部分任務」而不是「整個職業消失」，同時也會產生新的工作與新的能力需求。', ex: '農夫用影像辨識找病蟲害、律師用 AI 檢索判決、廚師用 AI 計算成本。' },
    { icon: '🧰', t: 'AI 可以協助哪些工作？', b: '資料整理與摘要、文字與圖像草稿、翻譯、程式碼產生、模式辨識、預測與建議、回答常見問題、把想法快速做成原型。', ex: '不會寫程式的人，也能用自然語言請 AI 做出網站原型（Vibe Coding）。' },
    { icon: '⚠️', t: 'AI 有哪些限制？', b: '會「幻覺」（自信地說出錯誤內容）、可能帶有資料偏誤、不了解你沒說清楚的脈絡、不能承擔法律與道德責任、可能洩漏你輸入的敏感資料、對最新資訊不一定掌握。', ex: 'AI 可能編造不存在的研究報告或判決，因此重要內容一定要查證。' },
    { icon: '🫀', t: '未來人類需要哪些能力？', b: '專業知識（判斷 AI 對不對）、AI 應用能力（知道怎麼用、何時不用）、人類核心能力（批判思考、溝通、同理、創造力、合作、責任感、自主學習）。', ex: '未來職場競爭力 ＝ 專業知識 × AI 應用能力 × 人類核心能力（教學概念模型，非實證公式）。' }
  ];

  const TIMELINE = [
    { y: '1970s–1980s', n: '個人電腦', i: '🖥️', type: 'history', d: '電腦從大型機房走進辦公室與家庭，文書處理、試算表改變了辦公方式。', imp: '打字員、會計等工作開始數位化；「會用電腦」成為新的基本能力。' },
    { y: '1990s', n: '網際網路', i: '🌐', type: 'history', d: '全球資訊網普及，資訊可以即時跨國傳遞，電子郵件與網站出現。', imp: '誕生了網頁設計、網路行銷、電子商務等全新職業。' },
    { y: '2006 前後', n: '雲端運算', i: '☁️', type: 'history', d: '企業可以向雲端服務租用運算與儲存資源，不必自建機房。', imp: '小團隊也能做出大型服務，創業門檻降低。' },
    { y: '2007 前後', n: '智慧型手機', i: '📱', type: 'history', d: '觸控智慧型手機普及，人人隨身攜帶上網裝置與 App。', imp: 'App 開發、社群經營、外送與共享經濟等工作型態出現。' },
    { y: '2010s', n: '大數據', i: '📊', type: 'history', d: '大量資料被蒐集與分析，用來預測趨勢、推薦商品、優化營運。', imp: '資料科學家、資料分析師成為熱門職業；個資保護議題受到重視。' },
    { y: '2022 前後', n: '生成式 AI 普及', i: '✨', type: 'history', d: '能產生文字、圖片與程式碼的 AI 工具開放大眾使用，迅速普及。', imp: '各行各業開始思考如何用 AI 提升效率，以及如何查證 AI 內容。' },
    { y: '2024 之後', n: 'AI Agent', i: '🦾', type: 'trend', d: 'AI 不只回答問題，還能依目標規劃步驟、使用工具、執行多步驟任務。目前仍在快速發展中。', imp: '工作者需要學會「分派任務給 AI、監督過程、審核結果」。' },
    { y: '2025 前後', n: 'Vibe Coding', i: '⚡', type: 'trend', d: '用自然語言描述需求，讓 AI 產生與修改程式的開發方式逐漸流行，這個名詞在 2025 年開始被廣泛討論。', imp: '非程式背景的人也能做出數位工具原型，但仍需要測試、資安與專業判斷。' },
    { y: '2035', n: '人機協作的未來', i: '🔭', type: 'future', d: '【未來情境想像】AI 可能像今天的電腦與網路一樣，成為多數工作的基本工具。每個人都可能有多個 AI 助理協助工作。', imp: '【推測】最有競爭力的人，可能是能結合專業、善用 AI、並保有人類判斷與溫度的人。這不是預言，而是讓我們思考的情境。' }
  ];

  const INDUSTRIES = [
    { n: '資訊科技', i: '💻', before: '工程師從零開始撰寫每一行程式，查文件與除錯花費大量時間。', after: 'AI 產生程式草稿與測試，工程師專注在架構設計、審查程式與解決複雜問題。', ai: '程式碼產生、除錯建議、文件撰寫、測試案例', human: '系統架構、資安把關、需求理解、上線責任', tools: 'AI 程式助理、AI Agent、程式碼審查工具', skills: '系統思維、程式審查、資安知識、溝通' },
    { n: '金融', i: '🏦', before: '人工審核大量交易與文件，分析師手動整理財報資料。', after: 'AI 偵測可疑交易、摘要研究報告，人員專注風險判斷與客戶服務。', ai: '詐欺偵測、資料整理、報告摘要、客服問答', human: '風險決策、法規遵循、客戶信任、利益衝突判斷', tools: '風控模型、資料分析平台、對話式 AI', skills: '金融專業、資料判讀、法規、倫理' },
    { n: '會計', i: '🧾', before: '手動輸入發票、對帳與製作報表。', after: 'AI 辨識憑證、自動分錄，會計人員專注分析、查核與顧問服務。', ai: '發票辨識、自動分錄、異常偵測、報表初稿', human: '專業判斷、簽證責任、稅務規劃、客戶溝通', tools: '文字辨識（OCR）、會計自動化系統、試算表 AI', skills: '會計專業、資料分析、法規、溝通' },
    { n: '醫療', i: '🩺', before: '醫師花大量時間寫病歷、逐張判讀影像。', after: 'AI 輔助影像判讀與病歷語音輸入，醫師有更多時間與病人溝通。', ai: '影像判讀輔助、病歷整理、文獻搜尋、用藥提醒', human: '診斷與治療決策、醫療責任、告知病情、醫學倫理', tools: '醫學影像 AI、語音轉文字、臨床決策輔助系統', skills: '醫學專業、AI 限制理解、同理溝通' },
    { n: '護理', i: '💉', before: '護理紀錄與交班資料大量手寫或手動輸入。', after: 'AI 協助紀錄與異常警示，護理師專注臨床觀察與照護。', ai: '紀錄輸入、生命徵象監測警示、排班輔助', human: '臨床觀察、照護處置、病人與家屬支持、緊急應變', tools: '語音紀錄、智慧監測設備、排班系統', skills: '臨床判斷、照護技術、同理心' },
    { n: '法律', i: '⚖️', before: '律師與助理花大量時間翻找判決與審閱契約。', after: 'AI 協助檢索與摘要，律師專注策略、辯護與當事人溝通——但必須查證 AI 引用的判決是否真實。', ai: '判決檢索、契約審閱初稿、文件摘要', human: '法律策略、出庭辯護、保密與倫理、專業責任', tools: '法律資料庫 AI、文件分析工具', skills: '法律專業、查證能力、論證寫作' },
    { n: '教育', i: '🏫', before: '教師一份一份準備教材、出題與批改。', after: 'AI 協助產生教材與個人化練習，教師專注引導、討論與陪伴學生。', ai: '教材與題目產生、批改初稿、個人化練習', human: '理解學生、啟發動機、價值引導、教育判斷', tools: '對話式 AI、適性學習平台、Vibe Coding 教學工具', skills: '教學設計、AI 素養、同理與引導' },
    { n: '餐飲', i: '🍳', before: '憑經驗訂貨與排班，菜單成本手算。', after: 'AI 預測來客數與備料、計算成本，廚師與店長專注風味、服務與管理。', ai: '需求預測、成本計算、排班建議、評論整理', human: '風味創新、食品安全、服務溫度、經營決策', tools: '點餐與 POS 系統、試算工具、社群 AI', skills: '餐飲專業、數據管理、創意' },
    { n: '觀光', i: '🧳', before: '旅行社人工排行程、查資料、回覆詢問。', after: 'AI 產生行程草稿與多語回覆，規劃師專注深度體驗與突發狀況處理。', ai: '行程草稿、景點資訊、多語翻譯、預算試算', human: '資訊查證、安全與應變、在地體驗設計', tools: '對話式 AI、翻譯工具、行程規劃工具', skills: '外語、文化理解、查證、應變' },
    { n: '電子商務', i: '🛒', before: '手寫商品描述、自己拍照修圖、人工回覆客服。', after: 'AI 產生商品描述與圖片、自動回覆常見問題，經營者專注選品與品牌。', ai: '商品文案、商品圖、客服、銷售分析', human: '選品、品質把關、客訴處理、消費者權益', tools: '電商平台 AI、圖像生成、客服機器人', skills: '商業思維、內容策略、數據分析' },
    { n: '行銷', i: '📣', before: '企劃人員花大量時間寫文案、做素材、整理數據。', after: 'AI 快速產生多版本素材並分析成效，企劃專注策略、創意與品牌。', ai: '文案與素材產生、數據分析、受眾洞察', human: '品牌策略、創意概念、真實性與合規', tools: '生成式 AI、社群分析工具', skills: '策略思考、創意、數據判讀' },
    { n: '設計', i: '🎨', before: '設計師從草圖開始，素材與修圖花費大量時間。', after: 'AI 快速產生概念草稿與素材，設計師專注概念、美感與品牌一致性。', ai: '草稿產生、去背修圖、配色建議', human: '概念與策略、美感判斷、著作權與原創性', tools: '圖像生成 AI、設計軟體 AI 功能', skills: '設計專業、美感、著作權觀念' },
    { n: '製造業', i: '🏭', before: '人工目視檢查品質、設備壞了才維修。', after: 'AI 影像檢測瑕疵、預測設備維修時間，工程師專注製程改善與安全。', ai: '瑕疵檢測、預測維修、排程最佳化', human: '製程改善、安全管理、異常判斷', tools: '機器視覺、工業物聯網、預測模型', skills: '工程專業、資料判讀、問題解決' },
    { n: '農業', i: '🌾', before: '靠經驗判斷天氣、病蟲害與灌溉時機。', after: 'AI 辨識病蟲害、預測天氣與產量、自動灌溉，農民專注田間管理與品質。', ai: '病蟲害辨識、產量預測、灌溉控制', human: '田間經驗判斷、品質把關、天災應變', tools: '影像辨識、感測器、無人機', skills: '農業專業、科技應用、應變' },
    { n: '物流', i: '🚚', before: '人工排路線與調度，倉庫人員手動揀貨。', after: 'AI 最佳化路線與庫存，倉儲機器人協助揀貨，管理者專注例外處理。', ai: '路線最佳化、需求預測、倉儲調度', human: '突發應變、團隊協調、安全管理', tools: '調度系統、倉儲機器人、預測模型', skills: '供應鏈知識、系統思維、協調' }
  ];

  const QUIZ = [
    { q: '一家會計師事務所導入 AI 自動整理發票。以下哪一個描述最符合「AI 改變任務，而不是直接消滅職業」的觀念？', o: ['會計師這個職業會在一年內完全消失', '整理發票的時間減少，會計師把更多時間放在分析、查核與客戶諮詢', 'AI 會自動承擔財務報表的簽證責任', '只有會寫程式的會計師才有工作'], a: 1, ex: 'AI 通常先接手職業中「重複、規則明確」的任務。專業判斷、簽證責任與客戶信任仍需要人。職業的「內容」會改變，而不是簡單地消失。', c: '任務拆解觀點' },
    { q: '同學請 AI 寫報告，AI 引用了一份「2023 年某大學研究指出……」的資料，但找不到這份研究。最合理的做法是？', o: ['AI 很聰明，應該是真的，直接使用', '刪掉這段，改用自己確認過、能找到原始來源的資料', '把研究年份改掉就好', '請 AI 再說一次，只要它說一樣就代表正確'], a: 1, ex: '這可能是「AI 幻覺」：生成式 AI 會產生看似合理但不存在的內容。重複詢問不等於查證，必須找到原始來源。', c: 'AI 幻覺與資料查證' },
    { q: '小美想當平面設計師，但聽說 AI 會畫圖，所以想放棄。哪個建議最能幫助她？', o: ['放棄設計，改學 AI 就好', '繼續培養設計專業與美感，同時學習用 AI 提升效率，並了解著作權', '完全不要碰 AI，避免被影響', '只要學會下 Prompt 就能當設計師'], a: 1, ex: '專業能力讓你能判斷 AI 作品好不好、適不適合品牌；AI 能力讓你更有效率；著作權等倫理觀念讓你避免風險。三者相乘才是競爭力。', c: '專業 × AI × 人類能力' },
    { q: '一位醫師使用 AI 影像判讀系統，系統顯示「低風險」，但病人症狀與結果不一致。醫師應該？', o: ['完全依照 AI 結果，因為 AI 看過更多影像', '綜合病人症狀、病史與檢查，必要時安排進一步檢查，由醫師做最終判斷', '請病人自己決定要相信誰', '關掉 AI 系統，以後都不用'], a: 1, ex: 'AI 是輔助工具，可能有誤判。醫療決策需要整合多方資訊並由專業人員負責。也不需要因為一次不一致就全面否定工具，而是理解它的限制。', c: '人工審核與專業責任' },
    { q: '下列哪一項最「不適合」直接貼到公開的 AI 聊天工具？', o: ['一篇公開新聞的內容，請它摘要', '自己寫的作文草稿，請它給建議', '同學的身分證字號、住址與電話，請它整理成表格', '一道數學題目，請它解釋解題步驟'], a: 2, ex: '他人的身分證字號、住址、電話屬於敏感個人資料。輸入 AI 工具可能被保存或用於其他用途，造成隱私外洩風險。使用 AI 前要先思考資料是否敏感、是否經過同意。', c: '個人資料保護' },
    { q: '關於「不會寫程式的人能不能用 Vibe Coding 做出網站」，哪個說法最正確？', o: ['可以，而且 AI 做的網站一定沒有錯誤', '不行，一定要先學會程式語言才能開始', '可以做出原型，但仍需要測試功能、檢查資料安全，並逐步學習基本概念', '可以，而且做好之後不需要任何人檢查'], a: 2, ex: 'Vibe Coding 降低了把想法變成產品原型的門檻，但 AI 產生的程式可能有錯誤或安全漏洞。測試、驗收與基本資訊素養仍然重要。', c: 'Vibe Coding 的可能與限制' }
  ];

  let selInd = 0, selTl = 8;

  function render(root) {
    const m = FM.mission('m1');
    root.innerHTML = FM.missionHead(m, '理解 AI 為什麼會影響每個人的未來職涯：AI 是什麼、能做什麼、不能做什麼，以及人類在 AI 時代需要哪些能力。',
      '<div class="subnav">' +
      ['concepts:AI 基礎概念', 'timeline:科技時間軸', 'industry:15 個產業應用', 'formula:競爭力模型', 'quiz:觀念測驗'].map((s) => { const [id, t] = s.split(':'); return '<a class="chip" href="#" data-jump="' + id + '">' + t + '</a>'; }).join('') + '</div>') +

      FM.tnote('本章教學重點（約 10 分鐘）', '<ul class="dots"><li>先問：「如果不用學寫程式就能做網站，你想做什麼？」</li><li>用時間軸說明：每次科技革命都會改變工作內容，也創造新職業。</li><li>點選 2–3 個學生感興趣的產業卡片，比較「傳統 vs AI 協作」。</li><li>強調：AI 改變的是「任務」，人類負責判斷與責任。</li></ul>') +

      '<section class="section" id="sec-concepts"><div class="section-title"><span class="kicker">PART 1</span><h2>AI 基礎概念</h2><span class="muted small">點開每張卡片閱讀</span></div>' +
      '<div class="grid g2">' + CONCEPTS.map((c, i) => '<details class="acc"' + (i === 0 ? ' open' : '') + '><summary><span aria-hidden="true">' + c.icon + '</span>' + esc(c.t) + '</summary><div class="acc-body"><p>' + esc(c.b) + '</p><p class="small"><b>例子：</b>' + esc(c.ex) + '</p></div></details>').join('') + '</div></section>' +

      '<section class="section" id="sec-timeline"><div class="section-title"><span class="kicker">PART 2</span><h2>互動式科技發展時間軸</h2>' + FM.factTag('已發生') + FM.tagTrend() + FM.futureTag() + '</div>' +
      '<div class="card"><div class="timeline" role="tablist" aria-label="科技發展時間軸">' + TIMELINE.map((t, i) =>
        '<button class="tl-item ' + t.type + (i === selTl ? ' active' : '') + '" role="tab" aria-selected="' + (i === selTl) + '" data-tl="' + i + '"><span class="tl-year">' + esc(t.y) + '</span><span class="tl-dot" aria-hidden="true">' + t.i + '</span><span class="tl-name">' + esc(t.n) + '</span></button>').join('') +
      '</div><div id="tlDetail" class="mt"></div></div></section>' +

      '<section class="section" id="sec-industry"><div class="section-title"><span class="kicker">PART 3</span><h2>AI 產業應用展示</h2><span class="muted small">點選產業，比較傳統工作與 AI 協作方式</span></div>' +
      '<div class="grid auto-fill-sm">' + INDUSTRIES.map((d, i) => '<button class="tile' + (i === selInd ? ' active' : '') + '" data-ind="' + i + '"><div class="ti">' + d.i + '</div><h4>' + esc(d.n) + '</h4></button>').join('') + '</div>' +
      '<div id="indDetail" class="mt"></div></section>' +

      '<section class="section" id="sec-formula"><div class="section-title"><span class="kicker">PART 4</span><h2>未來職場競爭力模型</h2></div>' + formulaHtml() + '</section>' +

      '<section class="section" id="sec-quiz"><div class="section-title"><span class="kicker">PART 5</span><h2>課堂互動測驗</h2><span class="muted small">每題答對 +20 XP；答錯也能看到解析</span></div><div id="quizBox"></div></section>';

    showTl(root); showInd(root); renderQuiz(root); bindFormula(root);

    root.addEventListener('click', (e) => {
      const j = e.target.closest('[data-jump]');
      if (j) { e.preventDefault(); const el = document.getElementById('sec-' + j.dataset.jump); if (el) el.scrollIntoView({ behavior: FM.reduced() ? 'auto' : 'smooth' }); return; }
      const tl = e.target.closest('[data-tl]');
      if (tl) { selTl = +tl.dataset.tl; FM.$$('.tl-item', root).forEach((b, i) => { b.classList.toggle('active', i === selTl); b.setAttribute('aria-selected', i === selTl); }); showTl(root); return; }
      const ind = e.target.closest('[data-ind]');
      if (ind) {
        selInd = +ind.dataset.ind;
        FM.$$('[data-ind]', root).forEach((b, i) => b.classList.toggle('active', i === selInd));
        showInd(root);
        FM.state.m1ind = FM.state.m1ind || {};
        FM.state.m1ind[selInd] = 1;
        if (Object.keys(FM.state.m1ind).length >= 3) FM.award('m1_ind3', 20, '探索 3 個產業應用');
        FM.save();
        return;
      }
      const opt = e.target.closest('[data-qa]');
      if (opt) { answer(root, +opt.dataset.q, +opt.dataset.qa); }
      if (e.target.closest('[data-quiz-reset]')) { FM.state.quiz1 = {}; FM.save(); renderQuiz(root); }
    });
  }

  FM.tagTrend = () => '<span class="tag-sim" title="正在發展中的趨勢">◐ 發展中趨勢</span>';

  function showTl(root) {
    const t = TIMELINE[selTl];
    const tag = t.type === 'history' ? FM.factTag('已發生的歷史') : t.type === 'trend' ? FM.tagTrend() : FM.futureTag('未來情境想像（非事實）');
    FM.$('#tlDetail', root).innerHTML = '<div class="grid g2"><div class="detail-sec"><h4>' + t.i + ' ' + esc(t.y) + '｜' + esc(t.n) + ' ' + tag + '</h4><p class="mb0">' + esc(t.d) + '</p></div>' +
      '<div class="detail-sec"><h4>💼 對工作的影響</h4><p class="mb0">' + esc(t.imp) + '</p></div></div>' +
      (t.type !== 'history' ? '<p class="small faint mt">年份為大致時間；「發展中」與「未來情境」內容為趨勢描述或想像，並非已確定的事實。</p>' : '<p class="small faint mt">年份為大致時間點，用於理解發展脈絡。</p>');
  }

  function showInd(root) {
    const d = INDUSTRIES[selInd];
    FM.$('#indDetail', root).innerHTML = '<div class="card glow"><div class="card-title"><span style="font-size:2rem">' + d.i + '</span><h3>' + esc(d.n) + '</h3></div>' +
      '<div class="grid g2"><div class="detail-sec"><h4>🕰️ 傳統工作方式</h4><p class="mb0">' + esc(d.before) + '</p></div>' +
      '<div class="detail-sec" style="border-color:rgba(34,211,238,.4)"><h4>⚡ 使用 AI 後的工作方式</h4><p class="mb0">' + esc(d.after) + '</p></div>' +
      '<div class="detail-sec"><h4>🤖 AI 可以協助的任務</h4>' + FM.ul(d.ai) + '</div>' +
      '<div class="detail-sec"><h4>🧑 仍需要人類負責的任務</h4>' + FM.ul(d.human) + '</div>' +
      '<div class="detail-sec"><h4>🧰 相關 AI 工具類型</h4>' + FM.ul(d.tools) + '</div>' +
      '<div class="detail-sec"><h4>🌱 未來需要培養的能力</h4>' + FM.ul(d.skills) + '</div></div></div>';
  }

  function formulaHtml() {
    return '<div class="card"><div class="center" style="font-size:clamp(1.1rem,2.6vw,1.6rem);font-weight:900;margin:6px 0 14px">未來職場競爭力 ＝ <span class="grad-text">專業知識</span> × <span class="grad-text">AI 應用能力</span> × <span class="grad-text">人類核心能力</span></div>' +
      '<p class="center small muted">⚠ 這是幫助思考的「教學概念模型」，不是有實證基礎的數學公式。拖曳滑桿感受「相乘」的意義：任何一項接近 0，整體就會很低。</p>' +
      '<div class="grid g2 mt"><div>' +
      [['fk', '專業知識', 60], ['fa', 'AI 應用能力', 50], ['fh', '人類核心能力', 60]].map((r) => '<div class="range-row"><label for="' + r[0] + '">' + r[1] + '</label><input type="range" id="' + r[0] + '" min="0" max="10" value="' + r[2] / 10 + '"><output id="' + r[0] + 'o">' + r[2] / 10 + '</output></div>').join('') +
      '</div><div class="center"><div class="muted small">概念分數（0–1000）</div><div id="fScore" style="font-size:3rem;font-weight:900" class="grad-text">180</div><div id="fMsg" class="small muted"></div></div></div></div>';
  }
  function bindFormula(root) {
    const upd = () => {
      const k = +FM.$('#fk', root).value, a = +FM.$('#fa', root).value, h = +FM.$('#fh', root).value;
      ['fk', 'fa', 'fh'].forEach((id) => { FM.$('#' + id + 'o', root).textContent = FM.$('#' + id, root).value; });
      FM.$('#fScore', root).textContent = k * a * h;
      const low = Math.min(k, a, h);
      const name = low === k ? '專業知識' : low === a ? 'AI 應用能力' : '人類核心能力';
      FM.$('#fMsg', root).textContent = low <= 2 ? '「' + name + '」太低，拖累了整體表現。' : '平衡發展三種能力，整體才能放大！';
    };
    FM.$$('#fk,#fa,#fh', root).forEach((el) => el.addEventListener('input', upd));
    upd();
  }

  function renderQuiz(root) {
    const box = FM.$('#quizBox', root);
    const st = FM.state.quiz1;
    const reveal = FM.isTeacher() && FM.state.showAnswers;
    const answered = Object.keys(st).length;
    const correct = QUIZ.filter((q, i) => st[i] === q.a).length;
    box.innerHTML = QUIZ.map((q, i) => {
      const ans = st[i];
      const done = ans !== undefined;
      return '<div class="card mt"><div class="row between"><b>第 ' + (i + 1) + ' 題</b><span class="chip chip-violet small">' + esc(q.c) + '</span></div><p class="mt" style="font-size:1.05rem">' + esc(q.q) + '</p>' +
        '<div class="q-opts">' + q.o.map((o, j) => {
          let cls = 'q-opt';
          if (done && j === q.a) cls += ' correct';
          else if (done && j === ans) cls += ' wrong';
          else if (!done && reveal && j === q.a) cls += ' reveal';
          return '<button class="' + cls + '" data-q="' + i + '" data-qa="' + j + '"' + (done ? ' disabled' : '') + '><span class="k">' + 'ABCD'[j] + '</span>' + esc(o) + '</button>';
        }).join('') + '</div>' +
        (done ? '<div class="mt">' + FM.callout(ans === q.a ? 'ok' : 'warn', ans === q.a ? '✅' : '💡', '<p><b>' + (ans === q.a ? '答對了！+20 XP' : '正確答案是 ' + 'ABCD'[q.a]) + '</b></p><p><b>解析：</b>' + esc(q.ex) + '</p><p class="small"><b>相關觀念：</b>' + esc(q.c) + '</p>') + '</div>' : '') +
        '</div>';
    }).join('') +
      '<div class="card mt row between"><div><b>作答進度：</b>' + answered + ' / ' + QUIZ.length + '　<b>答對：</b>' + correct + ' 題</div><button class="btn btn-sm" data-quiz-reset>重新作答</button></div>';
  }

  function answer(root, qi, ai) {
    if (FM.state.quiz1[qi] !== undefined) return;
    FM.state.quiz1[qi] = ai;
    if (ai === QUIZ[qi].a) FM.award('m1_q' + qi, 20, '答對觀念題');
    else FM.award('m1_qtry' + qi, 5, '完成觀念題並閱讀解析');
    FM.save();
    if (Object.keys(FM.state.quiz1).length === QUIZ.length) {
      FM.markDone('m1');
      FM.unlockBadge('ai_literacy');
    }
    const y = window.scrollY;
    renderQuiz(root);
    window.scrollTo(0, y);
  }

  FM.register('m1', { render, data: { QUIZ, INDUSTRIES, TIMELINE } });
})();
